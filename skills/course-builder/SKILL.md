---
name: course-builder
license: MIT
compatibility: Requires uv (or pip) and Python 3.9+ to run the bundled CLI. Node.js is optional and enables the code-execution checks. Ingesting links needs network access.
description: >-
  Generate complete, in-depth, interview-ready learning courses on any topic —
  modular chapters, fully written exercise-driven lessons with diagrams, per-module
  quizzes, 5+ end-to-end interview-ready projects, and a machine-readable manifest —
  then compile them into a single self-contained offline HTML library. Use this
  whenever the user wants to create a course, build a curriculum or learning path,
  turn a topic into a structured series of lessons, produce teaching/training material,
  prepare someone for interviews on a subject, scaffold educational content, or make an
  AI-generated course in the style of roadmap.sh — even if they never say the word
  "course". Also use it to build a course from source material the user hands over —
  "make a course from this PDF / link / doc / paper / book chapter" — with lessons
  grounded in and citing those sources. Always prefer this skill over writing ad-hoc
  lesson text inline; it enforces depth, structure, and a buildable output.
---

# Course Builder

Turn a single topic into a finished, navigable course: a set of modules, each
containing several written lessons and ending with a quiz, a set of 5+ interview-ready
projects, and a `course.json` manifest that ties it together. Everything is emitted as
plain files so the author can preview it locally, edit any piece by hand, and later port
it into a real app.

The bar is **depth**, not coverage: lessons teach a mental model the learner can reason
with, and the whole course leaves them able to *discuss the topic in an interview* — not
just recognize terms. Thin, shallow lessons are the main failure mode; the skill, the
pedagogy reference, and the `--strict` linter all exist to prevent them.

The output is two things at once, mirroring how products like roadmap.sh work:
1. **Content** — modules, lessons, quizzes, and projects (markdown + JSON).
2. **A structure** — a manifest whose shape maps cleanly onto database tables later
   (courses → modules → lessons → quiz questions → projects), so a prototype course can
   become a product without rewriting the content model.

## The standard to match

Read `references/reference-course.md` and open `references/diagrams/gallery.html` before
anything else. They describe the reference course: its module and lesson structure and its
graphics. Every course you build, on any topic and from any kind of input, has that
structure and graphics of that standard.

## How to run it

Work through these steps in order. The course is built as a pipeline with a gate after
each stage: outline, then lessons, then the whole course. A stage is done when its gate
passes, not when the text is written.

### 0. Building from source material

Do this first when the user gives PDFs, links, or docs (a local PDF, a PDF or web page URL,
a local `.md`/`.txt`/`.html` file, or an Excalidraw `.excalidraw` scene). Skip it for a bare topic.

1. Ingest every source into the course folder:

   ```bash
   uv run --project "$SKILL_DIR" course-builder ingest <path-or-url>... --course ./courses/<slug>
   ```

   It writes each source's text to `sources/<id>.md`, records it in `sources/index.json`,
   and prints one line per source (id, kind, pages, words, title, and any WARN/FAIL reason).
   Re-running with the same path or URL keeps its id. If you scaffold with `new`, run it
   before `ingest`; `new` refuses an existing folder.
2. Read `sources/index.json`, then read every source file in full. Read large files in
   ranges, chunk by chunk, to the end. Never skip a chunk. PDF text marks each page with
   `<!-- page N -->`.
   An Excalidraw scene also yields its drawings: one SVG per drawing in
   `sources/<id>-figures/`, listed in `index.json` there (id, size, the text inside it), with
   `sheet.html` showing them all. The source text marks where each sits with
   `<!-- figure f007 -->`. Open the sheet and look at every drawing before outlining; note
   which lesson each one belongs to.
3. Derive the outline from the sources' own structure: their chapters, sections, and order.
   Then fill gaps from general knowledge, and leave `sources` off those lessons so they
   read as uncited.

Rules when building from sources:

- Trace every factual claim, number, and definition to a source. Record it in the lesson's
  `sources` with a `loc` (`"pp. 12-15"`, `"section 3"`).
- Never write content the sources contradict.
- Never redraw a drawing the source already has. Place the original with a `::figure` line
  (see *Diagrams* in step 6). Draw your own only where the source has none.
- Paraphrase and teach. Never copy a passage beyond a short quote.
- Do not stop to ask scope questions or wait for outline approval. State your assumptions
  in one line and proceed.
- A source that fails does not stop the run. Continue with the rest and report it in the
  final summary.

### 1. Scope the course

Gather or infer: **topic** (required), **difficulty** (`beginner` |
`intermediate` | `advanced`), **audience**, a rough **time budget**, and — if the learner
mentions it — their **hours per week** and **target duration** (these drive an optional
week-by-week study plan; see step 5).

**Language.** Write the course in the language the learner asks for, or the language they
wrote the request in. For anything but English set `language` in `course.json` to its tag
(`es`, `hi`, `pt-BR`, `zh-CN`, `ar`). Translate everything the learner reads: titles, prose,
quiz and widget text, project briefs. Keep ids, slugs, JSON keys, callout markers and code
identifiers as they are. Mark pitfalls with a `> [!WARNING]` callout, since the linter cannot
read translated headings. The viewer's own buttons and menus stay in English.

If the topic is given, proceed with sensible defaults and state your assumptions in
one line (e.g. "Building this as an *intermediate* course for backend engineers who
already know SQL — say the word if you want a different level"). Ask **one**
clarifying question only when the scope is genuinely ambiguous and no sources were given — "AI" or "design"
could be a 20-minute primer or a semester, so pin down the angle before generating.

Size the course to the topic, starting from the reference course's shape (6 modules of four
or five lessons, each ending in a challenge). As rough guidance: 3–6 modules, 3–6 lessons per module,
each lesson a 6–10 minute read. Narrow topics get fewer, denser modules; broad ones
get more. Don't pad to hit a number — a tight 3-module course beats a bloated 6.

### 2. Design the outline first

Produce the full skeleton before writing prose: course title + one-line subtitle,
prerequisites, learning outcomes, then every module (title + summary) and every lesson
within it (title + 1–3 concrete objectives). Then check it against
`references/pedagogy.md` → *Outline checks*: prerequisite ordering, no concept used
before it's introduced, consistent difficulty throughout, no overlap or gaps between
lessons.

**Shape every module like an educative.io module.** Lessons are bite-sized (one idea each);
the module's last lesson is a hands-on **practice lesson** — `"type": "challenge"` (a coding
or reasoning challenge with hints and a solution) or `"type": "project"` (a mini-project that
extends the previous module's one, e.g. "Project: Rate limiter, attempt 2") — and the module
quiz follows it. Open the course with a short framing lesson that puts the learner in a
concrete scenario. Mark design walk-throughs as `"type": "case-study"`.

In an interactive session, show this outline and get a quick thumbs-up before writing
lessons — re-shaping a skeleton is cheap, rewriting eight lessons is not. Skip the
thumbs-up when building from sources.

### 3. Write a quiz per module

Each module ends with a 3–5 question quiz. Follow `references/pedagogy.md` → *Quiz
design*: single-best-answer questions that test understanding and application (not
recall trivia), plausible distractors, and an explanation for the correct answer.
Every question must trace back to a lesson objective in that module.

### 4. Design the projects (minimum 5)

Every course includes a `projects` array with **at least 5** end-to-end,
**interview-ready** projects. Follow `references/pedagogy.md` → *Projects*. Each project
must be a complete build a learner ships on their own — not a snippet — with:

- a realistic **scenario** (a brief, as if from a teammate or PM),
- concrete **requirements** (the must-have behaviour),
- ordered **milestones** (a from-scratch build path, simplest version first),
- an optional **definitionOfDone**: a short, checkable acceptance list the learner ticks
  off in their workspace (falls back to `requirements` if omitted),
- optional **stretchGoals** and **deliverables**,
- an **interviewAngle**: 2–4 talking points — what the project demonstrates, the key
  trade-off you made, and a likely follow-up question with how to answer it.

**Span the difficulty and finish with a capstone.** Set each project's `difficulty`
(`beginner` | `intermediate` | `advanced`). Aim for a ramp: roughly one or two warm-ups
(beginner), a couple of solid **medium** (intermediate) builds, and exactly **one hard
capstone** — an advanced project flagged `"capstone": true` that integrates the whole course
into a single substantial, portfolio-worthy build. There must be exactly one capstone, it must
be the most ambitious project (`difficulty: "advanced"`), and its `interviewAngle` should read
like something a learner could walk an interviewer through end-to-end. Make each project
exercise different skills; tag `skills` and `techStack` so learners can scan them.

> The viewer also derives **spaced-repetition flashcards** from each module's quiz and
> offers a **lesson tutor** (it bundles the lesson with the learner's question) and a
> **completion certificate** automatically — no extra authoring needed. Writing clear
> quiz questions and explanations directly improves the review cards.

### 5. Write the manifest, then pass the outline gate

Write `course.json` in full before any lesson file: every module, every lesson entry (title,
objectives, `type`, and its `sources` with `loc` when built from sources), the quizzes, and
the projects (see `references/output-format.md`). Optionally — and recommended when the learner gave a time
budget — include a **`studyPlan`** (a week-by-week schedule keyed to their hours/week and
target duration), a **`faq`** (3–6 real questions a buyer would ask), a **`glossary`** (the course's key terms, each with a one-sentence definition; they also become review cards), and **`nextSteps`** (what to learn after this course, with a one-line why
for each). All three are optional manifest fields.

When building from sources, copy each record in `sources/index.json` into the manifest's
top-level `sources` as `id`, `title`, and `kind`. Add `url` only when the origin is an
http(s) URL; never put a local path in the manifest.

Write the course to a `courses/` directory **in the user's current working
directory** — i.e. `./courses/<slug>/` relative to where the session was invoked, *not*
inside the skill's own directory. (The skill dir holds only the tooling and references;
generated content belongs in the user's project.) Follow `references/output-format.md`
exactly. Validate the manifest against the schema and use the frontmatter from the
lesson template — both live under the **skill's base directory** at
`src/course_builder/data/course.schema.json` and `src/course_builder/data/lesson-template.md`.

> **Two directories, keep them straight.** The **skill base directory** (where this
> SKILL.md and `pyproject.toml` live) holds the CLI and references — never write courses
> there. The **current working directory** is the user's project — write `courses/` there.
> The CLI below runs from the skill dir (via `--project`) but targets the cwd's `courses/`.

Then run the outline gate. It validates the manifest and lists the lessons still to write:

```bash
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --outline
```

The manifest is now the contract. Lesson writers read it and never edit it.

### 6. Write the lessons, one writer per lesson

Each lesson is written against the manifest and must pass its own gate before it counts
as done:

```bash
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --lesson <id>
```

The gate fails on a thin lesson, a widget that will not render, a JS challenge whose
solution fails its own tests, a JS snippet whose ```output block differs from what the code
prints, and a citation of an undeclared source. Fix and re-run until it exits 0.

**Fan out when you can.** For a course of more than about six lessons, and when subagents
are available, give each lesson (or each module) to its own subagent and run them in
parallel. A long course written in one context gets thinner toward the end. Otherwise write
the lessons yourself, one at a time, gating each before the next. Every writer gets:

- the course folder and its lesson `id`;
- what earlier lessons already taught, and the title and objectives of the next lesson, so
  it neither re-teaches nor runs ahead;
- when built from sources, the `sources/<id>.md` files and the `loc` ranges assigned to that
  lesson, which it reads in full;
- the figure ids assigned to that lesson (`s1/f007`), when the source had drawings;
- the paths of `references/reference-course.md`, `references/diagrams/README.md`,
  `references/pedagogy.md`, `references/output-format.md`, and
  `src/course_builder/data/lesson-template.md`;
- the done condition: the `--lesson` gate exits 0.

A writer creates only its own lesson file. It never edits `course.json` or another lesson.

**What a lesson is.** Follow the lesson anatomy and teaching approach in
`references/pedagogy.md`: open with why it matters, build a mental model, show a worked
example plus a contrasting or broken-then-fixed one, name the real pitfalls, and close with
an applied question. Address the learner directly and cut filler.

**Make it interactive.** The learner acts every minute or two: no more than about 150 words
of prose without a code block, visual, or widget. Widget syntax is in
`references/output-format.md` (or run `course-builder widgets`); copy the shape of
`courses/go-routines-for-beginners` in the skill directory.

- Follow every code block with an ```output fence holding its real output. `js` blocks are
  editable and run live in the browser, so prefer JS when the language is yours to choose.
- ```quiz and ```fill go right after the idea they test. ```check is for open "predict /
  why / what-if" questions.
- ```challenge gives starter code, hints, a solution, and an explanation. With
  `"lang": "js"` and `tests` the learner's code is graded in the browser.

**Diagrams.** Every lesson has at least one, in its first screen; a lesson that opens a new
stage has two or three. All of them meet the standard of `references/diagrams/`.

- Pick the exemplar in `references/diagrams/README.md` whose pattern fits the idea, read its
  SVG, and draw yours the same way with the lesson's real values: a static inline `<svg>` in
  a `<figure class="diagram">` with a `<figcaption>`. White background, thin dark outlines,
  soft pastel fills, rounded boxes, plain arrows, short labels, lots of space. The full rules
  are in `references/pedagogy.md` → *Diagram style*.
- If an ingested source came with drawings (`sources/<id>-figures/`), place the original
  instead of redrawing it. Put this on its own line; the build swaps in the SVG:

  ```
  ::figure s1/f007 | One-line takeaway the reader should leave with
  ```

- Use a ```diagram stepped player only when the point is how a state changes step by step,
  and never in place of a source drawing. Use single-quoted SVG attributes inside the JSON.

### 7. Pass the course gate, then review what it cannot check

```bash
uv run --project "$SKILL_DIR" course-builder validate ./courses/ --strict
```

Fix every blocking issue and read every warning. Then read the whole course once, in order,
for what no tool checks:

- Nothing is used before it is taught, and no two lessons teach the same thing.
- Each lesson teaches a mental model, not a list of facts, and delivers its objectives.
- Code in languages other than JS is correct and its output is real. Only JS is executed.
- Every quiz question traces to a lesson objective in its module.
- When built from sources, each claim matches the cited `loc`.

Rewrite any lesson that falls short, then re-run the gate.

### 8. Build the course library

The viewer is built by the `course_builder` Python package (Jinja2 templates +
prebuilt CSS/JS), managed with [uv](https://docs.astral.sh/uv/). The package is installed
in the skill's base directory; one-time setup (run once, in the skill dir):

```bash
uv sync --project "$SKILL_DIR"   # SKILL_DIR = this skill's base directory; installs the CLI
```

Then build the courses in the **current project** into a self-contained library. Run this
from the user's working directory, pointing `--project` at the skill dir so the CLI is
found but the `./courses/` path resolves to the user's project:

```bash
uv run --project "$SKILL_DIR" course-builder build ./courses/
```

(`$SKILL_DIR` is this skill's base directory, e.g. `~/.claude/skills/course-builder` or wherever your agent keeps skills. The
`--project` flag only tells `uv` where the CLI lives; the working directory is unchanged, so
`./courses/` is the user's project folder. Everything — `library.html`, the per-course
bundles — is written there.)

This scans every `courses/<slug>/` folder, validates each `course.json` against the
schema, and writes `courses/library.html` — a roadmap-style library with a
"My Learning" gallery, a "Create with AI" screen, and per-course outline, lesson
reader, interactive quizzes, a map view, and progress tracking. It also writes a
shareable one-file bundle (`<slug>.course.json`) into each course folder. Tell the
author the path; they double-click `library.html` to open it (it runs fully offline).

Other commands (same `--project "$SKILL_DIR"` pattern, run from the user's project):
`uv run --project "$SKILL_DIR" course-builder validate ./courses/` checks manifests without
building; add `--strict` to also enforce the content floor (it fails if any lesson is
too thin, so run it before shipping). `uv run --project "$SKILL_DIR" course-builder new <slug>`
scaffolds a valid starter course in `./courses/`.
Re-run `build` whenever you add or regenerate a course; the author can also upload a
`<slug>.course.json` bundle straight into the library UI.

## Troubleshooting

- **`validate --strict` fails on a lesson** → that lesson is below the content floor. Open it
  and expand with substance (mental model, a second/broken-then-fixed example, pitfalls, an
  exercise) — not filler — then re-run until it passes. This is expected on first drafts.
- **`validate` says a challenge solution fails its own test, or an output block does not match** →
  the code was run and the result differs. Fix the code or the expected value; never edit the
  expectation to match wrong code.
- **`validate` says it could not run the course's JavaScript** → install Node.js; until then
  challenge tests and output blocks are unchecked.
- **`validate --strict` reports a block "will not render"** → the named ```quiz / ```fill /
  ```check / ```challenge / ```diagram block has invalid JSON or a missing field; the message
  says which. Escape newlines in code strings as `\n` and double quotes as `\"`.
- **`uv: command not found`** → install uv (`curl -LsSf https://astral.sh/uv/install.sh | sh`)
  or fall back to `pip install -e "$SKILL_DIR"` then `course-builder build ./courses/`.
- **Courses landed in the skill dir, not the project** → you dropped `--project` and `cd`-ed
  into the skill dir, so `courses/` resolved there. Always run the CLI from the user's working
  directory with `--project "$SKILL_DIR"` and a `./courses/` target.
- **`uv sync` / build import errors** → `--project` must point at the skill's base directory
  (the one with `pyproject.toml`).
- **Schema validation error on build** → the message names the offending field and course;
  fix the `course.json` to match `src/course_builder/data/course.schema.json` (common causes:
  fewer than 5 projects, an `id` not matching its pattern, a missing required field).
- **`validate` or `build` says a `::figure` names no extracted figure** → the id is wrong or the
  source was not ingested. Use an id from `sources/<id>-figures/index.json`, written `s1/f007`.
- **A lesson's diagram or quiz doesn't render** → check the lesson `file` path matches the
  manifest and that any ` ```diagram ` block is valid JSON (single-quote SVG attributes inside).
- **`ingest` prints WARN "only N words extracted" for a PDF** → it is scanned. Run OCR
  (`ocrmypdf in.pdf out.pdf`) or paste its text into a `.md` file, then ingest that.
- **`ingest` prints WARN for a web page** → it renders with JavaScript or sits behind a login
  or paywall. Save it as PDF from the browser or paste its text into a `.md` file, then
  ingest that.
- **`ingest` prints FAIL** → the line names the cause (file not found, HTTP error, encrypted
  PDF, unreadable file) and the fix. Fix it and re-run; ingested sources keep their ids.
  Exit code 1 means every source failed.
- **`validate` says `sources/index.json` exists but course.json declares no `sources`** →
  copy the records into the manifest (step 5).
- **`validate` says a lesson cites an undeclared source** → fix the id, or add that source to
  the top-level `sources`.
- Builds are **idempotent** — it's always safe to re-run `build` after fixing anything.

## After generating

Give a one-paragraph summary of what was created (module/lesson count, the library path
`courses/library.html`) and offer concrete next moves. When built from sources, also name
each source that failed or warned and each uncited lesson. Next moves: adjust depth or difficulty, add/remove a module, regenerate
a single lesson, or expand a quiz. Treat the first pass as a draft to iterate on — the
author proving out quality is the whole point before any of this becomes a product.
