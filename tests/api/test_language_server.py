"""Idioma opcional en los textos fijos del servidor (spec 039, contracts/api-language.md).

Evidencia, planificación, vitrina y sobre de error: sin ``lang`` todo responde igual que antes
(español); con ``lang=en`` los textos visibles salen en inglés y los identificadores y las cifras
no cambian; cualquier otro valor se trata como español. Sin red ni clave.
"""

from __future__ import annotations

import re
import tomllib
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from tests.agent_helpers import demo_retriever

from proyecto_modelos_lenguaje import api, api_evidence, api_planning, i18n
from proyecto_modelos_lenguaje.agent.catalog import catalog
from proyecto_modelos_lenguaje.agent.planning import CONSTRAINTS, PlanningError
from proyecto_modelos_lenguaje.app_metrics import AppMetrics
from proyecto_modelos_lenguaje.showcase import build_showcase

ROOT = Path(__file__).resolve().parents[2]
PACKAGE = ROOT / "src" / "proyecto_modelos_lenguaje"
SOURCES = ["api_evidence.py", "api_planning.py", "showcase.py", "api.py"]
KEY_LITERAL = re.compile(r"\"((?:evidence|planning|tool|showcase|errors)\.[a-z0-9_.\-]+)\"")
CATALOG = tomllib.loads((ROOT / "config" / "i18n" / "server.en.toml").read_text(encoding="utf-8"))


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("MANUELITA_STATE_DIR", str(tmp_path / "state"))
    for var in ("VALERIA_PLANNERS", "MANUELITA_PLANNER_OPEN", "MANUELITA_PLANNER_WEB"):
        monkeypatch.delenv(var, raising=False)
    monkeypatch.setenv("DEEPSEEK_API_KEY", "")  # vacía: el .env local no la rellena
    monkeypatch.delenv("QDRANT_URL", raising=False)
    retriever = demo_retriever()
    monkeypatch.setattr(api, "_retriever", lambda _mode: retriever)
    # Comprobaciones deterministas: sin índice, sin voz y sin dictado.
    monkeypatch.setattr(api, "_retriever_ok", lambda: False)
    monkeypatch.setattr(api, "_voice_available", lambda: False)
    monkeypatch.setattr(api, "_stt_available", lambda: False)
    api_planning.PENDING.clear()
    api._chat_service.cache_clear()
    yield TestClient(api.app)
    api._chat_service.cache_clear()


def _without(payload: Any, *keys: str) -> Any:
    if isinstance(payload, dict):
        return {k: _without(v, *keys) for k, v in payload.items() if k not in keys}
    if isinstance(payload, list):
        return [_without(item, *keys) for item in payload]
    return payload


# --------------------------------------------------------------------------- evidencia


def test_tools_without_lang_keep_the_catalog_text(client: TestClient) -> None:
    plain = client.get("/api/v1/evidence/tools")
    for lang in ("es", "fr", "EN-us"):
        assert client.get(f"/api/v1/evidence/tools?lang={lang}").content == plain.content
    by_name = {spec.name: spec.description for spec in catalog()}
    for row in plain.json()["tools"]:
        assert row["description"] == by_name[row["name"]]


def test_tools_in_english_translate_only_the_description(client: TestClient) -> None:
    spanish = client.get("/api/v1/evidence/tools").json()
    english = client.get("/api/v1/evidence/tools?lang=en").json()
    assert _without(english, "description") == _without(spanish, "description")
    for es_row, en_row in zip(spanish["tools"], english["tools"], strict=True):
        assert en_row["description"] == CATALOG[f"tool.{en_row['name']}.description"]
        assert en_row["description"] != es_row["description"]
    # El catálogo (prompt del modelo) sigue en español.
    assert all(
        spec.description == row["description"]
        for spec, row in zip(catalog(), spanish["tools"], strict=True)
    )


def test_services_in_english_keep_ids_and_status(client: TestClient) -> None:
    spanish = client.get("/api/v1/evidence/services").json()
    again = client.get("/api/v1/evidence/services?lang=fr").json()
    english = client.get("/api/v1/evidence/services?lang=en").json()
    assert _without(again, "checked_at") == _without(spanish, "checked_at")
    assert spanish["services"][0]["label"] == "Modelo DeepSeek"
    assert "modo demostración" in spanish["services"][0]["reason"]
    for es_row, en_row in zip(spanish["services"], english["services"], strict=True):
        assert en_row["id"] == es_row["id"] and en_row["status"] == es_row["status"]
        assert en_row["label"] == CATALOG[f"evidence.service.{en_row['id']}.label"]
        assert en_row["reason"] != es_row["reason"]
        assert bool(en_row["action"]) == bool(es_row["action"])
    model = english["services"][0]
    assert model["reason"] == CATALOG["evidence.model.missing_key.reason"]
    assert model["action"] == CATALOG["evidence.model.missing_key.action"]


def test_service_with_values_and_custom_check(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("DEEPSEEK_API_KEY", "sk-prueba")
    monkeypatch.setitem(
        api_evidence.CHECKS, "qdrant", lambda: {"status": "up", "reason": "propio", "action": ""}
    )
    english = client.get("/api/v1/evidence/services?lang=en").json()["services"]
    model, qdrant = english[0], english[1]
    assert model["reason"].startswith("Key configured; model ")
    assert "sk-" not in model["reason"]
    # Una comprobación sin clave de idioma queda como llega.
    assert qdrant["reason"] == "propio"


def test_evaluations_in_english_keep_ids_dates_and_verdicts(client: TestClient) -> None:
    spanish = client.get("/api/v1/evidence/evaluations")
    assert client.get("/api/v1/evidence/evaluations?lang=fr").content == spanish.content
    english = client.get("/api/v1/evidence/evaluations?lang=en").json()
    config = tomllib.loads((ROOT / "config" / "evaluations.toml").read_text(encoding="utf-8"))
    assert spanish.json() == [{**{"note": ""}, **row} for row in config["evaluation"]]
    for es_row, en_row in zip(spanish.json(), english, strict=True):
        for field in ("id", "meets", "date", "report"):
            assert en_row[field] == es_row[field]
        assert en_row["name"] == CATALOG[f"evidence.evaluation.{en_row['id']}.name"]


def test_trace_errors_in_english_keep_the_code(client: TestClient) -> None:
    spanish = client.get("/api/v1/evidence/traces/no-existe").json()["error"]
    english = client.get("/api/v1/evidence/traces/no-existe?lang=en").json()["error"]
    assert english["code"] == spanish["code"] == "thread_not_found"
    assert english["message"] != spanish["message"]
    assert english["message"].startswith("That conversation")


# --------------------------------------------------------------------------- planificación


def test_plan_without_lang_is_unchanged(client: TestClient) -> None:
    plain = client.post("/api/v1/planning/plan", json={"cane_delta_pct": -15})
    fr = client.post("/api/v1/planning/plan?lang=fr", json={"cane_delta_pct": -15})
    assert fr.content == plain.content
    body = plain.json()
    assert body["label"] == "Datos sintéticos de demostración"
    assert body["decision_phrase"] == "El agente recomienda; el equipo de planta decide."


@pytest.mark.parametrize("how", ["query", "body"])
def test_plan_in_english_keeps_numbers_and_ids(client: TestClient, how: str) -> None:
    scenario = {"cane_delta_pct": -15}
    spanish = client.post("/api/v1/planning/plan", json=scenario).json()
    if how == "query":
        response = client.post("/api/v1/planning/plan?lang=en", json=scenario)
    else:
        response = client.post("/api/v1/planning/plan", json={**scenario, "language": "en"})
    assert response.status_code == 200
    english = response.json()
    for field in ("plan_id", "status", "scenario", "resolved", "mix", "products", "margin"):
        assert english[field] == spanish[field]
    assert english["plan_card"] == spanish["plan_card"]  # lo lee el modelo; sigue en español
    assert english["label"] == "Synthetic demo data"
    assert english["decision_phrase"] == "The agent recommends; the plant team decides."
    assert [a["margin"] for a in english["alternatives"]] == [
        a["margin"] for a in spanish["alternatives"]
    ]
    assert {a["name"] for a in english["alternatives"]} <= {
        "maximum margin",
        "prioritize energy",
        "current mix",
    }
    assert all("sintétic" not in item for item in english["assumptions"])
    assert len(english["assumptions"]) == len(spanish["assumptions"])
    if spanish["binding"]:
        assert english["binding"]["dual"] == spanish["binding"]["dual"]
        assert english["binding"]["constraint"] != spanish["binding"]["constraint"]
        assert english["binding"]["unit"].startswith("COP per")
    for es_item, en_item in zip(spanish["sensitivity"], english["sensitivity"], strict=True):
        assert en_item["dual"] == es_item["dual"] and en_item["weight"] == es_item["weight"]


def test_state_and_compare_in_english(client: TestClient) -> None:
    state_es = client.get("/api/v1/planning/state").json()
    state_en = client.get("/api/v1/planning/state?lang=en").json()
    assert state_en["label"] == "Synthetic demo data"
    assert _without(state_en, "label", "unit") == _without(state_es, "label", "unit")
    assert "t of sugarcane" in {c["unit"] for c in state_en["capacities"]}
    compare_es = client.post("/api/v1/planning/compare", json={"cane_delta_pct": -15}).json()
    compare_en = client.post(
        "/api/v1/planning/compare?lang=en", json={"cane_delta_pct": -15}
    ).json()
    assert compare_en["margin_delta"] == compare_es["margin_delta"]
    assert compare_en["products_delta"] == compare_es["products_delta"]
    assert compare_en["commitments"] == compare_es["commitments"]
    assert compare_en["decision_phrase"] == "The agent recommends; the plant team decides."
    assert compare_en["scenario"]["plan_id"] == compare_es["scenario"]["plan_id"]


def test_access_in_english(client: TestClient) -> None:
    assert "sintéticos" in client.get("/api/v1/planning/access").json()["reason"]
    assert "synthetic" in client.get("/api/v1/planning/access?lang=en").json()["reason"]


def test_proposal_flow_in_english(client: TestClient) -> None:
    pending_es = client.post("/api/v1/planning/proposals", json={"scenario": {}}).json()
    assert pending_es["question"].startswith("¿Guardar")
    assert pending_es["summary"].startswith("Azúcar ")
    pending = client.post(
        "/api/v1/planning/proposals", json={"scenario": {}, "language": "en"}
    ).json()
    assert pending["plan_id"] == pending_es["plan_id"]
    assert pending["question"] == "Save this proposal for review by the plant team?"
    assert pending["summary"].startswith("Sugar ")
    outcome = client.post(
        f"/api/v1/planning/proposals/{pending['confirmation_id']}",
        json={"decision": "no", "language": "en"},
    ).json()
    assert outcome["status"] == "discarded"
    assert outcome["message"] == "Proposal discarded. Nothing was saved."
    missing = client.post(
        f"/api/v1/planning/proposals/{pending['confirmation_id']}?lang=en",
        json={"decision": "yes"},
    )
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "proposal_not_found"
    assert missing.json()["error"]["message"].startswith("That proposal")


def test_planning_errors_in_english_keep_the_code(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    invalid_es = client.post("/api/v1/planning/plan", json={"cane_quality": 99})
    invalid_en = client.post("/api/v1/planning/plan?lang=en", json={"cane_quality": 99})
    assert invalid_es.status_code == invalid_en.status_code == 422
    es_error, en_error = invalid_es.json()["error"], invalid_en.json()["error"]
    assert es_error["code"] == en_error["code"] == "invalid_scenario"
    assert es_error["message"].startswith("El escenario no es válido")
    assert en_error["message"].startswith("The scenario is not valid")
    assert "cane_quality" in en_error["message"] and "16" in en_error["message"]
    assert en_error["action"] == es_error["action"]

    def missing(*_args: object, **_kwargs: object):
        raise PlanningError("sin datos")

    monkeypatch.setattr(api_planning, "load_plant", missing)
    error = client.get("/api/v1/planning/state?lang=en").json()["error"]
    assert error["code"] == "plant_data_missing"
    assert error["message"].startswith("The synthetic planning data is missing")
    assert "generate_planning_data.py" in error["message"]


def test_every_planning_text_has_a_key() -> None:
    for name, unit, _report in CONSTRAINTS:
        assert name in api_planning.CONSTRAINT_KEYS, name
        assert unit in api_planning.UNIT_KEYS, unit
    for prefix, mapping in (
        ("planning.constraint", api_planning.CONSTRAINT_KEYS),
        ("planning.unit", api_planning.UNIT_KEYS),
        ("planning.alternative", api_planning.ALTERNATIVE_KEYS),
        ("planning.assumption", api_planning.ASSUMPTION_KEYS),
    ):
        for suffix in mapping.values():
            assert f"{prefix}.{suffix}" in CATALOG, f"{prefix}.{suffix}"


# --------------------------------------------------------------------------- vitrina


def _metrics() -> AppMetrics:
    return AppMetrics(
        active_artifacts=10,
        canonical_documents=9,
        aliases=1,
        chunks=15211,
        units=800,
        facts=50,
        entities=40,
        conflicts=3,
        coverage_covered=22,
        coverage_total=24,
        silver_tokens=1000,
        gold_tokens=500,
        skipped=0,
        omissions=0,
        silver_run="2026-10-silver-01",
        gold_run="2026-10-gold-01",
        data_status="complete",
        detail=None,
    )


def test_showcase_in_english_keeps_ids_links_and_values() -> None:
    spanish = build_showcase(_metrics()).model_dump()
    same = build_showcase(_metrics(), lang="fr").model_dump()
    english = build_showcase(_metrics(), lang="en").model_dump()
    assert _without(same, "generated_at") == _without(spanish, "generated_at")
    assert spanish["sections"][0]["title"] == "La información estaba dispersa"
    assert english["sections"][0]["title"] == "The information was scattered"
    assert _without(english, "generated_at", "title", "body", "label", "unit") == _without(
        spanish, "generated_at", "title", "body", "label", "unit"
    )
    coverage = next(m for m in english["metrics"] if m["key"] == "coverage")
    assert coverage["unit"] == "of 24 items" and coverage["value"] == 22
    for section in english["sections"]:
        assert section["title"] == CATALOG[f"showcase.section.{section['id']}.title"]
        for index, link in enumerate(section["evidence"], start=1):
            assert link["label"] == CATALOG[f"showcase.section.{section['id']}.evidence.{index}"]


def test_showcase_route_passes_the_language(client: TestClient, monkeypatch) -> None:
    calls: list[str | None] = []

    def fake(metrics: AppMetrics | None = None, lang: str | None = None):
        calls.append(lang)
        return build_showcase(_metrics(), lang=lang)

    monkeypatch.setattr(api, "build_showcase", fake)
    assert client.get("/api/showcase?lang=en").json()["sections"][0]["title"].startswith("The")
    assert client.get("/api/showcase?lang=fr").json()["sections"][0]["title"].startswith("La")
    assert client.get("/api/showcase").status_code == 200
    assert calls == ["en", None, None]


# --------------------------------------------------------------------------- errores y catálogo


def test_generic_error_envelope_in_english_keeps_the_code() -> None:
    spanish = api._exception_response(RuntimeError("x"))
    english = api._exception_response(RuntimeError("x"), "en")
    assert spanish.body != english.body
    assert b'"code":"unexpected_error"' in english.body
    assert b"A handled error occurred" in english.body
    assert api._exception_response(RuntimeError("x"), "fr").body == spanish.body


def test_every_literal_key_exists_in_the_catalog() -> None:
    keys: set[str] = set()
    for name in SOURCES:
        found = set(KEY_LITERAL.findall((PACKAGE / name).read_text(encoding="utf-8")))
        if name == "api.py":  # en api.py solo son de esta parte las del sobre de error
            found = {key for key in found if key.startswith("errors.api.")}
        keys |= found
    assert len(keys) > 40, sorted(keys)
    # En evidencia, ``key="evidence.<servicio>.<caso>"`` apunta a ``<key>.reason`` (y ``.action``).
    # Los prefijos de los mapas de planificación (``planning.unit``…) tampoco son claves.
    missing = sorted(
        key
        for key in keys
        if key not in CATALOG
        and f"{key}.reason" not in CATALOG
        and not any(name.startswith(f"{key}.") for name in CATALOG)
    )
    assert not missing, missing


def test_dynamic_keys_exist_in_the_catalog() -> None:
    expected = [f"tool.{spec.name}.description" for spec in catalog()]
    expected += [f"evidence.service.{sid}.label" for sid in api_evidence.SERVICE_LABELS]
    config = tomllib.loads((ROOT / "config" / "evaluations.toml").read_text(encoding="utf-8"))
    for row in config["evaluation"]:
        for field in api_evidence.EVALUATION_TEXT_FIELDS:
            if row.get(field):
                expected.append(f"evidence.evaluation.{row['id']}.{field}")
    missing = [key for key in expected if key not in CATALOG]
    assert not missing, missing


def test_catalog_values_are_plain_strings() -> None:
    assert i18n.load_catalog()  # el catálogo se lee desde config/i18n/server.en.toml
    assert all(isinstance(value, str) and value.strip() for value in CATALOG.values())
