"""Tests for content-quality linting."""

from pathlib import Path

from course_builder.lint import lint_course, has_blocking_issues, MIN_PROSE_WORDS
from course_builder.loader import load_course
from course_builder.models import Course


def _course_with_body(sample_course_dir: Path, body: str) -> Course:
    c = load_course(sample_course_dir)
    # replace the first lesson's body
    lid = c.modules[0]["lessons"][0]["id"]
    bodies = dict(c.bodies)
    bodies[lid] = body
    return Course(manifest=c.manifest, bodies=bodies, source_dir=c.source_dir)


def test_thin_lesson_is_a_blocking_error(sample_course_dir: Path):
    c = _course_with_body(sample_course_dir, "## Tiny\n\nThis is far too short to teach anything.")
    issues = lint_course(c)
    assert has_blocking_issues(issues)
    assert any("hard minimum" in i.message and i.severity == "error" for i in issues)


def test_substantial_lesson_clears_the_floor(sample_course_dir: Path):
    body = (
        "## Real lesson\n\n"
        + ("Here is a substantial sentence that carries real information about the topic. " * 60)
        + "\n\nWatch out: a common mistake is to forget this detail.\n\n"
        + "```go\nfmt.Println(\"example\")\n```\n\n"
        + "Check yourself: can you explain why?"
    )
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    # no blocking (word) error on that lesson
    lid = c.modules[0]["lessons"][0]["id"]
    assert not any(i.lesson_id == lid and i.severity == "error" for i in issues)


def test_prose_floor_excludes_code(sample_course_dir: Path):
    # A short sentence + a huge code block must still fail (code doesn't count as prose).
    big_code = "```go\n" + ("x := 1\n" * 400) + "```"
    c = _course_with_body(sample_course_dir, "## Code dump\n\nOne short sentence.\n\n" + big_code)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert any(i.lesson_id == lid and i.severity == "error" for i in issues)


def test_non_code_worked_example_is_accepted(sample_course_dir: Path):
    # A prose lesson with a blockquote script (no code fence, no literal "example") should NOT
    # trigger the worked-example warning — regression for the eval-found false positive.
    body = (
        "## Negotiating\n\n"
        + ("A dense, informative sentence about the negotiation tactic at hand. " * 50)
        + "\n\n> \"Thank you — could you send that in writing?\"\n\n"
        + "Watch out: never name your number first.\n\nTry it: rehearse your reply out loud."
    )
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert not any(i.lesson_id == lid and "worked example" in i.message for i in issues)


def test_missing_pitfalls_is_a_warning(sample_course_dir: Path):
    body = "## A concept\n\n" + ("A dense informative sentence on the subject. " * 70)
    c = _course_with_body(sample_course_dir, body)
    issues = lint_course(c)
    lid = c.modules[0]["lessons"][0]["id"]
    assert any(i.lesson_id == lid and i.severity == "warn" and "pitfall" in i.message for i in issues)


_PROSE = "A dense informative sentence on the subject at hand. " * 70
_TAIL = "\n\nWatch out: a common mistake.\n\nCheck yourself: can you explain why?"


def _issues_for_first(sample_course_dir: Path, body: str, lesson_type: str | None = None):
    c = _course_with_body(sample_course_dir, body)
    lid = c.modules[0]["lessons"][0]["id"]
    if lesson_type:
        import copy
        manifest = copy.deepcopy(c.manifest)
        manifest["modules"][0]["lessons"][0]["type"] = lesson_type
        c = Course(manifest=manifest, bodies=c.bodies, source_dir=c.source_dir)
    return [i for i in lint_course(c) if i.lesson_id == lid]


def test_lesson_without_interactive_widget_is_flagged(sample_course_dir: Path):
    issues = _issues_for_first(sample_course_dir, "## Concept\n\n" + _PROSE + _TAIL)
    assert any("interactive" in i.message for i in issues)


def test_interactive_widgets_satisfy_the_interactivity_check(sample_course_dir: Path):
    body = (
        "## Concept\n\n" + _PROSE
        + '\n\n```quiz\n{"q": "Pick", "options": ["a", "b"], "answer": 1, "explain": "because"}\n```\n\n'
        + '```python\nprint(1)\n```\n\n```output\n1\n```\n' + _TAIL
    )
    issues = _issues_for_first(sample_course_dir, body)
    assert not any("interactive" in i.message for i in issues)
    assert not any(i.severity == "error" for i in issues)


def test_malformed_widget_is_a_blocking_error(sample_course_dir: Path):
    body = "## Concept\n\n" + _PROSE + '\n\n```quiz\n{"q": "Pick", "options": ["a", "b"], "answer": 5}\n```\n' + _TAIL
    issues = _issues_for_first(sample_course_dir, body)
    assert any(i.severity == "error" and "quiz" in i.message for i in issues)

    body = "## Concept\n\n" + _PROSE + "\n\n```challenge\n{not json}\n```\n" + _TAIL
    issues = _issues_for_first(sample_course_dir, body)
    assert any(i.severity == "error" and "challenge" in i.message for i in issues)


def test_widget_fences_are_not_counted_as_code_examples(sample_course_dir: Path):
    body = (
        "## Concept\n\n" + _PROSE
        + "\n\n```go\nx := 1\n```\n\n```output\n1\n```\n\n"
        + '```fill\n{"q": "x is ___", "answers": ["1"]}\n```\n' + _TAIL
    )
    issues = _issues_for_first(sample_course_dir, body)
    assert any("only 1 code example" in i.message for i in issues)


def test_challenge_lesson_needs_a_challenge_not_a_word_count(sample_course_dir: Path):
    short = "## Your turn\n\nImplement it."
    issues = _issues_for_first(sample_course_dir, short, lesson_type="challenge")
    assert not any("hard minimum" in i.message for i in issues)
    assert any(i.severity == "error" and "challenge" in i.message for i in issues)

    ok = short + '\n\n```challenge\n{"prompt": "Sum a list", "starter": "", "solution": "sum(xs)", "hints": ["loop"]}\n```\n'
    issues = _issues_for_first(sample_course_dir, ok, lesson_type="challenge")
    assert not any(i.severity == "error" for i in issues)


def _course_with_sources(sample_course_dir: Path, declared, cited, lesson_type=None) -> Course:
    import copy
    c = load_course(sample_course_dir)
    manifest = copy.deepcopy(c.manifest)
    if declared is not None:
        manifest["sources"] = declared
    lesson = manifest["modules"][0]["lessons"][0]
    if cited is not None:
        lesson["sources"] = cited
    if lesson_type:
        lesson["type"] = lesson_type
    return Course(manifest=manifest, bodies=c.bodies, source_dir=c.source_dir)


_DECLARED = [{"id": "s1", "title": "Effective Go", "kind": "web", "url": "https://go.dev/doc/effective_go"}]


def test_citing_an_undeclared_source_is_a_blocking_error(sample_course_dir: Path):
    c = _course_with_sources(sample_course_dir, _DECLARED, [{"id": "s2", "loc": "p. 3"}])
    assert any(i.severity == "error" and "s2" in i.message for i in lint_course(c))

    c = _course_with_sources(sample_course_dir, _DECLARED, [{"id": "s1", "loc": "p. 3"}])
    assert not any("s1" in i.message for i in lint_course(c))


def test_ingested_sources_must_be_declared_in_the_manifest(courses_tree: Path):
    course_dir = courses_tree / "sample-basics"
    assert not any("sources" in i.message for i in lint_course(load_course(course_dir)))

    (course_dir / "sources").mkdir()
    (course_dir / "sources" / "index.json").write_text("[]", encoding="utf-8")
    assert any(i.severity == "error" and "sources" in i.message for i in lint_course(load_course(course_dir)))


def test_teaching_lesson_without_a_citation_is_flagged_when_sources_exist(sample_course_dir: Path):
    def uncited(c: Course) -> bool:
        return any(i.severity == "warn" and "cites no source" in i.message for i in lint_course(c))

    assert uncited(_course_with_sources(sample_course_dir, _DECLARED, None))
    assert uncited(_course_with_sources(sample_course_dir, _DECLARED, [], lesson_type="case-study"))
    assert not uncited(_course_with_sources(sample_course_dir, _DECLARED, [{"id": "s1"}]))
    assert not uncited(_course_with_sources(sample_course_dir, _DECLARED, None, lesson_type="challenge"))
    assert not uncited(_course_with_sources(sample_course_dir, None, None))


def _fence(kind: str, text: str) -> str:
    return "\n\n```" + kind + "\n" + text + "\n```\n"


def _challenge(solution: str, starter: str = "const sum = xs => 0;") -> str:
    import json
    return _fence("challenge", json.dumps({
        "prompt": "Implement sum.", "lang": "js", "starter": starter, "solution": solution,
        "tests": [{"call": "sum([1,2])", "expect": 3}, {"call": "sum([])", "expect": 0}]}))


def _exec_messages(sample_course_dir: Path, extra: str) -> list[tuple[str, str]]:
    issues = _issues_for_first(sample_course_dir, _PROSE + extra + _TAIL)
    return [(i.severity, i.message) for i in issues]


def test_challenge_solution_that_fails_its_tests_is_a_blocking_error(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => xs.length;"))
    assert any(sev == "error" and "sum([1,2])" in msg and "expected 3" in msg for sev, msg in got)


def test_challenge_solution_that_passes_its_tests_is_clean(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => xs.reduce((a, b) => a + b, 0);"))
    assert not any("test" in msg and sev == "error" for sev, msg in got)


def test_starter_that_already_passes_is_flagged(sample_course_dir: Path):
    working = "const sum = xs => xs.reduce((a, b) => a + b, 0);"
    got = _exec_messages(sample_course_dir, _challenge(working, starter=working))
    assert any(sev == "warn" and "starter already passes" in msg for sev, msg in got)


def test_output_block_must_match_what_the_code_prints(sample_course_dir: Path):
    code = _fence("js", "console.log([1, 2].map(x => x * 2));")
    wrong = _exec_messages(sample_course_dir, code + _fence("output", "[2,5]"))
    right = _exec_messages(sample_course_dir, code + _fence("output", "[2,4]"))
    assert any(sev == "error" and "prints" in msg and "[2,4]" in msg for sev, msg in wrong)
    assert not any("prints" in msg for _, msg in right)


def test_snippet_that_throws_on_purpose_may_show_its_error(sample_course_dir: Path):
    code = _fence("js", "const a = 1;\na = 2;")
    shown = _exec_messages(sample_course_dir, code + _fence("output", "TypeError: Assignment to constant variable."))
    hidden = _exec_messages(sample_course_dir, code + _fence("output", "2"))
    assert not any("prints" in msg for _, msg in shown)
    assert any(sev == "error" and "prints" in msg for sev, msg in hidden)


def test_infinite_loop_in_a_solution_is_reported_not_hung(sample_course_dir: Path):
    got = _exec_messages(sample_course_dir, _challenge("const sum = xs => { while (true) {} };"))
    assert any(sev == "error" and "sum([1,2])" in msg for sev, msg in got)


def test_every_documented_widget_example_is_valid_and_in_the_reference():
    from course_builder import widgets
    doc = (Path(__file__).resolve().parent.parent / "references" / "output-format.md").read_text()
    assert widgets.reference() in doc
    for kind in widgets.fences():
        assert widgets.problem(kind, widgets.example(kind)) is None


def test_viewer_handles_every_registered_widget():
    from course_builder import widgets
    js = (Path(__file__).resolve().parent.parent / "src" / "course_builder" / "static" / "app.js").read_text()
    for kind in widgets.fences():
        assert "code.language-" + kind in js


def _in_language(course: Course, language: str) -> Course:
    return Course(manifest={**course.manifest, "language": language}, bodies=course.bodies, source_dir=course.source_dir)


def _first_lesson_issues(course: Course):
    lid = course.modules[0]["lessons"][0]["id"]
    return [i for i in lint_course(course) if i.lesson_id == lid]


def test_lesson_in_a_script_without_spaces_clears_the_prose_floor(sample_course_dir: Path):
    body = "## 并发\n\n" + ("协程是由运行时调度的轻量级执行单元，创建成本远低于操作系统线程。" * 40)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "zh-CN"))
    assert not any("words of prose" in i.message for i in issues)


def test_short_lesson_in_a_script_without_spaces_still_fails_the_floor(sample_course_dir: Path):
    body = "## 并发\n\n" + ("协程很轻。" * 20)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "zh-CN"))
    assert any("hard minimum" in i.message and i.severity == "error" for i in issues)


def test_non_english_lesson_is_not_judged_by_english_phrases(sample_course_dir: Path):
    body = (
        "## Concurrencia\n\n"
        + ("Una gorutina es una unidad de trabajo ligera que planifica el entorno de ejecución. " * 50)
        + "\n\n> [!WARNING]\n> Olvidar esperar a las gorutinas termina el programa antes de tiempo.\n\n"
        + "```check\n{\"q\": \"¿Qué pasa si main termina?\", \"a\": \"El programa sale.\"}\n```\n"
    )
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "es"))
    assert not any("pitfalls" in i.message or "check-for-understanding" in i.message for i in issues)


def test_non_english_lesson_without_a_warning_callout_is_flagged(sample_course_dir: Path):
    body = "## Concurrencia\n\n" + ("Una gorutina es una unidad de trabajo ligera. " * 80)
    issues = _first_lesson_issues(_in_language(_course_with_body(sample_course_dir, body), "es"))
    assert any("[!WARNING]" in i.message for i in issues)


def test_course_without_a_glossary_is_nudged_to_add_one(sample_course_dir: Path):
    c = load_course(sample_course_dir)
    bare = Course(manifest={k: v for k, v in c.manifest.items() if k != "glossary"}, bodies=c.bodies, source_dir=c.source_dir)
    assert any(i.lesson_id == "glossary" and i.severity == "warn" for i in lint_course(bare))
    full = Course(manifest={**c.manifest, "glossary": [{"term": "T", "definition": "D"}]}, bodies=c.bodies, source_dir=c.source_dir)
    assert not any(i.lesson_id == "glossary" for i in lint_course(full))
