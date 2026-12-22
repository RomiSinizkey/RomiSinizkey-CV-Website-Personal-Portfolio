# Project Audit: Romi Sinizkey Portfolio

- **Date:** 2026-12-22
- **Commit audited:** `993f98d` (`main`, clean working tree, level with `origin/main` after a fetch)
- **Scope:** all tracked files. No source code, dependency or configuration was changed.

**How to read the findings**

- **Verified** means reproduced by running something, or directly provable from the code.
- **Potential** means it follows from reading the code but still needs a manual test.
- Each finding has an ID (such as `B1`) that the roadmap refers to.

---

## 1. Executive summary

The project is in good shape for a personal portfolio. Type check, lint and production build all pass. The folder layout is already sensible, content is centralized in one data file, and the navbar is careful about accessibility. **It needs targeted fixes and a light reorganization, not a rewrite.**

The most important problems affect visitors, not the folder structure:

1. **Five of the seven home sections are hidden on the live site** behind an "Under Construction" overlay, including Projects and Experience (`B1`).
2. **Some project and skill details are out of date** compared with the code in public repositories (`B2`).
3. **Unknown URLs show a blank page**, and the navbar's own links lead there when opened in a new tab (`B3`).
4. **The assistant sends common questions to the wrong place.** "Work experience" opens Projects (`B4`).
5. **On phones, opening a page through the assistant can land at the bottom of it** (`B5`).

On the maintenance side, the `shadcn` package accounts for 349 of the 402 production packages and is not used by the site (`D1`). There are no automated tests or CI (`Q8`).

No Critical findings and no exposed secrets were found.

## 2. Project purpose and current functionality

A public CV site for recruiters, hosted on GitHub Pages.

- Animated intro, shown once per browser tab
- Scrolling home page: Hero, About, Projects, Education, Experience, Skills, Languages
- Separate routes for About, Projects, Education and Experience
- Navigation: floating pill on desktop, menu button at 640px and below
- "Ask AI" widget. It is a local keyword matcher; no AI service or network call is involved
- Decorative effects: canvas background, custom cursor, scroll progress bar
- Links to the resume PDF, email, LinkedIn and GitHub

In production builds only, everything except Home and About is covered by the overlay and made `inert`.

## 3. Technology stack

| Area | Technology (installed version) |
|---|---|
| UI | React 19.2.4, TypeScript 5.9.3 (strict) |
| Build | Vite 7.3.1 |
| Routing | react-router-dom 7.13.0, `HashRouter` |
| Styling | Tailwind CSS 4.1.18 through PostCSS, plus plain CSS files |
| Animation | framer-motion 12.38.0, tsParticles 3.9.1, hand-written canvas |
| Icons and font | lucide-react 0.564.0, Geist Variable |
| Class helpers | clsx, tailwind-merge |
| Quality | ESLint 9 with typescript-eslint and react-hooks |
| Hosting | GitHub Pages through `gh-pages` |
| Tests, CI | None |

## 4. Current directory structure

```
.
├── README.md  index.html  package.json  package-lock.json
├── vite.config.ts  tsconfig*.json (3)  eslint.config.js  postcss.config.js
├── tailwind.config.js        not loaded by Tailwind v4
├── components.json           shadcn CLI settings
├── vercel.json               incompatible with the current base path
├── design/logo-brand-sheet.png
├── public/
│   ├── Romi_cv.pdf  favicon.svg  og-image.png
│   └── images/portrait.jpg
└── src/
    ├── main.tsx  App.tsx  index.css
    ├── data/profile.ts
    ├── pages/        HomePage, AboutPage, ProjectsPage, EducationPage, ExperiencePage
    ├── sections/     About, Projects, Education, Experience, Skills, Languages
    │                 + AboutSection.css, sections.css
    ├── layout/       RootLayout, TopNavbar (.tsx + .css each)
    ├── components/
    │   ├── hero/       HeroTitle, NameLogo, QuickLinks (.tsx + .css each)
    │   ├── assistant/  AIAssistantWidget (+ .css), ParticlesBackground, SparklesLine,
    │   │               aiIntents, detectIntent
    │   ├── effects/    LogoLoader (+ .css), LuminousCursor (+ .css), ScrollProgressBar,
    │   │               ScrollReactiveBackground, UnderConstructionOverlay
    │   └── ui/         elements.tsx, layout.tsx
    ├── lib/          motion.ts, scrollToSection.ts, utils.ts
    └── styles/       brand.css
```

## 5. Architecture and execution flow

1. `index.html` loads `src/main.tsx`, which imports global CSS and mounts `<App>` in `StrictMode` and `HashRouter`.
2. `App` renders `LogoLoader` and keeps the page at `visibility: hidden` until the loader calls `onDone`. That takes about 3.2s on a first visit, 0.6s with reduced motion, and is skipped on later loads in the same tab.
3. `RootLayout` renders the background, effects, navbar, assistant and the matching page.
4. `HomePage` renders the hero and all six sections, and uses an `IntersectionObserver` to decide when the overlay shows.
5. On the home page, navigation scrolls to a section. From another route it navigates to `/` with `state.scrollTo`, which `HomePage` reads and scrolls to.

## 6. Component hierarchy and responsibilities

```
App
├── LogoLoader                     intro animation
└── RootLayout                     page frame, overlay rule for sub-routes
    ├── ScrollReactiveBackground   full-screen canvas
    ├── UnderConstructionOverlay   production only
    ├── LuminousCursor             mouse devices only
    ├── ScrollProgressBar
    ├── TopNavbar                  desktop pill, "More" menu, phone menu, active section
    ├── AIAssistantWidget
    │   ├── AnimatedLauncherButton
    │   └── PromptWindow → SparklesLine → ParticlesBackground ×2
    └── <Outlet>
        ├── HomePage → NameLogo, HeroTitle, QuickLinks, six sections, overlay
        └── About / Projects / Education / Experience page → the matching section
```

About, Projects, Education and Experience take an `embedded` prop: `true` on the home page, `false` on their own route.

## 7. Important files

| File | Lines | Responsibility |
|---|---:|---|
| `src/data/profile.ts` | 105 | All personal content and its types |
| `src/App.tsx` | 31 | Routes and intro gate |
| `src/pages/HomePage.tsx` | 147 | Section order, scroll target, overlay trigger |
| `src/layout/TopNavbar.tsx` | 477 | All navigation behavior |
| `src/components/assistant/AIAssistantWidget.tsx` | 421 | Chat window and launcher |
| `src/components/assistant/aiIntents.ts` | 191 | Assistant keywords, replies and targets |
| `src/components/effects/ScrollReactiveBackground.tsx` | 217 | Canvas background |
| `src/index.css` | 241 | Tailwind setup, tokens, base and progress-bar styles |
| `vite.config.ts` | 40 | Alias, chunks, GitHub Pages base path |

## 8. Data flow and state management

- Content flows one way, from `profile.ts` into sections. State is local `useState` and `useRef`. This suits the project; **no state library is needed.**
- `ready` goes from `App` to `RootLayout` to the assistant. It is also passed through `Outlet` context, but nothing reads it there.
- "Active section" is computed separately in `TopNavbar` and `HomePage` with different thresholds (`Q1`).
- `sessionStorage` holds one flag, for the intro. No visitor data is stored or sent.

## 9. Styling and design system

- **Identity:** dark navy background, `#f97316` orange accent, glass surfaces.
- **Three styling methods coexist:** Tailwind utilities, per-component CSS, and a CSS string inside `UnderConstructionOverlay`.
- **Tokens are mostly unused.** `index.css` defines a full shadcn palette, while the real brand color is repeated as a literal on 21 lines (`Q5`).
- **Fonts:** Inter, Poppins and Montserrat are named in CSS but never loaded. Visitors see them only if installed locally; otherwise a fallback is used (`Q6`).

## 10. Build and deployment

- `npm run build` runs `tsc -b`, then `vite build`.
- `npm run deploy` builds locally and pushes `dist/` to `gh-pages`. It is manual, and nothing requires lint to pass first.
- **The live site matches this commit.** Asset filenames served live are identical to those from the audit build.
- The production base path is hardcoded for GitHub Pages. `vercel.json` cannot work with it (`Q7`).

---

## 11. Code quality findings

### Q1. Section IDs and routes are defined in several places
- **Severity:** Medium. **Verified.**
- **Where:** `src/layout/TopNavbar.tsx:19-27`, `src/pages/HomePage.tsx:32-40` and `:82-140`, `src/components/assistant/aiIntents.ts`, `src/App.tsx:21-25`
- **Issue:** Adding or renaming a section means editing up to four files, as the README itself warns. Two separate observers also track the active section.
- **Solution:** Add `src/data/navigation.ts` as the single list. Share one `useActiveSection` hook, keeping each caller's current thresholds at first.
- **Benefit:** One edit per section; no silent mismatches.
- **Risk:** Low for the list. Medium for the hook, because scroll highlighting is sensitive to thresholds.

### Q2. `TopNavbar.tsx` has too many responsibilities
- **Severity:** Medium. **Verified.**
- **Where:** `src/layout/TopNavbar.tsx:1-477`
- **Issue:** One file holds data, icons, two menus, keyboard handling, scroll tracking and indicator measurement.
- **Solution:** Extract the icons and the two hooks first. Split desktop and mobile markup only if the file is still hard to follow.
- **Benefit:** Smaller units that can be read and tested separately.
- **Risk:** Medium. Focus and menu-closing behavior must be retested.

### Q3. Embedded and standalone sections duplicate their markup
- **Severity:** Medium. **Verified.**
- **Where:** `src/sections/EducationSection.tsx:12-78`, `ExperienceSection.tsx:12-77`, `ProjectsSection.tsx:15-107`
- **Issue:** Each file contains two complete layouts. The Education and Experience standalone layouts are nearly identical to each other.
- **Solution:** Extract one shared `TimelineCard` and one `SubpageHeader`. Keep the two visual styles as they are.
- **Benefit:** Content changes happen once.
- **Risk:** Medium. Compare screenshots before and after.

### Q4. Component styles live in the wrong place
- **Severity:** Low. **Verified.**
- **Where:** `src/components/effects/UnderConstructionOverlay.tsx:46-133`, `src/index.css:79-132`
- **Issue:** 88 lines of global CSS sit in a JSX string with generic names (`.face`, `.cube`). Progress-bar styles sit in the global stylesheet. The assistant also has a generic `.Btn` class (`AIAssistantWidget.css:323`).
- **Solution:** Move each block to a CSS file beside its component and prefix the generic names.
- **Benefit:** Matches the project's own convention and avoids name collisions.
- **Risk:** Low.

### Q5. Brand values are hardcoded
- **Severity:** Low. **Verified.**
- **Where:** `#f97316` on 21 lines in `src/`; stacking values in `TopNavbar.css:11`, `UnderConstructionOverlay.tsx:44`, `AIAssistantWidget.css:10`, `LuminousCursor.css:19`
- **Issue:** Changing the accent color means many edits. Stacking order relies on large, unrelated numbers.
- **Solution:** Add `--brand` and a few named `--z-*` variables with the same values.
- **Benefit:** Safe theme changes and a readable layer order.
- **Risk:** Low.

### Q6. Fonts are referenced but not loaded
- **Severity:** Low. **Verified.**
- **Where:** `src/index.css:61,190`, `LogoLoader.css:59,144,205,220`, `AIAssistantWidget.css:38,99`, `UnderConstructionOverlay.tsx:70`
- **Issue:** Text looks different depending on the fonts installed on the visitor's device.
- **Solution:** Decide on one font. Either self-host it or name only the fallback actually used.
- **Benefit:** The same look for everyone.
- **Risk:** Medium, because it **changes the appearance** for some visitors. It needs your decision.

### Q7. Obsolete configuration
- **Severity:** Low. **Verified.**
- **Where:** `tailwind.config.js`, `vercel.json`, `vite.config.ts:15-35`
- **Issue:** Tailwind v4 loads a JS config only through `@config`, which is absent. `vercel.json` conflicts with the base path. The chunk rule matches any path containing `react`, so `lucide-react` lands in `react-vendor`.
- **Solution:** Delete the Tailwind config. Delete `vercel.json` if you do not use Vercel. Match exact package names in the chunk rule.
- **Benefit:** Configuration that reflects reality.
- **Risk:** Low.

### Q8. No automated tests or CI
- **Severity:** Medium. **Verified.**
- **Where:** `package.json:7-14`; there is no `.github/`
- **Issue:** Nothing stops a broken deploy. `B3` and `B4` would have been caught by very small tests.
- **Solution:** Add Vitest for `detectIntent` and navigation data, plus one GitHub Actions workflow for lint, build and test.
- **Benefit:** Safer refactoring.
- **Risk:** Low. It adds a development dependency, which needs your approval.

### Q9. Small leftovers and type looseness
- **Severity:** Low. **Verified.**
- **Issue and location:**
  - Fallbacks that can never run, because the types are non-optional: `AboutSection.tsx:57,130-133`
  - A second `cn` helper: `TopNavbar.tsx:16`, duplicating `src/lib/utils.ts`
  - Unchecked casts of router state and object keys: `HomePage.tsx:21-22`, `detectIntent.ts:12`
  - `"use client"` has no effect in Vite: `ParticlesBackground.tsx:1`, `SparklesLine.tsx:1`
  - Outdated comment about a two-row navbar: `scrollToSection.ts:4-7`
  - Misleading name `CanvaBackground`: `AboutSection.tsx:27`
- **Solution:** Clean up while touching each file.
- **Benefit:** Less noise.
- **Risk:** Low.

---

## 12. Bugs and potential issues

### B1. Most of the portfolio is hidden in production
- **Severity:** High. **Verified** in the production build.
- **Where:** `src/pages/HomePage.tsx:67-75`, `src/layout/RootLayout.tsx:18-20`
- **Issue:** Projects, Education, Experience, Skills and Languages are blurred, covered and inert for every visitor. The content behind the overlay is already written. This is intentional, but the site cannot currently show your work.
- **Solution:** Correct the content (`B2`), then remove the overlay or limit it to sections that are truly unfinished. In the meantime, one shared constant should control both places.
- **Benefit:** The largest single improvement available.
- **Risk:** Low technically. It **changes what visitors see**, so it is your decision.

### B2. Project and skill details lag behind the code
- **Severity:** High. **Verified** against public repositories.
- **Where:** `src/data/profile.ts:65-101`
- **Issue:** Some listed technologies do not match the code of the projects they describe, and some skills shown in that code are missing.
- **Solution:** Update `profile.ts` from repository evidence, and the copy of the skills list in `index.html` with it.
- **Benefit:** The site matches the work it links to.
- **Risk:** Low.

### B3. Unknown URLs and "open in new tab" give a blank page
- **Severity:** High. **Verified.** `#/nope` and `#about-section` both rendered nothing, with a "No routes matched" warning.
- **Where:** `src/App.tsx:19-27`; `src/layout/TopNavbar.tsx:367,412,461`
- **Issue:** There is no catch-all route. Navbar links use `href="#about-section"`, which `HashRouter` reads as an unknown route. Normal clicks work because JavaScript intercepts them; middle-click, Ctrl+click and "copy link" do not.
- **Solution:** Add a `*` route that redirects home. Use real route addresses in `href`, with `#/` for Skills and Languages, which have no route.
- **Benefit:** No dead ends.
- **Risk:** Low.

### B4. The assistant misreads common questions
- **Severity:** Medium. **Verified** by running `detectIntent`.
- **Where:** `src/components/assistant/detectIntent.ts:6-14`, `aiIntents.ts:25-55`

| Input | Result | Expected |
|---|---|---|
| work experience | Projects | Experience |
| where did you work | Projects | Experience |
| startup experience | Home (`start`) | Experience |
| what laptop do you use | Home (`top`) | no match |
| resume, cv | no match | Resume |

- **Issue:** It matches substrings and returns the first intent in the list, so short keywords win. Unmatched questions get only an echo: `I understood: "..."`.
- **Solution:** Match whole words, prefer the longest keyword, add a resume intent and give a helpful fallback reply.
- **Benefit:** The widget does what it promises.
- **Risk:** Low, and easy to unit test.

### B5. Scroll position carries over between pages
- **Severity:** Medium. **Verified** at 375×667. Opening About through the assistant from the bottom of Home landed at the very bottom of About (1019 of 1019px).
- **Where:** `src/App.tsx`, `src/components/assistant/AIAssistantWidget.tsx:109-115`
- **Issue:** Nothing resets scroll when the route changes.
- **Solution:** Scroll to the top on path change, except when `state.scrollTo` is set.
- **Benefit:** Pages open at their beginning.
- **Risk:** Low. Check browser Back behavior.

### B6. The "typing" indicator is an empty bubble
- **Severity:** Low. **Verified** in code.
- **Where:** `AIAssistantWidget.tsx:240-244`
- **Issue:** `aiw-typing-dot`, `is-typing`, `aiw-topbar__meta`, `aiw-topbar__dot` and `ai-glow-line` have no CSS anywhere.
- **Solution:** Style the dots or remove the unused elements.
- **Benefit:** Clear feedback while waiting.
- **Risk:** Low; a small visual change.

### B7. Assistant timers are not cancelled on close
- **Severity:** Low. **Potential.**
- **Where:** `AIAssistantWidget.tsx:78-80,158-160`
- **Issue:** Closing the chat within 320ms of a reply could still navigate the visitor.
- **Solution:** Clear the timers on unmount.
- **Benefit:** No unexpected navigation.
- **Risk:** Low.

### B8. Project button assumes a link exists
- **Severity:** Low. **Verified** in code; every current project has a link.
- **Where:** `src/sections/ProjectsSection.tsx:91-98`, also `:23-29`
- **Issue:** `link` is optional, but the button always calls `window.open`. It is also a button acting as a link, and does not pass `noopener`.
- **Solution:** Render a real `<a>` only when `link` is set.
- **Benefit:** Correct semantics, and safe for future private projects.
- **Risk:** Low.

---

## 13. Security, performance, accessibility and SEO

### Security and privacy

#### S1. Outdated packages with known vulnerabilities
- **Severity:** Medium. **Verified** with `npm audit`: 38 in total (3 critical, 18 high, 15 moderate, 2 low).
- **Where:** `package.json`, `package-lock.json`
- **Issue:** The headline number overstates the risk to visitors, because the site is static.
  - Without `shadcn`, the only remaining production entries are `react-router` and `react-router-dom`. Most of their advisories concern server rendering, which this site does not use.
  - `vite` advisories affect your computer while the dev server is running.
- **Solution:** Remove `shadcn` (`D1`), then update within the current ranges (Router 7.18.8, Vite 7.3.8). Leave major upgrades for later.
- **Benefit:** A far shorter and more meaningful audit report.
- **Risk:** Low to medium. Retest navigation.

**No secrets found:** a keyword search of tracked files found no keys, tokens or passwords, and Git history contains no `.env` or key files.

### Performance

#### P1. The assistant's particle library loads for every visitor
- **Severity:** Medium. **Verified.** Built alone, tsParticles is about 153 kB (44 kB gzipped). Total JavaScript is about 186 kB gzipped.
- **Where:** `AIAssistantWidget.tsx:6`, `vite.config.ts:34`
- **Issue:** Everyone downloads it, although it is used only when the chat opens. It then runs two canvases.
- **Solution:** Load `SparklesLine` with `React.lazy` and give tsParticles its own chunk.
- **Benefit:** Up to roughly a quarter less initial JavaScript.
- **Risk:** Low. The chat background may appear slightly later on first open.

#### P2. The background redraws continuously
- **Severity:** Medium. Code behavior **verified**; the effect on battery and slow devices is **potential** and was not profiled.
- **Where:** `src/components/effects/ScrollReactiveBackground.tsx:91-198`
- **Issue:** Every frame repaints several full-screen gradients, 70 particles and one line per 3px of height, at up to 2× resolution. Speed also depends on the screen's refresh rate.
- **Solution:** Draw the scan lines once to an off-screen canvas and use elapsed time for motion.
- **Benefit:** Less heat and battery use, and consistent speed.
- **Risk:** Medium. The result must look identical.

#### P3. The intro delays first content by 3.2 seconds
- **Severity:** Low. **Verified** in code.
- **Where:** `src/components/effects/LogoLoader.tsx:5`
- **Issue:** First-time visitors wait even when the page is ready.
- **Solution:** Optionally shorten it or allow a click to skip.
- **Benefit:** Faster access for busy recruiters.
- **Risk:** Low, but it is a design choice.

### Accessibility

#### A1. The assistant does not behave as a dialog
- **Severity:** Medium. **Verified** in Chrome.
- **Where:** `AIAssistantWidget.tsx:270-285,305-353`
- **Issue:** It covers the page but has no dialog role. Focus does not move in when it opens, Escape does not close it, and focus is lost when it closes. The text box relies on its placeholder for a name, and replies are not announced.
- **Solution:** Use a dialog role with a label, manage focus, support Escape, label the text box and mark the messages as a live region.
- **Benefit:** Usable by keyboard and screen reader, like the navbar already is.
- **Risk:** Low.

#### A2. "Reduce motion" is only partly respected
- **Severity:** Medium. **Verified** for the background and logo; the rest from code.
- **Where:** `ScrollReactiveBackground.tsx`, `NameLogo.css:46`, `UnderConstructionOverlay.tsx`, `AIAssistantWidget.css:397`, and the framer-motion animations
- **Issue:** These keep moving, while the intro, cursor and navbar respect the setting.
- **Solution:** Draw a single static background frame, add the missing media queries and wrap the app in `<MotionConfig reducedMotion="user">`.
- **Benefit:** Comfortable for motion-sensitive visitors.
- **Risk:** Low. No change for other visitors.

#### A3. Hidden pages say nothing to screen readers
- **Severity:** Medium. **Verified** in code.
- **Where:** `UnderConstructionOverlay.tsx:41`, `RootLayout.tsx:38`
- **Issue:** On `/projects`, `/education` and `/experience` the content is inert and the overlay is `aria-hidden`, so no message is available.
- **Solution:** Solved by `B1`. If the overlay stays, add a visually hidden "Under construction" message.
- **Benefit:** No silent dead ends.
- **Risk:** Low.

#### A4. Heading and label misuse
- **Severity:** Low. **Verified.**
- **Where:** `SparklesLine.tsx:36`, `src/components/ui/elements.tsx:126-133`
- **Issue:** The decorative "AI" text is a second `<h1>` while the chat is open. `Label` renders a `<label>` with no form control.
- **Solution:** Use an `aria-hidden` `<div>` and a `<p>`.
- **Benefit:** A clean document outline.
- **Risk:** Low.

### Responsive design

No horizontal page overflow was found at 320, 375, 414, 641, 768, 1024, 1280 or 1920px on Home, About, Projects and Experience.

#### R1. A project title overflows at 320px
- **Severity:** Low. **Verified** at 320px; currently hidden by the overlay.
- **Where:** `src/sections/ProjectsSection.tsx:63`
- **Issue:** The standalone page keeps two columns on phones and drops to one column on large screens, which looks reversed.
- **Solution:** One column by default, two from a medium width.
- **Benefit:** Readable cards when the page goes live.
- **Risk:** Low, but it changes that page's layout. Fix it before `B1`.

### SEO and metadata

Description, canonical URL, social preview tags and structured data are present and good.

#### E1. All routes share one title and one indexable address
- **Severity:** Low. **Verified** for titles.
- **Where:** `src/main.tsx:12`, `index.html:7`
- **Issue:** The title never changes, and search engines generally ignore the part after `#`.
- **Solution:** Set a title per page (React 19 supports `<title>` inside components). Keep `HashRouter`, which is reliable on GitHub Pages.
- **Benefit:** Clearer tabs and history.
- **Risk:** Low.

#### E2. No sitemap
- **Severity:** Low. **Verified** (404). This matters little for a site with one indexable page. **No action recommended.**

### Links

The live site, preview image, resume, GitHub profile and all three project links returned 200. LinkedIn returned 999, its usual response to automated requests; **check that link by hand.**

---

## 14. Unused or redundant files and dependencies

References were checked across source, HTML, CSS and configuration. The project has no dynamic imports or glob imports.

### D1. `shadcn` and `tw-animate-css` are not needed
- **Severity:** Medium. **Verified** by building a temporary copy without them. The CSS differences traced to these packages were unused animation variables and one unused `.fade-out` rule.
- **Where:** `package.json:26,28`, `src/index.css:2-3`
- **Issue:** `shadcn` is a command-line tool installed as a production dependency. It brings in 349 of 402 production packages and most of the audit warnings.
- **Solution:** Remove both packages and both imports.
- **Benefit:** Faster installs and a much smaller security surface.
- **Risk:** Low.

### Other items

| Item | Evidence | Recommendation |
|---|---|---|
| `tailwind.config.js` | No `@config` directive | Delete |
| `components.json` | Only used by the shadcn CLI | Delete, unless you plan to use that CLI |
| `vercel.json` | Conflicts with the base path | Delete if Vercel is unused |
| `autoprefixer` | Tailwind v4 adds prefixes itself, but removal dropped some older Firefox prefixes in the test build | Optional; keep for now |
| `.dark`, chart and sidebar tokens (`index.css:38-51,153-185`) | No matching class in use | Remove |
| `--mx`, `--my`, `--text-soft`, `--bg-elevated`, `--line` (`index.css:14-20`) | Defined once, never read | Remove |
| `homeSectionRef` (`HomePage.tsx:17,83`) | Never read | Remove |
| `#projects-preview` (`ProjectsSection.tsx:17`) | No link targets it | Remove |
| `.scrollProgressTrack` | Always `display: none` | Remove |
| `is-active` and `is-pressed` on the cursor (`LuminousCursor.tsx:70-71`) | No matching CSS | Remove with their tracking code |
| `.homeHeroTitle::before` (`HeroTitle.css:11-21`) | Has no visible style | Remove |
| `label` in `AI_INTENTS`, `intent` on chat messages | Never read | Remove |
| `Outlet` context `ready` (`RootLayout.tsx:39`) | No consumer | Remove |
| Unused variants in `components/ui/` | Only `ProjectsSection` uses these files | Trim to what is used |
| `design/logo-brand-sheet.png` | Source artwork, documented in the README | **Keep** |

No unused source files or images were found.

---

## 15. Proposed directory structure

The current layout mostly works, so this is a refinement. `+` is new, `~` is moved or changed.

```
.
├── .github/workflows/ci.yml          +  lint, test, build
├── README.md                         ~  updated paths
├── PROJECT_AUDIT.md
├── index.html  package.json  vite.config.ts  tsconfig*.json
├── eslint.config.js  postcss.config.js
├── design/                              source artwork
├── public/                              resume, favicon, images
└── src/
    ├── main.tsx  App.tsx
    ├── data/
    │   ├── profile.ts                   content and its types
    │   └── navigation.ts             +  sections, IDs, routes, labels
    ├── pages/                           one file per route
    ├── sections/                        six sections and their CSS
    │   ├── TimelineCard.tsx          +  shared by Education and Experience
    │   └── SubpageHeader.tsx         +  shared title and Home link
    ├── layout/
    │   ├── RootLayout.tsx / .css
    │   ├── TopNavbar.tsx / .css      ~  smaller
    │   └── NavIcon.tsx               +
    ├── components/
    │   ├── hero/
    │   ├── assistant/                ~  + detectIntent.test.ts
    │   ├── effects/                  ~  + two extracted CSS files
    │   └── ui/                       ~  trimmed
    ├── hooks/                        +
    │   ├── useActiveSection.ts
    │   ├── useDismissableMenu.ts
    │   └── usePrefersReducedMotion.ts
    ├── lib/                             cn, motion presets, scrollToSection
    └── styles/
        └── global.css                ~  index.css + brand.css
```

### Every change explained

| Change | Reason |
|---|---|
| Add `data/navigation.ts` | One source for sections and routes (`Q1`) |
| Add `hooks/` | Three hooks, extracted from the navbar, home page and effects |
| Extract `NavIcon.tsx` | Removes 46 lines of SVG from the navbar (`Q2`) |
| Add `TimelineCard.tsx`, `SubpageHeader.tsx` | Removes duplicated markup (`Q3`) |
| Merge `index.css` and `styles/brand.css` into `styles/global.css` | All global styles in one obvious place. Keep the rule order |
| Extract overlay and progress-bar CSS | Follows the "CSS beside component" rule (`Q4`) |
| Delete `tailwind.config.js`, `components.json`, `vercel.json` | Unused (`Q7`, section 14) |
| Add the CI workflow and tests beside their code | Safety net (`Q8`) |

### Deliberately not added

- **`types/`**: the few types belong beside the data they describe.
- **`constants/`**: `data/` already serves this purpose.
- **`src/assets/`**: the few static files need stable public URLs.
- **`docs/`**: the README and this report are enough.
- **`tests/`**: a few tests are easier to find beside the code.
- **Barrel files, state library, feature modules**: no benefit at this size.

## 16. Detailed refactoring plan

Rules for every phase: one branch per phase, no mixing of moves with behavior changes, and all checks passing before the next phase.

| Step | Work | How to verify |
|---|---|---|
| 1 | Capture baseline screenshots of every route on phone and desktop | Files saved outside the repository |
| 2 | Remove unused packages, configuration and code | Compare built CSS and screenshots |
| 3 | Add tests for `detectIntent` and navigation data, plus CI | Tests fail on today's `B4` cases, then pass once fixed |
| 4 | Create `navigation.ts`; use it in the navbar, home page, assistant and routes | Click every item on both layouts |
| 5 | Extract hooks and `NavIcon` | Keyboard, Escape, outside click, resize |
| 6 | Extract shared section components | Screenshot comparison |
| 7 | Move CSS and introduce brand variables | Screenshot comparison |
| 8 | Update the README | Every path mentioned exists |

## 17. Validation and test results

Environment: Windows 11, Node 24.22.1, npm 11.19.1. Build output went to a temporary folder, so the existing `dist/` was not touched.

| Check | Result |
|---|---|
| `git fetch` and comparison | Up to date: 0 ahead, 0 behind |
| `tsc -b` | **Pass** |
| `eslint .` | **Pass**, no errors or warnings |
| `vite build` | **Pass**, 2513 modules in 4.1s, no size warnings |
| Automated tests | **None exist** |
| `npm ls` | **Pass**, no missing or invalid packages |
| `npm audit` | **38 vulnerabilities**; 28 in production dependencies |
| `npm outdated` | Most packages have updates; several major versions available |
| Browser test of the production build (headless Chrome) | No exceptions. "No routes matched" warnings for `B3` |

**Suspected and ruled out**

- The dimmed assistant input does accept the first tap in Chrome touch emulation.
- The live site is not out of date.

**Not tested**

- Real phones, Safari and Firefox
- Real screen readers
- Lighthouse scores, frame rate and battery use
- Full color-contrast measurement
- The LinkedIn link
- The `npm run deploy` command, which would publish

## 18. Prioritized improvement roadmap

Each phase is independent and can be stopped after.

| Phase | Contents | Findings | Changes the look? |
|---|---|---|---|
| **1. Visitor-facing fixes** | Catch-all route, real link addresses, scroll reset, assistant matching | B3, B4, B5 | No |
| **2. Correct content** | Align `profile.ts` with the repositories | B2 | Text only |
| **3. Dependency cleanup** | Remove unused packages and configuration, safe updates | D1, S1, Q7 | No |
| **4. Safety net** | Tests and CI | Q8 | No |
| **5. Restructure** | Navigation data, hooks, shared components, CSS moves, dead code | Q1-Q5, Q9 | No |
| **6. Accessibility and performance** | Dialog behavior, reduced motion, lazy particles, background | A1, A2, A4, P1, P2, B6-B8 | Barely |
| **7. Go live** | Fix the phone layout, remove the overlay | R1, B1, A3 | **Yes** |
| **8. Optional polish** | Fonts, page titles, intro length | Q6, E1, P3 | Partly |

Phase 7 depends on phase 2, and is worth bringing forward as soon as the content is right.

### Open decisions

1. When to publish the sections behind the overlay
2. Whether Vercel or the shadcn CLI will be used
3. Whether to add Vitest as a development dependency

## 19. Overall assessment

| Area | Score | Justification |
|---|:---:|---|
| Architecture | 7 | Clear folders and central content; navigation data is duplicated |
| Code quality | 7 | Strict types and clean lint; two oversized components |
| Maintainability | 6 | Good README; duplicated sections and leftover code |
| Functionality | 5 | Stable, but blank routes, assistant errors and hidden content |
| Visual design | 8 | Distinctive and consistent hero and navigation |
| Responsive design | 8 | No page overflow at eight widths; one hidden layout issue |
| Accessibility | 6 | Excellent navbar; weak assistant and partial motion support |
| Performance | 6 | Reasonable bundle; avoidable download and constant repainting |
| Security | 7 | Static site with no secrets; outdated packages |
| SEO | 7 | Strong metadata; limited by single-URL routing |
| Testing and automation | 2 | Lint and types only |
| **Overall** | **6.5** | A solid base; publishing the covered sections would help most |
