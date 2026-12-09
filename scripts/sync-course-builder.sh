#!/bin/sh
set -e
SRC="${1:-$HOME/.claude/skills/course-builder}"
DEST="$(cd "$(dirname "$0")/.." && pwd)/skills/course-builder"
mkdir -p "$DEST"
rsync -a --delete --delete-excluded \
  --exclude .venv --exclude __pycache__ --exclude .pytest_cache --exclude '*.egg-info' \
  --exclude .trail --exclude .DS_Store --exclude 'courses/library.html' --exclude '*.course.json' \
  --exclude graft --exclude plan.md --exclude 'SKILL.md references' \
  --exclude .git "$SRC/" "$DEST/"
echo "synced $SRC -> $DEST"
