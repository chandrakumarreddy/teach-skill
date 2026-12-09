"""Pytest configuration: make src importable and expose fixture paths."""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

FIXTURES = Path(__file__).resolve().parent / "fixtures"


@pytest.fixture
def sample_course_dir() -> Path:
    return FIXTURES / "sample-basics"


@pytest.fixture
def courses_tree(tmp_path: Path) -> Path:
    """A temp courses/ dir containing a copy of the fixture course."""
    dest = tmp_path / "courses" / "sample-basics"
    shutil.copytree(FIXTURES / "sample-basics", dest)
    return tmp_path / "courses"
