"""FitCoach: log weight, workouts and meals, forecast progress, and chat with an AI coach."""

from importlib.metadata import version

# Single source of truth: the version is read from pyproject.toml (via the installed
# package metadata), so it can never get out of sync with this file.
__version__ = version("fitcoach")
