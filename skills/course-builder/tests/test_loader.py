from pathlib import Path

import pytest

from course_builder.loader import load_course, scan_courses, strip_frontmatter


def test_strip_frontmatter_removes_yaml_block():
    text = "---\nid: x\ntitle: y\n---\nBody starts here.\n"
    assert strip_frontmatter(text) == "Body starts here.\n"


def test_strip_frontmatter_leaves_plain_text():
    text = "No frontmatter here.\n"
    assert strip_frontmatter(text) == text


def test_load_course_reads_manifest_and_bodies(sample_course_dir: Path):
    course = load_course(sample_course_dir)
    assert course.slug == "sample-basics"
    assert course.module_count == 1
    assert course.lesson_count == 1
    body = course.bodies["m1l1"]
    assert "first lesson" in body
    assert "---" not in body.splitlines()[0]  # frontmatter stripped


def test_to_bundle_inlines_bodies(sample_course_dir: Path):
    bundle = load_course(sample_course_dir).to_bundle()
    assert bundle["slug"] == "sample-basics"
    assert "_bodies" in bundle and "m1l1" in bundle["_bodies"]


def test_scan_courses_finds_fixture(courses_tree: Path):
    courses = scan_courses(courses_tree)
    assert [c.slug for c in courses] == ["sample-basics"]


def test_load_course_missing_dir_raises(tmp_path: Path):
    from course_builder.errors import CourseNotFoundError

    with pytest.raises(CourseNotFoundError):
        load_course(tmp_path / "does-not-exist")
