"""Write the API's OpenAPI description to frontend/openapi.json.

OpenAPI is a standard JSON description of every endpoint and data shape. FastAPI
builds it from our code (it is what /docs displays). The frontend turns this file into
TypeScript types, so React knows exactly what each endpoint accepts and returns.

Run it after changing any endpoint or schema:

    uv run python -m fitcoach.api.export_openapi
"""

import json
from pathlib import Path

from fitcoach.api.main import app

OUTPUT = Path(__file__).resolve().parents[3] / "frontend" / "openapi.json"


def render() -> str:
    """The schema as stable, readable JSON (sorted keys, so diffs stay small)."""
    return json.dumps(app.openapi(), indent=2, sort_keys=True) + "\n"


def main() -> None:
    OUTPUT.write_text(render())
    print(f"Wrote {OUTPUT}")


if __name__ == "__main__":
    main()
