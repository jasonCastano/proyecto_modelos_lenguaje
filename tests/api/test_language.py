"""Idioma en la API (spec 039, contracts/api-language.md): chat, bienvenida y enlace de WhatsApp.

Modo demo, sin red ni clave. Sin idioma, todo responde como antes; con ``en``, en inglés, con las
mismas citas. Los textos del servidor de Evidencia y Planificación se prueban en
``test_language_server.py``.
"""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from tests.agent_helpers import demo_retriever

from proyecto_modelos_lenguaje import api
from proyecto_modelos_lenguaje.agent.prompts import load_conduct

FAKE_DIGITS = "57" + "3" + "1" * 9


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("MANUELITA_STATE_DIR", str(tmp_path / "state"))
    monkeypatch.setenv("OPENCLAW_STATE_DIR", str(tmp_path / "openclaw"))
    retriever = demo_retriever()
    monkeypatch.setattr(api, "_retriever", lambda _mode: retriever)
    api._chat_service.cache_clear()
    yield TestClient(api.app)
    api._chat_service.cache_clear()


def _chat(client: TestClient, message: str, **extra: object):
    body = {"message": message, "mode": "demo", "user_id": "anon-lang", **extra}
    return client.post("/api/chat", json=body)


# --------------------------------------------------------------------------- chat


def test_greeting_follows_the_requested_language(client: TestClient) -> None:
    # El saludo varía entre turnos (playbook de cuidado): se comprueba el idioma, no el texto.
    spanish = _chat(client, "hola", user_id="anon-es").json()["turn"]["answer"]
    english = _chat(client, "hola", user_id="anon-en", language="en").json()["turn"]["answer"]
    assert spanish.startswith("¡") and "Valer-IA" in spanish
    assert english.startswith("Hi") and "Valer-IA" in english
    assert "¡" not in english


def test_english_turn_has_no_spanish_fixed_text(client: TestClient) -> None:
    payload = _chat(client, "¿Qué produce Manuelita?", language="en").json()
    answer = payload["turn"]["answer"]
    assert payload["status"] in {"answered", "fallback"}
    for phrase in ("¡Hola!", "Fue un gusto", "Quiero darte la respuesta correcta"):
        assert phrase not in answer


def test_unknown_language_is_rejected_by_the_contract(client: TestClient) -> None:
    assert _chat(client, "hola", language="fr").status_code == 422


def test_without_language_the_chat_keeps_its_previous_behavior(client: TestClient) -> None:
    # Sin idioma, la web en español: un saludo en inglés sigue recibiendo la respuesta de siempre.
    answer = _chat(client, "hello", user_id="anon-none").json()["turn"]["answer"]
    assert answer.startswith("¡") and "Valer-IA" in answer


def test_english_farewell_uses_the_english_fixed_text(client: TestClient) -> None:
    answer = _chat(client, "gracias, adiós", user_id="anon-bye", language="en").json()["turn"]
    assert "pleasure" in answer["answer"]
    assert load_conduct()["remember_offer_en"] in answer["answer"]


# --------------------------------------------------------------------------- bienvenida


def test_welcome_in_english_keeps_the_citations(client: TestClient) -> None:
    spanish = client.get("/api/welcome").json()
    english = client.get("/api/welcome?lang=en").json()
    assert spanish["text"].startswith("¡Hola!")
    assert english["text"].startswith("Hi! I'm Valer-IA Caña")
    assert english["citations"] == spanish["citations"]
    assert client.get("/api/welcome?lang=fr").json()["text"] == spanish["text"]


# --------------------------------------------------------------------------- WhatsApp


def test_whatsapp_greeting_follows_the_language(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("VALERIA_WHATSAPP_NUMBER", "+" + FAKE_DIGITS)
    spanish = client.get("/api/channels/whatsapp").json()
    english = client.get("/api/channels/whatsapp?lang=en").json()
    assert spanish["message"] == "Hola, Valer-IA"
    assert english["message"] == "Hi, Valer-IA"
    assert english["web_url"].endswith("text=Hi%2C%20Valer-IA")
    assert english["app_url"].endswith("text=Hi%2C%20Valer-IA")
    assert english["qr_svg"] != spanish["qr_svg"]
