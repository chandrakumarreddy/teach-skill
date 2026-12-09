import json
from io import BytesIO
from pathlib import Path

import pytest
from pypdf import PdfReader, PdfWriter

from course_builder.cli import main
from course_builder.ingest import IngestError, html_to_markdown, ingest, pdf_to_markdown


def _pdf(pages: list[str]) -> bytes:
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    kids = []
    for text in pages:
        stream = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET"
        objs.append(f"<< /Length {len(stream)} >>\nstream\n{stream}\nendstream")
        objs.append(
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 3 0 R >> >> /Contents {len(objs)} 0 R >>"
        )
        kids.append(f"{len(objs)} 0 R")
    objs[1] = f"<< /Type /Pages /Kids [{' '.join(kids)}] /Count {len(kids)} >>"
    out = b"%PDF-1.4\n"
    offsets = []
    for n, obj in enumerate(objs, 1):
        offsets.append(len(out))
        out += f"{n} 0 obj\n{obj}\nendobj\n".encode()
    xref = len(out)
    out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    out += b"".join(f"{o:010d} 00000 n \n".encode() for o in offsets)
    out += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return out


def _words(n: int) -> str:
    return " ".join(f"word{i}" for i in range(n))


def _index(course: Path) -> list[dict]:
    return json.loads((course / "sources" / "index.json").read_text(encoding="utf-8"))


def test_pdf_pages_are_marked_so_lessons_can_cite_them():
    doc = pdf_to_markdown(_pdf(["Goroutines are cheap threads", "Channels pass values between goroutines"]))
    text = doc.text
    assert doc.pages == 2
    order = [
        text.index("<!-- page 1 -->"),
        text.index("Goroutines are cheap threads"),
        text.index("<!-- page 2 -->"),
        text.index("Channels pass values between goroutines"),
    ]
    assert order == sorted(order)



def _locked(data: bytes, user_password: str) -> bytes:
    writer = PdfWriter(clone_from=PdfReader(BytesIO(data)))
    writer.encrypt(user_password=user_password, owner_password="owner", algorithm="AES-128")
    out = BytesIO()
    writer.write(out)
    return out.getvalue()


def test_permission_locked_pdf_opens_without_a_password():
    doc = pdf_to_markdown(_locked(_pdf(["Select waits on several channels"]), ""))
    assert "Select waits on several channels" in doc.text


def test_password_protected_pdf_fails_with_a_way_forward():
    with pytest.raises(IngestError, match="password"):
        pdf_to_markdown(_locked(_pdf(["Secret"]), "hunter2"))


def test_html_keeps_article_text_and_drops_page_chrome():
    html = """<!doctype html><html><head><title>Go Memory Model</title>
    <style>body { color: red }</style><script>var tracking = "noise";</script></head>
    <body><header>Site header</header><nav><a href="/">Home</a> <a href="/about">About</a></nav>
    <div class="content"><h1>Happens <em>before</em></h1>
    <p>A send on a channel   happens before the receive.</p>
    <div>Plain div text counts.</div>
    <h2>Rules</h2><ul><li>First rule</li><li><p>Second rule</p></li></ul>
    <pre><code>ch := make(chan int)
    go f(ch)</code></pre></div>
    <aside>Related posts</aside><form>Subscribe <input name="e"></form><footer>Copyright</footer>
    </body></html>"""
    doc = html_to_markdown(html)
    assert doc.title == "Go Memory Model"
    assert doc.text == (
        "# Happens before\n\n"
        "A send on a channel happens before the receive.\n\n"
        "Plain div text counts.\n\n"
        "## Rules\n\n"
        "- First rule\n\n"
        "- Second rule\n\n"
        "```\nch := make(chan int)\n    go f(ch)\n```"
    )


def test_html_title_falls_back_to_first_heading():
    assert html_to_markdown("<html><body><h1>Only heading</h1><p>x</p></body></html>").title == "Only heading"


def test_kind_comes_from_content_not_extension(tmp_path: Path):
    pdf = tmp_path / "paper.txt"
    pdf.write_bytes(_pdf([_words(120), _words(120)]))
    page = tmp_path / "page.md"
    page.write_text(f"<!DOCTYPE html><html><body><p>{_words(250)}</p></body></html>", encoding="utf-8")
    notes = tmp_path / "notes.html"
    notes.write_text("# Notes\n\n" + _words(250), encoding="utf-8")

    results = ingest([str(pdf), str(page), str(notes)], tmp_path / "course")

    assert [r.source.kind for r in results] == ["pdf", "web", "text"]
    assert [r.status for r in results] == ["OK", "OK", "OK"]


def test_reingesting_an_origin_reuses_its_id(tmp_path: Path):
    a = tmp_path / "a.md"
    a.write_text("# A\n\n" + _words(250), encoding="utf-8")
    b = tmp_path / "b.md"
    b.write_text("# B\n\n" + _words(250), encoding="utf-8")
    c = tmp_path / "c.md"
    c.write_text("# C\n\n" + _words(250), encoding="utf-8")
    course = tmp_path / "courses" / "demo"

    ingest([str(a), str(b)], course)
    b.write_text("# B revised\n\n" + _words(300), encoding="utf-8")
    ingest([str(tmp_path / "x" / ".." / "b.md"), str(c)], course)

    index = _index(course)
    assert [(s["id"], s["origin"]) for s in index] == [
        ("s1", str(a.resolve())),
        ("s2", str(b.resolve())),
        ("s3", str(c.resolve())),
    ]
    assert index[1]["title"] == "B revised"
    assert (course / "sources" / "s2.md").read_text(encoding="utf-8").startswith("# B revised")


def test_thin_source_warns_and_the_rest_still_ingest(tmp_path: Path):
    thin = tmp_path / "thin.md"
    thin.write_text("Please enable JavaScript to view this page.", encoding="utf-8")
    good = tmp_path / "good.md"
    good.write_text("# Good\n\n" + _words(250), encoding="utf-8")
    course = tmp_path / "course"

    results = ingest([str(thin), str(tmp_path / "missing.pdf"), str(good)], course)

    assert [r.status for r in results] == ["WARN", "FAIL", "OK"]
    assert all(r.reason for r in results[:2])
    assert [(s["id"], s["words"]) for s in _index(course)] == [("s1", 7), ("s2", 251)]
    assert (course / "sources" / "s2.md").exists()


def test_cli_fails_only_when_every_source_fails(tmp_path: Path):
    course = tmp_path / "course"
    missing = str(tmp_path / "missing.pdf")
    good = tmp_path / "good.md"
    good.write_text(_words(250), encoding="utf-8")

    assert main(["ingest", missing, "--course", str(course)]) == 1
    assert main(["ingest", missing, str(good), "--course", str(course)]) == 0
