#!/usr/bin/env python3
"""Compatibility shim so existing muscle memory keeps working:

    python3 scripts/build_library.py [courses_dir]

This forwards to the real CLI (`course-builder build ...`). Prefer the installed
entry point once you've run `pip install -e .`:

    course-builder build courses/

The shim adds ./src to sys.path so it also runs straight from a checkout without
installing — but the package still needs its dependencies (Jinja2, jsonschema).
"""

from __future__ import annotations

import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "src"
if SRC.is_dir() and str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

try:
    from course_builder.cli import main
except ImportError as exc:  # pragma: no cover - environment guard
    sys.exit(
        "course-builder needs its dependencies installed. From the project directory run:\n"
        "  uv sync\n"
        "and use:  uv run course-builder build <courses_dir>\n\n"
        f"import error: {exc}"
    )

if __name__ == "__main__":
    raise SystemExit(main(["build", *sys.argv[1:]]))
