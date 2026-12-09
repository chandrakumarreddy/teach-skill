# The reference course

`LLM Foundations: How Large Language Models Are Built` is the course every new course is
measured against. Build the same structure and the same standard of graphics for any topic,
whatever the input (a bare topic, a PDF, a web page, notes, a drawing file). Scale the counts
down for a narrow topic; never drop a part.

## Course level

| Part | Reference course | Rule |
| --- | --- | --- |
| Modules | 6, one per stage of the subject's own pipeline, in order | Each module is one stage or one question; the order is the order a practitioner meets them |
| Lessons | 27, four or five per module | Last lesson of every module is a `challenge` |
| Case study | 1, in the last module | A `case-study` lesson that puts the whole subject into one real system |
| Module quiz | 4 or 5 questions each | After the challenge lesson |
| Projects | 6: 2 beginner, 3 intermediate, 1 advanced capstone | Exactly one capstone |
| Manifest extras | 7 outcomes, 3 prerequisites, 16 glossary terms, 4 FAQ, 3 next steps | All present |
| Length | about 4 hours | 8 to 10 minutes a lesson |

Module titles name the journey, not the jargon: "From web pages to token IDs", "Inside the
model: the decoder-only Transformer", "Generating text: decoding strategies". Challenge
lessons are titled `Challenge: <what you build>`.

## Lesson level

Every teaching lesson has these sections, in this order:

1. `##` a hook question in the learner's words ("You type, it answers. What had to exist first?")
2. `### The mental model: …`
3. `### Worked example: …`
4. `### Broken, then fixed: …`
5. `### Pitfalls`
6. `### Try it`
7. `### How to think about it`
8. `### Recap`

| Per lesson | Reference course |
| --- | --- |
| Prose | 1,300 to 2,300 words |
| Diagrams | at least 1; 2 or 3 in a lesson that introduces a new stage; the first lesson has 3 |
| Runnable code | 3 to 5 `js` blocks, each followed by its ```` ```output ```` |
| Checks | 1 to 3 `quiz`, 1 or 2 `fill`, 1 to 3 `check` |
| Challenge lessons | 900 to 1,800 words, 1 diagram, 1 `challenge` block with tests, 1 or 2 runnable blocks |

The first diagram sits in the first screen of the lesson, right under the hook. Each later
diagram sits directly above the paragraph that explains it.

## Graphics

Hold every diagram to `diagrams/README.md`. In the reference course 25 of 35 diagrams are in
that whiteboard style and those are the ones learners praised; the standard applies to all
diagrams in a new course. Pick the exemplar pattern that fits the idea, then draw it with
the lesson's own real values.
