# teach

[![ci](https://github.com/chandrakumarreddy/teach-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/chandrakumarreddy/teach-skill/actions/workflows/ci.yml)

Two add-ons for your AI coding assistant.

- **course-builder** makes a full course on any subject. You name a topic, or hand it a PDF or a web link, and you get lessons, quizzes and practice exercises in one file that opens in your browser.
- **learn** explains code in plain words. Point it at a project, a feature or a change and it tells you what it is, how it works and why it was built that way.

## What a course looks like

These pictures are from the sample course that comes with this repo.

| The course page | A coding exercise |
| --- | --- |
| ![Course page listing its lessons](docs/screenshots/outline.png) | ![Coding exercise with starter code and hints](docs/screenshots/challenge.png) |

| A lesson | Your library of courses |
| --- | --- |
| ![Lesson with code you can run and a question to answer](docs/screenshots/lesson.png) | ![Library showing all your courses](docs/screenshots/library.png) |

## Install

You need an AI coding assistant that supports "skills", such as Claude Code, Cursor or Codex.

**Step 1. Add the skills.** Run this in a terminal. It asks which assistant you use.

```
npx skills add chandrakumarreddy/teach-skill
```

If you use Claude Code, you can run these two lines inside it instead:

```
/plugin marketplace add chandrakumarreddy/teach-skill
/plugin install teach@teach
```

Either way you get everything: `course-builder`, `learn`, and three small helpers that `learn` relies on.

**Step 2. Install two free tools that course-builder needs.**

- [uv](https://docs.astral.sh/uv/), which runs the course tool. Required.
- [Node.js](https://nodejs.org), which lets the tool test the code in your lessons. Optional.

`learn` needs nothing extra.

<details>
<summary>Other ways to install</summary>

Only the course builder:

```
npx skills add chandrakumarreddy/teach-skill --skill course-builder
```

Only `learn`, with its helpers:

```
npx skills add chandrakumarreddy/teach-skill --skill learn --skill how --skill why --skill unslop
```

By hand: download this repo and copy the folders inside `skills/` into your assistant's skills folder.

In Claude Code the plugin route names the skills `/teach:course-builder` and `/teach:learn`.

</details>

## Make a course

Ask your assistant in your own words:

```
course-builder: a course on SQL window functions for backend engineers
course-builder: build a course from ./handbook.pdf and https://example.com/guide
course-builder: un curso de fotografía para principiantes, en español
```

The assistant plans the course, shows you the outline, writes the lessons, checks its own work, and builds the result. When it finishes, open `courses/library.html` in your browser. It works offline.

### What you get

- **Lessons** grouped into modules. Each one explains why the idea matters, walks through examples, and warns about common mistakes.
- **Questions inside the lessons**, so you test yourself as you read.
- **Code you can run** in the page, for JavaScript. Other languages show what the code prints.
- **Coding exercises** with starter code, hints and a solution.
- **A quiz** at the end of every module.
- **At least five projects** to build on your own, from easy to one large final project.
- **A glossary** of the course's key terms, each explained in one sentence.
- **Flashcards** made from the quizzes and the glossary. You can review them in the page, or export them to [Anki](https://apps.ankiweb.net), a free flashcard app, with one button.
- **Extras**: progress tracking, an optional weekly study plan, and a certificate when you finish.

### Courses from your own material

Give it PDFs, web pages or text files. The course is written from them, and each lesson shows which pages it came from. Scanned PDFs that are only pictures of text do not work until you convert them to text.

### Courses in any language

Ask for the course in any language. The lessons, quizzes and exercises are written in it, and right-to-left languages such as Arabic and Hebrew are laid out correctly. The buttons and menus of the viewer stay in English.

### Built-in checks

Before a course is finished, a program checks it. This is what sets this skill apart from asking an assistant to "write a course".

- Every lesson is long enough to teach something.
- Every quiz and exercise is well formed and will show up correctly.
- Every JavaScript exercise's solution passes its own tests.
- Every JavaScript example prints what the lesson says it prints.
- Every lesson that cites a source cites one that exists.

Code in languages other than JavaScript is not run by these checks.

## Understand code with learn

Open a project and ask:

```
learn: how the login flow works
learn: this pull request
```

You get a short, plain answer first, and more depth when you ask. It never changes your code. For "why was it built this way" it reads the project's history, so it works best in a project that uses git.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `uv: command not found` | Install uv from the link above. |
| The check says a lesson is too thin | Ask the assistant to expand that lesson. The message names it. |
| "challenge solution fails its own test" | The exercise's answer is wrong. Ask the assistant to fix it. The message shows what was expected. |
| "code checks skipped" | Node.js is not installed. |
| A source shows `WARN` | Very little text could be read from it. This is usually a scanned PDF. |

## For developers

<details>
<summary>Commands, file layout and tests</summary>

The course tool is a command line program inside the skill. `$SKILL_DIR` is the installed `course-builder` folder. Run these from your own project folder.

```
uv run --project "$SKILL_DIR" course-builder new <slug>
uv run --project "$SKILL_DIR" course-builder ingest <pdf-or-url>... --course ./courses/<slug>
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --outline
uv run --project "$SKILL_DIR" course-builder validate ./courses/<slug> --lesson <id>
uv run --project "$SKILL_DIR" course-builder validate ./courses/ --strict
uv run --project "$SKILL_DIR" course-builder build ./courses/
uv run --project "$SKILL_DIR" course-builder widgets
```

| Command | What it does |
| --- | --- |
| `new` | Creates an empty starter course. |
| `ingest` | Turns PDFs, web pages and text files into text the course is written from. |
| `validate --outline` | Checks the course plan before any lesson is written. |
| `validate --lesson` | Checks one lesson. |
| `validate --strict` | Checks the whole course. |
| `build` | Produces `library.html`. Safe to run again after any edit. |
| `widgets` | Prints how to write each kind of quiz and exercise block. |

Files a course is made of:

```
courses/
  library.html            every course, in one file you open
  <slug>/
    course.json           the course plan: modules, lessons, quizzes, projects
    <slug>.course.json    the whole course in one file, for sharing
    lessons/m1l1.md       one file per lesson
    sources/              text taken from your PDFs and links
```

A course in another language sets `"language"` in `course.json` to a tag such as `es`, `pt-BR` or `zh-CN`.

Tests:

```
cd skills/course-builder
uv sync
uv run pytest -q
```

One test opens the viewer in headless Chrome or Brave and is skipped when neither is installed. CI runs the other tests, then checks and builds the sample course in `skills/course-builder/courses/go-routines-for-beginners`.

`skills/course-builder` is a copy of the author's working skill. `scripts/sync-course-builder.sh` refreshes it, so changes made directly in the copy are overwritten. Design decisions are logged in `skills/course-builder/DECISIONS.md`.

</details>

## License and credits

MIT. See `LICENSE`.

`learn` and its helpers `how`, `why` and `unslop` are adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT License. `learn` is pstack's `teach` skill, renamed, with its Cursor and Claude Code specific instructions removed. See `NOTICE`.
