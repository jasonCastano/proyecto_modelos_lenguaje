"""Versión en inglés del video pitch (spec 039, T034; contracts/pitch-en.md).

Sin red, sin voz ni reconocedor reales y sin ffmpeg: el guion en inglés se escribe junto al español
del proyecto de prueba de ``test_pitch`` y los comandos de ffmpeg se capturan.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from proyecto_modelos_lenguaje import pitch, pitch_graphics
from proyecto_modelos_lenguaje.pitch_sync import Word
from tests.unit.test_pitch import (
    FakeVoice,
    _probe,
    project,  # noqa: F401 - fixture
    write_register,
    write_script,
)
from tests.unit.test_pitch_sync import write_wav

EN_BLOCKS = {
    "gancho": "Manuelita began in 1864 as a sugarcane mill. Valer-IA helps you get to know it.",
    "problema": "Its information is spread across reports and pages of four platforms.",
    "solucion": "Valer-IA brings that public information together in one agent for five audiences.",
    "diferencia": "It cites every source, calculates figures in code and asks for a yes first.",
    "uso": (
        "Choose your profile, ask your question and check the sources. If you plan, use synthetic "
        "data."
    ),
    "accion": "Knowing Manuelita is no longer searching: it is asking. Go and ask today.",
}
EN_DEFAULTS = {
    "gancho": {"claims": ["unit_1864"]},
    "problema": {"claims": ["unit_plataformas"]},
    "uso": {"synthetic": True},
}


def _toml(header: str, values: dict) -> str:
    lines = [header]
    for key, value in values.items():
        if isinstance(value, bool):
            lines.append(f"{key} = {'true' if value else 'false'}")
        else:
            lines.append(f"{key} = {json.dumps(value, ensure_ascii=False)}")
    return "\n".join(lines) + "\n"


def write_en_script(
    root: Path,
    overrides: dict[str, dict] | None = None,
    cues: dict[str, list[dict]] | None = None,
    **head: object,
) -> None:
    overrides = overrides or {}
    cues = cues or {}
    header = {"version": "1.0.0", "language": "en", "max_seconds": 57, "pause_s": 0.5, **head}
    text = "".join(f"{k} = {json.dumps(v)}\n" for k, v in header.items())
    for block_id, narration in EN_BLOCKS.items():
        extra = {**EN_DEFAULTS.get(block_id, {}), **overrides.get(block_id, {})}
        narration = extra.pop("narration", narration)
        text += "\n" + _toml("[[block]]", {"id": block_id, "narration": narration, **extra})
        for cue in cues.get(block_id, []):
            text += _toml("[[block.cue]]", cue)
    (root / "guion.en.toml").write_text(text, encoding="utf-8")


def write_svg(root: Path, name: str) -> None:
    path = root / "graficos" / f"{name}.svg"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>', "utf-8")


def validate_en(project: dict[str, Path]) -> pitch.ValidationReport:  # noqa: F811
    return pitch.validate(
        project["root"], gold_dir=project["gold"], reference=project["reference"], lang="en"
    )


def errors_en(project: dict[str, Path]) -> str:  # noqa: F811
    return " ".join(validate_en(project).errors)


# --------------------------------------------------------------------------- rutas y carga


def test_language_paths_follow_the_data_model() -> None:
    es, en = pitch.lang_paths("es"), pitch.lang_paths("en")
    assert (es.script, es.narration, es.sync, es.draft) == (
        "guion.toml",
        "narracion",
        "sincronia.json",
        "borrador",
    )
    assert (es.video, es.captions, es.poster, es.transcript) == (
        "pitch-valeria.mp4",
        "pitch-valeria.es.vtt",
        "pitch-valeria.webp",
        "transcripcion.md",
    )
    assert (en.script, en.narration, en.sync, en.draft) == (
        "guion.en.toml",
        "narracion/en",
        "sincronia.en.json",
        "borrador/en",
    )
    assert (en.video, en.captions, en.poster, en.transcript) == (
        "pitch-valeria.en.mp4",
        "pitch-valeria.en.vtt",
        "pitch-valeria.en.webp",
        "transcripcion.en.md",
    )
    with pytest.raises(pitch.PitchError, match="Idioma no soportado"):
        pitch.lang_paths("fr")


def test_load_script_reads_the_english_file(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"])
    script = pitch.load_script(project["root"], lang="en")
    assert script.language == "en" and script.version == "1.0.0"
    assert script.block("gancho").narration.startswith("Manuelita began in 1864")
    assert pitch.load_script(project["root"]).language == "es"


# --------------------------------------------------------------------------- validación


def test_matching_english_script_is_valid(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"])
    report = validate_en(project)
    assert report.ok, report.errors


def test_missing_english_script_is_an_error(project: dict[str, Path]) -> None:  # noqa: F811
    assert "Falta el guion guion.en.toml" in errors_en(project)


def test_spanish_validation_ignores_the_english_script(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"], language="es")
    report = pitch.validate(
        project["root"], gold_dir=project["gold"], reference=project["reference"]
    )
    assert report.ok, report.errors


def test_english_script_must_declare_english(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"], language="es")
    assert 'debe estar en inglés (language = "en")' in errors_en(project)


def test_english_planning_requires_synthetic_data(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(
        project["root"],
        {"uso": {"narration": "Choose your profile, ask and check the sources. Plan with care."}},
    )
    assert "debe decir «synthetic data»" in errors_en(project)


def test_plant_team_is_not_planning(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(
        project["root"],
        {"solucion": {"narration": "Valer-IA serves visitors, customers and the plant team."}},
    )
    assert validate_en(project).ok


def test_english_use_block_names_the_four_steps(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(
        project["root"],
        {"uso": {"narration": "Choose your profile and look around, with synthetic data."}},
    )
    message = errors_en(project)
    assert "falta: question, sources, planning" in message


def test_english_numbers_need_a_source(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(
        project["root"], {"gancho": {"narration": "Manuelita began in 1870. Valer-IA helps."}}
    )
    assert "La cifra 1870 del bloque gancho no tiene fuente" in errors_en(project)


def test_english_script_must_cite_the_same_units(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"], {"problema": {"claims": []}})
    assert "el bloque problema debe citar las mismas unidades" in errors_en(project)


SPANISH_CUES = {
    "uso": [
        {"id": "uso.a", "word": "perfil", "kind": "grafico", "graphic": "perfil-cliente"},
        {"id": "uso.b", "word": "fuentes", "kind": "grafico", "graphic": "icono-cita"},
    ]
}


def _en_cues(first: str = "en/perfil-cliente", second: str = "icono-cita") -> dict:
    return {
        "uso": [
            {"id": "uso.a", "word": "profile", "kind": "grafico", "graphic": first},
            {"id": "uso.b", "word": "sources", "kind": "grafico", "graphic": second},
        ]
    }


@pytest.fixture
def with_cards(project: dict[str, Path]) -> dict[str, Path]:  # noqa: F811
    for name in ("perfil-cliente", "icono-cita", "en/perfil-cliente"):
        write_svg(project["root"], name)
    write_script(project["root"], cues=SPANISH_CUES)
    return project


def test_same_moments_with_english_cards_are_valid(with_cards: dict[str, Path]) -> None:
    write_en_script(with_cards["root"], cues=_en_cues())
    report = validate_en(with_cards)
    assert report.ok, report.errors
    assert report.cues == 2  # los momentos del español; el inglés no duplica la cuenta


def test_english_must_use_its_own_profile_card(with_cards: dict[str, Path]) -> None:
    write_en_script(with_cards["root"], cues=_en_cues(first="perfil-cliente"))
    assert "usa graficos/en/perfil-cliente.svg" in errors_en(with_cards)


def test_icons_without_text_are_shared(with_cards: dict[str, Path]) -> None:
    write_en_script(with_cards["root"], cues=_en_cues(second="icono-cita"))
    assert validate_en(with_cards).ok


def test_english_moments_must_match_the_spanish(with_cards: dict[str, Path]) -> None:
    cues = _en_cues()
    cues["uso"] = cues["uso"][:1]
    write_en_script(with_cards["root"], cues=cues)
    assert "el bloque uso debe tener los mismos momentos" in errors_en(with_cards)


def test_english_word_must_be_in_the_english_narration(with_cards: dict[str, Path]) -> None:
    cues = _en_cues()
    cues["uso"][0]["word"] = "perfil"
    write_en_script(with_cards["root"], cues=cues)
    assert "[en] uso/uso.a: la palabra 'perfil' no está en la narración" in errors_en(with_cards)


def test_cli_validate_accepts_lang(
    project: dict[str, Path],  # noqa: F811
    capsys: pytest.CaptureFixture[str],
) -> None:
    from proyecto_modelos_lenguaje import cli

    write_en_script(project["root"])
    argv = ["pitch", "validate", "--root", str(project["root"]), "--gold", str(project["gold"])]
    argv += ["--reference", str(project["reference"]), "--lang", "en", "--json"]
    assert cli.main(argv) == 0
    assert json.loads(capsys.readouterr().out)["ok"] is True


# --------------------------------------------------------------------------- narración y sincronía


def test_narrate_english_writes_to_its_own_folder(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"])
    voice = FakeVoice(6.0)
    pitch.narrate(project["root"], engine=voice, lang="en")
    files = sorted((project["root"] / "narracion" / "en").glob("bloque-*.wav"))
    assert [f.name for f in files] == [f"bloque-0{i}.wav" for i in range(1, 7)]
    assert voice.texts[0].startswith("Manuelita began in 1864")
    assert not list((project["root"] / "narracion").glob("bloque-*.wav"))  # el español no cambia


def test_narrate_english_uses_the_english_voice(
    project: dict[str, Path],  # noqa: F811
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from proyecto_modelos_lenguaje.voice import engine

    write_en_script(project["root"])
    seen: list[tuple[str, str]] = []

    class Service:
        def __init__(self, config) -> None:
            seen.append((config.language, config.voice))
            self.inner = FakeVoice(6.0)

        def synthesize(self, text: str, voice: str | None = None):
            return self.inner.synthesize(text, voice)

    monkeypatch.setattr(engine, "VoiceService", Service)
    pitch.narrate(project["root"], lang="en")
    assert seen == [("en", "Harper")]


def _en_transcriber(path: Path) -> list[Word]:
    script = pitch.load_script(path.parent.parent.parent, lang="en")
    index = int(path.stem[-2:]) - 1
    return [
        Word(w, i * 0.5, i * 0.5 + 0.4)
        for i, w in enumerate(script.blocks[index].narration.split())
    ]


def test_align_english_writes_its_own_sync_file(with_cards: dict[str, Path]) -> None:
    root = with_cards["root"]
    write_en_script(root, cues=_en_cues())
    for i in range(1, 7):
        write_wav(root / "narracion" / "en" / f"bloque-{i:02d}.wav", 6.0)
    result = pitch.align(root, transcriber=_en_transcriber, lang="en")
    assert result["cues"] == 2 and result["missing"] == []
    data = json.loads((root / "sincronia.en.json").read_text(encoding="utf-8"))
    assert data["script_version"] == "1.0.0"
    assert data["blocks"]["uso"]["cues"] == {"uso.a": 1.0, "uso.b": 4.5}
    assert not (root / "sincronia.json").exists()


# --------------------------------------------------------------------------- gráficos y montaje


def test_graphics_include_the_language_folders(tmp_path: Path) -> None:
    write_svg(tmp_path, "perfil-cliente")
    write_svg(tmp_path, "en/perfil-cliente")
    names: list[Path] = []

    def fake(text: str, target: Path) -> None:
        names.append(target)
        target.write_bytes(b"\x89PNG fake")

    result = pitch_graphics.render_svgs(tmp_path, rasterizer=fake)
    assert result["rendered"] == ["en/perfil-cliente", "perfil-cliente"]
    assert pitch_graphics.png_path(tmp_path, "en/perfil-cliente").is_file()
    assert pitch_graphics.png_path(tmp_path, "en/perfil-cliente").parent.name == "en"
    again = pitch_graphics.render_svgs(tmp_path, rasterizer=fake)
    assert again == {"rendered": [], "up_to_date": ["en/perfil-cliente", "perfil-cliente"]}


def test_assemble_english_reuses_the_shots_and_uses_english_cards(
    with_cards: dict[str, Path], monkeypatch: pytest.MonkeyPatch
) -> None:
    root = with_cards["root"]
    write_en_script(root, cues=_en_cues())
    for i in range(1, 7):
        write_wav(root / "narracion" / "en" / f"bloque-{i:02d}.wav", 6.0)
    pitch.align(root, transcriber=_en_transcriber, lang="en")
    for name in ("en/perfil-cliente", "icono-cita"):
        png = pitch_graphics.png_path(root, name)
        png.parent.mkdir(parents=True, exist_ok=True)
        png.write_bytes(b"\x89PNG fake")
    shots = {}
    for i in range(1, 7):
        clip = root / "clips" / f"plano-0{i}.mp4"
        clip.parent.mkdir(exist_ok=True)
        clip.write_bytes(b"clip")
        change = {"id": f"plano-0{i}", "status": "aprobada", "clip": f"clips/plano-0{i}.mp4"}
        if i == 1:
            change["look"] = {"style": "sepia-suave", "sweep_s": 0.5}
        shots[f"escena-0{i}"] = [change]
    write_register(root, shots)

    commands: list[list[str]] = []
    monkeypatch.setattr(pitch, "_require_valid", lambda *a, **k: None)
    monkeypatch.setattr(pitch, "_tool", lambda name: name)
    monkeypatch.setattr(pitch, "_run", lambda command, cwd=None: commands.append(list(command)))
    monkeypatch.setattr(pitch, "_duration", lambda path: 6.5)
    monkeypatch.setattr(pitch, "_has_audio", lambda path: False)

    result = pitch.assemble(root, lang="en", limits=(0.7, 1.25))
    draft = root / "borrador" / "en"
    assert Path(result["video"]) == (draft / "pitch-valeria.en.mp4").resolve()
    assert Path(result["captions"]).name == "pitch-valeria.en.vtt"
    assert Path(result["poster"]).name == "pitch-valeria.en.webp"
    assert result["language"] == "en" and result["script_version"] == "1.0.0"
    montage = command = " ".join(commands[0])
    assert str(pitch_graphics.png_path(root, "en/perfil-cliente")) in command
    assert str(pitch_graphics.png_path(root, "perfil-cliente")) not in command
    assert "colorchannelmixer" in command  # el look sepia del plano 01a sigue
    for i in range(1, 7):
        assert str((root / "narracion" / "en" / f"bloque-0{i}.wav").resolve()) in montage
    captions = (draft / "pitch-valeria.en.vtt").read_text(encoding="utf-8")
    assert "Manuelita began in 1864" in captions
    assert not (root / "borrador" / "pitch-valeria.mp4").exists()


def test_check_english_uses_its_captions(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    video = tmp_path / "pitch-valeria.en.mp4"
    video.write_bytes(b"0")
    (tmp_path / "pitch-valeria.en.vtt").write_text(
        "WEBVTT\n\n00:00:00.000 --> 00:00:57.000\nhi\n", encoding="utf-8"
    )
    monkeypatch.setattr(pitch, "ffprobe", lambda path: _probe(57.0))
    assert pitch.check(video, lang="en")["checks"]["captions"]["ok"] is True
    assert pitch.check(video)["checks"]["captions"]["ok"] is False


# --------------------------------------------------------------------------- publicación y web


def test_web_data_lists_only_published_languages(project: dict[str, Path], tmp_path: Path) -> None:  # noqa: F811
    root = project["root"]
    write_en_script(root)
    media = tmp_path / "media"
    media.mkdir()
    target = tmp_path / "pitch.ts"
    assert pitch.published_languages(root, media) == ["es"]
    pitch.write_web_data(root, target, media_dir=media)
    text = target.read_text(encoding="utf-8")
    assert "export const PITCH_VERSIONS" in text and "  en: {" not in text
    (media / "pitch-valeria.en.mp4").write_bytes(b"0")
    assert pitch.published_languages(root, media) == ["es", "en"]
    pitch.write_web_data(root, target, media_dir=media)
    text = target.read_text(encoding="utf-8")
    assert '  en: {\n    src: "/media/pitch-valeria.en.mp4"' in text
    assert 'captions: "/media/pitch-valeria.en.vtt"' in text
    assert pitch.DISCLAIMER_EN in text and "Manuelita began in 1864" in text
    assert 'export const PITCH_SCRIPT_VERSION = "1.2.0"' in text  # el español sigue igual


def test_english_transcript_is_in_english(project: dict[str, Path]) -> None:  # noqa: F811
    write_en_script(project["root"])
    text = pitch.render_transcript(pitch.load_script(project["root"], lang="en"))
    assert text.startswith("# Valer-IA pitch video transcript")
    assert pitch.DISCLAIMER_EN in text and "Video generado" not in text


# --------------------------------------------------------------------------- datos del repositorio


def test_repository_english_script_matches_the_spanish() -> None:
    """``video/pitch/guion.en.toml`` tiene los bloques, fuentes y momentos del español."""
    root = pitch.PITCH_ROOT
    spanish = pitch.load_script(root)
    english = pitch.load_script(root, lang="en")
    report = pitch.ValidationReport()
    pitch._validate_parity(root, spanish, english, pitch.lang_paths("en"), report)
    assert report.errors == []
    assert [b.id for b in english.blocks] == list(pitch.BLOCK_ORDER)
    for block in english.blocks:
        for cue in block.cues:
            if cue.graphic:
                assert (root / "graficos" / f"{cue.graphic}.svg").is_file(), cue.graphic
