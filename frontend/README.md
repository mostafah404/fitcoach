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

## Layout

```
src/app/
  layout.tsx    wraps every page (fonts, <html>, <body>)
  page.tsx      the page at "/"
  globals.css   Tailwind and colour variables
```
