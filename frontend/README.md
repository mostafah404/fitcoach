# Frontend (Next.js + React + TypeScript)

The web app users see. It talks to the backend **only over HTTP** (the FastAPI
endpoints); it never touches the database directly. The backend could serve a mobile
app or another frontend tomorrow without any change.

This folder becomes a Next.js project in week 2 (`npm`, `package.json`, `node_modules/`
live here — JavaScript tooling stays inside `frontend/`, Python tooling at the root).
