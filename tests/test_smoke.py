"""Smoke test: the package installs, imports, and reports the version from pyproject.toml."""

import tomllib
from pathlib import Path

import fitcoach

PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


def test_version_comes_from_pyproject() -> None:
    expected = tomllib.loads(PYPROJECT.read_text())["project"]["version"]

    assert fitcoach.__version__ == expected
