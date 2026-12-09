from __future__ import annotations

import io
import json
import re
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass
from html.parser import HTMLParser
from pathlib import Path
from typing import Sequence

from pypdf import PdfReader
from pypdf.errors import DependencyError, PyPdfError

from .errors import CourseBuilderError
from .excalidraw import Figure, is_scene, read_scene, sheet

MIN_WORDS = 200
USER_AGENT = "course-builder"
TIMEOUT = 30

_URL = re.compile(r"^https?://", re.I)
_PAGE_MARK = re.compile(r"<!-- page \d+ -->")
_WORD = re.compile(r"\b\w+\b")
_HTML_SNIFF = re.compile(rb"<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>]", re.I)
_CHARSET = re.compile(r"charset=\"?([\w.:-]+)", re.I)

_DROP = {"script", "style", "nav", "header", "footer", "aside", "form", "noscript", "svg", "template"}
_HEADINGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
_BLOCKS = _HEADINGS | {
    "address", "article", "blockquote", "br", "dd", "div", "dl", "dt", "figcaption", "figure",
    "hr", "li", "main", "ol", "p", "section", "table", "td", "th", "tr", "ul",
}

_THIN = {
    "pdf": "likely a scanned PDF with no text layer. Run OCR on it (e.g. `ocrmypdf in.pdf out.pdf`) "
           "or paste its text into a .md file, then ingest that.",
    "web": "the page likely renders with JavaScript or sits behind a login or paywall. Save it as PDF "
           "from the browser or paste its text into a .md file, then ingest that.",
    "text": "check it is the right file, or supply the full text.",
}


class IngestError(CourseBuilderError):
    pass


@dataclass(frozen=True)
class Extract:
    title: str
    text: str
    pages: int | None = None
    figures: tuple[Figure, ...] = ()


@dataclass(frozen=True)
class Source:
    id: str
    kind: str
    title: str
    origin: str
    file: str
    pages: int | None
    words: int


@dataclass(frozen=True)
class Result:
    origin: str
    status: str
    source: Source | None = None
    reason: str = ""


def pdf_to_markdown(data: bytes) -> Extract:
    reader = PdfReader(io.BytesIO(data))
    if reader.is_encrypted:
        try:
            unlocked = reader.decrypt("")
        except (DependencyError, PyPdfError):
            unlocked = 0
        if not unlocked:
            raise IngestError("encrypted PDF; open it and print to a new PDF without a password, "
                              "or paste its text into a .md file, then ingest that.")
    pages = [(page.extract_text() or "").strip() for page in reader.pages]
    text = "\n\n".join(f"<!-- page {n} -->\n{body}" for n, body in enumerate(pages, 1))
    meta = reader.metadata
    title = " ".join(str(meta.title or "").split()) if meta else ""
    return Extract(title or _first_line("\n".join(pages)), text, len(pages))


class _Reader(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.blocks: list[str] = []
        self.buf: list[str] = []
        self.prefix = ""
        self.drop = 0
        self.pre: list[str] | None = None
        self.title: list[str] | None = None
        self.page_title = ""
        self.h1 = ""

    def flush(self) -> None:
        text = " ".join("".join(self.buf).split())
        self.buf = []
        if text:
            self.blocks.append(self.prefix + text)
            self.prefix = ""

    def handle_starttag(self, tag: str, attrs: list) -> None:
        if tag in _DROP:
            self.drop += 1
        if self.drop:
            return
        if tag == "title":
            self.title = []
        elif tag == "pre":
            self.flush()
            self.pre = []
        elif tag in _BLOCKS:
            self.flush()
            if tag in _HEADINGS:
                self.prefix = "#" * int(tag[1]) + " "
            elif tag == "li":
                self.prefix = "- "

    def handle_endtag(self, tag: str) -> None:
        if tag in _DROP:
            self.drop = max(0, self.drop - 1)
            return
        if self.drop:
            return
        if tag == "title" and self.title is not None:
            self.page_title = self.page_title or " ".join("".join(self.title).split())
            self.title = None
        elif tag == "pre" and self.pre is not None:
            code = "".join(self.pre).strip("\n")
            if code.strip():
                self.blocks.append(f"```\n{code}\n```")
            self.pre = None
        elif tag in _BLOCKS:
            if tag == "h1" and not self.h1:
                self.h1 = " ".join("".join(self.buf).split())
            self.flush()
            if tag in _HEADINGS or tag == "li":
                self.prefix = ""

    def handle_data(self, data: str) -> None:
        if self.drop:
            return
        if self.title is not None:
            self.title.append(data)
        elif self.pre is not None:
            self.pre.append(data)
        else:
            self.buf.append(data)


def html_to_markdown(html: str) -> Extract:
    reader = _Reader()
    reader.feed(html)
    reader.close()
    reader.flush()
    return Extract(reader.page_title or reader.h1, "\n\n".join(reader.blocks))


def fetch(origin: str) -> tuple[bytes, str]:
    if _URL.match(origin):
        request = urllib.request.Request(origin, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return response.read(), response.headers.get("Content-Type", "")
    return Path(origin).read_bytes(), ""


def extract(data: bytes, content_type: str = "") -> tuple[str, Extract]:
    kind = _kind(data, content_type)
    if kind == "pdf":
        return kind, pdf_to_markdown(data)
    if b"\x00" in data[:4096]:
        raise IngestError("not a PDF, HTML, or text file; export it to PDF or paste its text "
                          "into a .md file, then ingest that.")
    if is_scene(data):
        text, figures = read_scene(data)
        return "text", Extract("", text, figures=tuple(figures))
    text = _decode(data, content_type)
    if kind == "web":
        return kind, html_to_markdown(text)
    return kind, Extract(_first_line(text), text.strip())


def count_words(text: str) -> int:
    return len(_WORD.findall(_PAGE_MARK.sub(" ", text)))


def load_index(course_dir: Path) -> list[Source]:
    path = Path(course_dir) / "sources" / "index.json"
    if not path.exists():
        return []
    return [Source(**record) for record in json.loads(path.read_text(encoding="utf-8"))]


def ingest(inputs: Sequence[str], course_dir: Path) -> list[Result]:
    folder = Path(course_dir) / "sources"
    folder.mkdir(parents=True, exist_ok=True)
    index = {s.origin: s for s in load_index(course_dir)}
    results: list[Result] = []
    for raw in inputs:
        origin = raw if _URL.match(raw) else str(Path(raw).expanduser().resolve())
        try:
            kind, doc = extract(*fetch(origin))
        except Exception as exc:
            results.append(Result(origin, "FAIL", reason=_failure(exc)))
            continue
        known = index.get(origin)
        sid = known.id if known else f"s{max((int(s.id[1:]) for s in index.values()), default=0) + 1}"
        words = count_words(doc.text)
        source = Source(sid, kind, doc.title or _name(origin), origin, f"sources/{sid}.md", doc.pages, words)
        _write(folder / f"{sid}.md", doc.text + "\n")
        _write_figures(folder / f"{sid}-figures", doc.figures)
        index[origin] = source
        if words < MIN_WORDS:
            results.append(Result(origin, "WARN", source, f"only {words} words extracted; {_THIN[kind]}"))
        else:
            results.append(Result(origin, "OK", source))
    if index:
        records = [asdict(s) for s in index.values()]
        _write(folder / "index.json", json.dumps(records, indent=2, ensure_ascii=False) + "\n")
    return results


def _kind(data: bytes, content_type: str) -> str:
    ctype = content_type.lower()
    if b"%PDF" in data[:1024]:
        return "pdf"
    if _HTML_SNIFF.search(data[:2048]):
        return "web"
    if "pdf" in ctype:
        return "pdf"
    if "html" in ctype:
        return "web"
    return "text"


def _decode(data: bytes, content_type: str) -> str:
    match = _CHARSET.search(content_type)
    try:
        return data.decode(match.group(1) if match else "utf-8-sig", errors="replace")
    except LookupError:
        return data.decode("utf-8-sig", errors="replace")


def _first_line(text: str) -> str:
    for line in text.splitlines():
        line = line.strip().lstrip("#").strip()
        if line:
            return line[:120]
    return ""


def _name(origin: str) -> str:
    return origin.rstrip("/").rsplit("/", 1)[-1]


def _failure(exc: Exception) -> str:
    if isinstance(exc, IngestError):
        return str(exc)
    if isinstance(exc, urllib.error.HTTPError):
        return (f"HTTP {exc.code} {exc.reason}; check the URL. If the site needs a login or blocks "
                "downloads, save the page as PDF or paste its text into a .md file, then ingest that.")
    if isinstance(exc, urllib.error.URLError):
        return (f"could not reach the URL ({exc.reason}); check the address and your network, "
                "or save it locally and ingest the file.")
    if isinstance(exc, TimeoutError):
        return f"timed out after {TIMEOUT}s; retry, or save it locally and ingest the file."
    if isinstance(exc, FileNotFoundError):
        return "file not found; check the path."
    return (f"could not extract text ({type(exc).__name__}: {exc}); re-save it as PDF or paste its "
            "text into a .md file, then ingest that.")


def _write_figures(folder: Path, figures: Sequence[Figure]) -> None:
    if not figures:
        return
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("f*.svg"):
        old.unlink()
    for fig in figures:
        _write(folder / f"{fig.id}.svg", fig.svg)
    records = [{"id": f.id, "width": f.width, "height": f.height, "bytes": len(f.svg), "text": f.text} for f in figures]
    _write(folder / "index.json", json.dumps(records, indent=2, ensure_ascii=False) + "\n")
    _write(folder / "sheet.html", sheet(figures))


def _write(path: Path, text: str) -> None:
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    tmp.replace(path)
