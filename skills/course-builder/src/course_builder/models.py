"""Typed views over course data.

The canonical course data is the validated manifest dict plus a map of lesson
bodies (markdown). ``Course`` wraps those for ergonomic, typed access and knows
how to produce the self-contained *bundle* the viewer consumes.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional


@dataclass(frozen=True)
class Course:
    """A loaded course: its manifest, lesson bodies, and (optional) source dir."""

    manifest: dict[str, Any]
    bodies: dict[str, str] = field(default_factory=dict)
    source_dir: Optional[Path] = None

    @property
    def slug(self) -> str:
        return self.manifest["slug"]

    @property
    def title(self) -> str:
        return self.manifest["title"]

    @property
    def subtitle(self) -> str:
        return self.manifest.get("subtitle", "")

    @property
    def difficulty(self) -> str:
        return self.manifest.get("difficulty", "")

    @property
    def modules(self) -> list[dict[str, Any]]:
        return self.manifest.get("modules", [])

    @property
    def module_count(self) -> int:
        return len(self.modules)

    @property
    def lesson_count(self) -> int:
        return sum(len(m.get("lessons", [])) for m in self.modules)

    def to_bundle(self) -> dict[str, Any]:
        """Return a single self-contained dict: manifest + inlined lesson bodies.

        This is exactly what the viewer renders and what the in-browser "Upload
        course" feature accepts, so it is also the portable, shareable format.
        """
        bundle = dict(self.manifest)
        bundle["_bodies"] = dict(self.bodies)
        return bundle

    def summary(self) -> str:
        return f"{self.title} ({self.module_count} modules, {self.lesson_count} lessons)"
