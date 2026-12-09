from pathlib import Path

from course_builder.loader import load_course
from course_builder.rendering import build_library, render_library, _guard_inline_js, _guard_inline_json


def test_guard_inline_js_only_breaks_script_close():
    # </script must be neutralized, but other </ (e.g. in regex/strings) preserved
    src = r"var re = /^<\//; var html = '</div>'; var bad = '</script>';"
    out = _guard_inline_js(src)
    assert "<\\/script" in out          # the dangerous sequence is escaped
    assert "</div>" in out              # ordinary </ is left intact
    assert r"/^<\//" in out             # regex literal untouched


def test_guard_inline_json_escapes_close():
    assert _guard_inline_json('{"x":"a</b"}') == '{"x":"a<\\/b"}'


def test_render_contains_course_data(sample_course_dir: Path):
    html = render_library([load_course(sample_course_dir)])
    assert "Sample Basics" in html
    assert "window.__COURSES__" in html
    assert "<style>" in html and "<div id=\"app\"></div>" in html


def test_render_keeps_marked_intact(sample_course_dir: Path):
    """The vendored markdown renderer must not be corrupted by inline-escaping."""
    from course_builder.resources import read_text

    html = render_library([load_course(sample_course_dir)])
    marked = read_text("static/vendor/marked.min.js")
    # The correctly-guarded marked source is inlined verbatim...
    assert _guard_inline_js(marked) in html
    # ...and the old blanket "</"->"<\/" corruption (which broke marked's regexes) is absent.
    assert marked.replace("</", "<\\/") not in html


def test_render_is_offline(sample_course_dir: Path):
    """No external stylesheet/script/resource references — fully self-contained."""
    html = render_library([load_course(sample_course_dir)])
    assert 'src="http' not in html
    assert 'href="http' not in html


def test_build_library_writes_outputs(courses_tree: Path):
    out, courses = build_library(courses_tree)
    assert out.exists() and out.name == "library.html"
    assert len(courses) == 1
    bundle = courses_tree / "sample-basics" / "sample-basics.course.json"
    assert bundle.exists()
    assert "library.html" in {p.name for p in courses_tree.iterdir()}


def test_render_embeds_the_ui_font_at_each_weight(sample_course_dir: Path):
    html = render_library([load_course(sample_course_dir)])
    for weight in (400, 500, 600, 700, 800):
        assert f"@font-face{{font-family:'Inter';font-style:normal;font-weight:{weight};" in html
    assert '--ui: "Inter"' in html
