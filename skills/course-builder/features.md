# features.md — feature status & backlog

Status of the five features proposed for the offline product. Four are implemented and
verified; #1 was dropped as a poor fit for an offline, all-languages course tool.
Effort scale: S = days, M = 1–2 weeks, L = multi-week.

---

## Implemented (offline, shipping)

### Interactive diagram player  ✅
Lessons can embed a fenced ` ```diagram ` block with a JSON spec (`viewBox`, `shared`,
`steps[]`); the viewer renders a player with play/pause, prev/next, step dots, and a
caption per step. Plain animated `<figure class="diagram">` SVGs are still supported for
continuous motion. Fully self-contained — no external assets.
*Where:* `app.js` `buildDiagram()`/`enhanceDiagrams()`, `app.css` `.dplayer`; authoring
in `references/pedagogy.md` → *Interactive stepped diagrams*. Sample: lesson **m2l1**.

### Spaced-repetition review (SM-2)  ✅
A **Review** tab turns each module's quiz into flashcards and schedules them with an
SM-2 algorithm (Again / Hard / Good / Easy → next due date). A "due" badge on the tab
drives return visits. State lives in `localStorage` (`course-review:<slug>`). Offline.
*Where:* `app.js` `reviewCards`/`dueCards`/`rateCard`/`reviewHTML`.

### Project workspace + completion certificate  ✅
Each project gets a **definition-of-done** checklist (from `definitionOfDone`, falling
back to `requirements`) the learner ticks off, plus a repo/demo URL field — saved in
`localStorage` (`course-projwork:<slug>`). Finishing lessons + projects unlocks a
**certificate** rendered as an on-brand SVG with the learner's name, course, date, and
stats; downloadable as SVG or print-to-PDF. Offline.
*Where:* `app.js` `dodHTML`/`projDone`/`courseStats`/`certificateHTML`/`downloadCert`;
schema gains optional `definitionOfDone` per project.

### Courses from source material  ✅
`course-builder ingest <path-or-url>... --course ./courses/<slug>` turns PDFs (pypdf, with
`<!-- page N -->` markers), web pages (stdlib HTML parser, page chrome dropped), and text
files into `sources/<id>.md` plus `sources/index.json`. Re-runs keep ids. A thin or failed
source prints a WARN/FAIL line with the fix and never stops the others. Lessons cite sources
with a `loc`; the viewer lists them on the outline and adds a "Based on" line per lesson. The
linter flags undeclared ids, unlisted ingested sources, and uncited teaching lessons.
*Where:* `ingest.py`, `cli.py` `_cmd_ingest`, `lint.py`, `app.js` `sourcesHTML`/`basedOnHTML`;
schema gains optional top-level and per-lesson `sources`.

### Lesson AI tutor — offline bridge  ✅ (hosted version pending)
The "Ask about this lesson" panel is now interactive: the learner types a question and
the button copies it **bundled with the lesson's content** to paste into an AI assistant. This is
the honest offline path; the streaming in-app tutor is a hosted feature (below).
*Where:* `app.js` `askTutor()`.

---

## Content quality (the heart of the platform)  ✅

The lesson contract in `references/pedagogy.md` is now a **substance bar** (mental model +
two examples or a broken-then-fixed pair + pitfalls + how-to-think + a ~500-word target,
300-word hard floor counted on prose only). `SKILL.md` adds a **self-review gate** (draft →
audit each lesson → expand thin ones before emitting). `course-builder validate --strict`
**fails** the build on any lesson below the floor (depth checks are warnings). The sample Go
course was rewritten to clear the bar. Lesson quality is ultimately produced by the model
running the skill, so the durable levers are the rubric + self-review gate + lint floor. The pedagogy now follows an exercise-driven, editor-first method (Matt Pocock / Total TypeScript style) with in-lesson exercises and an interview-ready lens, plus commercial-course polish (captioned diagrams per concept, Note/Tip/Warning/Key callouts, and inline Show-answer checks).

## Dropped

### Interactive lesson widgets (educative-style)  ✅
Inline ` ```quiz ` (single/multi-select), ` ```fill `, ` ```challenge ` (editor, hints, solution,
auto-graded JS tests) and Run-able code cards (` ```output ` reveal for any language; live,
editable execution for JS in a sandboxed worker). Lesson `type` badges (challenge / project /
case-study), and a "what's included" block on the course outline with auto-counted tiles,
outcomes, prerequisites and FAQ. The linter blocks malformed widgets and warns on lessons
with fewer than two.
*Where:* `app.js` `enhanceQuizzes`/`enhanceFills`/`enhanceChallenges`/`enhanceRunnable`/`runJS`/`includedHTML`; `lint.py` `_widget_problem`.

### Remote code execution for compiled languages  ✗
Still cut (offline promise). Originally: Running code in the browser only works for client-side languages (JS/TS, or Python
via a multi-MB Pyodide download). Compiled languages (Go, Rust, etc.) need a remote
execution backend, so a playground can't work offline for *all* courses — which breaks
the self-contained promise. Revisit as a **hosted** feature once the web app exists; the
"Copy" affordance on code blocks covers the offline case.

---

## Pending — needs the hosted backend (plan.md Phase 2)

- **Streaming AI tutor**: real inline answers via an LLM API, lesson (and later
  cross-lesson RAG) context, with per-user rate limits. The flagship paid feature.
- **Verifiable certificates**: a public URL others can check, backed by a server record.
- **Code execution service**: optional remote runner to bring back playgrounds for
  compiled languages.

---

## Backlog (offline-friendly, not yet started)

- Global command-palette search (Cmd-K) over all lessons/projects — the data is already
  inlined, so this is an S–M win.
- Light/dark themes + white-label branding (config-driven) — needed before reselling.
- Learning paths: ordered multi-course tracks with combined progress (bundle pricing).
- SCORM / PDF / ePub export — opens B2B/LMS sales.
- PWA install + offline-first — turn the library into an installable app.

## Next wave (proposed — outcome & engagement focused)

1. **Notes & highlights** *(implemented, offline)* — select lesson text to highlight and
   attach margin notes, saved locally, with a per-course "My notes" digest. Compounds
   with review: a highlight can become a flashcard in one tap. Offline. Effort: M.
2. **Mock interview mode** — pull the projects' interview angles + quiz questions, ask
   them one at a time, learner answers (typed). Offline: copies question + rubric to
   check in an AI assistant; hosted: auto-grades with feedback. On-brand payoff of the projects
   track. Effort: M offline / L hosted.
3. **Personal learning dashboard** *(implemented, offline)* — streaks, quiz scores over time, cards mastered,
   projects shipped, estimated completion date — all from signals already in
   `localStorage`. Cheap, high-impact retention surface. Effort: M, offline.
   (Cross-user seller analytics need the backend.)
4. **Audio narration (TTS)** — read lessons aloud via the browser Web Speech API; no
   external assets. Accessibility + passive/commute learning. Effort: S–M, offline.
5. **Project portfolio export** — compile completed projects (titles, repo links, what
   each demonstrates) + certificate into one shareable portfolio page (HTML /
   print-to-PDF). A job-seeking artifact that markets the product. Effort: M, offline.

Honorable mentions: adaptive difficulty (a short pre-assessment that recommends a start
point and marks skippable lessons); auto-glossary (skill emits key terms; viewer links
them inline for hover/tap definitions).

## Executable quality gates ✅

- `validate` runs every JS challenge solution against its tests and every JS snippet against its ```output block (Node, 3s limit per run); a failure is a blocking error.
- `validate <course> --outline` checks the manifest before lessons exist; `validate <course> --lesson <id>` gates one lesson, so lessons can be written in parallel.
- Widget field rules live in `src/course_builder/data/widgets.json`; the linter and the syntax reference (`course-builder widgets`) are both read from it.
- `tests/test_viewer.py` builds a course with every widget and drives it in a headless browser.
