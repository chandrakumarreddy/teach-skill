"""Validate course manifests against the bundled JSON Schema."""

from __future__ import annotations

import json
from functools import lru_cache
from typing import Any

import jsonschema

from .errors import CourseValidationError
from .resources import read_text


@lru_cache(maxsize=1)
def schema() -> dict[str, Any]:
    """Load and cache the course JSON Schema."""
    return json.loads(read_text("data/course.schema.json"))


def validate_manifest(manifest: dict[str, Any], *, source: str = "<manifest>") -> None:
    """Validate a manifest dict, raising CourseValidationError with a clear locator."""
    validator = jsonschema.Draft7Validator(schema())
    errors = sorted(validator.iter_errors(manifest), key=lambda e: list(e.absolute_path))
    if not errors:
        return
    first = errors[0]
    loc = "/".join(str(p) for p in first.absolute_path) or "(root)"
    extra = f" (+{len(errors) - 1} more issue(s))" if len(errors) > 1 else ""
    raise CourseValidationError(f"{source}: at '{loc}': {first.message}{extra}")
