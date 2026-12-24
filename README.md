# Romi Sinizkey — Portfolio

Personal portfolio website: one scrolling home page, plus separate pages for About, Projects, Education and
Experience. It has an animated intro, a responsive navbar and a small "Quick Answers" assistant that
understands keywords and answers with facts from the profile. There is no backend and no AI service.

**Live site:** https://romisinizkey.github.io/RomiSinizkey-CV-Website-Personal-Portfolio

**Built with:** React 19, TypeScript, Vite, React Router, Tailwind CSS 4, Framer Motion, tsParticles.

## Getting started

Requires Node.js 22.12 or newer (developed and tested on Node 24).

```bash
npm ci            # install the exact versions from package-lock.json
npm run dev       # http://localhost:5173
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run typecheck` | Type-check only |
| `npm run lint` | Run ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Build, then browser tests in Chromium (Playwright) |
| `npm run test:e2e:all` | The same in Chromium, Firefox and WebKit |
| `npm run deploy` | Build and publish to GitHub Pages |

Before the first browser test, run `npx playwright install chromium` once (add `firefox webkit` for all browsers).

## Where things are

```
src/
  data/          Content and settings: start here
    profile.ts      all personal content (bio, projects, experience, skills...)
    navigation.ts   all sections: names, order, addresses, navbar placement
  pages/         One file per address
  sections/      Content blocks, used on the home page and on their own page
  layout/        The frame around every page, including the navbar
  components/    assistant/, effects/ and hero/
  hooks/         Shared behavior: navbar, reduced motion
  lib/           Small helper functions
  styles/        Global CSS; other CSS sits next to its component
public/          Files served as they are: resume, images, favicon
tests/           unit/ and e2e/
docs/            ARCHITECTURE.md and the project's reports
design/          Logo source, not part of the site
```

## What to edit

| I want to change... | Edit |
|---|---|
| Personal details, projects, education, experience, skills | `src/data/profile.ts` |
| The resume | Replace `public/Romi_cv.pdf`, keeping the name |
| Section order, names, addresses, "Under construction" | `src/data/navigation.ts` |
| What the assistant understands and answers | `src/components/assistant/aiIntents.ts` |
| How a section looks | `src/sections/` |
| The hero at the top of the home page | `src/components/hero/` |
| Global colors and base styles | `src/styles/global.css` |
| Search description | `shortDescription` in `src/data/profile.ts` |

Step-by-step instructions, including how to add a page, are in **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Deployment

`npm run deploy` builds the site and publishes `dist/` to the `gh-pages` branch. Deployment is always manual:
the GitHub Actions workflow only runs the checks.
