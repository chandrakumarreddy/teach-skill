# Diagram exemplars

These are the standard every course diagram is held to. They come from the reference course
(see `../reference-course.md`). Open `gallery.html` to see them all, and read the SVG of the
one closest to what you need before you draw: copy its stroke, fill, spacing and text sizes,
then change the content. Never ship one of these files in a course unchanged.

| File | Use this pattern for |
| --- | --- |
| `flow-simple.svg` | Input, one box, output. The smallest useful diagram: one coloured box, two arrows, real example text. |
| `cycle.svg` | A process that feeds itself: boxes in a ring, one labelled back-arrow, a title. |
| `numbered-loop.svg` | Three or four numbered steps in a loop, each a short imperative sentence. |
| `stage-transform.svg` | Before, process, after: grey 'before' box, yellow diamond for the process, green 'after' box, data entering from the side. |
| `step-table.svg` | An algorithm traced on real data: one column per step, the changed cells highlighted in yellow, a grey note under it. |
| `layer-stack.svg` | An architecture as a vertical stack: one pastel colour per layer type, a grouping frame with a repeat mark, grey side notes. |
| `annotated-text.svg` | Literal text or code with coloured regions and callout labels: for formats, templates, masks. |
| `network-with-formula.svg` | A small graph next to the equations it stands for. |
| `scoring-pipeline.svg` | One input fanned out to several candidates, each scored, feeding an update step. |
| `taxonomy.svg` | A tree of categories: root, branches, leaves, no arrows crossing. |
| `growing-table.svg` | Rows that grow by one item: shows how examples or states are derived from one sequence. |
| `judge-flow.svg` | Several inputs into one evaluator, with its verdict quoted as text. |
| `system-flow.svg` | A request path through a system: boxes for services, diamonds for yes/no checks, a reject branch. |
| `unrolled-loop.svg` | The same box repeated down the page with a growing input: a loop shown as its iterations. |
| `bar-charts.svg` | Small multiples: the same bars under three settings, values printed on the bars, one shared grey note. |

What they share, and what yours must share:

- static, white background, no frame, no gradients, no shadows;
- `#1e1e1e` outlines about 1.2 to 1.5px wide, round joins, rounded boxes;
- soft pastel fills, one colour per role, most shapes unfilled;
- arrows as thin lines with an open two-stroke head;
- short labels in the page's own font (`font-family:inherit`), one optional title;
- real values from the lesson's worked example, never `foo` or `X`;
- wide empty margins between shapes.
