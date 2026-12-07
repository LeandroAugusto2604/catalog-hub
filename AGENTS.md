# AGENTS.md

## Rules

- Keep `NODE_ENV="development"` in the project root `.env`. The dev server rejects `production` there, and mixing it with the dev JSX transform makes every page answer a 500 (`_jsxDEV is not a function`). The VPS has its own `.env` and is unaffected.
- Public review reads must be scoped to active products with column grants excluding order links; administrators retain access to inactive-product reviews so moderation works.
- Product image URLs remain public, but storage listing is admin-only so the storefront can display photos without exposing the file inventory.
