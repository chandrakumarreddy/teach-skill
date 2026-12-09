"""Load courses from disk into validated, typed ``Course`` objects."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

from .errors import CourseNotFoundError
from .models import Course
from .validation import validate_manifest

MANIFEST_NAME = "course.json"

_FIGURE = re.compile(r"^::figure[ \t]+([^|\n]+?)[ \t]*(?:\|[ \t]*(.*?))?[ \t]*$", re.M)
_FIGURE_REF = re.compile(r"^(s[0-9]+)/(f[0-9]+)$")
_VIEWBOX = re.compile(r'viewBox="0 0 ([0-9.]+) ')


def expand_figures(text: str, course_dir: Path, where: str) -> str:
    def swap(match: re.Match[str]) -> str:
        svgs = []
        for ref in match.group(1).split():
            parts = _FIGURE_REF.match(ref)
            path = course_dir / "sources" / f"{parts.group(1)}-figures" / f"{parts.group(2)}.svg" if parts else None
            if path is None or not path.exists():
                raise CourseNotFoundError(
                    f"{where}: '::figure {ref}' names no extracted figure; use an id from sources/<source>-figures/index.json, written as s1/f007"
                )
            svg = path.read_text(encoding="utf-8")
            box = _VIEWBOX.search(svg)
            width = float(box.group(1)) if box else 800.0
            size = f' width="{min(width * 0.8, 1400):.0f}"'
            if width > 1500:
                size += f' style="min-width:{width * 0.5:.0f}px;max-width:none"'
            svgs.append(svg.replace("<svg ", f"<svg{size} ", 1))
        caption = f"<figcaption>{html.escape(match.group(2))}</figcaption>" if match.group(2) else ""
        return f'<figure class="diagram">{"".join(svgs)}{caption}</figure>'

    return _FIGURE.sub(swap, text)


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
            bodies[lesson["id"]] = expand_figures(
                strip_frontmatter(lesson_path.read_text(encoding="utf-8")), course_dir, str(lesson_path)
            )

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
