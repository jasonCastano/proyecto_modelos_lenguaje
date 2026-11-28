"""Idioma de las respuestas del servidor (spec 039, contracts/api-language.md).

El idioma es opcional: sin él, todo responde como siempre (español). Con ``"en"``, los textos
fijos salen del catálogo ``config/i18n/server.en.toml``; si una clave falta, se usa el español
recibido y se registra la clave, nunca un texto vacío.
"""

from __future__ import annotations

import logging
import tomllib
from functools import lru_cache
from pathlib import Path
from typing import Literal

from .config import PROJECT_ROOT

log = logging.getLogger(__name__)

Language = Literal["es", "en"]
CATALOG = PROJECT_ROOT / "config" / "i18n" / "server.en.toml"


def resolve_language(value: object) -> Language:
    """``"en"`` solo si se pide exactamente; cualquier otro valor (o ninguno) es español."""
    return "en" if isinstance(value, str) and value.strip().lower() == "en" else "es"


@lru_cache(maxsize=4)
def _read_catalog(path: Path) -> dict[str, str]:
    if not path.is_file():
        return {}
    with path.open("rb") as handle:
        data = tomllib.load(handle)
    return {str(key): str(value) for key, value in data.items() if isinstance(value, str)}


def load_catalog() -> dict[str, str]:
    """Catálogo en inglés (se lee una vez por ruta; ``CATALOG`` se consulta en cada llamada)."""
    return _read_catalog(CATALOG)


def text(key: str, lang: object, spanish: str, **values: object) -> str:
    """Texto fijo en el idioma pedido; ``spanish`` es el actual y el respaldo si falta la clave."""
    template = spanish
    if resolve_language(lang) == "en":
        catalog = load_catalog()
        if key in catalog:
            template = catalog[key]
        else:
            log.warning("i18n: falta la clave %r en %s", key, CATALOG.name)
    return template.format(**values) if values else template
