# course-builder

Generate roadmap-style courses and compile them into a **single, self-contained,
offline HTML course library**. Author courses as plain files (a validated
`course.json` plus markdown lessons); `course-builder` renders a browsable viewer
with a "My Learning" gallery, per-course outline, lesson reader, interactive
quizzes, a branching map, and progress tracking.

The output is one `library.html` with all CSS, JS, the markdown renderer, and
course data inlined — no server and no network required. Open it by double-clicking.

## Install

This project uses [uv](https://docs.astral.sh/uv/). From the project directory:

```bash
uv sync          # creates .venv, installs deps (Jinja2, jsonschema) + the CLI
```

Requires Python 3.9+. (uv will fetch a suitable interpreter if needed.)

## Usage

```bash
uv run course-builder new go-routines-for-beginners   # scaffold a valid starter course
uv run course-builder ingest paper.pdf https://example.com/guide --course courses/<slug>
uv run course-builder validate courses/<slug> --outline       # manifest only, before lessons exist
uv run course-builder validate courses/<slug> --lesson m1l1   # one lesson, strict
uv run course-builder validate courses/ --strict              # everything, incl. running JS code
uv run course-builder widgets                                 # lesson widget syntax reference
uv run course-builder build courses/                   # write courses/library.html + bundles
```

`validate` runs JavaScript challenge solutions and `output` blocks in Node.js when it is
installed; without Node those checks are skipped with a warning.

### Course layout

```
courses/
└── <slug>/
    ├── course.json          # manifest (validated against the JSON Schema)
    ├── <slug>.course.json   # generated portable bundle (manifest + lesson bodies)
    └── lessons/
        ├── m1l1.md          # one markdown file per lesson, named by lesson id
        └── ...
```

`build` also emits `courses/library.html`, the entry point that shows every course.
The `<slug>.course.json` bundle is what the library's in-browser **Upload course**
button accepts, and a portable single-file copy you can share.

## Project layout

```
course-builder/
├── pyproject.toml                 # packaging + deps + console script
├── SKILL.md                       # instructions for generating courses (agent skill)
├── references/                    # pedagogy + output-format guidance
├── src/course_builder/
│   ├── cli.py                     # argparse CLI: build / validate / new / ingest / widgets
│   ├── ingest.py                  # PDFs, web pages, text files → sources/*.md
│   ├── lint.py                    # content floor, widget and citation rules
│   ├── execcheck.py               # runs JS solutions and output blocks in Node
│   ├── widgets.py                 # widget registry shared by linter and docs
│   ├── loader.py                  # read course dirs → validated Course objects
│   ├── validation.py              # JSON Schema validation
│   ├── models.py                  # Course dataclass + bundle/serialization
│   ├── rendering.py               # Jinja2 render + library/bundle build
│   ├── scaffold.py                # `new` course generator
│   ├── resources.py               # packaged-asset access (importlib.resources)
│   ├── templates/                 # Jinja2: base.html.j2, library.html.j2
│   ├── static/                    # app.css, app.js, vendor/marked.min.js
│   └── data/                      # course.schema.json, lesson-template.md
└── tests/                         # pytest suite + fixture course
```

## Development

```bash
uv sync            # installs the dev group (pytest) too
uv run pytest
```

Dependencies are locked in `uv.lock` (committed). The viewer's behaviour lives in `src/course_builder/static/app.js` and its styling
in `static/app.css`; both are inlined into `library.html` at build time. Re-skin by
editing the CSS variables at the top of `app.css`.

## License

MIT. Bundles the [marked](https://github.com/markedjs/marked) markdown renderer
(MIT) under `src/course_builder/static/vendor/`.
