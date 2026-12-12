# eugene-portfolio

Personal portfolio for Eugene Cho, built with Vite, React, TypeScript, and Tailwind CSS.

## Design

The home page introduces Eugene and links to his work history and three interactive project notes. The header switches between sunrise and a night sky. The contact links reveal a handwritten @, branching stars, ripples, and a firefly on hover or keyboard focus. Motion follows the system's reduced motion setting.

Once the homepage loads, it fetches all three demos in the background. Hovering or focusing a project link can start that download earlier. Direct visits load only the requested demo. The build prerenders each note with its own stylesheet.

- **Sumi** adapts the saved recipe reader to React with one local recipe. Hover or focus to preview a component and select a step to pin its ingredients and equipment. Cook mode is a visual example only.
- **Evolution Atlas** replays the published Zod history. To refresh the snapshot and license notices, run `node scripts/atlas-demo.mjs /path/to/evolution-atlas` with dependencies installed in the Atlas checkout.
- **Cattlelog** uses the campus baseline and a snapshot of [public grade distributions](https://daviscattlelog.com/grade-distribution?courses=ECS120) for six ECS 120 instructors. Both charts use local data in `src/notes/cattlelog-data.ts`.

## Getting Started

Use Node 22 through NVM. The version is pinned in `.nvmrc`, and npm is pinned in
`package.json`.

```bash
nvm install
nvm use
npm ci
npm run dev       # Start the local Vite dev server
npm run build     # Type-check, bundle, prerender, and validate the static pages
npm run preview   # Serve the production build locally
npm run lint      # Run ESLint
npm run lint:fix  # Apply safe ESLint fixes
npm run og        # Regenerate the social cards
```

Run `npm run lint` and `npm test` before handing off changes. The tests build the production pages, start a local preview, and check navigation, keyboard focus and the three demos. Install the test browser once with `npx playwright install chromium` or use installed Chrome with `PLAYWRIGHT_CHANNEL=chrome npm test`.

Codex worktrees use the checked-in local environment at
`.codex/environments/environment.toml`, which installs locked dependencies and
provides Dev server, Lint, and Build actions.

## Project Layout

- `index.html` sets the initial theme and page metadata for eacholabs.com.
- `src/main.tsx` hydrates the production HTML or mounts `src/components/personal-portfolio.tsx`, which handles navigation and project introductions.
- `src/profile.ts` holds the work history and contact details.
- `src/notes/project-pages.ts` defines the project order, copy, links and demo imports. The other files in `src/notes/` implement the demos, theme switch, contact animations and styles.
- `tests/portfolio.spec.ts` checks the built site with Playwright.
- `src/pages.json` supplies page titles and descriptions. `src/seo.ts` defines canonical URLs and structured data.
- `src/prerender.tsx` renders the five HTML pages with the same React components as the browser and writes the sitemap and font notices to `dist/`.
- `public/` contains the résumé, favicon, social cards, crawler instructions, and a standalone 404 page.
- `scripts/generate-og.mjs` renders the social cards with the header moon or a project's constellation.

Cloudflare Workers serves the static files from `dist/`. The URLs are `/`, `/experience`, `/sumi`, `/evolution-atlas`, and `/cattlelog`. Links using the old hash routes still work. When adding a page, update the page data, link it from the homepage, and run `npm run og` before building.
