# teach

A Claude Code plugin that turns a topic, a PDF, or a link into a complete interactive course.

## Skills

| Skill | What it does |
| --- | --- |
| `/teach:course-builder` | Builds a course: modules, lessons with quizzes, fill-in-the-blanks, challenges and runnable code, module quizzes, and projects. Compiles everything into one offline `library.html`. |
| `/teach:learn` | Explains a codebase, change or subsystem plainly: what it is, how it works, and why it is built that way. Runs `/teach:how` and `/teach:why` and blends the results. |
| `/teach:how` | Answers "how does X work" with an architectural walkthrough. |
| `/teach:why` | Answers "why is X this way" from commits and PR discussion, with citations. |
| `/teach:unslop` | Plain-prose rules that `learn` writes through. |

## Install

```
/plugin marketplace add <your-github-user>/teach-plugin
/plugin install teach@teach
```

## Use

```
/teach:course-builder a course on SQL window functions for backend engineers
/teach:course-builder build a course from ./handbook.pdf and https://example.com/guide
```

## Requirements

- [uv](https://docs.astral.sh/uv/) to run the course CLI.
- Node.js, so `validate` can run JavaScript challenge solutions and output blocks. Without it those checks are skipped with a warning.

## What makes the courses hold up

- Sources are ingested to page-marked text, and lessons cite them by page or section.
- `validate --strict` runs every JavaScript challenge solution against its tests and every snippet against its stated output.
- Each lesson passes its own gate, so long courses can be written lesson by lesson in parallel.

## Development

`scripts/sync-course-builder.sh` copies the skill from `~/.claude/skills/course-builder` into `skills/course-builder`.

```
cd skills/course-builder && uv sync && uv run pytest -q
```

## License

MIT. `learn`, `how`, `why` and `unslop` are adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan; see `NOTICE`.
