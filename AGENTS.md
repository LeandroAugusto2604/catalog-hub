# AGENTS.md

## Rules

- Keep `NODE_ENV="development"` in the project root `.env`. The dev server rejects `production` there, and mixing it with the dev JSX transform makes every page answer a 500 (`_jsxDEV is not a function`). The VPS has its own `.env` and is unaffected.
