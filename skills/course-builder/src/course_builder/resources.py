"""Locate and read files packaged with course_builder.

Using importlib.resources keeps asset lookup working the same way whether the
package is installed as a wheel, installed editable (``pip install -e .``), or
simply on ``sys.path`` from the source tree.
"""

from __future__ import annotations

from importlib.resources import files

try:  # Python 3.11+
    from importlib.resources.abc import Traversable
except ImportError:  # Python 3.9–3.10
    from importlib.abc import Traversable

_ROOT = "course_builder"


def resource(relpath: str) -> Traversable:
    """Return a Traversable for a path inside the package (e.g. 'data/x.json')."""
    return files(_ROOT).joinpath(relpath)


def read_text(relpath: str) -> str:
    """Read a packaged text resource as UTF-8."""
    return resource(relpath).read_text(encoding="utf-8")
