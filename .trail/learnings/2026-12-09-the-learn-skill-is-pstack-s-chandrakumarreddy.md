---
title: "The learn skill is pstack's teach skill under a new name, shipped with the three pstack pieces it calls"
author: Chandrakumarreddy
date: 2026-12-09
branch: main
cost: { minutes: 10, tokens: 74325 }
id: l-4d44494c
scope: repo
status: active
src: agent
touches:
  - ".claude-plugin/marketplace.json"
  - ".claude-plugin/plugin.json"
  - LICENSE
  - NOTICE
  - README.md
  - docs/harness/claude-code.md
  - scripts/sync-course-builder.sh
  - skills/course-builder/.gitignore
  - skills/course-builder/DECISIONS.md
  - skills/course-builder/README.md
---

## Decided
The user asked for "pstack:learn"; no such skill exists, and they confirmed they meant pstack's teach skill. `skills/learn/SKILL.md` is that skill with only its name and heading changed. It calls how and why and writes through unslop, so `skills/how`, `skills/why`, `skills/unslop` and `docs/harness/claude-code.md` are copied from pstack 0.15.51 too.

## Tried and ruled out
- Writing a new learn skill from scratch: the user wanted the existing pstack one.
- Shipping learn alone: it would point at skills and an adapter doc the plugin lacks.

## Watch out
- These files are copies, not the source. To update, recopy from pstack and reapply the rename; keep `NOTICE` (pstack is MIT, by Lauren Tan).
- The adapter doc is unedited and mentions pstack skills this plugin does not ship.

In the code:
- `skills/learn/SKILL.md`, `skills/how/SKILL.md`, `skills/why/SKILL.md`, `skills/unslop/SKILL.md`, `docs/harness/claude-code.md`, `NOTICE`
