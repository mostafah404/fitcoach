"""Smoke test: proves the package installs and imports. Real tests arrive in week 1."""

import fitcoach


def test_package_has_version() -> None:
    assert fitcoach.__version__ == "0.1.0"
