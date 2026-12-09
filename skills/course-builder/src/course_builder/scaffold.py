"""Scaffold a new course directory with a valid starter manifest and lesson."""

from __future__ import annotations

import json
import re
from pathlib import Path

from .errors import CourseBuilderError
from .resources import read_text

_SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value or "untitled-course"


def _starter_manifest(slug: str, title: str) -> dict:
    return {
        "schemaVersion": "1.0",
        "slug": slug,
        "title": title,
        "topic": title,
        "subtitle": "One-line description of what this course delivers.",
        "difficulty": "beginner",
        "modules": [
            {
                "id": "m1",
                "title": "First module",
                "summary": "What this module covers.",
                "lessons": [
                    {
                        "id": "m1l1",
                        "title": "First lesson",
                        "file": "lessons/m1l1.md",
                        "estimatedMinutes": 7,
                        "objectives": ["State the single thing a learner can do after this lesson"],
                    }
                ],
                "quiz": {
                    "id": "m1q",
                    "questions": [
                        {
                            "id": "m1q1",
                            "prompt": "Replace with a question that checks the lesson's core idea.",
                            "options": ["Correct answer", "Plausible distractor", "Another distractor"],
                            "answerIndex": 0,
                            "explanation": "Explain why the correct answer is right.",
                        }
                    ],
                },
            }
        ],
        "projects": [
            {
                "id": f"p{i}",
                "title": f"Project {i}: replace with an end-to-end build",
                "summary": "One line on what the learner builds and why it matters.",
                "difficulty": "beginner",
                "skills": ["skill-a", "skill-b"],
                "techStack": ["language/tool"],
                "scenario": "A realistic situation that motivates the build, like a brief from a teammate or PM.",
                "requirements": ["The must-have behaviour or feature #1", "Must-have #2"],
                "milestones": ["Set up the project", "Implement the core", "Test and harden"],
                "stretchGoals": ["An optional extension that shows depth"],
                "interviewAngle": [
                    "What this demonstrates about you (a concrete skill or trade-off).",
                    "A likely follow-up question and how you'd answer it.",
                ],
            }
            for i in range(1, 6)
        ],
    }


def new_course(slug: str, *, title: str | None = None, parent: Path = Path("courses")) -> Path:
    """Create ``<parent>/<slug>/`` with a starter course.json and one lesson file."""
    slug = slugify(slug)
    if not _SLUG_RE.match(slug):
        raise CourseBuilderError(f"invalid slug: {slug!r}")
    title = title or slug.replace("-", " ").title()
    course_dir = Path(parent) / slug
    if course_dir.exists():
        raise CourseBuilderError(f"{course_dir} already exists")
    (course_dir / "lessons").mkdir(parents=True)
    (course_dir / "course.json").write_text(
        json.dumps(_starter_manifest(slug, title), indent=2) + "\n", encoding="utf-8"
    )
    (course_dir / "lessons" / "m1l1.md").write_text(read_text("data/lesson-template.md"), encoding="utf-8")
    return course_dir
