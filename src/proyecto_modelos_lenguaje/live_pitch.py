"""Pitch en vivo de Valer-IA a dos voces, sobre la web (spec 040).

La fuente única es `docs/elevator-pitch/guion.toml`: bloques bilingües con quién habla, quién maneja
la pantalla, ruta y acción, texto con pausas (`/` = 0,5 s, `//` = 1 s), tecnicismo y cifras con su
fuente. `validate` aplica las reglas medibles de la spec (duración, paridad, rutas, palabras de
moda, cifras, declaraciones) y `render` genera los Markdown que se leen en GitHub. Solo biblioteca
estándar; sin red.
"""

from __future__ import annotations

import hashlib
import itertools
import re
import tomllib
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

LIVE_ROOT = Path("docs/elevator-pitch")
SCRIPT_NAME = "guion.toml"
LANGS = ("es", "en")
SHORT_PAUSE = 0.5
LONG_PAUSE = 1.0
LONG_BLOCK_S = 25.0
REQUIRED_ROUTES = ("/", "/agente", "/planificacion")
MIN_TECHNICAL, MAX_TECHNICAL = 2, 4
MIN_SWITCHES = 3
RENDERED = ("guion.es.md", "guion.en.md", "tarjetas.md", "versiones-cortas.md")

# research R6: raíces sin mayúsculas; se buscan al inicio de palabra.
BUZZWORDS: dict[str, tuple[str, ...]] = {
    "es": (
        "revolucion",
        "disrupt",
        "potenciar",
        "potencian",
        "sinergi",
        "innovador",
        "vanguardia",
        "solución integral",
        "empoder",
        "cambiar el juego",
    ),
    "en": (
        "revolution",
        "disrupt",
        "empower",
        "synerg",
        "game-changer",
        "game changer",
        "cutting-edge",
        "next-generation",
        "best-in-class",
        "leverag",
    ),
}
DISCLOSURES: dict[str, tuple[str, ...]] = {
    "es": ("proyecto académico", "no es un canal oficial"),
    "en": ("academic project", "not an official"),
}
SYNTHETIC = {"es": "datos sintéticos", "en": "synthetic data"}
OPENINGS = {"es": ("somos", "nosotros", "nuestro equipo"), "en": ("we are",)}

_DIGITS = re.compile(r"\d(?:[\d.,  ]*\d)?")
_SEPARATOR = re.compile(r"(?<=\d)[.,\s  ](?=\d)")
_ROUTES = re.compile(r"ROUTES\s*:[^=]*=\s*\[([^\]]*)\]")


class LivePitchError(RuntimeError):
    """El guion no se puede leer o no se puede generar."""


@dataclass(frozen=True)
class Figure:
    value: str
    source: str


@dataclass(frozen=True)
class Block:
    id: str
    beat: str
    speaker: str
    driver: str
    route: str
    action: dict[str, str]
    text: dict[str, str]
    emphasis: list[str]
    demo_s: float
    cuttable: bool
    card: dict[str, list[str]]
    technical: dict[str, str]
    figures: list[Figure]
    question: dict[str, str]
    question_mode: str

    @property
    def path(self) -> str:
        return self.route.split("?", 1)[0]


@dataclass(frozen=True)
class ShortVersion:
    id: str
    context: dict[str, str]
    speakers: list[str]
    keeps: list[str]
    text: dict[str, str]

    @property
    def limit(self) -> float:
        return float(self.id.rstrip("s"))


@dataclass(frozen=True)
class PitchScript:
    version: str
    min_seconds: float
    max_seconds: float
    wpm: dict[str, int]
    framework: str
    hook_type: str
    star_moment: str
    allowed_years: list[str]
    approved_by: str
    approved_on: str
    presenters: dict[str, dict[str, Any]]
    blocks: list[Block]
    short: list[ShortVersion]

    def first_name(self, key: str) -> str:
        name = str(self.presenters.get(key, {}).get("name", key))
        return name.split()[0] if name else key


@dataclass
class LiveReport:
    version: str = ""
    seconds: dict[str, float] = field(default_factory=dict)
    words: dict[str, int] = field(default_factory=dict)
    blocks: list[dict[str, Any]] = field(default_factory=list)
    short: dict[str, dict[str, float]] = field(default_factory=dict)
    technical: int = 0
    status: str = "borrador"
    errors: list[dict[str, str]] = field(default_factory=list)
    warnings: list[dict[str, str]] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errors

    def error(self, rule: str, detail: str, block: str = "") -> None:
        self.errors.append({"block": block, "rule": rule, "detail": detail})

    def warn(self, rule: str, detail: str, block: str = "") -> None:
        self.warnings.append({"block": block, "rule": rule, "detail": detail})

    def to_dict(self) -> dict[str, Any]:
        return {
            "ok": self.ok,
            "version": self.version,
            "seconds": self.seconds,
            "words": self.words,
            "blocks": self.blocks,
            "short": self.short,
            "technical": self.technical,
            "status": self.status,
            "errors": self.errors,
            "warnings": self.warnings,
        }


# --------------------------------------------------------------------------- carga


def _pair(value: Any) -> dict[str, str]:
    if not isinstance(value, dict):
        return dict.fromkeys(LANGS, "")
    return {lang: str(value.get(lang, "") or "") for lang in LANGS}


def _list_pair(value: Any) -> dict[str, list[str]]:
    if not isinstance(value, dict):
        return {lang: [] for lang in LANGS}
    return {lang: [str(item) for item in value.get(lang, []) or []] for lang in LANGS}


def _block(item: dict[str, Any]) -> Block:
    return Block(
        id=str(item.get("id", "")),
        beat=str(item.get("beat", "")),
        speaker=str(item.get("speaker", "")),
        driver=str(item.get("driver", "")),
        route=str(item.get("route", "")),
        action=_pair(item.get("action")),
        text=_pair(item.get("text")),
        emphasis=[str(word) for word in item.get("emphasis", []) or []],
        demo_s=float(item.get("demo_s", 0) or 0),
        cuttable=bool(item.get("cuttable", False)),
        card=_list_pair(item.get("card")),
        technical=_pair(item.get("technical")),
        figures=[
            Figure(str(fig.get("value", "")), str(fig.get("source", "")))
            for fig in item.get("figures", []) or []
        ],
        question=_pair(item.get("question")),
        question_mode=str(item.get("question_mode", "") or ""),
    )


def load(root: Path = LIVE_ROOT) -> PitchScript:
    path = Path(root) / SCRIPT_NAME
    try:
        data = tomllib.loads(path.read_text("utf-8"))
    except (OSError, tomllib.TOMLDecodeError) as exc:
        raise LivePitchError(f"no se puede leer {path}: {exc}") from exc
    return PitchScript(
        version=str(data.get("version", "")),
        min_seconds=float(data.get("min_seconds", 105)),
        max_seconds=float(data.get("max_seconds", 120)),
        wpm={lang: int(data.get("wpm", {}).get(lang, 125)) for lang in LANGS},
        framework=str(data.get("framework", "")),
        hook_type=str(data.get("hook_type", "")),
        star_moment=str(data.get("star_moment", "")),
        allowed_years=[str(year) for year in data.get("allowed_years", [])],
        approved_by=str(data.get("approved_by", "") or ""),
        approved_on=str(data.get("approved_on", "") or ""),
        presenters=dict(data.get("presenters", {})),
        blocks=[_block(item) for item in data.get("block", [])],
        short=[
            ShortVersion(
                id=str(item.get("id", "")),
                context=_pair(item.get("context")),
                speakers=[str(s) for s in item.get("speakers", [])],
                keeps=[str(k) for k in item.get("keeps", [])],
                text=_pair(item.get("text")),
            )
            for item in data.get("short", [])
        ],
    )


def toml_hash(root: Path = LIVE_ROOT) -> str:
    return hashlib.sha256((Path(root) / SCRIPT_NAME).read_bytes()).hexdigest()


# --------------------------------------------------------------------------- medidas


def _tokens(text: str) -> list[str]:
    return text.split()


def words(text: str) -> int:
    return sum(1 for token in _tokens(text) if any(ch.isalnum() for ch in token))


def pauses(text: str) -> float:
    total = 0.0
    for token in _tokens(text):
        if token == "//":
            total += LONG_PAUSE
        elif token == "/":
            total += SHORT_PAUSE
    return total


def seconds(text: str, wpm: int) -> float:
    return words(text) / wpm * 60 + pauses(text)


def spoken(text: str) -> str:
    """El texto sin marcas de pausa, como se dice."""
    return " ".join(token for token in _tokens(text) if token not in ("/", "//"))


def routes(repo: Path) -> set[str]:
    source = (Path(repo) / "web/src/lib/router.ts").read_text("utf-8")
    match = _ROUTES.search(source)
    if not match:
        raise LivePitchError("no se encontró ROUTES en web/src/lib/router.ts")
    return set(re.findall(r"\"([^\"]+)\"", match.group(1)))


def _digits(value: str) -> str:
    return re.sub(r"\D", "", value)


def _numbers(text: str) -> list[str]:
    return [_digits(match) for match in _DIGITS.findall(text)]


def _normalized_source(text: str) -> str:
    return _SEPARATOR.sub("", text)


def _has_buzzword(text: str, lang: str) -> str | None:
    lowered = text.lower()
    for stem in BUZZWORDS[lang]:
        if re.search(rf"(?<!\w){re.escape(stem)}", lowered):
            return stem
    return None


def _mmss(value: float) -> str:
    whole = round(value)
    return f"{whole // 60}:{whole % 60:02d}"


# --------------------------------------------------------------------------- validación


def _langs(lang: str) -> tuple[str, ...]:
    return LANGS if lang == "all" else (lang,)


def _check_figures(
    script: PitchScript, block: Block, langs: tuple[str, ...], repo: Path, report: LiveReport
) -> None:
    allowed = {_digits(year) for year in script.allowed_years}
    known = {_digits(fig.value) for fig in block.figures}
    for lang in langs:
        for number in _numbers(spoken(block.text[lang])):
            if number not in known and number not in allowed:
                report.error("figure_missing", f"{number} ({lang}) sin figures", block.id)
    for fig in block.figures:
        source = Path(repo) / fig.source
        if not fig.source or not source.is_file():
            report.error("figure_source", f"no existe {fig.source!r}", block.id)
            continue
        text = _normalized_source(source.read_text("utf-8", errors="replace"))
        digits = _digits(fig.value)
        if not digits or not re.search(rf"(?<!\d){digits}(?!\d)", text):
            report.error("figure_source", f"{fig.value} no aparece en {fig.source}", block.id)


def _check_language(script: PitchScript, lang: str, report: LiveReport) -> None:
    texts = [spoken(block.text[lang]) for block in script.blocks]
    whole = " ".join(texts).lower()
    for phrase in DISCLOSURES[lang]:
        if phrase not in whole:
            report.error("disclosure", f"falta «{phrase}» ({lang})")
    for block in script.blocks:
        if block.path == "/planificacion" and SYNTHETIC[lang] not in block.text[lang].lower():
            report.error("disclosure", f"falta «{SYNTHETIC[lang]}» ({lang})", block.id)
    if texts and texts[0].lower().startswith(OPENINGS[lang]):
        report.error("opening", f"empieza hablando del equipo ({lang})", script.blocks[0].id)
    for block in script.blocks:
        stem = _has_buzzword(block.text[lang], lang)
        if stem:
            report.error("buzzword", f"«{stem}» ({lang})", block.id)
    for short in script.short:
        stem = _has_buzzword(short.text[lang], lang)
        if stem:
            report.error("buzzword", f"«{stem}» ({lang})", short.id)


def _check_structure(
    script: PitchScript, langs: tuple[str, ...], repo: Path, report: LiveReport
) -> None:
    known = routes(repo)
    speakers = [block.speaker for block in script.blocks]
    switches = sum(1 for a, b in itertools.pairwise(speakers) if a != b)
    if switches < MIN_SWITCHES:
        report.error("alternation", f"{switches} cambios de voz; mínimo {MIN_SWITCHES}")
    covered = {block.path for block in script.blocks}
    for route in REQUIRED_ROUTES:
        if route not in covered:
            report.error("coverage", f"ningún bloque muestra {route}")
    for block in script.blocks:
        if block.path not in known:
            report.error("route", f"{block.route} no está en ROUTES", block.id)
        if block.driver == block.speaker or block.driver not in script.presenters:
            report.error("driver", f"maneja {block.driver!r}, habla {block.speaker!r}", block.id)
        if block.speaker not in script.presenters:
            report.error("driver", f"presentador desconocido {block.speaker!r}", block.id)
        if langs == LANGS:
            for field_name in ("text", "action"):
                pair = getattr(block, field_name)
                if bool(pair["es"].strip()) != bool(pair["en"].strip()) or not pair["es"].strip():
                    report.error("parity", f"{field_name} sin los dos idiomas", block.id)
        _check_figures(script, block, langs, repo, report)
    agent_questions = [
        block
        for block in script.blocks
        if block.path == "/agente" and all(block.question[lang].strip() for lang in langs)
    ]
    if not agent_questions:
        report.error("question_missing", "ningún bloque en /agente con question")
    report.technical = sum(1 for block in script.blocks if block.technical["es"].strip())
    if not MIN_TECHNICAL <= report.technical <= MAX_TECHNICAL:
        report.error(
            "technical_count",
            f"{report.technical} tecnicismos; deben ser de {MIN_TECHNICAL} a {MAX_TECHNICAL}",
        )


def _check_render(root: Path, script: PitchScript, report: LiveReport) -> None:
    digest = toml_hash(root)
    expected = _header(script, digest)
    for name in RENDERED:
        path = Path(root) / name
        first = path.read_text("utf-8").splitlines()[0] if path.is_file() else ""
        if first != expected:
            report.error("stale_render", f"{name} no corresponde a guion.toml; correr live-render")


def validate(
    root: Path = LIVE_ROOT, repo: Path = Path("."), lang: str = "all", *, check_render: bool = True
) -> LiveReport:
    script = load(root)
    langs = _langs(lang)
    report = LiveReport(version=script.version)
    report.status = "aprobado" if script.approved_by and script.approved_on else "borrador"
    if report.status == "borrador":
        report.warn("unapproved", "falta approved_by y approved_on (FR-015)")

    starts = dict.fromkeys(langs, 0.0)
    for block in script.blocks:
        entry: dict[str, Any] = {
            "id": block.id,
            "start": {},
            "seconds": {},
            "speaker": block.speaker,
            "driver": block.driver,
            "route": block.route,
            "cuttable": block.cuttable,
        }
        for current in langs:
            duration = seconds(block.text[current], script.wpm[current]) + block.demo_s
            entry["start"][current] = round(starts[current], 2)
            entry["seconds"][current] = round(duration, 2)
            starts[current] += duration
            if duration > LONG_BLOCK_S:
                report.warn("long_block", f"{duration:.1f} s ({current})", block.id)
        for word in block.emphasis:
            if word.lower() not in block.text["es"].lower():
                report.warn("emphasis", f"«{word}» no está en el texto", block.id)
        report.blocks.append(entry)

    for current in langs:
        total = sum(b["seconds"][current] for b in report.blocks)
        report.seconds[current] = round(total, 2)
        report.words[current] = sum(words(b.text[current]) for b in script.blocks)
        if not script.min_seconds <= total <= script.max_seconds:
            report.error(
                "duration",
                f"{total:.1f} s ({current}); debe estar entre {script.min_seconds:g} y "
                f"{script.max_seconds:g}",
            )
        _check_language(script, current, report)

    for short in script.short:
        report.short[short.id] = {}
        for current in langs:
            if langs == LANGS and not short.text[current].strip():
                report.error("parity", f"versión {short.id} sin texto ({current})", short.id)
            duration = seconds(short.text[current], script.wpm[current])
            report.short[short.id][current] = round(duration, 2)
            if duration > short.limit:
                report.error(
                    "short_duration", f"{duration:.1f} s > {short.limit:g} ({current})", short.id
                )

    _check_structure(script, langs, repo, report)
    if check_render:
        _check_render(root, script, report)
    return report


# --------------------------------------------------------------------------- generación

LABELS = {
    "es": {
        "title": "Elevator pitch de Valer-IA",
        "lang": "Español",
        "summary": "Resumen",
        "block": "Bloque",
        "start": "Inicio",
        "length": "Duración",
        "speaks": "Habla",
        "drives": "Maneja la pantalla",
        "screen": "Pantalla",
        "action": "Acción en pantalla",
        "technical": "Tecnicismo",
        "figures": "Cifras",
        "cuttable": "Recortable",
        "yes": "sí",
        "no": "no",
        "question": "Pregunta de la demo",
        "mode": "modo",
        "total": "Total",
        "words": "palabras",
        "framework": "Marco",
        "hook": "Gancho",
        "star": "Momento S.T.A.R.",
        "pauses": "`/` pausa corta (0,5 s) · `//` pausa larga (1 s) · **negrita**: énfasis",
        "status": "Estado",
    },
    "en": {
        "title": "Valer-IA elevator pitch",
        "lang": "English",
        "summary": "Summary",
        "block": "Block",
        "start": "Start",
        "length": "Length",
        "speaks": "Speaks",
        "drives": "Drives the screen",
        "screen": "Screen",
        "action": "On screen",
        "technical": "Technical point",
        "figures": "Figures",
        "cuttable": "Can be cut",
        "yes": "yes",
        "no": "no",
        "question": "Demo question",
        "mode": "mode",
        "total": "Total",
        "words": "words",
        "framework": "Framework",
        "hook": "Hook",
        "star": "S.T.A.R. moment",
        "pauses": "`/` short pause (0.5 s) · `//` long pause (1 s) · **bold**: emphasis",
        "status": "Status",
    },
}


def _header(script: PitchScript, digest: str) -> str:
    return (
        f"<!-- generado por pml pitch live-render desde guion.toml v{script.version} "
        f"(sha256 {digest}) -->"
    )


def _emphasize(text: str, emphasis: list[str]) -> str:
    for word in emphasis:
        text = re.sub(rf"(?<!\w)({re.escape(word)})(?!\w)", r"**\1**", text, count=1, flags=re.I)
    return text


def _render_script(script: PitchScript, report: LiveReport, lang: str, header: str) -> str:
    t = LABELS[lang]
    status = report.status
    if script.approved_by:
        status += f" ({script.approved_by}, {script.approved_on})"
    lines = [
        header,
        "",
        f"# {t['title']} · {t['lang']}",
        "",
        f"v{script.version} · {t['total']}: {_mmss(report.seconds[lang])} · "
        f"{report.words[lang]} {t['words']} · {t['status']}: {status}",
        "",
        f"- **{t['framework']}**: {script.framework}",
        f"- **{t['hook']}**: {script.hook_type}",
        f"- **{t['star']}**: `{script.star_moment}`",
        f"- {t['pauses']}",
        "",
        f"## {t['summary']}",
        "",
        f"| # | {t['block']} | {t['start']} | {t['length']} | {t['speaks']} | {t['drives']} | "
        f"{t['screen']} |",
        "|--:|---|---|---|---|---|---|",
    ]
    for index, (block, entry) in enumerate(zip(script.blocks, report.blocks, strict=True), 1):
        lines.append(
            f"| {index} | {block.id} | {_mmss(entry['start'][lang])} | "
            f"{entry['seconds'][lang]:.0f} s | {script.first_name(block.speaker)} | "
            f"{script.first_name(block.driver)} | `{block.route}` |"
        )
    for index, (block, entry) in enumerate(zip(script.blocks, report.blocks, strict=True), 1):
        lines += [
            "",
            f"## {index}. {block.id} · {_mmss(entry['start'][lang])} · "
            f"{script.first_name(block.speaker)}",
            "",
            f"**{t['drives']}**: {script.first_name(block.driver)} · **{t['screen']}**: "
            f"`{block.route}`",
            "",
            f"**{t['action']}**: {block.action[lang]}",
            "",
            f"> {_emphasize(block.text[lang], block.emphasis if lang == 'es' else [])}",
        ]
        if block.question[lang]:
            lines += [
                "",
                f"**{t['question']}** ({t['mode']} {block.question_mode}): "
                f"«{block.question[lang]}»",
            ]
        if block.technical[lang]:
            lines += ["", f"**{t['technical']}**: {block.technical[lang]}"]
        if block.figures:
            figures = ", ".join(f"{fig.value} (`{fig.source}`)" for fig in block.figures)
            lines += ["", f"**{t['figures']}**: {figures}"]
        lines += ["", f"**{t['cuttable']}**: {t['yes'] if block.cuttable else t['no']}"]
    return "\n".join(lines) + "\n"


def _render_cards(script: PitchScript, report: LiveReport, header: str) -> str:
    lines = [header, "", "# Tarjetas de apoyo · Cue cards", ""]
    for key in script.presenters:
        name = script.presenters[key].get("name", key)
        lines += [f"## {name}", ""]
        for index, (block, entry) in enumerate(zip(script.blocks, report.blocks, strict=True), 1):
            start = _mmss(entry["start"].get("es", 0.0))
            if block.speaker == key:
                lines.append(f"### {index}. {block.id} · {start} · habla / speaks")
                for lang in LANGS:
                    ideas = block.card[lang]
                    if ideas:
                        lines.append(f"- **{lang.upper()}**: " + " · ".join(ideas))
                lines.append(
                    f"- Pantalla / screen: `{block.route}` "
                    f"(maneja {script.first_name(block.driver)})"
                )
                lines.append("")
            elif block.driver == key:
                lines.append(f"### {index}. {block.id} · {start} · maneja / drives")
                for lang in LANGS:
                    if block.action[lang]:
                        lines.append(f"- **{lang.upper()}**: {block.action[lang]}")
                if block.question["es"]:
                    lines.append(
                        f"- Escribe / type: «{block.question['es']}» · «{block.question['en']}»"
                    )
                lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def _render_short(script: PitchScript, report: LiveReport, header: str) -> str:
    lines = [header, "", "# Versiones cortas · Short versions", ""]
    for short in script.short:
        speakers = ", ".join(script.first_name(s) for s in short.speakers)
        lines += [
            f"## {short.id}",
            "",
            f"- **Cuándo / when**: {short.context['es']} · {short.context['en']}",
            f"- **Quién / who**: {speakers}",
            f"- **Resume los bloques / keeps**: {', '.join(short.keeps)}",
            "",
        ]
        for lang in LANGS:
            if short.text[lang]:
                duration = report.short.get(short.id, {}).get(lang, 0.0)
                lines += [
                    f"**{lang.upper()}** (~{duration:.0f} s)",
                    "",
                    f"> {short.text[lang]}",
                    "",
                ]
    return "\n".join(lines).rstrip() + "\n"


def render(root: Path = LIVE_ROOT, repo: Path = Path("."), lang: str = "all") -> list[Path]:
    report = validate(root, repo, lang, check_render=False)
    if not report.ok:
        details = "; ".join(f"{e['rule']} {e['block']}: {e['detail']}" for e in report.errors)
        raise LivePitchError(f"el guion tiene errores: {details}")
    script = load(root)
    header = _header(script, toml_hash(root))
    # Con --lang es, el inglés se calcula igual para que los Markdown queden completos.
    full = validate(root, repo, "all", check_render=False) if lang != "all" else report
    for current in LANGS:
        full.seconds.setdefault(current, 0.0)
        full.words.setdefault(current, 0)
    outputs = {
        "guion.es.md": _render_script(script, full, "es", header),
        "guion.en.md": _render_script(script, full, "en", header),
        "tarjetas.md": _render_cards(script, full, header),
        "versiones-cortas.md": _render_short(script, full, header),
    }
    written = []
    for name, content in outputs.items():
        path = Path(root) / name
        path.write_text(content, "utf-8", newline="\n")
        written.append(path)
    return written
