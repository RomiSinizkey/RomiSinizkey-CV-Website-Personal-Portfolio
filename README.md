# Romi Sinizkey — Portfolio

Personal portfolio / CV website. A single scrolling home page (hero, About, Projects,
Education, Experience, Skills, Languages) plus dedicated routes for About, Projects,
Education and Experience. Includes an animated intro loader, a top navigation bar,
a custom cursor, a scroll-reactive background, and a small keyword-based "Ask AI" assistant
that navigates to sections.

Live site (GitHub Pages): https://romisinizkey.github.io/RomiSinizkey-CV-Website-Personal-Portfolio

## Tech stack

- React 19 + TypeScript
- Vite (dev server and build)
- React Router (`HashRouter`, works on static hosting)
- Tailwind CSS v4 + plain CSS files next to their components
- Framer Motion (animations), tsParticles (assistant sparkles), lucide-react (icons)

## Getting started

Requires Node.js 20.19+ or 22.12+ (Vite 7 requirement; tested with Node 24).

```bash
npm ci            # install exact dependency versions from package-lock.json
npm run dev       # start the dev server (http://localhost:5173)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check only |
| `npm test` | Run the unit tests (Vitest) |
| `npm run test:e2e` | Build, then run the browser tests (Playwright) |
| `npm run deploy` | Build and publish `dist/` to the `gh-pages` branch (GitHub Pages) |

## Folder structure

```
public/                  Static files, served as-is
  favicon.svg
  Romi_cv.pdf            Resume (download link in the hero)
  images/portrait.jpg    About-page background image
design/                  Design source files (not part of the site)

src/
  main.tsx               Entry point: mounts the app, loads global CSS
  App.tsx                Route definitions

  data/
    profile.ts           ALL personal content (bio, projects, education, skills...)
    navigation.ts        ALL sections: names, order, routes, navbar placement, overlay

  pages/                 One file per route
    HomePage.tsx         The scrolling home page (hero + all sections)
    AboutPage.tsx, ProjectsPage.tsx, EducationPage.tsx, ExperiencePage.tsx

  sections/              Content blocks, shown on the home page AND on their own route
    AboutSection.tsx, ProjectsSection.tsx, EducationSection.tsx,
    ExperienceSection.tsx, SkillsSection.tsx, LanguagesSection.tsx

  layout/                The frame around every page
    RootLayout.tsx       Background, cursor, navbar, assistant, page outlet
    navbar/              TopNavbar: DesktopNav, MobileNav and their shared parts

  components/
    hero/                Home hero: name logo, title, quick links
    assistant/           "Ask AI" widget and its keyword intents
    effects/             Intro loader, cursor, scroll background/progress, overlay
    ui/                  Small reusable primitives (Card, Grid, Button, Badge...)

  hooks/                 useActiveSection, useDismissableMenu
  lib/                   Helpers: cn() class merger, motion presets, scrollToSection()
  styles/
    global.css           Tailwind setup, theme colors, base styles, background texture
    sections.css         Shared section styles (glass cards, pills, titles)

docs/reports/            Project history: audit and phase reports

tests/
  unit/                  Assistant keyword matching (Vitest)
  e2e/                   Routes, navigation, scrolling and the assistant (Playwright)
```

**Conventions**

- A component's CSS file sits next to it with the same name (`DesktopNav.tsx` + `DesktopNav.css`).
- `@/` is an alias for `src/` (e.g. `import { profile } from "@/data/profile"`).
- Files in `public/` must be referenced with `import.meta.env.BASE_URL` as a prefix
  (e.g. `` `${import.meta.env.BASE_URL}images/portrait.jpg` ``), so links keep working
  under the GitHub Pages sub-path.

## Where to edit things

| I want to change... | Edit |
|---|---|
| Name, headline, bio, location, email, phone, socials | `src/data/profile.ts` |
| Projects, education, experience, skills, languages | `src/data/profile.ts` |
| Resume file | Replace `public/Romi_cv.pdf` (keep the name, or update `cv` in `profile.ts`) |
| Hero text ("Student of Computer Science") | `src/components/hero/HeroTitle.tsx` |
| Logo letters ("ROMI") | `src/components/hero/NameLogo.tsx` |
| Hero buttons (Contact / Resume / LinkedIn / GitHub) | `src/components/hero/QuickLinks.tsx` |
| Layout or look of a section | `src/sections/<Name>Section.tsx` (+ `sections.css`) |
| Order, names, routes and navbar placement of sections | `src/data/navigation.ts` |
| Navbar icons and colors | `src/layout/navbar/` |
| "Ask AI" keywords, replies and targets | `src/components/assistant/aiIntents.ts` |
| Which sections are "Under construction" | `underConstruction` in `src/data/navigation.ts` |
| Theme colors and global styles | `src/styles/global.css` |
| About-page background | `public/images/portrait.jpg` |
| Browser tab title / favicon | `index.html`, `public/favicon.svg` |

To add a section, start in `src/data/navigation.ts`; TypeScript then points to the files that still need
its content and icon.

## Tests

Install the test browser once: `npx playwright install chromium`

- `npm test` checks which destination the assistant picks for each phrase. When you change keywords in
  `aiIntents.ts`, add the phrase to `tests/unit/detectIntent.test.ts`.
- `npm run test:e2e` runs the production build in Chromium, at desktop and phone size, under the GitHub Pages
  base path. Any browser console error or warning also fails a test. Port 4173 must be free.
- One test: `npx playwright test -g "resume"`. This uses the existing `dist/`, so run `npm run build` first.
- After a failure: `npx playwright show-trace <path printed in the output>`.

## Deployment

The site is deployed to **GitHub Pages** with `npm run deploy` (publishes `dist/` to the
`gh-pages` branch). Production builds use the base path
`/RomiSinizkey-CV-Website-Personal-Portfolio/` (set in `vite.config.ts`).

`vercel.json` is also present, but a Vercel deployment would need the `base` in
`vite.config.ts` changed to `/`.
