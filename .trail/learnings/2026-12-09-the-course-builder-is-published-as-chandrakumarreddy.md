---
title: "The course builder is published as a plugin called teach, built from a copy of the working skill"
author: Chandrakumarreddy
date: 2026-12-09
cost: { minutes: 1, tokens: 1194 }
id: l-3704d925
scope: repo
status: active
src: agent
---

## Decided
The user chose the plugin name "teach" and a new git repo that holds a copy of the course-builder skill. The working skill in the user's skills folder stays the source; the plugin copy is refreshed from it with `scripts/sync-course-builder.sh`.

## Tried and ruled out
- Names "learn" and "course-kit": the user picked "teach".
- Moving the skill into the plugin and deleting the original: the user chose to keep the original untouched.

## Watch out
- Edit the skill in the skills folder and re-run the sync; edits made under `skills/course-builder` in the plugin are overwritten, because the sync deletes what the source lacks.
- pstack has no skill named "learn". Do not invent one to fill the plugin; ask what is meant.

In the code:
- `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`
- `scripts/sync-course-builder.sh` copies ~/.claude/skills/course-builder into `skills/course-builder`, skipping .venv, caches and built library files.
