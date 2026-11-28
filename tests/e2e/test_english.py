"""E2E: Valer-IA en inglés (spec 039, US1 y US2).

Recorre las cinco áreas en inglés buscando palabras de control en español, revisa el
desplazamiento horizontal y axe, y comprueba que el idioma se recuerda, se comparte en el enlace
y sigue al navegador en la primera visita.
"""

from __future__ import annotations

import os
import re
from pathlib import Path

import pytest
from playwright.sync_api import Browser, expect

pytestmark = pytest.mark.skipif(
    os.getenv("PML_E2E") != "1",
    reason="Set PML_E2E=1 to run browser E2E.",
)

AREAS = ["/", "/agente", "/planificacion", "/evidencia", "/whatsapp"]
AXE = Path(__file__).resolve().parents[2] / "web" / "node_modules" / "axe-core" / "axe.min.js"

# Palabras de interfaz en español que no deben quedar con la web en inglés (SC-001). Se buscan como
# palabras completas; los nombres propios y los títulos de las fuentes no están en la lista.
SPANISH_CONTROL = [
    "Habla",
    "Fuentes",
    "Planificación",
    "Perfil",
    "perfiles",
    "datos sintéticos",
    "Saltar",
    "Entrada",
    "Evidencia",
    "Preguntas frecuentes",
    "Proyecto académico",
    "Menú",
    "Enviar",
    "Cargando",
]


# Contenido excluido del recorrido. Con la fase C (video en inglés) ya no queda nada: el selector
# no coincide con ningún elemento y se conserva por si una fase futura lo necesita.
NOT_YET_TRANSLATED = "[data-not-translated]"
VISIBLE_UI_TEXT = (
    "(skip) => {"
    " const hidden = [...document.querySelectorAll(skip)];"
    " hidden.forEach((node) => {"
    "   node.dataset.prev = node.style.display; node.style.display = 'none'; });"
    " const text = document.body.innerText;"
    " hidden.forEach((node) => { node.style.display = node.dataset.prev; });"
    " return text; }"
)


def _spanish_left(text: str) -> list[str]:
    """Palabras de control que quedan, con un poco de contexto para encontrar de dónde salen."""
    found = []
    for word in SPANISH_CONTROL:
        match = re.search(rf"\b{re.escape(word)}\b", text)
        if match:
            start, end = max(0, match.start() - 40), match.end() + 40
            found.append(f"{word} … {text[start:end]!r}")
    return found


@pytest.mark.parametrize("route", AREAS)
def test_area_in_english_has_no_spanish_interface_text(
    browser: Browser, base_url: str, route: str
) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto(f"{base_url}{route}?lang=en", wait_until="networkidle")
    page.get_by_role("heading", level=1).first.wait_for()
    page.wait_for_timeout(600)
    assert page.evaluate("() => document.documentElement.lang") == "en"
    text = page.evaluate(VISIBLE_UI_TEXT, NOT_YET_TRANSLATED)
    assert _spanish_left(text) == [], f"{route}: {_spanish_left(text)}"
    expect(page.get_by_text(re.compile("Not an official Manuelita channel")).first).to_be_visible()
    context.close()


@pytest.mark.parametrize(
    ("width", "height"), [(360, 640), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)]
)
@pytest.mark.parametrize("route", AREAS)
def test_english_has_no_horizontal_scroll(
    browser: Browser, base_url: str, route: str, width: int, height: int
) -> None:
    context = browser.new_context(viewport={"width": width, "height": height})
    page = context.new_page()
    page.goto(f"{base_url}{route}?lang=en", wait_until="networkidle")
    page.get_by_role("heading", level=1).first.wait_for()
    assert page.evaluate(
        "() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"
    )
    context.close()


@pytest.mark.parametrize("route", AREAS)
def test_english_has_no_serious_axe_violations(browser: Browser, base_url: str, route: str) -> None:
    if not AXE.is_file():
        pytest.skip("Instala las dependencias web: cd web && npm ci")
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto(f"{base_url}{route}?lang=en", wait_until="networkidle")
    page.get_by_role("heading", level=1).first.wait_for()
    page.wait_for_timeout(500)
    page.add_script_tag(path=str(AXE))
    violations = page.evaluate(
        """async () => {
            const result = await axe.run(document, { resultTypes: ['violations'] });
            return result.violations
              .filter(v => v.impact === 'serious' || v.impact === 'critical')
              .map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`);
        }"""
    )
    context.close()
    assert violations == [], "\n".join(violations)


# ---------------------------------------------------------------- US2: recordar el idioma


def test_choice_is_remembered_shared_and_kept_while_navigating(
    browser: Browser, base_url: str
) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto(base_url, wait_until="networkidle")
    page.locator(".site-nav__lang").get_by_role("button", name="English").click()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    assert "lang=en" in page.url
    # Recargar mantiene el inglés.
    page.reload(wait_until="networkidle")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    # Los enlaces internos lo conservan.
    nav = page.get_by_role("navigation", name="Platform areas")
    nav.get_by_role("link", name="WhatsApp").click()
    expect(
        page.get_by_role("heading", level=1, name="Chat with Valer-IA on WhatsApp")
    ).to_be_visible()
    # Otra pestaña del mismo navegador, con enlace directo y sin ?lang=, también abre en inglés.
    other = context.new_page()
    other.goto(f"{base_url}/whatsapp", wait_until="networkidle")
    expect(other.locator("html")).to_have_attribute("lang", "en")
    # Un enlace con ?lang=es vuelve a español y se recuerda.
    other.goto(f"{base_url}/?lang=es", wait_until="networkidle")
    expect(other.locator("html")).to_have_attribute("lang", "es")
    other.goto(f"{base_url}/whatsapp", wait_until="networkidle")
    expect(other.locator("html")).to_have_attribute("lang", "es")
    context.close()


@pytest.mark.parametrize(
    ("locale", "expected"), [("en-US", "en"), ("es-CO", "es"), ("fr-FR", "es")]
)
def test_first_visit_follows_the_browser_language(
    browser: Browser, base_url: str, locale: str, expected: str
) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900}, locale=locale)
    page = context.new_page()
    page.goto(base_url, wait_until="networkidle")
    expect(page.locator("html")).to_have_attribute("lang", expected)
    context.close()
