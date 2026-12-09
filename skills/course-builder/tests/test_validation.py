import copy
import json
from pathlib import Path

import pytest

from course_builder.errors import CourseValidationError
from course_builder.validation import schema, validate_manifest


def _manifest(sample_course_dir: Path) -> dict:
    return json.loads((sample_course_dir / "course.json").read_text(encoding="utf-8"))


def test_schema_loads():
    assert schema().get("$schema")


def test_valid_manifest_passes(sample_course_dir: Path):
    validate_manifest(_manifest(sample_course_dir))  # should not raise


def test_study_plan_and_next_steps_are_optional_and_accepted(sample_course_dir: Path):
    m = _manifest(sample_course_dir)
    validate_manifest(m)  # optional: absent is fine
    m["studyPlan"] = [{"week": 1, "focus": "Fundamentals", "items": ["m1l1"], "hours": 3}]
    m["nextSteps"] = [{"title": "Advanced topic", "why": "natural follow-on"}]
    validate_manifest(m)  # present is also fine
    # a study-plan week without the required 'focus' should fail
    m["studyPlan"] = [{"week": 1}]
    with pytest.raises(CourseValidationError):
        validate_manifest(m)


def test_missing_required_field_fails(sample_course_dir: Path):
    bad = _manifest(sample_course_dir)
    del bad["title"]
    with pytest.raises(CourseValidationError):
        validate_manifest(bad)


def test_bad_id_pattern_fails(sample_course_dir: Path):
    bad = _manifest(sample_course_dir)
    bad["modules"][0]["id"] = "module-one"  # must match ^m[0-9]+$
    with pytest.raises(CourseValidationError):
        validate_manifest(bad)


def test_answer_index_out_of_options_is_structurally_invalid(sample_course_dir: Path):
    # answerIndex must be an integer >= 0; a string should fail typing
    bad = _manifest(sample_course_dir)
    bad["modules"][0]["quiz"]["questions"][0]["answerIndex"] = "0"
    with pytest.raises(CourseValidationError):
        validate_manifest(bad)


def test_project_definition_of_done_is_accepted(sample_course_dir: Path):
    ok = _manifest(sample_course_dir)
    ok["projects"][0]["definitionOfDone"] = ["A checkable acceptance item", "Another one"]
    validate_manifest(ok)  # should not raise


def test_requires_at_least_five_projects(sample_course_dir: Path):
    bad = _manifest(sample_course_dir)
    bad["projects"] = bad["projects"][:4]  # only 4
    with pytest.raises(CourseValidationError):
        validate_manifest(bad)


def test_project_missing_interview_angle_fails(sample_course_dir: Path):
    bad = _manifest(sample_course_dir)
    del bad["projects"][0]["interviewAngle"]
    with pytest.raises(CourseValidationError):
        validate_manifest(bad)


def test_capstone_flag_is_accepted(sample_course_dir: Path):
    m = _manifest(sample_course_dir)
    m["projects"][-1]["capstone"] = True
    validate_manifest(m)  # optional boolean, should not raise
    m["projects"][-1]["capstone"] = "yes"  # wrong type
    with pytest.raises(CourseValidationError):
        validate_manifest(m)


def test_sources_are_optional_and_urls_must_be_web_addresses(sample_course_dir: Path):
    m = _manifest(sample_course_dir)
    m["sources"] = [
        {"id": "s1", "title": "Effective Go", "kind": "web", "url": "https://go.dev/doc/effective_go"},
        {"id": "s2", "title": "Lecture notes", "kind": "pdf"},
    ]
    m["modules"][0]["lessons"][0]["sources"] = [{"id": "s1", "loc": "section 3"}, {"id": "s2"}]
    validate_manifest(m)

    m["sources"][1]["url"] = "/Users/someone/private/notes.pdf"
    with pytest.raises(CourseValidationError):
        validate_manifest(m)


def test_outline_validates_before_any_lesson_is_written(courses_tree, caplog):
    import logging
    from course_builder.cli import main
    course = courses_tree / "sample-basics"
    for f in (course / "lessons").glob("*.md"):
        f.unlink()
    caplog.set_level(logging.INFO)
    assert main(["validate", str(course), "--outline"]) == 0
    assert "To write: m1l1" in caplog.text
    assert main(["validate", str(course)]) == 1


def test_single_lesson_gate_fails_only_on_that_lessons_errors(courses_tree):
    from course_builder.cli import main
    course = courses_tree / "sample-basics"
    assert main(["validate", str(course), "--lesson", "nope"]) == 1
    (course / "lessons" / "m1l1.md").write_text("## Tiny\n\nToo short.")
    assert main(["validate", str(course), "--lesson", "m1l1"]) == 1


def test_language_is_optional_and_must_be_a_language_tag(sample_course_dir: Path):
    m = _manifest(sample_course_dir)
    for tag in ("es", "pt-BR", "zh-Hans-CN"):
        m["language"] = tag
        validate_manifest(m)
    m["language"] = "Spanish (Mexico)"
    with pytest.raises(CourseValidationError):
        validate_manifest(m)


def test_glossary_is_optional_and_each_entry_needs_a_term_and_definition(sample_course_dir: Path):
    m = _manifest(sample_course_dir)
    m["glossary"] = [{"term": "Goroutine", "definition": "A lightweight thread managed by the Go runtime."}]
    validate_manifest(m)
    m["glossary"] = [{"term": "Goroutine"}]
    with pytest.raises(CourseValidationError):
        validate_manifest(m)
