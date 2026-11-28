"""API v1 de planificación para la consola web (spec 026; contracts/planning-api.md).

Reglas:

- En la web, la consola es de libre elección (spec 027, R3): ninguna ruta exige autorización.
  ``/access`` se conserva por compatibilidad y siempre responde ``authorized: true``. Cada llamada
  conserva el seudónimo de quien la hizo (``planner_user``).
- Las cifras salen de ``planning.optimize``, la misma función de la herramienta y del CLI (R6).
- Guardar es de dos pasos con vencimiento (R9): el plan se recalcula en el servidor y solo se
  escribe tras ``yes``, con ``actions.save_proposal`` (mismo archivo que la acción del agente).
- Cada llamada deja una línea en ``<state>/planning/console.jsonl`` sin IP ni texto sin redactar.
"""

from __future__ import annotations

import copy
import json
import re
import secrets
import time
from collections import OrderedDict
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from .agent.actions import save_proposal
from .agent.config import load_agent_config, resolve_state_dir
from .agent.planning import (
    DECISION_PHRASE,
    SYNTHETIC_LABEL,
    PlanningError,
    PlanResult,
    Scenario,
    compare,
    fmt,
    load_plant,
    optimize,
    snapshot,
)
from .agent.privacy import redact_pii
from .api_errors import ApiV1Error
from .api_models import (
    PendingProposalModel,
    PlanningAccess,
    ProposalDecision,
    ProposalOutcome,
    ProposalRequest,
)
from .i18n import Language, resolve_language, text

router = APIRouter(prefix="/api/v1/planning", tags=["planificación v1"])

USER_PATTERN = re.compile(r"^[A-Za-z0-9-]{1,64}$")
PROPOSAL_TTL = timedelta(minutes=5)
MAX_PENDING = 100
ACCESS_TEXT = "Planificación abierta en la web. Los datos de planta son sintéticos."
REGENERATE = "uv run python scripts/generate_planning_data.py --seed 2026 --version v1"

# --------------------------------------------------------------------------- idioma (spec 039)
# Las cifras y los cálculos no cambian con el idioma: solo los textos visibles. ``plan_card`` se
# deja en español porque también es lo que lee el modelo y la consola web no lo muestra.
# Cada mapa va del texto en español (agent/planning.py) al sufijo de su clave en inglés.
CONSTRAINT_KEYS = {
    "caña disponible y molienda": "cane_and_milling",
    "capacidad de destilería": "distillery_capacity",
    "bagazo disponible": "bagasse_available",
    "vapor por bagazo": "steam_from_bagasse",
    "capacidad de calderas": "boiler_capacity",
    "demanda de vapor": "steam_demand",
    "balance eléctrico": "power_balance",
    "capacidad del turbogenerador": "turbine_capacity",
    "compromiso de azúcar": "sugar_commitment",
    "compromiso de etanol": "ethanol_commitment",
    "compromiso de energía": "power_commitment",
    "compromiso de energía exportada": "exported_power_commitment",
    "vapor disponible": "steam_available",
}
UNIT_KEYS = {
    "COP por t de caña": "cop_per_t_cane",
    "COP por L de etanol": "cop_per_l_ethanol",
    "COP por t de bagazo": "cop_per_t_bagasse",
    "COP por t de vapor": "cop_per_t_steam",
    "COP por MWh": "cop_per_mwh",
    "COP por t de azúcar comprometida": "cop_per_t_committed_sugar",
    "COP por L de etanol comprometido": "cop_per_l_committed_ethanol",
    "COP por MWh comprometido": "cop_per_committed_mwh",
    "t de caña": "t_cane",
    "L de etanol": "l_ethanol",
    "t de vapor": "t_steam",
}
ALTERNATIVE_KEYS = {
    "máximo margen": "max_margin",
    "priorizar energía": "power_first",
    "mezcla actual": "current_mix",
}
ASSUMPTION_KEYS = {
    "priorizar energía no cambia el plan: la exportación ya es la máxima posible": (
        "power_first_no_change"
    ),
    "modelo lineal semanal; rendimientos proporcionales a la caña y a su calidad": "linear_model",
    "precios, costos, capacidades y contratos sintéticos (no son datos de Manuelita)": (
        "synthetic_inputs"
    ),
    "no incluye tiempos de transición ni mantenimientos no declarados en el estado": (
        "no_transitions"
    ),
}


def request_language(body_value: object = None, query_value: object = None) -> Language:
    """Idioma de la petición: ``language`` del cuerpo y, si falta, ``?lang=``."""
    if body_value is not None:
        return resolve_language(body_value)
    return resolve_language(query_value)


def _mapped(value: Any, keys: dict[str, str], prefix: str, lang: str) -> Any:
    if not isinstance(value, str) or value not in keys:
        return value
    return text(f"{prefix}.{keys[value]}", lang, value)


def _localize_item(item: dict[str, Any], lang: str) -> dict[str, Any]:
    localized = dict(item)
    if "constraint" in localized:
        localized["constraint"] = _mapped(
            localized["constraint"], CONSTRAINT_KEYS, "planning.constraint", lang
        )
    if "unit" in localized:
        localized["unit"] = _mapped(localized["unit"], UNIT_KEYS, "planning.unit", lang)
    return localized


def localize_plan(payload: dict[str, Any], lang: str) -> dict[str, Any]:
    """Textos visibles de un plan en el idioma pedido; en español devuelve el mismo objeto."""
    if lang != "en":
        return payload
    plan = copy.deepcopy(payload)
    if isinstance(plan.get("binding"), dict):
        plan["binding"] = _localize_item(plan["binding"], lang)
    plan["sensitivity"] = [_localize_item(item, lang) for item in plan.get("sensitivity") or []]
    alternatives = []
    for alternative in plan.get("alternatives") or []:
        alternative = dict(alternative)
        alternative["name"] = _mapped(
            alternative.get("name"), ALTERNATIVE_KEYS, "planning.alternative", lang
        )
        if alternative.get("violations"):
            alternative["violations"] = [
                _mapped(item, CONSTRAINT_KEYS, "planning.constraint", lang)
                for item in alternative["violations"]
            ]
        alternatives.append(alternative)
    plan["alternatives"] = alternatives
    plan["assumptions"] = [
        _mapped(item, ASSUMPTION_KEYS, "planning.assumption", lang)
        for item in plan.get("assumptions") or []
    ]
    if "label" in plan:
        plan["label"] = synthetic_label(lang)
    if "decision_phrase" in plan:
        plan["decision_phrase"] = decision_phrase(lang)
    return plan


def localize_snapshot(view: dict[str, Any], lang: str) -> dict[str, Any]:
    if lang != "en":
        return view
    localized = copy.deepcopy(view)
    localized["capacities"] = [_localize_item(item, lang) for item in view.get("capacities") or []]
    if "label" in localized:
        localized["label"] = synthetic_label(lang)
    return localized


def synthetic_label(lang: str) -> str:
    return text("planning.synthetic_label", lang, SYNTHETIC_LABEL)


def decision_phrase(lang: str) -> str:
    return text("planning.decision_phrase", lang, DECISION_PHRASE)


def _fmt(value: float, lang: str) -> str:
    """Cifra renderizada: es-CO (``46.750``) en español y separador de miles en inglés."""
    return f"{value:,.0f}" if lang == "en" else fmt(value)


# --------------------------------------------------------------------------- identidad y acceso


def web_user(request: Request) -> str:
    """Seudónimo anónimo de la sesión web (el mismo ``user_id`` del chat)."""
    supplied = request.headers.get("X-User-Id", "").strip()
    return supplied if USER_PATTERN.match(supplied) else "anon"


def planner_user(request: Request) -> str:
    """Seudónimo para el registro de la consola. En la web no hay barrera (spec 027)."""
    return web_user(request)


# --------------------------------------------------------------------------- registro


def _console_log() -> Any:
    state_dir = resolve_state_dir(load_agent_config().state_env_var)
    path = state_dir / "planning" / "console.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def _log_event(
    endpoint: str,
    user: str,
    *,
    scenario: dict[str, Any] | None,
    plan_id: str | None,
    status: str,
    duration_ms: int,
) -> None:
    event = {
        "ts": datetime.now(UTC).isoformat(),
        "endpoint": endpoint,
        "user": user,
        "scenario": scenario or {},
        "plan_id": plan_id,
        "status": status,
        "duration_ms": duration_ms,
        "synthetic": True,
    }
    try:
        with _console_log().open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(event, ensure_ascii=False) + "\n")
    except OSError:  # el registro nunca tumba la consola
        pass


@contextmanager
def _timed() -> Iterator[Callable[[], int]]:
    start = time.perf_counter()
    yield lambda: int((time.perf_counter() - start) * 1000)


# --------------------------------------------------------------------------- cálculo


def _split_language(raw: dict[str, Any], lang: str | None) -> tuple[dict[str, Any], Language]:
    """Separa ``language`` del cuerpo del escenario (no es un control) y resuelve el idioma."""
    if "language" not in raw:
        return raw, request_language(None, lang)
    scenario = {key: value for key, value in raw.items() if key != "language"}
    return scenario, request_language(raw["language"], lang)


def _scenario(raw: dict[str, Any], lang: str = "es") -> Scenario:
    try:
        return Scenario.model_validate(raw)
    except ValidationError as exc:
        raise ApiV1Error(
            "invalid_scenario", scenario_error_message(exc.errors(), lang), status_code=422
        ) from exc


def scenario_error_message(errors: list[Any], lang: str = "es") -> str:
    """Texto con el campo y el rango válido (sin detalles internos)."""
    parts = []
    for error in errors[:3]:
        location = [str(p) for p in error.get("loc", ()) if p not in ("body", "scenario")]
        field = ".".join(location) or text("planning.error.scenario_field", lang, "escenario")
        ctx = error.get("ctx") or {}
        if error.get("type") == "extra_forbidden":
            parts.append(
                text(
                    "planning.error.not_a_control",
                    lang,
                    "«{field}» no es un control del escenario",
                    field=field,
                )
            )
        elif "ge" in ctx or "le" in ctx:
            low, high = ctx.get("ge", "—"), ctx.get("le", "—")
            parts.append(
                text(
                    "planning.error.out_of_range",
                    lang,
                    "«{field}» debe estar entre {low} y {high}",
                    field=field,
                    low=low,
                    high=high,
                )
            )
        else:
            parts.append(
                text("planning.error.invalid_field", lang, "«{field}» no es válido", field=field)
            )
    return text(
        "planning.error.invalid_scenario",
        lang,
        "El escenario no es válido: {parts}. Corrige el valor y recalcula.",
        parts="; ".join(parts),
    )


def _plant(lang: str = "es"):
    try:
        return load_plant()
    except PlanningError as exc:
        raise ApiV1Error(
            "plant_data_missing",
            text(
                "planning.error.plant_data_missing",
                lang,
                "No están los datos sintéticos de planificación. Genéralos con `{command}`.",
                command=REGENERATE,
            ),
            status_code=503,
            action="regenerar datos",
        ) from exc


def _optimize(scenario: Scenario, lang: str = "es") -> PlanResult:
    data = _plant(lang)
    try:
        return optimize(scenario, data)
    except PlanningError as exc:
        raise ApiV1Error(
            "planning_failed",
            text(
                "planning.error.planning_failed",
                lang,
                "El optimizador no pudo calcular este escenario. Ajusta los controles y recalcula.",
            ),
            status_code=500,
            retryable=True,
            action="reintentar",
        ) from exc


def _plan_payload(plan: PlanResult, lang: str = "es") -> dict[str, Any]:
    payload = {
        **plan.to_dict(card=True),
        "label": SYNTHETIC_LABEL,
        "decision_phrase": DECISION_PHRASE,
    }
    return localize_plan(payload, lang)


def plan_summary(plan: PlanResult, lang: str = "es") -> str:
    total = plan.mix["x_s"] + plan.mix["x_e"]
    sugar = 100 * plan.mix["x_s"] / total if total else 0.0
    summary = text(
        "planning.proposal.summary",
        lang,
        "Azúcar {sugar_pct} % y etanol {ethanol_pct} % de la caña; {sugar} t de azúcar, "
        "{ethanol} L de etanol y {power} MWh exportados.",
        sugar_pct=_fmt(sugar, lang),
        ethanol_pct=_fmt(100 - sugar, lang),
        sugar=_fmt(plan.products["sugar"], lang),
        ethanol=_fmt(plan.products["ethanol"], lang),
        power=_fmt(plan.products["power"], lang),
    )
    if plan.status != "optimal":
        summary += " " + text(
            "planning.proposal.not_all_commitments", lang, "No cumple todos los compromisos."
        )
    return summary


# --------------------------------------------------------------------------- propuestas


@dataclass
class PendingProposal:
    confirmation_id: str
    plan_id: str
    plan: dict[str, Any]
    scenario: dict[str, Any]
    user: str
    note: str | None
    created_at: datetime
    expires_at: datetime


class PendingProposals:
    """Propuestas por confirmar, en memoria del proceso (5 min, máximo 100)."""

    def __init__(self) -> None:
        self._items: OrderedDict[str, PendingProposal] = OrderedDict()
        self.clock: Callable[[], datetime] = lambda: datetime.now(UTC)

    def __len__(self) -> int:
        return len(self._items)

    def clear(self) -> None:
        self._items.clear()

    def add(self, item: PendingProposal) -> None:
        self._items[item.confirmation_id] = item
        while len(self._items) > MAX_PENDING:
            self._items.popitem(last=False)

    def take(self, confirmation_id: str, lang: str = "es") -> PendingProposal:
        item = self._items.pop(confirmation_id, None)
        if item is None:
            raise ApiV1Error(
                "proposal_not_found",
                text(
                    "planning.error.proposal_not_found",
                    lang,
                    "Esa propuesta no existe o ya se decidió. Calcula el plan de nuevo para "
                    "guardarlo.",
                ),
                status_code=404,
            )
        if self.clock() > item.expires_at:
            raise ApiV1Error(
                "proposal_expired",
                text(
                    "planning.error.proposal_expired",
                    lang,
                    "La propuesta venció; vuelve a calcular el plan.",
                ),
                status_code=410,
                action="recalcular",
            )
        return item


PENDING = PendingProposals()


# --------------------------------------------------------------------------- endpoints


@router.get("/access", response_model=PlanningAccess)
def access(lang: str | None = None) -> PlanningAccess:
    return PlanningAccess(authorized=True, reason=text("planning.access.reason", lang, ACCESS_TEXT))


@router.get("/state")
def state(lang: str | None = None, user: str = Depends(planner_user)) -> dict[str, Any]:
    language = request_language(None, lang)
    with _timed() as elapsed:
        view = snapshot(_plant(language))
    _log_event("state", user, scenario=None, plan_id=None, status="ok", duration_ms=elapsed())
    return localize_snapshot(view, language)


@router.post("/plan")
def plan(
    raw: dict[str, Any], lang: str | None = None, user: str = Depends(planner_user)
) -> dict[str, Any]:
    raw, language = _split_language(raw, lang)
    scenario = _scenario(raw, language)
    with _timed() as elapsed:
        result = _optimize(scenario, language)
    _log_event(
        "plan",
        user,
        scenario=scenario.model_dump(exclude_none=True),
        plan_id=result.plan_id,
        status=result.status,
        duration_ms=elapsed(),
    )
    return _plan_payload(result, language)


@router.post("/compare")
def compare_plans(
    raw: dict[str, Any], lang: str | None = None, user: str = Depends(planner_user)
) -> dict[str, Any]:
    raw, language = _split_language(raw, lang)
    scenario = _scenario(raw, language)
    with _timed() as elapsed:
        base = _optimize(Scenario(), language)
        result = _optimize(scenario, language)
        payload = compare(base, result, _plant(language))
    _log_event(
        "compare",
        user,
        scenario=scenario.model_dump(exclude_none=True),
        plan_id=result.plan_id,
        status=result.status,
        duration_ms=elapsed(),
    )
    if language == "en":
        payload = {
            **payload,
            "base": localize_plan(payload["base"], language),
            "scenario": localize_plan(payload["scenario"], language),
        }
    return {
        **payload,
        "label": synthetic_label(language),
        "decision_phrase": decision_phrase(language),
    }


@router.post("/proposals", status_code=202, response_model=PendingProposalModel)
def create_proposal(
    body: ProposalRequest, lang: str | None = None, user: str = Depends(planner_user)
) -> PendingProposalModel:
    language = request_language(body.language, lang)
    scenario = _scenario(body.scenario, language)
    with _timed() as elapsed:
        result = _optimize(scenario, language)
    now = PENDING.clock()
    item = PendingProposal(
        confirmation_id=secrets.token_urlsafe(16),
        plan_id=result.plan_id,
        plan=result.to_dict(card=False),
        scenario=scenario.model_dump(exclude_none=True),
        user=user,
        note=redact_pii(body.note.strip()) if body.note and body.note.strip() else None,
        created_at=now,
        expires_at=now + PROPOSAL_TTL,
    )
    PENDING.add(item)
    _log_event(
        "proposals",
        user,
        scenario=item.scenario,
        plan_id=item.plan_id,
        status="pending",
        duration_ms=elapsed(),
    )
    return PendingProposalModel(
        confirmation_id=item.confirmation_id,
        plan_id=item.plan_id,
        summary=plan_summary(result, language),
        expires_at=item.expires_at.isoformat(),
        question=text(
            "planning.proposal.question",
            language,
            "¿Guardar esta propuesta para revisión del equipo de planta?",
        ),
    )


@router.post("/proposals/{confirmation_id}", response_model=ProposalOutcome)
def decide_proposal(
    confirmation_id: str,
    body: ProposalDecision,
    lang: str | None = None,
    user: str = Depends(planner_user),
) -> ProposalOutcome:
    language = request_language(body.language, lang)
    with _timed() as elapsed:
        item = PENDING.take(confirmation_id, language)
        if body.decision == "yes":
            state_dir = resolve_state_dir(load_agent_config().state_env_var)
            save_proposal(
                {"plan_id": item.plan_id, "note": item.note},
                user_id=item.user,
                last_plan=item.plan,
                state_dir=state_dir,
            )
            outcome = ProposalOutcome(
                status="saved",
                plan_id=item.plan_id,
                message=text(
                    "planning.proposal.saved",
                    language,
                    "Propuesta guardada. {phrase}",
                    phrase=decision_phrase(language),
                ),
            )
        else:
            outcome = ProposalOutcome(
                status="discarded",
                plan_id=item.plan_id,
                message=text(
                    "planning.proposal.discarded",
                    language,
                    "Propuesta descartada. No se guardó nada.",
                ),
            )
    _log_event(
        "proposals/decision",
        user,
        scenario=item.scenario,
        plan_id=item.plan_id,
        status=outcome.status,
        duration_ms=elapsed(),
    )
    return outcome


def error_handler(_request: Request, exc: ApiV1Error) -> JSONResponse:
    from .api_errors import error_response

    return error_response(
        exc.code,
        exc.message,
        retryable=exc.retryable,
        action=exc.action,
        status_code=exc.status_code,
    )
