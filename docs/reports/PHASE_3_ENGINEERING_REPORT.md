# Phase 3: Engineering Report

- **Date:** 2026-12-22
- **Branch:** `refactor/portfolio-improvements`
- **Status:** complete locally. Nothing was pushed, merged or deployed.

## 1. Git status and commit history

A fetch found no remote updates. `main` and `origin/main` are both still at `993f98d`.

| Commit | Content |
|---|---|
| `c455bbf` | Phase 1 bug fixes |
| `3b50360` | Project audit and Phase 1 report |
| `94f6c85` | Verified content corrections |
| `33567a3` | Dependency cleanup |
| `7bf096f` | Vitest and Playwright tests, with README instructions |
| `289d488` | CI workflow |
| Next commit | This report |

## 2. Verified content corrections

Project technologies and the skills list in `profile.ts` were corrected to match the code in public repositories.
The skills list in `index.html` was updated to match. The exact changes are in commit `94f6c85`.

## 3. Dependency cleanup results

### Removed

| Package | Why it was safe |
|---|---|
| `shadcn` | A command-line tool. Its only use was one CSS import, and nothing from that file is used |
| `tw-animate-css` | None of its animation classes are used |
| `components.json` | Settings for the shadcn tool only |

### Kept after checking

| Package or file | Reason |
|---|---|
| `autoprefixer` | Removing it changes the CSS for some older Firefox versions |
| `@tsparticles/engine` | Provides a type and is required by the other two particle packages |
| `clsx`, `tailwind-merge` | Used by `src/lib/utils.ts` |
| `gh-pages` | Used by `npm run deploy` |
| `@types/*`, `postcss`, `tailwindcss`, `globals` | Used by TypeScript, the build or ESLint |
| `vercel.json` | Preserved, as you asked |

Every other direct dependency is imported in source or configuration.

### Before and after

| Measure | Before | After cleanup | Final, with test tools |
|---|---:|---:|---:|
| Direct production dependencies | 13 | 11 | 11 |
| Direct development dependencies | 17 | 17 | 19 |
| All packages in the lockfile | 620 | 355 | 375 |
| Transitive packages | 590 | 327 | 345 |
| **Production packages, including transitive** | **402** | **52** | **52** |
| Installed size (`node_modules`) | 240.6 MB | 180.4 MB | 202.8 MB |
| JavaScript bundle (gzipped) | 591.4 kB (185.9 kB) | unchanged | unchanged |
| CSS bundle (gzipped) | 66.2 kB (14.0 kB) | 64.5 kB (13.7 kB) | 64.5 kB (13.7 kB) |

- The cleanup removed 265 packages and changed no versions.
- Adding the test tools moved three indirect development packages to newer versions: `picomatch`, `tinyglobby` and `@jridgewell/sourcemap-codec`. No direct dependency was upgraded.
- Playwright also downloads a test browser outside the project.
- **The bundle barely changed**, because `shadcn` was never part of the shipped JavaScript. The gain is in installation, maintenance and security.

## 4. Security audit comparison

`npm audit fix` was not used.

| Severity | All, before | All, after | Production, before | Production, after |
|---|---:|---:|---:|---:|
| Critical | 3 | 2 | 2 | **0** |
| High | 18 | 11 | 17 | **2** |
| Moderate | 15 | 9 | 8 | **0** |
| Low | 2 | 2 | 1 | **0** |
| **Total** | **38** | **24** | **28** | **2** |

Adding Vitest and Playwright introduced no new entries.

### Relevant to the shipped site

`react-router` and `react-router-dom` only, which count as two entries for the same code.

- Most of their advisories concern server rendering or server components, which this static site does not use.
- Two types concern browser code: slow matching of crafted addresses, which would affect only the visitor's own tab, and redirects to untrusted addresses. The site never navigates to an address supplied by a visitor.
- **Practical risk: low.** Updating to 7.18.8 stays within the current version range and resolves them.

### Development tools only

| Packages | When it matters |
|---|---|
| `vite` (critical), `esbuild` | While the dev server is running, mainly if exposed to a network |
| `cross-spawn` (critical), `flatted`, `js-yaml`, `minimatch`, `brace-expansion`, `@humanfs/node`, `typescript-eslint` packages | When linting untrusted code |
| `postcss`, `nanoid`, `source-map-js`, `browserslist`, `picomatch` | When building untrusted CSS or files |
| `@babel/core`, `semver`, `zod` | Build and lint helpers |

None of these reach visitors. Fixes are available, and I recommend a separate small update.

## 5. Automated testing structure

```
tests/
├── unit/detectIntent.test.ts     68 assistant phrases (Vitest)
└── e2e/
    ├── helpers.ts                shared actions and scroll checks
    ├── routes.spec.ts            direct links, refresh, unknown addresses, intro
    ├── navigation.spec.ts        navbar, new tabs, scroll position, Back and Forward
    └── assistant.spec.ts         sections, refresh, resume PDF
```

| Command | Purpose |
|---|---|
| `npm run typecheck` | TypeScript, including the tests |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run build` | Production build |
| `npm run test:e2e` | Build, then browser tests |

**First-time setup:** `npm ci`, then `npx playwright install chromium`. The README has the details.

- **Production conditions:** browser tests run the built site under the real GitHub Pages path.
- **Real interaction:** tests click the actual menus, including "More" on desktop and the phone menu. The old script triggered clicks from code.
- **Console check:** any console error or warning on the tested page fails the test.
- **No machine-specific values:** Playwright supplies the browser, and starts and stops both the browser and the server.
- **Clean Git:** test reports are ignored.

## 6. Test coverage and results

### How the 76 checks were carried over

| Original checks | Count | Now |
|---|---:|---|
| Direct opening and refresh of five routes, two sizes | 20 | 10 tests, each covering both |
| Unknown addresses | 4 | 4 tests |
| Direct section links | 6 | 6 tests |
| Page changes, Back and Forward | 12 | 6 longer tests |
| Assistant sections and refresh | 6 | 4 tests |
| Navbar destinations | 24 | 24 tests |
| Ctrl+click | 2 | 2 desktop tests |
| Section link during the intro | 1 | 2 tests, now also on phones |
| Resume | 1 | 2 tests, now also on phones |
| **Total** | **76** | **60 tests** |

Fewer tests cover the same behavior, because related steps were combined. The two Ctrl+click tests are skipped on phones, which have no modifier keys.

### The tests detect real bugs

I ran them against the code from before Phase 1:

| Suite | Old code | Current code |
|---|---|---|
| Unit | **25 fail**, 43 pass | 68 pass |
| Browser | **20 fail**, 40 pass | 60 pass |

The failures match the bugs fixed in Phase 1.

### Final results in a fresh clone

| Check | Result |
|---|---|
| `npm ci` | Pass |
| Type check | Pass |
| Lint | Pass |
| Unit tests | **68 of 68** |
| Production build | Pass |
| Browser tests, with CI settings | **60 passed**, 2 skipped by design, none needed a retry |
| Original regression script | **76 of 76** |
| Layout before and after the cleanup | **0 differences** in 2,640 elements, 5 routes, 3 sizes |
| JavaScript before and after the cleanup | Identical content |

The content corrections change some text and tags on purpose. The layout comparison starts after those corrections, so it isolates the engineering work.

## 7. CI configuration

The repository had no workflows. `.github/workflows/ci.yml` now runs on pull requests, on pushes to `main`, and manually:

`npm ci` → type check → lint → unit tests → build → browser tests

- It has read-only access and **does not deploy**. `npm run deploy` is unchanged.
- If a step fails, any browser test report is saved for seven days.
- **Not yet run on GitHub**, because nothing was pushed. The same npm and Playwright commands passed locally on Windows; GitHub uses Linux.
- CI reports problems but does not block a manual deploy.

---

## 8. Updated repository inventory

```
.
├── .github/workflows/ci.yml
├── README.md
├── PROJECT_AUDIT.md  PHASE_1_REPORT.md  PHASE_3_ENGINEERING_REPORT.md
├── index.html  package.json  package-lock.json
├── vite.config.ts  vitest.config.ts  playwright.config.ts
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json  tsconfig.test.json
├── eslint.config.js  postcss.config.js  tailwind.config.js  vercel.json
├── design/logo-brand-sheet.png
├── public/            resume, favicon, preview image, images/portrait.jpg
├── tests/             unit/, e2e/
└── src/
    ├── main.tsx  App.tsx  index.css
    ├── data/          profile.ts
    ├── pages/         5 pages
    ├── sections/      6 sections, AboutSection.css, sections.css
    ├── layout/        RootLayout, TopNavbar
    ├── components/    assistant/, effects/, hero/, ui/
    ├── lib/           motion.ts, scrollToSection.ts, utils.ts
    └── styles/        brand.css
```

**What still makes the project harder to maintain**

- `TopNavbar.tsx` (483 lines) and `AIAssistantWidget.tsx` (421 lines) do several jobs each.
- Section IDs are repeated in the navbar, home page and assistant.
- Global styles are split across `src/index.css` and `src/styles/`.
- `src/layout/` and `src/components/ui/layout.tsx` have confusingly similar names.
- Three reports clutter the top level.
- `tailwind.config.js` is never loaded.

## 9. Proposed directory structure

`+` new, `~` changed or moved.

```
.
├── .github/workflows/ci.yml
├── README.md                          ~
├── docs/reports/                      + the three reports
├── (configuration files)              tailwind.config.js removed
├── design/  public/  tests/           unchanged
└── src/
    ├── main.tsx  App.tsx
    ├── data/
    │   ├── profile.ts                 ~ later: agreed content structure
    │   └── navigation.ts              + section IDs, labels, routes
    ├── pages/                         unchanged
    ├── sections/
    │   ├── (six sections)             ~
    │   ├── TimelineCard.tsx           +
    │   └── SubpageHeader.tsx          +
    ├── layout/
    │   ├── RootLayout.tsx / .css
    │   ├── TopNavbar.tsx / .css       ~ smaller
    │   └── NavIcon.tsx                +
    ├── components/
    │   ├── assistant/
    │   │   ├── AIAssistantWidget.tsx  ~ open and close only
    │   │   ├── ChatWindow.tsx         +
    │   │   ├── LauncherButton.tsx     +
    │   │   └── (other files)          unchanged
    │   ├── effects/                   ~ two extracted CSS files
    │   ├── hero/                      unchanged
    │   └── ui/primitives.tsx          ~ merged and trimmed
    ├── hooks/                         +
    │   ├── useActiveSection.ts
    │   └── useDismissableMenu.ts
    ├── lib/                           unchanged
    └── styles/
        ├── global.css                 ~ index.css + brand.css
        └── sections.css               ~ moved
```

**Changes from the original audit proposal:** tests have their own folder, reports move to `docs/`, and the assistant is split. I also dropped the idea of sharing one active-section hook between the navbar and home page. They use different thresholds, so merging them could change behavior.

**Still not recommended:** `types/`, `constants/`, `features/`, `src/assets/`, barrel files or a state library.

## 10. Detailed file migration plan

### Step A: Housekeeping (low risk)

| Current path | Proposed path | Responsibility | Reason | References to update | Benefit | Risk |
|---|---|---|---|---|---|---|
| `PROJECT_AUDIT.md` and the two `PHASE_*.md` files | `docs/reports/` | Project history | Clutter at the top level | None in code | A clean first impression | None |
| `tailwind.config.js` | Delete | None; Tailwind 4 does not load it | Misleading | None | Less confusion | Low; compare the CSS |

### Step B: Styles (low risk)

| Current path | Proposed path | Responsibility | Reason | References to update | Benefit | Risk |
|---|---|---|---|---|---|---|
| `src/index.css` | `src/styles/global.css` | Tailwind, tokens, base styles | One place for global styles | `main.tsx`, README | Easy to find | Low; order must be kept |
| `src/styles/brand.css` | Merge into `global.css` | Background texture, selection color | Only 20 lines | `main.tsx`, README | One file fewer | Low |
| `src/sections/sections.css` | `src/styles/sections.css` | Styles shared by sections | Loaded globally, so it belongs with global styles | `main.tsx`, README | Consistent | Low |
| Progress-bar rules in `index.css` | `components/effects/ScrollProgressBar.css` | One component's style | Follows the project's own rule | `ScrollProgressBar.tsx` | Style beside component | Low |
| CSS text inside `UnderConstructionOverlay.tsx` | `UnderConstructionOverlay.css` | Overlay style | 88 lines of CSS inside a component | Same component; one value becomes a CSS variable | Readable component | Low; compare the overlay |
| Unused color tokens in `index.css` | Delete | Left over from shadcn | Nothing uses them | None | Shorter file | Low; keep `--border`, `--ring`, `--background`, `--foreground` and `--accent`, which are used |

### Step C: Navigation (medium risk)

| Current path | Proposed path | Responsibility | Reason | References to update | Benefit | Risk |
|---|---|---|---|---|---|---|
| `badges` list in `TopNavbar.tsx` | `src/data/navigation.ts` | Destinations | IDs repeated in three files | `TopNavbar`, `HomePage`, `aiIntents` | One edit per section | Low; 24 navbar tests |
| `renderBadgeIcon` in `TopNavbar.tsx` | `src/layout/NavIcon.tsx` | Icons | 46 lines of drawing data | `TopNavbar` | Shorter navbar | Low |
| `useDismissableMenu` in `TopNavbar.tsx` | `src/hooks/useDismissableMenu.ts` | Menu closing and focus | Self-contained logic | `TopNavbar` | Readable alone | Low; add an Escape test first |
| Scroll tracking in `TopNavbar.tsx` | `src/hooks/useActiveSection.ts` | Current section | Mixed with menu code | `TopNavbar` | Clear navbar | **Medium**; add a highlight test first |

### Step D: Assistant (medium risk)

| Current path | Proposed path | Responsibility | Reason | References to update | Benefit | Risk |
|---|---|---|---|---|---|---|
| `PromptWindow` in `AIAssistantWidget.tsx` | `ChatWindow.tsx` | Conversation | Most of the file | `AIAssistantWidget` | One job per file | Medium; assistant tests |
| `AnimatedLauncherButton` in the same file | `LauncherButton.tsx` | "Ask AI" button | Independent animation | `AIAssistantWidget` | Smaller file | Low |

### Step E: Sections and UI (medium risk)

| Current path | Proposed path | Responsibility | Reason | References to update | Benefit | Risk |
|---|---|---|---|---|---|---|
| Repeated cards in `EducationSection` and `ExperienceSection` | `sections/TimelineCard.tsx` | Standalone page card | Nearly identical code | Both sections | One card design | Medium; compare the layout |
| Repeated titles in the same two sections | `sections/SubpageHeader.tsx` | Title and Home link | Same markup | Both sections | Consistent | Low |
| `ui/elements.tsx`, `ui/layout.tsx` | `ui/primitives.tsx` | Small building blocks | Used only by `ProjectsSection`; most options unused | `ProjectsSection` | About half the code, clearer name | Low |

**Not moved:** pages, hero, `lib/`, `data/profile.ts`, tests, `public/` and `design/`. They are already where you would look for them.

**Order:** A, B, C, D, E, with one commit each. Run every check and the layout comparison after each step. Any step can be skipped.

## 11. Remaining issues and limitations

- **CI has not run on GitHub** until the branch is pushed.
- **Browser coverage:** Chromium only, with phone emulation. Real phones, Safari, Firefox and screen readers were not tested.
- **Visual comparison is manual.** Automatic screenshots differ between Windows and Linux, so they were left out. The comparison also leaves out continuously animated parts.
- **24 audit entries remain**, two of them in production and low risk.
- **The Under Construction overlay** still hides five sections, including the corrected projects and skills.
- **Accessibility and performance findings** from the audit are still open.
- The original scripts are still saved outside the repository. The new tests replace them, except for the layout comparison, which is useful during restructuring.
