# Pedagogy reference

Read this when designing the outline and writing lessons and quizzes. It defines what
"good" means so generated courses are coherent and worth a learner's time, not topic dumps.

## Contents
- Difficulty calibration
- Course sizing
- Module decomposition
- Outline checks
- Lesson anatomy
- Writing style
- Quiz design
- Failure modes to avoid

## Difficulty calibration

The difficulty level sets assumed prior knowledge, pace, and depth. Pick one and hold it
across the whole course.

- **beginner** — assumes no prior exposure to the topic (general background only). Define
  every term on first use. One new idea per lesson. Lots of concrete examples and analogies.
  Avoid jargon; when a real term is unavoidable, introduce it plainly.
- **intermediate** — assumes the reader knows the fundamentals and adjacent basics. Move
  faster, use the field's vocabulary without re-teaching it, and focus on how things work,
  trade-offs, and applying ideas to realistic situations.
- **advanced** — assumes solid working knowledge. Focus on edge cases, internals, performance,
  failure modes, and judgment calls. Skip the basics entirely; go deep on the hard parts.

If unsure which level fits, state your assumption explicitly in the course subtitle and
prerequisites rather than hedging the content.

## Course sizing

Match size to the topic's breadth, not to a target number.

- Modules: 3–6. Each is a coherent theme the learner could describe in one sentence.
- Lessons per module: 3–6. Each teaches one focused idea.
- Lesson length: aim for the reference course's range, 1,300 to 2,300 words of prose plus
  examples (`reference-course.md`). `--strict` fails under 300, which is a floor and not a target.

Narrow, deep topics → fewer modules with denser lessons. Broad survey topics → more modules,
lighter lessons. A focused 3-module course is better than a padded 6-module one.

## Module decomposition

- Each module groups lessons that belong together conceptually.
- Order modules by dependency: foundations first, then things that build on them.
- Within a module, order lessons so each leans only on earlier ones.
- End every module with a quiz covering that module's lessons.
- Give each module a 1–2 sentence summary stating what the learner will be able to do after it.

## Outline checks

Before writing any lesson prose, verify the skeleton:

- **Prerequisite ordering** — nothing is used before it's introduced. Trace the first
  appearance of each key concept; it must come after its prerequisites.
- **No gaps** — there's no silent leap that assumes a step you never taught.
- **No overlap** — two lessons don't teach the same thing; if they're close, merge or
  re-scope them.
- **Consistent difficulty** — every lesson sits at the course's chosen level.
- **Objectives are concrete** — each lesson's objectives are observable ("diagnose a slow
  query from its plan"), not vague ("understand queries").

## Lesson anatomy

A lesson is the product. Thin lessons — a definition and one snippet — are why people
abandon a course: they read it, think "I knew that," and leave. A strong lesson teaches a
*mental model* the learner can reason with, not just a fact they can recognise. Write each
lesson in this shape. The visible headings are the eight listed in `reference-course.md`;
the parts below that have no heading of their own sit inside those sections:

1. **Why it matters (hook)** — the problem this lesson solves or the thing it unlocks,
   grounded in something the learner recognises. One short paragraph, not one line.
2. **The mental model** — the *how to think about it*, not just the how-to. Explain what the
   thing actually is, how it behaves, and why it's designed that way, building from what the
   learner already knows. This is the part that lets them handle situations the lesson didn't
   show them. One idea per lesson; if you're explaining two, it's two lessons.
3. **A worked example** — concrete, walked through line by line. Real code/query/scenario,
   not a toy. Runnable/verifiable beats illustrative.
4. **A second example or a broken-then-fixed pair** — show the naive version, *why it breaks*
   (the race, the deadlock, the wrong result), then the fix. Contrast teaches understanding
   in a way a single happy-path example cannot.
5. **Pitfalls & edge cases** — name the mistakes people actually make here, the surprising
   behaviour, the trade-offs and "when you would *not* do this." Often the most valuable
   section, and what separates a course from a blog post.
6. **Try it (exercise)** — a small, concrete hands-on task the learner does *now*, mid-lesson:
   predict the output, spot the bug, modify the example, write the three lines. Exercises are
   checkpoints, not afterthoughts (see *Teaching approach*). State the task; don't hand over
   the answer.
7. **How to think about it** — a sentence or two of transferable reasoning: the question to
   ask yourself when you meet this in the wild. Where natural, include the **interview lens**:
   what an interviewer is really probing for, and how to articulate it (see *Interview-ready
   content*).
8. **Recap** — two or three sentences pulling the idea back together.
9. **Check yourself** — one short *applied* question (no answer shown) that makes the learner
   reason, not recall. It closes the Recap section and has no heading of its own.

### Substance bar (a lesson must clear this)

`course-builder validate <course> --lesson <id>` enforces the countable part, so the numbers
live there and not here: the prose floor and target, the number of code examples and
interactive widgets, a pitfalls section, a closing question, widgets that render, JS
challenge solutions that pass their tests, and JS output blocks that match. Run it and fix
what it reports.

What it cannot count, and you must supply:

- **Depth, not length.** Reach the word target by adding the mental model, a second or
  broken-then-fixed example, and real pitfalls. Never pad.
- **Show the concept in code.** For technical topics prefer a short runnable snippet over a
  description, keep each one self-contained, and walk through what it prints or returns.
- **Visuals that carry information.** A captioned diagram for each concept that is spatial,
  sequential, or structural, and at least one callout for the point that matters most.
  (See *Diagrams* and *Callouts & inline checks*.)
- **Inline check-questions** at section boundaries, in addition to the closing question.

### Interactivity bar (learn by doing)

Text-based, interactive, no setup: the model is educative.io, whose courses advertise their
quiz, challenge and playground counts next to the lesson count. Hold the same ratio.

- **Place each widget directly after the idea it exercises**, not in a pile at the end.
- **Short text blocks.** At most ~150 words between one code block, visual or widget and the
  next. Split a long explanation around a snippet or a question.
- **Every code block shows its output.** Run the code, paste the real output in an
  ` ```output ` fence. For JS the gate runs the code and fails on a mismatch. A "predict the output" quiz *before* the output is a cheap, strong widget.
- **Quiz distractors are misconceptions**, and `explain` says why the right answer is right
  and why the tempting wrong one is wrong.
- **Each module ends in practice**: a `challenge` or `project` lesson, then the module quiz.
  A challenge states the task, gives starter code, 2–3 hints that escalate (nudge → approach →
  near-solution), a solution, and an explanation of the solution's key decision. Thread
  projects across modules ("attempt 1", "attempt 2") so the learner grows one artifact.
- **Case studies** (`case-study` lessons) for design topics: requirements → estimate →
  design → trade-offs → what breaks at 10×.

### Anti-padding rule

Every sentence must add information: a new idea, a caveat, a concrete detail, a reason.
If a sentence could be deleted without losing anything, delete it. Long-but-empty is worse
than short-but-dense. The goal is *more to learn per minute*, not more minutes.

## Writing style

- Address the learner directly ("you"). Active voice.
- Prefer concrete examples over abstract description. Show, then name.
- One concept at a time; scaffold from familiar to new.
- Plain language. Use the field's real terms (at the right difficulty level) but never to
  sound impressive.
- Cut filler: no throat-clearing intros, no "as we all know", no padding for length.
- Be specific. "This index lets the planner skip the sort" beats "this improves performance".

## Teaching approach (exercise-driven, editor-first)

This is the method behind the anatomy above. It mirrors how the most effective hands-on
technical educators teach — the Total TypeScript style popularized by Matt Pocock, whose
courses are built around exercises as the spine of learning and "putting the editor first:
you learn by watching what the tool tells you, not by memorizing rules." Apply the same
principles to any subject:

- **Problem first, concept second.** Open with a concrete situation the learner feels — a
  bug, a slow query, a failing build — *before* introducing the abstraction. The concept
  arrives as the answer to a problem they now care about, not as a definition out of nowhere.
- **Exercises are checkpoints, not afterthoughts.** Every lesson includes a hands-on "Try it"
  where the learner *does* something — predicts an output, fixes a broken snippet, modifies an
  example. Reading builds recognition; doing builds understanding. Pose the task and let them
  attempt it; productive struggle is the point.
- **Make the system's feedback visible.** "Editor-first" generalizes: show what the tool
  actually tells you — the exact error message, the printed output, the failing test, the
  query plan. Teach the learner to *read the signal*, because that's the skill they'll use
  forever, long after they've forgotten any specific rule.
- **Teach how it "thinks," not rules to memorize.** Build the underlying mental model — what
  the thing is doing under the hood — so the learner can reason about cases the lesson never
  showed. This is the difference between memorizing syntax and understanding a system.
- **Build progressively; reuse what came before.** Each lesson and exercise should lean on
  earlier ones, revisiting concepts in new contexts so they compound. Later material assumes
  and reinforces earlier material.
- **Use realistic, professional problems.** Draw examples from real day-to-day engineering at
  the level of a working senior practitioner — the kind of problem that actually comes up on
  the job. This is also what makes the content interview-ready.

## Interview-ready content

The course's job is to leave the learner able to *discuss the topic in an interview*, not
just recognize terms. Bake that in:

- **Teach the trade-offs, not just the mechanism.** Interviewers probe judgment: when to use
  X vs Y, what it costs, when *not* to use it. Every lesson with a real design choice should
  make the trade-off explicit and explain how to reason about it.
- **Name what's really being tested.** Where a concept maps to a classic interview question,
  use the *interview lens* in "How to think about it": what the interviewer is actually
  probing for, and a crisp way to articulate the answer (a sentence the learner could say out
  loud). Don't force it where it doesn't fit.
- **Pitfalls double as interview gold.** The mistakes-and-edge-cases section is exactly what
  separates a candidate who's read about something from one who's used it. Frame pitfalls so
  the learner can speak to them confidently.
- **Projects are the proof.** The 5+ projects (see *Projects*) are where this lands: each one
  is an end-to-end build with an explicit `interviewAngle` — what it demonstrates, the key
  trade-off made, and a likely follow-up question with how to answer it. A learner who builds
  them and can talk through the interview angles is genuinely interview-ready.


## Quiz design

- 3–5 questions per module quiz.
- Single best answer, 4 options each.
- Test understanding and application, not recall trivia. A good question makes the learner
  reason about a scenario; a bad one asks them to remember a definition verbatim.
- Distractors must be plausible — common misconceptions make the best wrong answers. Avoid
  obviously silly options and "all/none of the above".
- Provide an explanation for the correct answer (one or two sentences on *why*). Optionally
  note why a tempting distractor is wrong.
- Every question traces to a lesson objective in that module. Don't quiz on something the
  module never taught.

## Failure modes to avoid

- **Encyclopedic dumping** — listing everything about the topic instead of teaching a path
  through it. A course is a sequence, not a reference page.
- **Difficulty drift** — a beginner course that quietly turns advanced by module 3.
- **Non-building lessons** — lessons that could be read in any order because none depends on
  another. Sequence should carry information.
- **Vague objectives and quizzes** — "understand X" objectives and definition-recall questions.
- **Fake concreteness** — examples that look specific but don't actually run or add up.

## Diagrams

Use a diagram when words alone make the reader hold too much in their head: an
execution/scheduling model, a request or data flow, a state machine, a tree or graph,
how concurrent parts interleave. Skip diagrams for prose that's already clear — a
decorative picture costs attention without adding understanding.

Aim high on **visual density**: the courses learners perceive as highest-quality
(roadmap.sh, educative, etc.) put a figure next to almost every concept. Target at least one
diagram per lesson, and several in a concept-heavy lesson — each illustrating a distinct idea
and carrying a one-line caption. The bar is "would a figure here save the reader effort?",
and for most technical concepts the answer is yes.

The standard is the exemplar set in `references/diagrams/` (open `gallery.html`). It applies
to every course, whatever it was built from. Before drawing, pick the exemplar whose pattern
fits and read its SVG.

If an ingested source came with its own drawings, place the original with
`::figure s1/f007 | caption` instead of redrawing it. Write the caption yourself: one sentence
stating what the reader should take from it.

### Diagram style

Every diagram should look like a clean whiteboard sketch drawn by a good lecturer. Learners
judged that look far better than dense, animated, heavily coloured diagrams.

- **Static by default.** No animation. Reach for the stepped player only when the lesson is
  about a state changing step by step.
- **White background, no frame, no gradients, no shadows.**
- **Outlines:** `stroke='#1e1e1e'`, `stroke-width` 1.2 to 1.5, round caps and joins.
- **Boxes:** rounded rectangles (`rx` 4 to 12; table cells sit at the low end). Diamonds for a
  process or decision, in the colour of their role. Ellipses for data or state.
- **Fills carry meaning, one colour per role, about four in a diagram:** green `#b2f2bb`
  (result, final, correct), blue `#a5d8ff` (data, input), yellow `#ffec99` (process, the
  step in focus), red `#ffc9c9` (error, removed), purple `#d0bfff` (model part), grey
  `#e9ecef` (neutral, before). Leave secondary boxes unfilled.
- **Arrows:** a thin straight line with an open two-stroke head. The main path runs left to
  right or top to bottom; only a loop's back-arrow or a side branch runs against it. No
  crossing arrows; reroute or split the diagram.
- **Text:** `font-family:inherit`, colour `#1e1e1e`, 16 to 20px for labels, 24 to 28px for
  one optional title, 14 to 18px grey `#868e96` for side notes. Two to four words per
  label. Centre labels in their boxes.
- **Space:** at least 40px between separate shapes and 16px of padding inside a box. Cells of
  one table or grid may sit closer. If a label does not fit, widen the box. Never shrink the
  text.
- **Width:** keep the `viewBox` at most about 900 wide, so text shows at the size you wrote.
  Some exemplars are wider because they came off a large canvas; copy their pattern, not
  their width.
- **Size:** at most about 12 boxes. A table or grid counts as one. More than that means two
  diagrams.
- **Real values, not placeholders:** show the actual tokens, numbers and names from the
  lesson's worked example, as the source drawings do.

Authoring mechanics (these render in the viewer as-is):

- Embed a self-contained inline `<svg>` directly in the lesson markdown, wrapped in
  `<figure class="diagram"> … <figcaption>one-line takeaway</figcaption></figure>`.
- Set a tight `viewBox` around the drawing with about 12px of margin. No external CSS, JS,
  or images.
- Add an `aria-label` (and a `role="img"`) describing what the diagram shows.

A diagram earns its place when a learner could glance at it and restate the concept.

## Callouts & inline checks

Two cheap devices make a lesson feel like a polished course and improve retention. Use both,
but sparingly — one or two of each per lesson, where they earn their place.

**Callouts** pull the single most important note out of the prose. Author them as a blockquote
led by a bold label, and the viewer styles them as coloured boxes:

```
> **Note:** the scheduler decides ordering — never assume it.
> **Tip:** reach for the buffered channel only when you actually need slack.
> **Warning:** sending on a closed channel panics.
> **Key idea:** an index turns a scan into a lookup.
```

Use **Note** for a clarification, **Tip** for a best practice, **Warning** for a footgun, and
**Key idea** for the one sentence you'd want the reader to remember. (GitHub-style
`> [!NOTE]` / `[!TIP]` / `[!WARNING]` admonitions render too.)

**Inline check-questions** are quick checkpoints woven *into* the lesson at section
boundaries — "predict the output", "why does this break?", "what would change if…" — with the
answer hidden behind a toggle. This is the "exercises as checkpoints, not afterthoughts" idea
made concrete, and it's separate from the closing question and the module quiz. Author them as
a fenced ` ```check ` block of JSON (see references/output-format.md):

```check
{ "q": "Why does an unbuffered send block with no ready receiver?", "a": "The value is handed directly from sender to receiver, so the send can't complete until someone is receiving.", "hint": "Think about who holds the value." }
```

## Projects

Every course ships **at least 5** projects. A project is an end-to-end build the
learner completes on their own — not an exercise snippet — and it must be
**interview-ready**: something they can put on a résumé and talk about confidently.

What makes a project good:

- **Realistic scenario.** Frame it as a brief ("a teammate needs…", "the service must…")
  so the work has a reason to exist and constraints that force real decisions.
- **Concrete requirements.** The must-have behaviours, written so the learner knows
  when they're done. Avoid vague "make it good" asks.
- **A build path (milestones).** Ordered steps that start with the simplest working
  version and grow it. The first milestone should run; later ones harden it.
- **Stretch goals.** Optional extensions that show depth for those who want more.
- **An interview angle.** This is what makes it interview-ready. Give 2–4 talking points:
  what the project *demonstrates* about the candidate (a specific skill or design choice),
  the key *trade-off* they made and why, and a likely *follow-up question* with how to
  answer it. This is the difference between "I built a thing" and "here's what it proves
  about how I think."

Across the set: spread difficulty from beginner to advanced, make each project exercise
a different cluster of skills from the course (don't ship five variations of one idea),
and tag `skills` and `techStack` so a learner can pick by what they want to practice or
showcase. Projects are where a course stops being knowledge and becomes evidence.

**The capstone.** Finish the set with exactly one **hard capstone** — an `advanced` project
flagged `"capstone": true` that pulls the whole course together into one substantial,
portfolio-worthy build (not a narrow drill on a single concept). Think of the ramp as a few
warm-ups, a couple of medium builds, and one capstone that a learner could demo end-to-end and
talk an interviewer through. Its `interviewAngle` should reflect that scope — the architecture
decisions, the trade-offs across the whole system, and the toughest follow-up they should be
ready for.

### Interactive stepped diagrams

When a process is best understood one step at a time (a handshake, an algorithm pass,
a state transition), author it as a fenced ` ```diagram ` block with a JSON spec instead
of a single animation. The viewer renders a player with play/pause, prev/next, step
dots, and a caption per step:

```
{
  "viewBox": "0 0 600 240",
  "shared": "<!-- SVG drawn on every step: lanes, labels, boxes -->",
  "steps": [
    { "caption": "What's happening now, in one sentence.", "svg": "<!-- this frame -->" }
  ]
}
```

Authoring rules: use **single quotes** for SVG attributes inside the JSON (so it stays
valid JSON), keep `shared` for the static scaffold and put only what changes in each
step's `svg`, and write a caption that states the takeaway of that step (not just "step
2"). A frame may still contain a short SMIL `<animate>` for motion within the step. Keep
it to 3–6 steps — past that, split into two diagrams.
