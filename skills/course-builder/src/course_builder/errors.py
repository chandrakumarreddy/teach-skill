"""Exception types raised across the package."""

from __future__ import annotations


class CourseBuilderError(Exception):
    """Base class for all course_builder errors."""


class CourseValidationError(CourseBuilderError):
    """A course manifest failed JSON Schema validation."""


class CourseNotFoundError(CourseBuilderError):
    """A course directory, manifest, or referenced lesson file is missing."""
