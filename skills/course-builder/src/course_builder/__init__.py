"""course_builder

Generate roadmap-style courses and compile them into a single self-contained,
offline HTML course library. The package loads course manifests (validated against
a JSON Schema), and renders the viewer with Jinja2 templates plus prebuilt CSS/JS.
"""

__version__ = "1.0.0"

__all__ = ["__version__"]
