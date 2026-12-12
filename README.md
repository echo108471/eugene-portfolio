# eugene-portfolio

Personal portfolio for Eugene Cho, built with Vite, React, TypeScript, and Tailwind CSS.

## Design

The home page introduces Eugene and links to his work history and three interactive project notes. The header switches between sunrise and a night sky. In the footer, the four arrows reveal a blossom, sun, ginkgo leaf, and snowflake on hover or keyboard focus. Motion follows the system's reduced motion setting.

## Getting Started

Use Node 22 through NVM. The version is pinned in `.nvmrc`, and npm is pinned in
`package.json`.

```bash
nvm install
nvm use
npm ci
npm run dev       # Start the local Vite dev server
npm run build     # Type-check (tsc -b) and create a production build
npm run preview   # Serve the production build locally
npm run lint      # Run ESLint
npm run lint:fix  # Apply safe ESLint fixes
npm run og        # Regenerate the social preview
```

There is no test suite; before handing off changes, run `npm run lint` and `npm run build`.

Codex worktrees use the checked-in local environment at
`.codex/environments/environment.toml`, which installs locked dependencies and
provides Dev server, Lint, and Build actions.

## Project Layout

- `index.html` sets the initial theme and page metadata for eacholabs.com.
- `src/main.tsx` mounts `src/components/personal-portfolio.tsx`, which handles navigation and project introductions.
- `src/profile.ts` holds the work history and contact details.
- `src/notes/` contains the project demos, theme switch, seasonal link icons, and styles.
- `public/` contains the résumé, favicon, social preview, and crawler files.
- `scripts/generate-og.mjs` renders the social preview using the header's moon and stars.

The earlier portfolio is preserved in `src/App.tsx` and documented in `DESIGN.MD`.
