"""Render the self-contained course library with Jinja2.

The output is a single offline HTML file. All styling (app.css), behaviour
(app.js), the markdown renderer (vendored marked), and the course data are
inlined so the file works by double-clicking it — no server, no network.
"""

from __future__ import annotations

import base64
import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Iterable

from jinja2 import Environment, FileSystemLoader, select_autoescape

from .errors import CourseNotFoundError
from .loader import scan_courses
from .models import Course
from .resources import read_text, resource

LIBRARY_FILENAME = "library.html"


def _guard_inline_js(js: str) -> str:
    """Make JS safe to inline in a <script> tag without corrupting it.

    Only the sequences that could terminate the inline script are escaped
    (``</script`` and ``<!--``). Crucially we must NOT blanket-replace every
    ``</`` — minified libraries (e.g. marked) contain ``</`` inside regex and
    string literals, and rewriting those breaks the code.
    """
    return js.replace("</script", "<\\/script").replace("<!--", "<\\!--")


def _guard_inline_json(text: str) -> str:
    """Escape ``</`` in a JSON string literal so it can't close the <script>.

    This is safe for JSON: ``<\\/`` is a valid escape and parses back to ``</``.
    """
    return text.replace("</", "<\\/")


# Filename prefix -> CSS font-family. Drop a woff2 named like "jetbrains-mono.woff2"
# or "plus-jakarta-sans.woff2" into static/fonts/ and it is base64-embedded into the
# library at build time (fully offline). Absent files just fall back to the system stack.
_FONT_FAMILIES = (("jetbrains-mono", "JetBrains Mono"), ("inter", "Inter"))
_FONT_WEIGHT = re.compile(r"-([1-9]00)-")


def _font_face_css() -> str:
    """Inline any static/fonts/*.woff2 as @font-face data URIs (offline-safe)."""
    try:
        entries = sorted(resource("static/fonts").iterdir(), key=lambda e: e.name)
    except (FileNotFoundError, NotADirectoryError, OSError, AttributeError):
        return ""
    rules = []
    for entry in entries:
        name = entry.name.lower()
        if not name.endswith(".woff2"):
            continue
        family = next((fam for pfx, fam in _FONT_FAMILIES if name.startswith(pfx)), None)
        if not family:
            continue
        b64 = base64.b64encode(entry.read_bytes()).decode("ascii")
        weight = _FONT_WEIGHT.search(name)
        rules.append(
            "@font-face{font-family:'%s';font-style:normal;font-weight:%s;"
            "font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"
            % (family, weight.group(1) if weight else "100 900", b64)
        )
    return "\n".join(rules) + ("\n" if rules else "")


@lru_cache(maxsize=1)
def _env() -> Environment:
    template_dir = str(resource("templates"))
    return Environment(
        loader=FileSystemLoader(template_dir),
        autoescape=select_autoescape(["html", "j2"]),
    )


def render_library(courses: Iterable[Course]) -> str:
    """Render the full library HTML for the given courses."""
    courses = list(courses)
    data_json = json.dumps([c.to_bundle() for c in courses], ensure_ascii=False)
    template = _env().get_template("library.html.j2")
    return template.render(
        css=_font_face_css() + read_text("static/app.css"),
        app_js=_guard_inline_js(read_text("static/app.js")),
        marked_js=_guard_inline_js(read_text("static/vendor/marked.min.js")),
        data_json=_guard_inline_json(data_json),
        course_count=len(courses),
    )


def write_bundle(course: Course) -> Path | None:
    """Write the portable ``<slug>.course.json`` bundle next to the course."""
    if course.source_dir is None:
        return None
    path = course.source_dir / f"{course.slug}.course.json"
    path.write_text(json.dumps(course.to_bundle(), ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def build_library(courses_dir: Path) -> tuple[Path, list[Course]]:
    """Scan ``courses_dir``, write per-course bundles, and emit ``library.html``.

    Returns the path to the written library and the list of courses found.
    """
    courses_dir = Path(courses_dir)
    courses = scan_courses(courses_dir)
    if not courses:
        raise CourseNotFoundError(
            f"no courses found in {courses_dir} (expected <subdir>/course.json)"
        )
    for course in courses:
        write_bundle(course)
    out = courses_dir / LIBRARY_FILENAME
    out.write_text(render_library(courses), encoding="utf-8")
    return out, courses
