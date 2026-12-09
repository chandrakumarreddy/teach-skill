# teach

[![ci](https://github.com/chandrakumarreddy/teach-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/chandrakumarreddy/teach-skill/actions/workflows/ci.yml)

Agent skills for teaching and learning. They are plain `SKILL.md` folders, so they work in any coding agent that loads skills, and they also install as a Claude Code plugin.

- **`course-builder`** turns a topic, a PDF, or a link into a complete interactive course that runs offline from a single HTML file.
- **`learn`** explains a codebase, a change, or a subsystem plainly: what it is, how it works, and why it is built that way.

## Screenshots

From the sample course in `skills/course-builder/courses/go-routines-for-beginners`, built with `course-builder build` and captured in a headless browser.

| Course outline | Challenge lesson |
| --- | --- |
| ![Course outline with lesson counts, FAQ and modules](docs/screenshots/outline.png) | ![Challenge lesson with starter code, expected output and hints](docs/screenshots/challenge.png) |

| Lesson with runnable code and a fill-in-the-blank | Library |
| --- | --- |
| ![Lesson page](docs/screenshots/lesson.png) | ![Course library](docs/screenshots/library.png) |

## Contents

- [Screenshots](#screenshots)
- [Install](#install)
- [Skills](#skills)
- [course-builder](#course-builder)
  - [Quick start](#quick-start)
  - [What a course contains](#what-a-course-contains)
  - [Building from PDFs and links](#building-from-pdfs-and-links)
  - [Quality gates](#quality-gates)
  - [Lesson widgets](#lesson-widgets)
  - [CLI reference](#cli-reference)
  - [Output layout](#output-layout)
- [learn](#learn)
- [Requirements](#requirements)
- [Troubleshooting](#troubleshooting)
- [Development](#development)
- [License and credits](#license-and-credits)

## Install

**Any agent that supports skills.** This uses the open [`skills`](https://github.com/vercel-labs/skills) installer, which asks which agent to install for.

```
npx skills add chandrakumarreddy/teach-skill
```

To install one skill only, name it. `learn` needs `how`, `why` and `unslop` beside it.

```
npx skills add chandrakumarreddy/teach-skill --skill course-builder
npx skills add chandrakumarreddy/teach-skill --skill learn --skill how --skill why --skill unslop
```

**Manually.** Clone the repo and copy the folders under `skills/` into your agent's skills directory.

```
git clone https://github.com/chandrakumarreddy/teach-skill
cp -R teach-skill/skills/* <your-agent-skills-dir>/
```

**Claude Code plugin.**

```
/plugin marketplace add chandrakumarreddy/teach-skill
/plugin install teach@teach
```

Installed as a Claude Code plugin, the skills are namespaced: `/teach:course-builder`, `/teach:learn`. The one plugin, `teach`, installs all five skills, `course-builder` included; `teach@teach` means plugin `teach` from marketplace `teach`. Elsewhere, call the skills by their plain names. The examples below use the plain names.

Then install the course CLI's dependencies once. `$SKILL_DIR` is the installed `course-builder` skill folder.

```
uv sync --project "$SKILL_DIR"
```

## Skills

| Skill | What it does |
| --- | --- |
| `course-builder` | Builds a course with modules, lessons, quizzes, challenges, runnable code and projects, then compiles it into one offline `library.html`. |
| `learn` | Explains a body of work in one plain account. Runs `how` and `why` and blends the results. |
| `how` | Answers "how does X work" with an architectural walkthrough. |
| `why` | Answers "why is X this way" from commits and PR discussion, with citations. |
| `unslop` | Plain-prose rules that `learn` writes through. |

## course-builder

### Quick start

```
course-builder: a course on SQL window functions for backend engineers
course-builder: build a course from ./handbook.pdf and https://example.com/guide
```

The agent scopes the course, designs the outline, writes each lesson, checks everything, and builds the viewer. Open `courses/library.html` in a browser. It needs no server and no network.

### What a course contains

- **Modules and lessons.** Each lesson opens with why it matters, builds a mental model, shows worked examples, names the pitfalls, and closes with a recap.
- **Interactive widgets inside lessons.** Inline quizzes, fill-in-the-blanks, check questions, stepped diagrams, and code challenges with hints and tests.
- **Runnable code.** JavaScript snippets and challenges run live in the browser. Other languages show their expected output.
- **Challenge lessons.** Whole lessons built around one coding problem with a starter, hints, a solution and an explanation.
- **Module quizzes.** Three to five questions per module, each with an explanation.
- **Projects.** At least five end-to-end builds that ramp in difficulty and finish with one capstone. Each carries requirements, milestones and interview talking points.
- **Extras.** An optional week-by-week study plan, an FAQ, next steps, flashcards derived from quizzes, progress tracking, and a completion certificate.

A sample course ships in `skills/course-builder/courses/go-routines-for-beginners`.

### Building from PDFs and links

Give the skill PDFs, web pages, or text files and the course is written from them.

1. `ingest` extracts each source to markdown under `sources/`. PDF pages are marked so lessons can cite them.
2. The manifest declares every source. Each lesson lists the sources it draws on, with a page or section.
3. The viewer shows the sources on the course outline and a "Based on" line on each lesson.

Each source reports `OK`, `WARN` (under 200 words extracted, usually a scanned PDF or a script-rendered page) or `FAIL`. The command exits non-zero only if every source fails. Password-locked PDFs that only restrict permissions are supported.

### Quality gates

The course is checked by code at three points, so problems surface before the whole course is written.

| Gate | Command | What it checks |
| --- | --- | --- |
| Outline | `validate <course> --outline` | The manifest is valid before any lesson exists, and lists the lessons still to write. |
| Lesson | `validate <course> --lesson <id>` | One lesson clears the content floor, its widgets parse, and its code runs. Repeatable, so lessons can be written in parallel. |
| Course | `validate ./courses/ --strict` | Everything above for every lesson, plus source citations. |

`--strict` fails on:

- a lesson that is too thin or has no code examples where the topic needs them,
- a widget with invalid JSON or missing fields,
- a JavaScript challenge whose solution fails its own tests,
- a JavaScript snippet whose printed output differs from its `output` block,
- a lesson citing a source the manifest does not declare.

It warns when a challenge starter already passes every test, when a teaching lesson has no interactive widget, and when Node.js is missing and the code checks are skipped.

Only JavaScript is executed. Code in other languages is not run by the validator.

### Lesson widgets

Widgets are fenced blocks in lesson markdown. The JSON goes inside the fence.

| Fence | Purpose |
| --- | --- |
| `quiz` | Single-answer or select-all question with an explanation. |
| `fill` | Fill in the blank, matched case-insensitively. |
| `check` | A reveal-the-answer question inline with the prose. |
| `challenge` | A coding problem with starter, hints, solution and tests or expected output. |
| `diagram` | A stepped SVG diagram with a caption per step. |
| `output` | The expected output of the code block directly above it. |

The full syntax, with required fields and an example for each, comes from one registry that the validator also reads:

```
uv run --project "$SKILL_DIR" course-builder widgets
```

### CLI reference

Run these from your project folder. `--project` tells `uv` where the CLI lives; `./courses/` resolves to your project.

```
uv run --project "$SKILL_DIR" course-builder new <slug>
uv run --project "$SKILL_DIR" course-builder ingest <pdf-or-url>... --course ./courses/<slug>
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --outline
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --lesson <id>
uv run --project "$SKILL_DIR" course-builder validate ./courses/ --strict
uv run --project "$SKILL_DIR" course-builder build ./courses/
uv run --project "$SKILL_DIR" course-builder widgets
```

Run `course-builder <command> --help` for the exact flags of each command.

### Output layout

```
courses/
  library.html
  <slug>/
    course.json
    <slug>.course.json
    lessons/
      m1l1.md
      ...
    sources/
      index.json
      <id>.md
```

- `course.json` is the manifest: modules, lessons, quizzes, projects, sources.
- `<slug>.course.json` is a portable one-file bundle you can upload into another library.
- `library.html` holds every course in the folder. Builds are idempotent, so rerun `build` after any edit.

## learn

```
learn: how the validator decides a lesson is too thin
learn: this PR
```

`learn` works out what you need to walk away understanding, runs `how` for the mechanism and `why` for the history, and gives the smallest complete answer first. It goes deeper when you ask. It changes no code.

`how` and `why` can be used on their own. `why` answers from the git and PR record and marks its own inferences as inferences.

## Requirements

- A coding agent that loads `SKILL.md` skills and can run shell commands.
- [uv](https://docs.astral.sh/uv/) and Python 3.9 or newer, for the course CLI.
- Node.js, so `validate` can run JavaScript solutions and output blocks. Without it those checks are skipped with a warning.
- A git repository with history, for `why` to have a record to read.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `uv: command not found` | Install uv, or run `pip install -e "$SKILL_DIR"` and call `course-builder` directly. |
| `validate --strict` fails on a lesson | The message names the lesson and the rule. Expand the lesson with substance or fix the widget, then rerun `--lesson <id>`. |
| "challenge solution fails its own test" | The solution or the test is wrong. The message shows the call, the expected value and the actual value. |
| "output block does not match" | Update the `output` block to what the code prints, or fix the code. |
| Code checks skipped | Node.js is not on `PATH`. |
| A source reports `WARN` | Little text was extracted. Scanned PDFs need OCR first; script-rendered pages need a saved copy. |
| Courses landed in the plugin folder | Run the CLI from your project folder with `--project "$SKILL_DIR"`. |

## Development

```
cd skills/course-builder
uv sync
uv run pytest -q
```

The viewer test drives a headless Chrome or Brave and is skipped when neither is installed. CI runs the rest of the suite, then validates and builds the sample course.

`skills/course-builder` is a copy of the author's working skill. `scripts/sync-course-builder.sh` refreshes it and deletes anything the source lacks, so make changes in the source and resync. Design decisions are logged in `skills/course-builder/DECISIONS.md`.

## License and credits

MIT. See `LICENSE`.

`learn`, `how`, `why` and `unslop` are adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT License. `learn` is pstack's `teach` skill, renamed, with its Cursor and Claude Code specific instructions removed. See `NOTICE`.
