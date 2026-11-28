"""Idioma del servidor (spec 039): resolución y catálogo de textos fijos."""

from __future__ import annotations

import logging
from pathlib import Path

import pytest

from proyecto_modelos_lenguaje import i18n


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("en", "en"),
        ("EN", "en"),
        (" en ", "en"),
        ("es", "es"),
        ("fr", "es"),
        ("", "es"),
        (None, "es"),
    ],
)
def test_resolve_language(value: object, expected: str) -> None:
    assert i18n.resolve_language(value) == expected


@pytest.fixture()
def catalog(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    path = tmp_path / "server.en.toml"
    path.write_text('saludo = "Hi, {name}"\nsimple = "Sources"\n', encoding="utf-8")
    monkeypatch.setattr(i18n, "CATALOG", path)
    return path


def test_spanish_is_the_text_received(catalog: Path) -> None:
    assert i18n.text("simple", "es", "Fuentes") == "Fuentes"
    assert i18n.text("simple", None, "Fuentes") == "Fuentes"


def test_english_from_catalog_with_values(catalog: Path) -> None:
    assert i18n.text("simple", "en", "Fuentes") == "Sources"
    assert i18n.text("saludo", "en", "Hola, {name}", name="Ana") == "Hi, Ana"
    assert i18n.text("saludo", "es", "Hola, {name}", name="Ana") == "Hola, Ana"


def test_missing_key_falls_back_to_spanish_and_logs(
    catalog: Path, caplog: pytest.LogCaptureFixture
) -> None:
    with caplog.at_level(logging.WARNING):
        assert i18n.text("no_existe", "en", "Texto en español") == "Texto en español"
    assert "no_existe" in caplog.text


def test_repository_catalog_is_valid_toml() -> None:
    assert isinstance(i18n.load_catalog(), dict)
