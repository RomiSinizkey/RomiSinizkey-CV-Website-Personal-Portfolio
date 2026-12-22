# Phase 4: Restructuring Report

- **Date:** 2026-12-22
- **Branch:** `refactor/portfolio-improvements`, 9 commits in this phase
- **Status:** complete locally. Nothing was pushed, merged or deployed.
- **How the project works now:** see [ARCHITECTURE.md](../ARCHITECTURE.md). This report covers what changed and why.

## 1. Summary

| | Before | After |
|---|---|---|
| Places that listed the sections | 5 files | **1 file** |
| Largest component | 483 lines | **217 lines**, a canvas animation that was not changed |
| Code in `src/` | 5,620 lines in 46 files | **5,031 lines in 59 files** |
| JavaScript (gzipped) | 591.4 kB (185.9 kB) | **581.4 kB (183.9 kB)** |
| CSS (gzipped) | 64.5 kB (13.7 kB) | **61.5 kB (13.1 kB)** |
| Browser tests | 60 | **66** |
| Screenshots that changed | | **0 of 92** |

Dependencies, build settings, deployment, `index.html` and `public/` were not changed.

**Context for a new reader.** This is a static React portfolio on GitHub Pages. Earlier phases audited it, fixed routing,
scrolling and assistant bugs, corrected some content, removed unused packages, and added tests and CI. This phase
reorganized the code without changing the site's appearance.

## 2. Commits

| Commit | Step | Content |
|---|---|---|
| `a9341ba` | 1 | Reports moved to `docs/reports/`; unused Tailwind config deleted |
| `5ef13dc` | 2 | Styles organized |
| `8c4ea06` | 3 | Two navbar tests, added before the navbar was changed |
| `569b4b3` | 3 | Navigation centralized; navbar split |
| `62fc9b7` | 4 | Assistant split |
| `4fb10cf` | 5 | Shared sections; projects section simplified |
| `37b5b77` | 6 | Consistent exports and imports |
| `307dda1` | 8 | README and architecture guide |
| Next commit | 9 | This report |

## 3. Directory trees

### Before

```
.
├── PROJECT_AUDIT.md  PHASE_1_REPORT.md  PHASE_3_ENGINEERING_REPORT.md
├── README.md  index.html  package.json  package-lock.json  vercel.json
├── vite.config.ts  vitest.config.ts  playwright.config.ts
├── eslint.config.js  postcss.config.js  tailwind.config.js
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json  tsconfig.test.json
├── .github/workflows/ci.yml
├── design/  public/  tests/
└── src/
    ├── main.tsx  App.tsx  index.css
    ├── data/profile.ts
    ├── pages/        HomePage, AboutPage, EducationPage, ExperiencePage, ProjectsPage
    ├── sections/     About, Education, Experience, Languages, Projects, Skills, sections.css
    ├── layout/       RootLayout, TopNavbar
    ├── components/
    │   ├── assistant/   AIAssistantWidget, SparklesLine, ParticlesBackground, aiIntents, detectIntent
    │   ├── effects/     LogoLoader, LuminousCursor, ScrollProgressBar, ScrollReactiveBackground,
    │   │                UnderConstructionOverlay
    │   ├── hero/        NameLogo, HeroTitle, QuickLinks
    │   └── ui/          elements, layout
    ├── lib/          motion, scrollToSection, utils
    └── styles/brand.css
```

### After

```
.
├── README.md  index.html  package.json  package-lock.json  vercel.json
├── vite.config.ts  vitest.config.ts  playwright.config.ts
├── eslint.config.js  postcss.config.js
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json  tsconfig.test.json
├── .github/workflows/ci.yml
├── design/  public/  tests/
├── docs/
│   ├── ARCHITECTURE.md
│   └── reports/         README and four reports
└── src/
    ├── main.tsx  App.tsx
    ├── data/            profile.ts, navigation.ts
    ├── pages/           HomePage, AboutPage, EducationPage, ExperiencePage, ProjectsPage
    ├── sections/        About, Education, Experience, Languages, Projects, Skills, TimelineSection
    ├── layout/
    │   ├── RootLayout
    │   └── navbar/      TopNavbar, DesktopNav, MobileNav, SectionLink, NavIcon
    ├── components/
    │   ├── assistant/   AIAssistantWidget, LauncherButton, ChatWindow, ChatBackground, ParticlesBackground,
    │   │                aiIntents, detectIntent, useConversation, useIntentAction
    │   ├── effects/     LogoLoader, LuminousCursor, ScrollProgressBar, ScrollReactiveBackground,
    │   │                UnderConstructionOverlay
    │   └── hero/        NameLogo, HeroTitle, QuickLinks
    ├── hooks/           useActiveSection, useDismissableMenu
    ├── lib/             cn, scrollToSection
    └── styles/          global.css, sections.css
```

[ARCHITECTURE.md](../ARCHITECTURE.md#2-directory-tree) lists every file.

## 4. File changes

### Moved or renamed

| From | To | Reason |
|---|---|---|
| Three reports in the root | `docs/reports/` | Clean top level |
| `src/index.css` and `src/styles/brand.css` | `src/styles/global.css` | One file for global styles |
| `src/sections/sections.css` | `src/styles/sections.css` | It is loaded globally |
| `src/layout/TopNavbar.tsx` | `src/layout/navbar/TopNavbar.tsx` | The navbar is now several files |
| `src/layout/TopNavbar.css` | `navbar/DesktopNav.css` and `navbar/MobileNav.css` | CSS beside its component |
| `assistant/AIAssistantWidget.css` | `ChatWindow.css`, `LauncherButton.css`, `ChatBackground.css` | CSS beside its component |
| `assistant/SparklesLine.tsx` | `assistant/ChatBackground.tsx` | The name now says what it is |
| `src/lib/utils.ts` | `src/lib/cn.ts` | Named after the one function it holds |

### Created

| File | Reason |
|---|---|
| `data/navigation.ts` | Single list of sections |
| `hooks/useActiveSection.ts` | Highlighting, separated from rendering |
| `hooks/useDismissableMenu.ts` | Menu behavior that was written twice |
| `layout/navbar/DesktopNav.tsx`, `MobileNav.tsx` | One file per layout |
| `layout/navbar/SectionLink.tsx`, `NavIcon.tsx` | Link and icon code that was repeated |
| `assistant/ChatWindow.tsx`, `LauncherButton.tsx` | One job per file |
| `assistant/useConversation.ts`, `useIntentAction.ts` | Chat logic and navigation, separated from rendering |
| `sections/TimelineSection.tsx` | Shared by Education and Experience |
| `effects/ScrollProgressBar.css`, `UnderConstructionOverlay.css` | CSS beside its component |
| `docs/ARCHITECTURE.md`, `docs/reports/README.md`, this report | Documentation |

### Deleted

| File | Proof it was safe |
|---|---|
| `tailwind.config.js` | Nothing loads it; the built CSS is identical without it |
| `components/ui/elements.tsx`, `components/ui/layout.tsx` | Each part was used once, only by `ProjectsSection` |
| `lib/motion.ts` | One preset, used once |

### Edited in place

`App`, `main`, `RootLayout`, `HomePage`, the other pages, all effects, the hero, `aiIntents`, `profile.ts`, three sections,
the README and two test files. Most of these changes only affect imports and exports.

## 5. Component sizes

| Component | Before | After |
|---|---:|---:|
| `TopNavbar.tsx` | 483 | 30 |
| ↳ `DesktopNav`, `MobileNav`, `SectionLink`, `NavIcon` | | 146, 55, 35, 22 |
| ↳ `useActiveSection`, `useDismissableMenu` | | 82, 76 |
| `AIAssistantWidget.tsx` | 421 | 50 |
| ↳ `ChatWindow`, `LauncherButton` | | 171, 54 |
| ↳ `useConversation`, `useIntentAction` | | 44, 25 |
| `UnderConstructionOverlay.tsx` | 155 | 66 |
| `HomePage.tsx` | 152 | 120 |
| `EducationSection` and `ExperienceSection` | 82 and 80 | 13 and 13, plus `TimelineSection` 96 |
| `ProjectsSection` and `ui/` | 111 and 334 | 107 and 0 |
| `index.css` and `brand.css` | 239 and 20 | `global.css` 120 |

## 6. Improvements

**Duplication removed**

- Section names, IDs and addresses: were in the navbar, home page, routes, assistant and overlay rules.
- Opening, closing and focus of the two navbar menus.
- Three copies of the navbar link.
- The layouts of Education and Experience.
- The GitHub address in the assistant, which now comes from `profile.ts`.
- About 60 unused color settings, and an unused dark theme.

**Easier to work on**

- **Adding a section starts with one entry.** TypeScript then names each place still missing content. I tested this,
  the assistant steps and adding a project in a temporary copy, by following the documented steps.
- "Under Construction" is now one setting per section.
- CSS, code and behavior are each in a predictable place, with written conventions.
- No circular imports, and no unused source files.
- Text in documentation can no longer add CSS to the site.

## 7. Differences from the approved plan

| Plan | Done instead | Why |
|---|---|---|
| Merge `ui/` into `ui/primitives.tsx` | Removed the folder | Every part was used once; plain markup is easier to read |
| `TimelineCard` and `SubpageHeader` | One `TimelineSection` | The whole layout was duplicated, not just the card |
| `NavIcon` directly in `layout/` | A `navbar/` folder | The navbar became seven files |
| Other assistant files unchanged | One renamed; two hooks added | Clearer name, and your request to separate state and actions |

## 8. Validation

Every step was validated before its commit. Final run, in a fresh clone after `npm ci`:

| Check | Result |
|---|---|
| Type check, lint, production build | Pass |
| Unit tests | **68 of 68** |
| Browser tests | **66 passed**, 2 skipped by design (Ctrl+click on phones) |
| Original regression script | **76 of 76** |
| Browser console errors and missing files | None |

No existing test was changed, removed or skipped. Three tests were added, each at both screen sizes: navbar highlighting,
keyboard use of the menus, and unrecognized assistant questions. The two navbar tests passed on the old navbar first,
and I confirmed that they fail when that behavior is broken.

### Visual comparison

**92 of 92 screenshots are pixel-identical** to the site before this phase.

- **Covered:** all pages, every home page section, the open menus and the open assistant, at 375, 768, 1280 and
  1600 pixels wide. Unfinished sections were compared with and without the overlay.
- **Element measurements:** also identical, except for 48 invisible box widths on the Education page and the wrappers
  removed on purpose.
- **Not covered:** moving parts were frozen or hidden, including the intro, the cursor, the logo and the particles. Their
  code was not changed, apart from exports.

### Problems found and fixed along the way

- **Progress bar:** moving its CSS switched on a blur that the published site never had in Chrome. The current look was kept.
- **Projects cards:** became 16 pixels shorter because of a CSS rule that overrides Tailwind margins. Fixed, and
  documented as a known trap.
- **Browser tests:** three timed out once, because I ran too many jobs at the same time. They passed when run alone.

### One small behavior change

After the assistant answers a question it does not recognize, the cursor now returns to the input. The old code tried to do
this, but it did not work.

## 9. Remaining technical debt

| Item | Priority |
|---|---|
| The assistant's "typing" bubble looks empty, because its dots have no CSS | Medium |
| `index.html` repeats the name, description and skills from `profile.ts` | Medium |
| The main orange is written directly in several files | Low |
| Global rules override some Tailwind classes, such as margins on `p` | Low |
| The intro, cursor and canvas background are long, but each does one job | Low |
| An empty 1-pixel element above Projects; removing it moves the content by one pixel | Low |
| "(temporary)" and the hero's "Computer Science" are written in components, not in `profile.ts` | Low |
| Accessibility and performance findings from the original audit | Medium |

## 10. Security

Unchanged in this phase, because upgrades were excluded.

| | Critical | High | Moderate | Low | Total |
|---|---:|---:|---:|---:|---:|
| Production packages | 0 | 2 | 0 | 0 | **2** |
| All packages | 2 | 11 | 9 | 2 | **24** |

- **Production:** `react-router` and `react-router-dom`. Low practical risk for this static site. Version 7.18.8 fixes both.
- **Critical:** `vite` and `cross-spawn`. Development only; they never reach visitors.
- All have fixes available. [Phase 3](PHASE_3_ENGINEERING_REPORT.md#4-security-audit-comparison) explains each group.

## 11. Known limitations

- CI has not run on GitHub yet, because nothing was pushed.
- Only Chromium was tested. Safari, Firefox and real phones were not.
- Screenshots were compared with temporary scripts that are not part of the repository.
- The Under Construction overlay still hides five sections on the published site.

## 12. Recommended next steps

1. **Push the branch and open a pull request**, so CI runs for the first time.
2. **Update dependencies** in a small separate change, starting with `react-router-dom` and `vite`.
3. **Remove "Under Construction"** from each section as it becomes ready.
4. **Fix the typing dots**, and fill `index.html` from `profile.ts` during the build.
