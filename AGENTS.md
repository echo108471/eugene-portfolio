# Codex Project Adapter

Read `~/Projects/_workspace/WORKSPACE.md` before working in this project. Also
read the matching project note at
`~/Projects/_vault/projects/eugene-portfolio.md` when it exists and is
accessible.

Keep project-specific working, validation, and review instructions below this
paragraph.

# Repository Guidelines

## Project Structure & Module Organization

- `src/main.tsx` mounts or hydrates the portfolio. `src/components/personal-portfolio.tsx` handles navigation, the introduction, project notes, work history, and the optional Vercel analytics components.
- `src/notes/project-pages.ts` holds project copy, links, and dynamic imports. Keep the demos separate so a direct visit loads only the requested demo. The homepage warms all three imports after load.
- `src/notes/notes.css` holds shared theme, type, motion, and layout rules. Each demo has its own stylesheet. Header and footer art live in `src/notes/`.
- `src/profile.ts` contains work history and contact details. `src/pages.json` and `src/seo.ts` supply metadata and structured data. `index.html` sets the theme before hydration.
- `src/prerender.tsx` generates the HTML pages, font notices, and sitemap. `public/` holds the résumé, social cards, favicon, 404 page, and crawler instructions. Edit `scripts/generate-og.mjs` and run `npm run og` to update the cards.
- `scripts/atlas-demo.mjs` generates the Zod snapshot and Atlas notices from the published dataset. See the README for the refresh command.

## Build, Test, and Development Commands

Use npm and the Node version pinned in `.nvmrc`. Run `npm ci` for a fresh checkout.

```bash
nvm use
npm run dev       # Start Vite
npm run lint      # Check source and tests
npm run lint:fix  # Apply safe fixes
npm run build     # Type-check, bundle, prerender and validate metadata
npm run preview   # Serve the production build
npm test          # Build and run Playwright against the production pages
npm run og        # Regenerate the social cards
```

Before handing off changes, run `npm run lint` and `npm run build`. For browser tests, install Chromium once with `npx playwright install chromium` or run `PLAYWRIGHT_CHANNEL=chrome npm test` with local Chrome.

## Coding Style & Design

- Use React, TypeScript, two-space indentation, and lowercase kebab-case component filenames. Vite aliases `@` to `src/`.
- Keep the portfolio compact and typography-led. Use the existing semantic CSS variables, keep demo styles scoped, and avoid hardcoded hex colors.
- Preserve keyboard focus, readable text, accessible names, and `prefers-reduced-motion`. Use CSS or the Web Animations API for motion. Mark decorative art `aria-hidden`.
- Keep project and experience descriptions accurate. Use the project's source as the reference for demo interactions.

## Testing Guidelines

`tests/portfolio.spec.ts` covers project navigation, focus restoration, background preloading, and demo interactions. Validate UI changes on mobile, tablet, and desktop in both themes. Check keyboard navigation and reduced motion.

## Commit & Pull Request Guidelines

Use clear imperative commit messages, such as `Improve project card responsiveness` or `Update experience section copy`.

Pull requests should include a brief summary, validation steps taken, and screenshots for visual changes. Keep changes focused and avoid unrelated refactors.
