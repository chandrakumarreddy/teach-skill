"""Command-line interface: ``course-builder <build|validate|new>``."""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path
from typing import Sequence

from . import __version__
from .errors import CourseBuilderError
from .ingest import ingest, load_index
from .loader import load_course, scan_courses
from .lint import lint_course
from .rendering import build_library
from .scaffold import new_course
from .widgets import reference

log = logging.getLogger("course_builder")


def _cmd_build(args: argparse.Namespace) -> int:
    out, courses = build_library(Path(args.courses_dir))
    total_modules = sum(c.module_count for c in courses)
    total_lessons = sum(c.lesson_count for c in courses)
    log.info("Built %s", out)
    log.info("  %d course(s), %d module(s), %d lesson(s)", len(courses), total_modules, total_lessons)
    for c in courses:
        log.info("  - %s", c.summary())
    log.info("Wrote a portable <slug>.course.json bundle in each course folder.")
    return 0


def _report(c, issues, strict: bool) -> int:
    blocking = 0
    for it in issues:
        if it.severity == "error" and strict:
            log.error("  \u2717 [%s] %s — %s", c.slug, it.lesson_id, it.message)
            blocking += 1
        elif it.severity == "error":
            log.warning("  ! [%s] %s — %s", c.slug, it.lesson_id, it.message)
        else:
            log.warning("  \u00b7 [%s] %s — %s", c.slug, it.lesson_id, it.message)
    return blocking


def _validate_partial(args: argparse.Namespace, target: Path) -> int:
    c = load_course(target, allow_missing=True)
    lessons = [l for m in c.modules for l in m.get("lessons", [])]
    if args.outline:
        todo = [l["id"] for l in lessons if l["id"] not in c.bodies]
        log.info("OK  outline: %s", c.summary())
        log.info("  %d of %d lesson(s) written. To write: %s", len(lessons) - len(todo), len(lessons), ", ".join(todo) or "none")
        return 0
    known = {l["id"] for l in lessons}
    unknown = [lid for lid in args.lesson if lid not in known]
    if unknown:
        log.error("error: no lesson %s in %s", ", ".join(unknown), target)
        return 1
    unwritten = [lid for lid in args.lesson if lid not in c.bodies]
    if unwritten:
        log.error("error: lesson file not written yet: %s", ", ".join(unwritten))
        return 1
    wanted = set(args.lesson) | {"code", "sources"}
    blocking = _report(c, [it for it in lint_course(c) if it.lesson_id in wanted], strict=True)
    if blocking:
        log.error("%d blocking issue(s) in %s.", blocking, ", ".join(args.lesson))
        return 1
    log.info("OK  %s", ", ".join(args.lesson))
    return 0


def _cmd_validate(args: argparse.Namespace) -> int:
    target = Path(args.path)
    if args.outline or args.lesson:
        return _validate_partial(args, target)
    if (target / "course.json").exists():
        courses = [load_course(target)]
    else:
        courses = scan_courses(target)
        if not courses:
            log.error("error: no courses found under %s", target)
            return 1

    blocking = 0
    for c in courses:
        log.info("OK  %s", c.summary())
        blocking += _report(c, lint_course(c), args.strict)

    log.info("%d course(s) checked.", len(courses))
    if args.strict and blocking:
        log.error("%d blocking issue(s) (thin lesson, broken widget, failing code, or bad source citation). Fix them or drop --strict.", blocking)
        return 1
    return 0


def _cmd_new(args: argparse.Namespace) -> int:
    course_dir = new_course(args.slug, title=args.title, parent=Path(args.dir))
    log.info("Created %s", course_dir)
    log.info("  Fill in the lessons (the starter files are stubs), then: uv run course-builder build %s", args.dir)
    return 0


def _cmd_ingest(args: argparse.Namespace) -> int:
    logging.getLogger("pypdf").setLevel(logging.ERROR)
    course = Path(args.course)
    results = ingest(args.inputs, course)
    for r in results:
        s = r.source
        cols = (s.id, s.kind, f"{s.pages} pp" if s.pages else "-", f"{s.words:,}", s.title) if s else ("-", "-", "-", "-", r.origin)
        line = "%-4s  %-4s %-4s %7s %8s words  %s" % (r.status, *cols)
        if r.reason:
            log.warning("%s — %s", line, r.reason)
        else:
            log.info("%s", line)
    sources = load_index(course)
    index = (course / "sources" / "index.json").resolve()
    if sources:
        log.info("%d source(s), %s words in total. Index: %s", len(sources), f"{sum(s.words for s in sources):,}", index)
    else:
        log.error("No sources ingested; %s was not written.", index)
    return 1 if all(r.status == "FAIL" for r in results) else 0


def _cmd_widgets(args: argparse.Namespace) -> int:
    print(reference())
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="course-builder",
        description="Generate roadmap-style courses and build a self-contained HTML library.",
    )
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    p_build = sub.add_parser("build", help="Build library.html from a courses directory")
    p_build.add_argument("courses_dir", nargs="?", default="courses", help="default: courses")
    p_build.set_defaults(func=_cmd_build)

    p_val = sub.add_parser("validate", help="Validate a course (or all courses in a dir)")
    p_val.add_argument("path", nargs="?", default="courses", help="course dir or parent; default: courses")
    p_val.add_argument("--strict", action="store_true", help="fail if any lesson is below the hard content floor")
    p_val.add_argument("--outline", action="store_true", help="check one course's manifest before its lessons exist; lists lessons still to write")
    p_val.add_argument("--lesson", action="append", metavar="ID", help="check only this lesson of one course (repeatable); always strict")
    p_val.set_defaults(func=_cmd_validate)

    p_new = sub.add_parser("new", help="Scaffold a new course folder")
    p_new.add_argument("slug", help="course slug, e.g. go-routines-for-beginners")
    p_new.add_argument("--title", default=None, help="human title (defaults from slug)")
    p_new.add_argument("--dir", default="courses", help="parent directory; default: courses")
    p_new.set_defaults(func=_cmd_new)

    p_ing = sub.add_parser("ingest", help="Extract text from PDFs, web pages, or text files into a course's sources/")
    p_ing.add_argument("inputs", nargs="+", help="local paths or http(s) URLs")
    p_ing.add_argument("--course", required=True, help="course dir, e.g. ./courses/<slug>; created if missing")
    p_ing.set_defaults(func=_cmd_ingest)
    p_wid = sub.add_parser("widgets", help="Print the lesson widget syntax reference")
    p_wid.set_defaults(func=_cmd_widgets)
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    args = build_parser().parse_args(argv)
    try:
        return int(args.func(args))
    except CourseBuilderError as exc:
        log.error("error: %s", exc)
        return 1
    except FileNotFoundError as exc:
        log.error("error: %s", exc)
        return 1


if __name__ == "__main__":
    sys.exit(main())
