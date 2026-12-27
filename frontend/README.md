# FitCoach web app (Next.js + React + TypeScript)

The website users see. It talks to the FastAPI backend **only over HTTP**; it never
touches the database directly.

## Run it

Requires Node.js 20 or newer.

```bash
cd frontend
npm install        # first time only: installs everything in package.json
npm run dev        # http://localhost:3000, reloads when you save a file
```

## Other commands

| Command | What it does |
|---|---|
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check the TypeScript types |
| `npm run build` | Production build (also type-checks) |
| `npm run api:types` | Regenerate `src/lib/api/schema.d.ts` from `openapi.json` |

## When the API changes

The TypeScript types come from the backend, in two steps (run from the repo root):

```bash
uv run python -m fitcoach.api.export_openapi   # API → frontend/openapi.json
cd frontend && npm run api:types               # openapi.json → TypeScript types
```

A backend test fails if `openapi.json` is out of date, so you can't forget the first step.

## Layout

```
src/app/
  layout.tsx    wraps every page (fonts, <html>, <body>)
  page.tsx      the page at "/" (Today: log your day)
  meals/, workouts/   the other pages
  globals.css   Tailwind and colour variables
  providers.tsx TanStack Query (client-side data cache)
src/lib/api/
  client.ts     the typed API client (openapi-fetch)
  daily-logs.ts hooks to load and save daily logs
  errors.ts     turns API errors into a readable sentence
  schema.d.ts   GENERATED types, don't edit by hand
src/components/ our components (app-shell = the frame, today/ = the Today page)
  ui/           shadcn/ui components, added with `npx shadcn add <name>`
```
