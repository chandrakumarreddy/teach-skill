---
id: m1l1
title: Lesson title here
module: m1
estimatedMinutes: 8
objectives:
  - First concrete, observable objective
  - Second objective (1–3 total)
---

<!--
Write the body following references/pedagogy.md → Lesson anatomy + Teaching approach.
A lesson must clear the substance bar: ~500+ words of prose (hard floor 300, excluding
code), two worked examples (or one + a broken-then-fixed contrast), an explicit pitfalls
section, a diagram where the concept is spatial/sequential, and a closing question.
Teach a mental model, not just a fact. Structure (keep labels light):
  1. Why it matters — the concrete problem this solves
  2. The mental model — how the thing actually works / "thinks", built from the familiar
  3. A worked example — concrete; real code/query/scenario, walked through
  4. A second example or broken-then-fixed — show the mistake, why it breaks, the fix
  5. Pitfalls & edge cases — the real gotchas and trade-offs ("Watch out:")
  6. Try it — a small hands-on task the reader does now (predict/fix/modify)
  7. How to think about it — transferable reasoning + an "In an interview:" lens where it fits
  8. Recap — 2–3 sentences
  9. Check yourself — one applied question (no answer shown)
Plain markdown only: headings, paragraphs, fenced code, lists, inline `code`, **bold**,
_italic_, [links](url), and self-contained inline SVG diagrams. Delete this comment.
-->

Open with the concrete problem this lesson solves — something the reader recognises.

### The mental model

Explain how the thing actually works, building from what the reader already knows. This
is the part that lets them reason about cases the lesson didn't show.

```sql
-- a real, runnable example beats an abstract one
SELECT ...;
```

Now show a second example, or the naive version and *why it breaks*, then the fix.

```output
the real output of the snippet above — the viewer shows it behind a Run button
```

```quiz
{ "q": "A question that makes the reader apply the model.", "options": ["A common misconception", "The right answer", "Another plausible mistake"], "answer": 1, "explain": "Why it is right, and why the tempting option is wrong." }
```

**Watch out:** name the pitfalls and edge cases people actually hit, and the trade-offs.

### Try it

A small task the reader does right now — predict the output, fix the bug, modify the example.

```challenge
{ "title": "Short task name", "prompt": "What to build or fix.", "lang": "sql", "starter": "-- start here", "hints": ["A nudge.", "The approach."], "solution": "SELECT 1;", "explain": "The key decision in the solution." }
```

### How to think about it

The transferable question to ask when they meet this in the wild. **In an interview:** what
an interviewer is really probing for, and a crisp way to say it (where this fits).

**Recap.** Pull the idea back together in a couple of sentences.

**Check yourself:** one short question that makes the reader apply the idea.
