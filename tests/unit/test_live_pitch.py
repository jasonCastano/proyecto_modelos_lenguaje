"""Pitch en vivo de Valer-IA (spec 040): validador y generador del guion bilingüe."""

from __future__ import annotations

import itertools
import json
import textwrap
from pathlib import Path

import pytest

from proyecto_modelos_lenguaje import live_pitch
from proyecto_modelos_lenguaje.cli import main

ROUTER = 'export const ROUTES: readonly Route[] = ["/", "/agente", "/planificacion"];\n'

HEADER = """\
version = "1.0.0"
min_seconds = 5
max_seconds = 60
framework = "Strategic Narrative + Sparkline"
hook_type = "Contrast"
star_moment = "demo"
allowed_years = ["1864"]
approved_by = "{approved_by}"
approved_on = "{approved_on}"

[wpm]
es = 120
en = 120

[presenters.jason]
name = "Jason Alejandro Castaño"
role = {{ es = "Datos", en = "Data" }}

[presenters.roberto]
name = "Roberto José Guerrero"
role = {{ es = "Historia", en = "Story" }}
"""


def _block(
    bid: str,
    speaker: str,
    driver: str,
    route: str,
    es: str,
    en: str,
    *,
    technical: bool = False,
    question: bool = False,
    figures: str = "",
    emphasis: str = "[]",
    demo_s: float = 0,
) -> str:
    extra = ""
    if technical:
        extra += 'technical = { es = "Tecnicismo simple", en = "Plain technical point" }\n'
    if question:
        extra += 'question = { es = "¿Qué es BONSUCRO?", en = "What is BONSUCRO?" }\n'
        extra += 'question_mode = "demo"\n'
    return (
        f"""
[[block]]
id = "{bid}"
beat = "{bid}"
speaker = "{speaker}"
driver = "{driver}"
route = "{route}"
action = {{ es = "Acción", en = "Action" }}
text = {{ es = "{es}", en = "{en}" }}
emphasis = {emphasis}
demo_s = {demo_s}
cuttable = false
card = {{ es = ["idea"], en = ["idea"] }}
"""
        + extra
        + figures
    )


FIG_557 = '\n[[block.figures]]\nvalue = "557"\nsource = "README.md"\n'

SHORTS = """
[[short]]
id = "10s"
context = { es = "Pasillo", en = "Hallway" }
speakers = ["roberto"]
keeps = ["gancho"]
text = { es = "Valer-IA responde con la fuente.", en = "Valer-IA answers with the source." }

[[short]]
id = "60s"
context = { es = "Jurado", en = "Jury" }
speakers = ["roberto", "jason"]
keeps = ["gancho", "demo"]
text = { es = "Una versión corta.", en = "A short version." }
"""


def _blocks(**over: str) -> list[str]:
    es_gancho = over.get(
        "es_gancho",
        "Desde 1864 hay información pública / y un cliente no la encuentra. "
        "Valer-IA es una asistente con IA de un proyecto académico; no es un canal oficial.",
    )
    en_gancho = over.get(
        "en_gancho",
        "Since 1864 there is public information / and a client cannot find it. "
        "Valer-IA is an AI assistant from an academic project; not an official channel.",
    )
    return [
        _block("gancho", "roberto", "jason", "/", es_gancho, en_gancho),
        _block(
            "demo",
            "jason",
            "roberto",
            over.get("demo_route", "/agente?vista=tecnica"),
            over.get("es_demo", "Busca en 557 fuentes // por significado."),
            over.get("en_demo", "It searches 557 sources // by meaning."),
            technical=True,
            question=over.get("question", "yes") == "yes",
            figures=over.get("demo_figures", FIG_557),
        ),
        _block(
            "plan",
            over.get("plan_speaker", "roberto"),
            "jason",
            "/planificacion",
            over.get("es_plan", "Con datos sintéticos, un optimizador reparte la caña."),
            over.get("en_plan", "With synthetic data, an optimizer splits the cane."),
            technical=True,
        ),
        _block(
            "cierre",
            "jason",
            "roberto",
            "/",
            over.get("es_cierre", "Escríbanle hoy."),
            over.get("en_cierre", "Write to her today."),
        ),
    ]


def make_repo(
    tmp_path: Path,
    *,
    blocks: list[str] | None = None,
    shorts: str = SHORTS,
    approved_by: str = "",
    approved_on: str = "",
    header: str | None = None,
) -> tuple[Path, Path]:
    repo = tmp_path / "repo"
    (repo / "web/src/lib").mkdir(parents=True)
    (repo / "web/src/lib/router.ts").write_text(ROUTER, "utf-8")
    (repo / "README.md").write_text("Artefactos activos | 557 |\n", "utf-8")
    root = repo / "docs/elevator-pitch"
    root.mkdir(parents=True)
    head = header or HEADER.format(approved_by=approved_by, approved_on=approved_on)
    body = "".join(blocks if blocks is not None else _blocks()) + shorts
    (root / "guion.toml").write_text(textwrap.dedent(head) + body, "utf-8")
    return root, repo


def rules(report: live_pitch.LiveReport) -> set[str]:
    return {error["rule"] for error in report.errors}


# ----------------------------------------------------------------- T003: carga y duración


def test_load_reads_every_field(tmp_path: Path) -> None:
    root, _ = make_repo(tmp_path)
    script = live_pitch.load(root)
    assert script.version == "1.0.0"
    assert script.wpm == {"es": 120, "en": 120}
    assert script.presenters["jason"]["name"] == "Jason Alejandro Castaño"
    assert [b.id for b in script.blocks] == ["gancho", "demo", "plan", "cierre"]
    demo = script.blocks[1]
    assert demo.speaker == "jason" and demo.driver == "roberto"
    assert demo.figures[0].value == "557" and demo.figures[0].source == "README.md"
    assert demo.question["es"] == "¿Qué es BONSUCRO?" and demo.question_mode == "demo"
    assert demo.technical["en"] == "Plain technical point"
    assert [s.id for s in script.short] == ["10s", "60s"]


def test_load_unreadable_toml_raises(tmp_path: Path) -> None:
    root = tmp_path / "pitch"
    root.mkdir()
    (root / "guion.toml").write_text("version = [", "utf-8")
    with pytest.raises(live_pitch.LivePitchError):
        live_pitch.load(root)


def test_seconds_counts_words_and_pauses() -> None:
    # 6 palabras a 120 ppm = 3 s; una pausa corta (0,5) y una larga (1) = 4,5 s
    assert live_pitch.words("Uno dos / tres cuatro // cinco seis.") == 6
    assert live_pitch.seconds("Uno dos / tres cuatro // cinco seis.", 120) == pytest.approx(4.5)


def test_validate_ok_and_block_starts(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path)
    live_pitch.render(root, repo)
    report = live_pitch.validate(root, repo)
    assert report.ok, report.errors
    blocks = report.blocks
    for previous, current in itertools.pairwise(blocks):
        expected = previous["start"]["es"] + previous["seconds"]["es"]
        assert current["start"]["es"] == pytest.approx(expected)
    total = sum(b["seconds"]["es"] for b in blocks)
    assert report.seconds["es"] == pytest.approx(total)
    assert report.technical == 2
    payload = report.to_dict()
    assert payload["ok"] is True and payload["status"] == "borrador"
    json.dumps(payload)


def test_demo_seconds_add_to_duration(tmp_path: Path) -> None:
    blocks = _blocks()
    blocks[3] = _block("cierre", "jason", "roberto", "/", "Hola.", "Hi.", demo_s=2)
    root, repo = make_repo(tmp_path, blocks=blocks)
    report = live_pitch.validate(root, repo)
    cierre = report.blocks[3]
    assert cierre["seconds"]["es"] == pytest.approx(0.5 + 2)


# ----------------------------------------------------------------- T004: una regla por error


@pytest.mark.parametrize(
    ("kwargs", "rule"),
    [
        ({"es_cierre": " ".join(["palabra"] * 200)}, "duration"),
        ({"en_cierre": ""}, "parity"),
        ({"demo_route": "/inexistente"}, "route"),
        ({"es_plan": "Un plan revolucionario con datos sintéticos."}, "buzzword"),
        ({"en_plan": "A disruptive optimizer with synthetic data."}, "buzzword"),
        ({"es_demo": "Busca en 558 fuentes."}, "figure_missing"),
        (
            {"demo_figures": '\n[[block.figures]]\nvalue = "999"\nsource = "README.md"\n'},
            "figure_source",
        ),
        (
            {"demo_figures": '\n[[block.figures]]\nvalue = "557"\nsource = "NOPE.md"\n'},
            "figure_source",
        ),
        ({"es_plan": "Un optimizador reparte la caña."}, "disclosure"),
        ({"en_gancho": "Since 1864 there is public information. Write to her."}, "disclosure"),
        ({"es_gancho": "Somos un equipo; proyecto académico, no es un canal oficial."}, "opening"),
        ({"en_gancho": "We are a team; academic project, not an official channel."}, "opening"),
        ({"question": "no"}, "question_missing"),
    ],
)
def test_each_rule_fails(tmp_path: Path, kwargs: dict[str, str], rule: str) -> None:
    root, repo = make_repo(tmp_path, blocks=_blocks(**kwargs))
    report = live_pitch.validate(root, repo)
    assert rule in rules(report), report.errors
    assert not report.ok


def test_driver_must_differ_from_speaker(tmp_path: Path) -> None:
    blocks = _blocks()
    blocks[3] = _block("cierre", "jason", "jason", "/", "Hola.", "Hi.")
    root, repo = make_repo(tmp_path, blocks=blocks)
    assert "driver" in rules(live_pitch.validate(root, repo))


def test_speakers_must_alternate(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path, blocks=_blocks(plan_speaker="jason"))
    # roberto, jason, jason, jason: un solo cambio
    blocks = _blocks(plan_speaker="jason")
    blocks[3] = _block("cierre", "jason", "roberto", "/", "Escríbanle hoy.", "Write to her today.")
    root, repo = make_repo(tmp_path / "b", blocks=blocks)
    assert "alternation" in rules(live_pitch.validate(root, repo))


def test_technical_count_bounds(tmp_path: Path) -> None:
    blocks = _blocks()
    blocks[2] = _block(
        "plan",
        "roberto",
        "jason",
        "/planificacion",
        "Con datos sintéticos, un optimizador reparte la caña.",
        "With synthetic data, an optimizer splits the cane.",
    )
    root, repo = make_repo(tmp_path, blocks=blocks)
    assert "technical_count" in rules(live_pitch.validate(root, repo))


def test_coverage_requires_home_agent_and_planning(tmp_path: Path) -> None:
    blocks = _blocks()
    blocks[0] = _block(
        "gancho",
        "roberto",
        "jason",
        "/agente",
        "Valer-IA es de un proyecto académico; no es un canal oficial.",
        "Valer-IA is an academic project; not an official channel.",
    )
    blocks[3] = _block("cierre", "jason", "roberto", "/agente", "Hola.", "Hi.")
    root, repo = make_repo(tmp_path, blocks=blocks)
    assert "coverage" in rules(live_pitch.validate(root, repo))


def test_short_version_too_long(tmp_path: Path) -> None:
    long_text = " ".join(["palabra"] * 40)  # 20 s a 120 ppm
    shorts = SHORTS.replace("Valer-IA responde con la fuente.", long_text)
    root, repo = make_repo(tmp_path, shorts=shorts)
    assert "short_duration" in rules(live_pitch.validate(root, repo))


def test_stale_render_detected(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path)
    assert "stale_render" in rules(live_pitch.validate(root, repo))  # nunca generado
    live_pitch.render(root, repo)
    assert live_pitch.validate(root, repo).ok
    toml = root / "guion.toml"
    toml.write_text(toml.read_text("utf-8").replace("Escríbanle hoy.", "Escríbanle ya."), "utf-8")
    assert "stale_render" in rules(live_pitch.validate(root, repo))


# ----------------------------------------------------------------- T005: idioma, render, estado


def test_lang_es_ignores_missing_english(tmp_path: Path) -> None:
    blocks = _blocks(en_gancho="", en_demo="", en_plan="", en_cierre="")
    root, repo = make_repo(tmp_path, blocks=blocks)
    live_pitch.render(root, repo, lang="es")
    assert live_pitch.validate(root, repo, lang="es").ok
    assert "parity" in rules(live_pitch.validate(root, repo))


def test_render_writes_four_files_with_hash(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path)
    written = live_pitch.render(root, repo)
    names = sorted(p.name for p in written)
    assert names == ["guion.en.md", "guion.es.md", "tarjetas.md", "versiones-cortas.md"]
    digest = live_pitch.toml_hash(root)
    for path in written:
        first = path.read_text("utf-8").splitlines()[0]
        assert first == (
            f"<!-- generado por pml pitch live-render desde guion.toml v1.0.0 (sha256 {digest}) -->"
        )
    es = (root / "guion.es.md").read_text("utf-8")
    assert "Busca en 557 fuentes" in es and "README.md" in es


def test_render_refuses_on_errors(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path, blocks=_blocks(demo_route="/nope"))
    with pytest.raises(live_pitch.LivePitchError):
        live_pitch.render(root, repo)
    assert not (root / "guion.es.md").exists()


def test_status_and_warnings(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path)
    live_pitch.render(root, repo)
    report = live_pitch.validate(root, repo)
    assert report.status == "borrador"
    assert any(w["rule"] == "unapproved" for w in report.warnings)

    approved, repo2 = make_repo(
        tmp_path / "ok", approved_by="Roberto José Guerrero", approved_on="2026-11-28"
    )
    live_pitch.render(approved, repo2)
    report = live_pitch.validate(approved, repo2)
    assert report.status == "aprobado"
    assert not any(w["rule"] == "unapproved" for w in report.warnings)


def test_warnings_long_block_and_missing_emphasis(tmp_path: Path) -> None:
    long_es = "Con datos sintéticos " + " ".join(["palabra"] * 60)  # > 25 s
    long_en = "With synthetic data " + " ".join(["word"] * 60)
    blocks = _blocks(es_plan=long_es, en_plan=long_en)
    blocks[3] = _block(
        "cierre",
        "jason",
        "roberto",
        "/",
        "Escríbanle hoy.",
        "Write to her today.",
        emphasis='["inexistente"]',
    )
    root, repo = make_repo(tmp_path, blocks=blocks)
    warnings = {w["rule"] for w in live_pitch.validate(root, repo).warnings}
    assert {"long_block", "emphasis"} <= warnings


def test_cli_validate_and_render(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    root, repo = make_repo(tmp_path)
    args = ["pitch", "live-render", "--root", str(root), "--repo", str(repo)]
    assert main(args) == 0
    capsys.readouterr()
    args = ["pitch", "live-validate", "--root", str(root), "--repo", str(repo), "--json"]
    assert main(args) == 0
    payload = json.loads(capsys.readouterr().out)
    assert payload["ok"] is True and payload["errors"] == []


def test_cli_exit_codes(tmp_path: Path) -> None:
    root, repo = make_repo(tmp_path, blocks=_blocks(demo_route="/nope"))
    assert main(["pitch", "live-validate", "--root", str(root), "--repo", str(repo)]) == 1
    (root / "guion.toml").write_text("version = [", "utf-8")
    assert main(["pitch", "live-validate", "--root", str(root), "--repo", str(repo)]) == 2
