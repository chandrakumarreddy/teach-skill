"""Load courses from disk into validated, typed ``Course`` objects."""

from __future__ import annotations

import json
from pathlib import Path

from .errors import CourseNotFoundError
from .models import Course
from .validation import validate_manifest

MANIFEST_NAME = "course.json"


def strip_frontmatter(text: str) -> str:
    """Remove a leading YAML frontmatter block (--- ... ---) if present."""
    if text.startswith("---"):
        end = text.find("\n---", 3)
        if end != -1:
            newline = text.find("\n", end + 1)
            return text[newline + 1:] if newline != -1 else ""
    return text


def load_course(course_dir: Path, allow_missing: bool = False) -> Course:
    """Load and validate a single course from ``<course_dir>/course.json``."""
    course_dir = Path(course_dir)
    manifest_path = course_dir / MANIFEST_NAME
    if not manifest_path.exists():
        raise CourseNotFoundError(f"no {MANIFEST_NAME} in {course_dir}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    validate_manifest(manifest, source=str(manifest_path))

    bodies: dict[str, str] = {}
    for module in manifest["modules"]:
        for lesson in module["lessons"]:
            lesson_path = course_dir / lesson["file"]
            if not lesson_path.exists():
                if allow_missing:
                    continue
                raise CourseNotFoundError(
                    f"{manifest_path}: lesson '{lesson['id']}' references missing file {lesson_path}"
                )
            bodies[lesson["id"]] = strip_frontmatter(lesson_path.read_text(encoding="utf-8"))

    return Course(manifest=manifest, bodies=bodies, source_dir=course_dir)


def scan_courses(parent: Path) -> list[Course]:
    """Load every ``<parent>/<slug>/course.json`` course, sorted by folder name."""
    parent = Path(parent)
    if not parent.is_dir():
        raise CourseNotFoundError(f"{parent} is not a directory")
    courses: list[Course] = []
    for sub in sorted(p for p in parent.iterdir() if p.is_dir()):
        if (sub / MANIFEST_NAME).exists():
            courses.append(load_course(sub))
    return courses
