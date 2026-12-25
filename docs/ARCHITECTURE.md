# Architecture

How the site is organized, how it works, and how to extend it.

**Contents:** [Overview](#1-overview) · [Directory tree](#2-directory-tree) · [Files](#3-what-each-file-does) ·
[Startup](#4-startup-and-rendering) · [Navigation](#5-routing-and-navigation) · [Components](#6-component-hierarchy) ·
[Assistant](#7-assistant) · [Data and state](#8-data-and-state) · [Styling](#9-styling) · [Testing](#10-testing) ·
[Build and deployment](#11-build-and-deployment) · [Conventions](#12-conventions) · [How to extend](#13-how-to-extend)

## 1. Overview

A static single-page React app on GitHub Pages. It has no backend, database, login or external API.

Three ideas explain most of the code:

1. **Two data files drive the site.** `profile.ts` holds what it says; `navigation.ts` holds which sections exist.
2. **Sections appear twice.** Most sections are shown on the home page (`embedded`) and also on a page of their own.
3. **The published site covers unfinished sections** with an "Under Construction" overlay. In local development
   (`npm run dev`) there is no overlay.

## 2. Directory tree

```
.
├── .github/workflows/ci.yml       Checks on pull requests and pushes to main
├── README.md
├── index.html                     Page shell and fixed SEO tags
├── package.json, package-lock.json
├── vite.config.ts                 Build, "@" alias, GitHub Pages base path, metadata from the profile
├── vitest.config.ts               Unit test settings
├── playwright.config.ts           Browser test settings (Chromium, Firefox, WebKit)
├── postcss.config.js              Tailwind and Autoprefixer
├── eslint.config.js
├── tsconfig.json                  Combines the three below
├── tsconfig.app.json / tsconfig.node.json / tsconfig.test.json
├── vercel.json                    Vercel rewrite rule; not used by GitHub Pages
├── design/logo-brand-sheet.png    Logo source, not published
├── docs/
│   ├── ARCHITECTURE.md
│   └── reports/                   Project history
├── public/                        Published as is
│   ├── Romi_cv.pdf
│   ├── favicon.svg, og-image.png
│   ├── profile-photo.webp        On the ID badge in About Me
│   └── images/portrait.jpg       Not used at the moment
├── tests/
│   ├── unit/detectIntent.test.ts, metadata.test.ts
│   └── e2e/
│       ├── helpers.ts
│       ├── routes.spec.ts
│       ├── navigation.spec.ts
│       ├── experience.spec.ts
│       ├── assistant.spec.ts
│       ├── intro.spec.ts
│       ├── accessibility.spec.ts
│       ├── overlay.spec.ts
│       ├── responsive.spec.ts
│       └── reduced-motion.spec.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── data/
    │   ├── profile.ts
    │   ├── metadata.ts
    │   └── navigation.ts
    ├── pages/
    │   ├── HomePage.tsx
    │   └── AboutPage.tsx, EducationPage.tsx, ExperiencePage.tsx, ProjectsPage.tsx
    ├── sections/
    │   ├── SectionLayout.tsx
    │   ├── AboutSection, ContactSection, ProjectsSection (.tsx / .css each)
    │   └── EducationSection.tsx, ExperienceSection.tsx, SkillsSection.tsx
    ├── layout/
    │   ├── RootLayout.tsx / .css
    │   └── navbar/
    │       ├── TopNavbar.tsx
    │       ├── DesktopNav.tsx / .css
    │       ├── MobileNav.tsx / .css
    │       ├── SectionLink.tsx
    │       └── NavIcon.tsx
    ├── components/
    │   ├── assistant/
    │   │   ├── AIAssistantWidget.tsx
    │   │   ├── LauncherButton.tsx / .css
    │   │   ├── ChatWindow.tsx / .css
    │   │   ├── MessageOptions.tsx
    │   │   ├── ChatBackground.tsx, ParticlesBackground.tsx
    │   │   ├── aiIntents.ts, detectIntent.ts
    │   │   └── useConversation.ts, useModalDialog.ts
    │   ├── effects/
    │   │   ├── LogoLoader.tsx / .css
    │   │   ├── LuminousCursor.tsx / .css
    │   │   ├── ScrollProgressBar.tsx / .css
    │   │   ├── ScrollReactiveBackground.tsx
    │   │   ├── UnderConstructionNotice.tsx
    │   │   └── UnderConstructionOverlay.tsx / .css
    │   └── hero/
    │       └── NameLogo, HeroTitle, QuickLinks, ScrollHint (.tsx / .css each)
    ├── hooks/
    │   ├── useActiveSection.ts
    │   ├── useDismissableMenu.ts
    │   └── useReducedMotion.ts
    ├── lib/
    │   ├── cn.ts
    │   ├── publicFile.ts
    │   └── scrollToSection.ts
    └── styles/
        ├── global.css
        └── sections.css
```

## 3. What each file does

| File | Responsibility |
|---|---|
| `main.tsx` | Mounts the app and loads the font and global CSS |
| `App.tsx` | Shows the intro, maps addresses to pages, sends unknown addresses to Home |
| **data/** | |
| `profile.ts` | All personal and professional content, with its types |
| `metadata.ts` | Page titles, link previews and structured data, made from the profile |
| `navigation.ts` | The list of sections, and small functions that read it |
| **pages/** | |
| `HomePage.tsx` | Hero and all sections; scrolls to linked sections; shows the overlay |
| Other pages | Show one section as a full page |
| **sections/** | |
| `SectionLayout.tsx` | Heading, width and Home link that every section shares |
| `AboutSection.tsx` | Summary, quick facts and ID badge |
| `ProjectsSection.tsx` | Project cards |
| `EducationSection.tsx` | Education, with the spoken languages |
| `ExperienceSection.tsx` | Jobs, on a timeline with cards that open |
| `SkillsSection.tsx`, `ContactSection.tsx` | Home page only. Contact repeats the hero's `QuickLinks` |
| **layout/** | |
| `RootLayout.tsx` | Background, cursor, progress bar, navbar, assistant and overlay around each page; opens new pages at the top; sets the tab title |
| `navbar/TopNavbar.tsx` | Decides what a navigation click does |
| `navbar/DesktopNav.tsx`, `navbar/MobileNav.tsx` | The bar with its "More" menu, and the phone menu |
| `navbar/SectionLink.tsx`, `navbar/NavIcon.tsx` | One link, and the icons |
| **hooks/** | |
| `useActiveSection.ts` | Which section the navbar highlights |
| `useDismissableMenu.ts` | Opening, closing and keyboard focus of a menu |
| `useReducedMotion.ts` | Whether the visitor asked their device for less motion |
| **lib/** | |
| `scrollToSection.ts` | Smooth scroll that keeps the heading below the navbar |
| `publicFile.ts` | Address of a file in `public/` |
| `cn.ts` | Joins CSS class names |
| **components/effects/** | |
| `LogoLoader.tsx` | Intro animation, once per browser tab |
| `LuminousCursor.tsx` | Custom mouse cursor |
| `ScrollReactiveBackground.tsx` | Animated canvas background |
| `ScrollProgressBar.tsx` | Line at the top showing scroll progress |
| `UnderConstructionOverlay.tsx` | Covers unfinished sections |
| `UnderConstructionNotice.tsx` | Says the same to screen readers |

The assistant's files are described in [section 7](#7-assistant).

## 4. Startup and rendering

1. `index.html` loads `main.tsx`, which renders `App` inside `HashRouter`.
2. `LogoLoader` plays for two and a half seconds. The page is already rendered behind it but hidden.
3. When the intro ends, `App` sets `ready`. The page becomes visible and the assistant button appears.
4. `RootLayout` stays in place while visitors move between pages; only the page inside it changes.

The intro is skipped if it already played in this tab, or when the visitor prefers reduced motion. Its button, a click or
tap anywhere, Escape, Enter or Space ends it at once. Only a timer decides when it ends, never the animation or a
download, so the page always appears. Its length is `INTRO_MS` in `LogoLoader.tsx`; the stages are timed in `LogoLoader.css`.

The background draws nothing while the intro hides the page, so the intro runs smoothly.

## 5. Routing and navigation

### Addresses

`HashRouter` keeps the address after `#`, because GitHub Pages can only serve one HTML file.

| Address | Result |
|---|---|
| `#/` | Home |
| `#/about`, `#/projects`, `#/education`, `#/experience` | That page |
| `#skills-section` and similar | Home, scrolled to that section |
| `#languages-section` | The Education section, which Languages became part of (`MOVED_SECTIONS` in `navigation.ts`) |
| Anything else | Top of Home |

`App` builds the routes from `navigation.ts`.

**What this means for search engines.** They ignore everything after `#`, so they see one page: Home. The other pages cannot
have their own search result, description or link preview, and sharing any of them shows the Home preview. Their tab
titles only help visitors. A sitemap would not help, since it could list one address. Changing this would need
real addresses (`/about`), and so a different router setup and a prepared HTML file for each page.

### Section list

Each entry in `navigation.ts` has a `label`, for the navbar and browser tab, and these optional settings:

| Setting | Effect |
|---|---|
| `title` | A longer heading above the content |
| `route` | The section also has its own page |
| `inMoreMenu` | On desktop, listed under "More". The bar has room for four links on the narrowest tablets |
| `underConstruction` | Covered and not clickable on the published site |

The order of entries is the order on the home page and in the navbar.

### What happens on a click

- **Navbar, on Home:** scrolls to the section. The address does not change.
- **Navbar, on another page:** opens Home with `state.scrollTo`, and `HomePage` scrolls there.
- **Ctrl/Cmd/Shift/Alt + click:** left to the browser, so a new tab opens.

### Scroll position

| Situation | Result | Where |
|---|---|---|
| New page | Starts at the top | `RootLayout` |
| Link to a section | Scrolls to it once the font is there, because the font changes section heights | `HomePage` |
| Back or Forward | Returns to the previous position | Browser |
| Refresh after a section link | Returns to that section | `HomePage` |

### Two section trackers

`useActiveSection` (navbar highlight) and `useIsUnfinishedInView` in `HomePage` (overlay) look alike, but answer
different questions. Merging them would change when the overlay appears.

**Navbar highlight.** One rule: the last section that has started above a line about a third of the way down the screen. It
works for sections of any height; at the end of the page the last section counts. Adding a second source to it, such as an
`IntersectionObserver`, makes the highlight jump between neighboring sections.

A clicked section is highlighted at once and *held* until the page arrives there, or until the visitor scrolls by wheel,
touch or keyboard. Do not end the hold on any other `scrollend`: Firefox can report the end of the previous scroll after a
new click.

**Overlay.** It shows while unfinished sections together fill more than a third of the screen, not counting the outer tenth
at the top and bottom. They are added up because several short ones can be in view at once. Finished sections are at least 70%
of the screen high (`.section-finished`); shorter ones would be covered because of their unfinished neighbors.

## 6. Component hierarchy

```
App
├── LogoLoader
└── RootLayout
    ├── ScrollReactiveBackground
    ├── UnderConstructionOverlay        on unfinished pages, with UnderConstructionNotice
    ├── LuminousCursor
    ├── ScrollProgressBar
    ├── TopNavbar
    │   ├── DesktopNav → SectionLink, NavIcon
    │   └── MobileNav  → SectionLink, NavIcon
    ├── AIAssistantWidget
    │   ├── LauncherButton              while closed
    │   └── ChatWindow                  while open
    │       ├── ChatBackground → ParticlesBackground
    │       └── TopicButtons, AnswerLink
    └── current page
        ├── HomePage
        │   ├── UnderConstructionOverlay    over unfinished sections
        │   ├── UnderConstructionNotice     before each unfinished section
        │   ├── NameLogo, HeroTitle, QuickLinks, ScrollHint
        │   └── all sections (embedded)
        └── or AboutPage, ProjectsPage, EducationPage, ExperiencePage → one section
```

## 7. Assistant

It matches keywords in the browser and gives fixed answers. No message leaves the visitor's device.

```
message → useConversation → detectIntent → answer from aiIntents, with "Show on page" or a link
```

| File | Role |
|---|---|
| `AIAssistantWidget.tsx` | Opens and closes the chat |
| `LauncherButton.tsx` | The "ASK" button |
| `ChatWindow.tsx` | Messages, input and scrolling inside the chat |
| `MessageOptions.tsx` | Topic buttons, and the button or link below an answer |
| `ChatBackground.tsx`, `ParticlesBackground.tsx` | Decoration behind the messages |
| `useConversation.ts` | The messages, and the honest answer when nothing matches |
| `aiIntents.ts` | **What it understands and answers.** Facts come from `profile.ts` |
| `detectIntent.ts` | Chooses the intent for a message |

**How a message is matched** (`detectIntent`):

1. Case, accents and punctuation are ignored.
2. If the whole message equals an `exactKeywords` entry, that intent wins.
3. Otherwise the matching keyword with the most words wins: "work experience" beats "work".
   On a tie, the intent listed first wins.
4. `fallbackKeywords` are tried only when nothing else matched.
5. With no match, the assistant says it cannot answer and offers its topics.

Only whole words count, with an optional plural "s", so "top" does not match "laptop".

The page moves only when the visitor presses "Show on page". For a section under construction there is no such button, and
the answer says that the section is still being finished.

**Star effect.** The particle library is about 43 kB compressed, so `ChatBackground` downloads it when the chat is first
opened. `vite.config.ts` keeps it in a file of its own. If the download fails, the chat works without stars.
The build adds no preload hints for such on-demand code, because WebKit warns when they are not used within 3 seconds.

**Accessibility.** The chat is a modal dialog:

- Opening it moves focus to the input. On touch screens focus goes to the messages, so the keyboard does not cover the chat.
- Tab stays inside, Escape closes it, and closing returns focus to the "ASK" button.
- The message list has `role="log"`, so screen readers announce new messages.
- The input is never disabled, not even while the assistant replies. Safari drops the focus when it is.

## 8. Data and state

- **Content** is imported directly from `profile.ts`. Components do not keep copies of it.
- **State** lives in the component or hook that uses it. There is no state library, and none is needed.
- **Passed down from `RootLayout`:** `isInitialEntry`, through React Router's outlet context. `HomePage` uses it to
  tell a refresh from Back or Forward.
- **Stored in the browser:** one `sessionStorage` entry that remembers the intro was seen.

**Metadata.** During the build, `vite.config.ts` adds the tags from `metadata.ts` to `index.html`. Search engines and link
previews therefore see the title, descriptions and structured data without running JavaScript. They are public, so
the email address and phone number must stay out of them; a unit test checks this.

`profile.ts` and `metadata.ts` also run outside the browser, during the build. They cannot use `import.meta.env`
or the `@/` alias.

## 9. Styling

| Where | What |
|---|---|
| Tailwind classes in components | Most layout and spacing |
| `ComponentName.css` beside the component | Animations and detailed effects |
| `styles/sections.css` | Spacing, titles and cards shared by all sections |
| `styles/global.css` | Tailwind setup, design tokens, base elements, page texture |

**Load order:** component CSS first, then the font, `global.css` and `sections.css`.

**Cards and spacing.** Cards are solid (`--surface`), without blur, so their text does not depend on what is behind it. A
section is as tall as its content, plus `--section-space` above and below. Text has three strengths: `--text-strong`,
`--text-soft` and `--text-muted`. All of these are in `global.css`.

**Things to know**

- **Some Tailwind classes do nothing on certain elements.** `global.css` resets margins on headings and `p`, the font on
  `button`, and the color on `a`. These rules override Tailwind, so `mb-2` on a `p` has no effect. Use a `div`,
  or `gap` on the parent.
- **Tailwind looks for class names in `src/` only.** Text in docs and tests never affects the site.
- **The orange is `--brand`**, and `rgb(var(--brand-rgb) / 0.5)` when see-through. Two places cannot use it: the image in
  `DesktopNav.css` (`%23f97316`), and Tailwind's own `orange-*` classes, which are slightly different colors.
- **Navbar breakpoint:** 640px, repeated in `DesktopNav` and `MobileNav` (`.tsx` and `.css`), because CSS variables do not
  work in media queries.
- **Reduced motion:** `global.css` stops every CSS animation and `MotionConfig` in `App` handles framer-motion. Anything that
  moves through JavaScript must check `useReducedMotion`.
- **Font:** Geist everywhere. It is part of the site, so no font is requested from another server.

**Layers, from back to front:** background, page, progress bar (80), overlay (99998), navbar (99999), assistant.
The intro covers the page while it plays because the rest is hidden.

## 10. Testing

| Suite | Checks | Command |
|---|---|---|
| Unit, Vitest | Assistant phrases and answers; page metadata | `npm test` |
| Browser, Playwright | Addresses, refresh, navbar, highlighting, keyboard, scrolling, assistant, intro, overlay, screen widths, accessibility, reduced motion | `npm run test:e2e` |
| The same in Firefox and WebKit too | | `npm run test:e2e:all` |

Browser tests run on the **production build**, under the real GitHub Pages path, at desktop (1280×800) and phone
(375×667) size. Any browser error or warning fails the test. Port 4173 must be free.

WebKit is Safari's engine. The two extra browsers need `npx playwright install firefox webkit` once. CI runs all three.
Playwright's Firefox cannot emulate a phone, only its screen size and touch, so tests use `isPhone` from `helpers.ts`
instead of Playwright's `isMobile`.

`tests/e2e/helpers.ts` has the shared actions, such as `open`, `clickNavItem`, `askAssistant` and `expectAtSection`.

## 11. Build and deployment

- `npm run build` type-checks, then creates `dist/`. Libraries go in separate files, so browsers can cache them.
- `npm run deploy` builds, then publishes `dist/` to the `gh-pages` branch.
- The production base path, `/RomiSinizkey-CV-Website-Personal-Portfolio/`, is set in `vite.config.ts`. Renaming the
  repository means changing it there, in `playwright.config.ts`, and in the full addresses in `index.html`, `metadata.ts`
  and `package.json`.
- CI runs type check, lint, unit tests and the build in one job. Then Chromium, Firefox and WebKit test that same build at
  the same time, each in its own job. Failed tests are not retried. **It never deploys.**
- `vercel.json` would only matter on Vercel, which would also need the base path set to `/`.

## 12. Conventions

| Topic | Rule |
|---|---|
| Components | `PascalCase.tsx`, one main component per file, same name as the file |
| Hooks | `useSomething.ts`. Shared ones in `hooks/`; feature-only ones beside the feature |
| Helpers and data | `camelCase.ts`, named after what they contain. No `utils.ts` |
| Types | Beside the code that uses them. No `types/` folder |
| CSS files | Same name as the component, imported last in it |
| Exports | Always named, never default (config files excepted) |
| Imports | `./` in the same folder or below; `@/` for everything else. No `index.ts` files |
| Tests | `*.test.ts` for unit, `*.spec.ts` for browser |
| Files in `public/` | Keep names stable, because they are public addresses |

**Where does new code go?**

- Text about Romi → `data/profile.ts`
- Used by one component → the same file, or the same folder
- A content block → `sections/`
- Around every page → `layout/`
- Shared behavior → `hooks/`; shared function → `lib/`

Create a shared component when something is used a second time, not before.

## 13. How to extend

After any change, run `npm run lint`, `npm test` and `npm run test:e2e`.

### Add a portfolio project

Add an entry to `projects` in `src/data/profile.ts`:

```ts
{
  name: "My Project",
  desc: "One sentence about it.",
  tech: ["TypeScript", "Express"],
  link: "https://github.com/...",
},
```

It appears on the home page and the Projects page. For a real screenshot, put a 16:9 picture in `public/images/` and add
`image: { file: "images/my-project.png", alt: "What the picture shows" }`.

### Update personal information

Edit `src/data/profile.ts`. The page title, link previews and structured data follow from it; `shortDescription` is the
sentence shown in search results. The picture in link previews, `public/og-image.png`, is separate.

### Update professional experience

Edit `experience` in `src/data/profile.ts`, newest first. `summary` and `tech` are always visible; `bullets` show when
the card is open, as the first one is from the start. The assistant lists every role. The first entry also appears in the
About section as "Former: …"; that word is in `QuickFacts` in `AboutSection.tsx`, so change it for a current job.

### Add a technical skill

Add it to a group in `skills` in `src/data/profile.ts`. It also appears in the structured data for search engines.

Three groups fill one row on desktop; a fourth starts a new row.

### Replace the resume PDF

Replace `public/Romi_cv.pdf` and keep the name. For a different name, also update `cv` in `profile.ts`.

### Replace the profile photo

Replace `public/profile-photo.webp` with a square picture of about 480 × 480 pixels, without metadata, and keep the name.

### Add a section, with or without its own page

1. Add an entry to `src/data/navigation.ts`, for example:
   ```ts
   hobbies: { label: "Hobbies", route: "/hobbies", inMoreMenu: true },
   ```
   Leave out `route` for a home-page-only section.
2. Create `src/sections/HobbiesSection.tsx`.
3. Run `npm run typecheck`. It lists what is missing:
   - content in `SECTION_CONTENT` (`HomePage.tsx`)
   - an icon in `ICON_PATHS` (`NavIcon.tsx`)
   - with a `route`: a page in `src/pages/`, added to `PAGES` (`App.tsx`)
4. Add the section to the lists in `navigation.spec.ts` and `routes.spec.ts`. If it is in the "More" menu, also add it to
   `clickNavItem` in `helpers.ts`.

The navbar, address, scrolling, highlighting and overlay then work without further changes.

### Remove "Under Construction"

Delete `underConstruction: true` from the section in `src/data/navigation.ts`.

When the last one is gone, reconsider `.section-finished` in `sections.css`. Its minimum height only keeps the overlay off
finished sections, and leaves empty space below short ones.

### Add an assistant command

In `src/components/assistant/aiIntents.ts`:

1. Add a name to `AiIntentKey`.
2. Add its entry to `AI_INTENTS`:
   ```ts
   hobbies: {
     keywords: ["hobbies", "free time"],
     reply: `Hobbies: ${profile.hobbies.join(", ")}.`,
     target: { section: "hobbies" },
   },
   ```
   Take facts from the profile instead of writing them again. A `target` is a `section` or an `href`.
3. Add phrases to `tests/unit/detectIntent.test.ts`. Type checking fails until you do.

### Change the global theme

- Page background, text and selection colors: tokens at the top of `src/styles/global.css`.
- Main orange: `--brand-rgb` in the same place, then the image in `DesktopNav.css` and Tailwind's `orange-` classes.
- Cards, text strengths and section spacing: the tokens at the top of `global.css`.

Then check the site at phone and desktop size.

### Add and run tests

- **Assistant phrase:** add it to the right list in `detectIntent.test.ts`.
- **Browser behavior:** add a test to the matching `*.spec.ts` file. Import `test` and `expect` from `./helpers`, not
  from Playwright, so the intro is skipped and browser errors are caught.

```bash
npm test                              # unit tests
npm run test:e2e                      # build, then all browser tests
npx playwright test -g "resume"       # one test, on the existing build
npx playwright show-trace <file>      # inspect a failure; the path is in the output
```

If you changed the site, run `npm run build` before using `npx playwright test` directly.

## 14. Planned, not built

Ideas for a later phase. Each needs a design and approval before any work.

### Company Showcase in Experience

An addition to a role's card: a real preview of the company's public website, a link to it, and a subtle hover effect.

- The preview is a picture of public pages only, never of internal or customer screens. Check first that the company allows
  its use, and replace it when the website changes.
- Use a stored, compressed picture with a fixed size and a text alternative. Embedding the live website would slow the page
  down, and many websites block it.
- Hover effects also work with keyboard focus, and stay still with reduced motion. Phones show the same content without them.
