# FitCoach

Log your weight, workouts and meals, see a forecast of where your progress is heading,
and chat with an AI coach that answers from your own data.

> 🚧 Work in progress — MVP target: February 2027. Latest: v0.4.0, log meals and workouts and see your progress.

## Features (MVP)

| Feature | Status |
|---|---|
| Daily logging: weight, workouts, meals | ✅ done (v0.4.0) |
| Progress dashboard | 🟡 weight and calories charts (v0.4.0), forecast later |
| 4-week weight forecast with explanations | ⬜ planned |
| AI coach chat (LLM with tool calling) | ⬜ planned |
| Meal text → calories (LLM + USDA FoodData Central) | ⬜ planned |

## Tech stack

**Backend:** FastAPI · SQLModel · Alembic · SQLite/PostgreSQL · pytest

**Frontend:** Next.js · React · TypeScript · Tailwind CSS

**ML / AI:** PyTorch · statsmodels · SHAP · MLflow · LLM tool calling

**Ops:** Docker Compose · GitHub Actions

## Project layout

```
src/fitcoach/
  api/      FastAPI routes
  db/       database tables and migrations
  ml/       forecasting: baselines, LSTM, evaluation
  coach/    LLM client, coach tools, meal parser
frontend/   Next.js + TypeScript web app (talks to the API over HTTP only)
notebooks/  exploration only
tests/      pytest suite
data/       local data, git-ignored
```

## Getting started

Requires [uv](https://docs.astral.sh/uv/).

```bash
uv sync                       # create .venv and install everything
cp .env.example .env          # then fill in your keys
uv run pre-commit install     # enable the git commit checks
uv run alembic upgrade head   # create or update the database (data/fitcoach.db)
uv run pytest                 # run the tests
uv run fastapi dev src/fitcoach/api/main.py   # start the API → http://127.0.0.1:8000/docs
```

The web app lives in `frontend/` (Node.js 20+):

```bash
cd frontend && npm install && npm run dev    # → http://localhost:3000
```

## Privacy

Personal health data never enters this repository: `data/`, databases and `.env` are
git-ignored. The public demo runs on synthetic data.

## v2 ideas

New ideas go here, not into the current sprint.

- "What if" slider: forecast with ±N kcal/day
- Weekly coach summary
- CSV export of all data
- Food photo recognition (fine-tuned on Food-101)
- Workout suggestions (next session's weights)
- Coach that cites nutrition guides (RAG)
- Accounts and multiple users
- Mobile app (React Native, reusing the same API)
