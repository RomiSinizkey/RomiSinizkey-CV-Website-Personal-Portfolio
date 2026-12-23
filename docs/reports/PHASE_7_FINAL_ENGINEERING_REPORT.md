# Phase 7: Final Engineering Polish

- **Date:** 2026-12-23
- **Branch:** `refactor/final-engineering-polish`, created from `main` at `726a6fd`
- **Status:** complete and validated locally in all three browsers. Not merged or deployed. The CI results are in the pull
  request. The design and content decisions in section 9 are open.

**In short**

- A first visit shows the page after 1.1 seconds instead of 3.3, and visitors can skip the intro.
- CI tests in Chromium, Firefox and WebKit in parallel.
- Screen readers now learn which parts are under construction. Before, they found nothing there.
- Nothing else looks different: 92 of 92 screenshots are identical to the approved version.

| Commit | Change |
|---|---|
| `34729a7` | One-second intro that can be skipped |
| `7858240` | CI in three browsers |
| `100cf0e` | Under Construction notices for screen readers; larger close button |
| `12d1d5b` | Fixed address for the test server |
| `9f2861f` | No preload hints for code that loads on demand (section 7) |

## 1. Intro

The colors, logo and sequence are the same. The stages now overlap instead of running faster: while the word is still
glowing, the logo's outline appears inside it.

- **Skipping:** the "Skip intro" button, a click or tap anywhere, Escape, Enter or Space.
- **Not shown** on later visits in the same tab, or with reduced motion.
- **If something fails:** only a timer decides when the page appears. Before, the intro also waited for every image, so one
  that never loaded could hide the page for 6 seconds.

| Page visible after | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| First visit | 3.33 s | **1.13 s** | 3.71 s | **1.46 s** |
| Later visit in the same tab | 0.12 s | 0.11 s | 0.46 s | 0.42 s |
| Reduced motion | 0.18 s | 0.17 s | 0.49 s | 0.46 s |

## 2. Cross-browser CI

One job runs the checks and builds the site. Then three jobs, one per browser, test that same build at the same time.

- All browsers use one Playwright config. The separate one is gone.
- Retries are off. Before, CI retried a failed test once, which could hide an unreliable test.
- **Skipped tests:** Ctrl/Cmd+click at phone size, and the touch test at desktop size. This is the same in every browser.
- **One browser difference:** Playwright's Firefox cannot emulate a phone, only its screen size and touch.

**Actual time:** about 12 minutes, instead of about 4 with Chromium alone. Chromium and Firefox take about 4 minutes each and
WebKit about 11, at the same time.
GitHub does not charge for standard runners in public repositories.

## 3. Performance

Medians: 2 runs of the approved version, 3 of this one, on the same day. "Phone" is a simulated slow phone. There was no
graphics card, except where noted.

| | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| Largest Contentful Paint | 3.37 s | **1.16 s** | 0.45 s | 0.41 s |
| Total Blocking Time | 16 ms | 14 ms | 267 ms | 234 ms |
| Frames per second, idle | 60 | 60 | 60 | 60 |
| Frames per second, scrolling | 34 | 40 | 60 | 60 |
| Frames per second, assistant open | 39 | 42 | 53 | 59 |
| Assistant opens in | 30 ms | 29 ms | 90 ms | 86 ms |

Layout shift is 0. JavaScript is 144.4 kB compressed (+0.1) and CSS 13.3 kB (+0.1). Nothing in this phase was meant to
change frame rates, so treat those differences as variation between runs.

### Why scrolling and the open assistant are slower on desktop

Parts of the page were switched off one at a time:

| Desktop, frames per second | As it is | With this removed |
|---|---:|---:|
| Scrolling: blur of the Under Construction overlay | 34 | **59** |
| Assistant open: blur of the page behind it | 34 | **60** |
| Scrolling, with a graphics card: progress bar | 43 | **54** |

The animated background is not the main cause, and it still runs at 60 frames per second when idle. **Nothing was changed,**
because every real gain is visible:

- **Remove or replace a blur** with a plain darker layer. A smaller blur does not help.
- **Simplify the progress bar's glow.** Moving the bar to its own layer changed its look slightly, for a gain within
  measurement noise.

The overlay's cost disappears by itself when the unfinished sections are published.

## 4. Accessibility

| Before | Now |
|---|---|
| Unfinished pages gave screen readers no text in the main content | "Under construction", with a hint to use the navigation |
| Unfinished home page sections were silent | Each is announced by name as under construction |
| The assistant's close button was 13 pixels wide | More than 24 by 24; it looks the same |

The overlay is unchanged, and unfinished content stays out of reach for keyboards and screen readers.

An axe scan of the final build covered every page, the open assistant, the menus and the intro at two screen sizes. Two
findings are open:

- **Contrast:** white section titles on light grey panels reach about 2.3:1; large text needs 3:1. The overlay covers
  them now, so this matters once those sections are published. Fixing it changes the design.
- **"ASK AI" button:** axe reports that the visible text differs from the name "Ask AI assistant". The name does contain it,
  but the letters are separate elements.

axe could not judge the contrast of text on gradients and see-through layers. In Chromium, the Tab order follows the page and
every control checked shows a focus ring. **No real screen reader was used.**

## 5. Comparisons for approval

Neither is part of the site. The pictures are kept outside the repository.

### Geist as the font of the whole site

Today the site names fonts it does not include, so each visitor sees their own system font.

| | Now | Geist |
|---|---|---|
| Look | Depends on the device | The same everywhere, and matches the intro |
| Download, first visit | 28.4 kB | The same file |
| Download, intro skipped and nothing cached | None | 28.4 kB |
| Layout shift, slow connection | 0.0014 or less | 0.0005 or less |
| Text width | | Slightly wider: the About text takes one more line, and the navbar grows from 440 to 451 pixels |

At 1280 pixels the "Projects" title already sits close to the navbar, and gets closer with Geist.

**Recommendation: use Geist.** The site then looks as designed on every device, at almost no cost.

### One column of projects on phones

| Screen width | Text width, now → one column | Longest title | Button | Page height |
|---|---|---|---|---|
| 320 | 86 → 246 px | 3 → 2 lines | 86×112 → 246×40 | 1586 → 1329 |
| 360 | 106 → 286 px | 3 → 1 | 106×64 → 286×40 | 1338 → 1281 |
| 390 | 121 → 316 px | 3 → 1 | 121×64 → 316×40 | 1238 → 1249 |
| 430 | 141 → 356 px | 3 → 1 | 141×64 → 356×40 | 1198 → 1249 |
| 768 | No change | | | |

In two columns, "Programming" runs past the card's padding on narrow phones, and is cut off at 320 pixels.

**Recommendation: one column below 768 pixels.** It is easier to read, and the page is about as long.

## 6. Repository quality and privacy

**Checked, nothing found:** circular or missing imports, unused files in `src/`, leftover debug code, personal file paths,
tracked build output, ID-like numbers.

**Small things left alone**

- `vercel.json` is not used by GitHub Pages.
- "View on GitHub" on the Projects page is a button that opens a window. A real link would allow "open in new tab".

**Privacy**

- One contact detail in `profile.ts` is never shown on the site, but is part of the code every visitor downloads.
- The email address is public on purpose, through the Contact button.
- The resume PDF contains author and date metadata. Its text was not reviewed.
- The images contain no location or camera data.

**Remaining technical debt**

- `HashRouter` lets search engines see only one page.
- The published site still runs the old code until the next deployment.

## 7. Test results

| Check | Result |
|---|---|
| `npm ci`, type check, lint, build | Passed |
| Unit tests | 71 passed |
| Chromium, desktop and phone | 117 passed, 3 skipped |
| Firefox and WebKit, desktop and phone | 234 passed, 6 skipped |
| `npm audit`, with and without development packages | 0 vulnerabilities |
| Screenshots against the approved version | 92 of 92 identical, taken before `9f2861f`, which changes no styles or components |

Three tests failed once each in earlier runs:

- **Firefox, connection refused.** The test server was addressed as `localhost`, which can mean two addresses. It now has a
  fixed one. The failure has not returned, but it was never reproduced, so this cause is likely rather than proven.
- **WebKit, preload warning: found and fixed.** About 3 seconds after a page loads, WebKit warns about files that were
  preloaded but not used. Opening the chat at that moment, or on a slow connection, triggered it for the star library. The
  build no longer adds these hints for code that loads on demand. A new test reproduces it: it fails on the old build in
  WebKit and passes now.
- **Firefox, assistant announcements: unexplained.** That run was stopped before it saved the error. The test then passed 16
  times in a row and in three complete runs. Firefox did not show the preload warning when tried, so nothing links the two.

**The first three CI runs failed in desktop WebKit only,** in four different tests. GitHub's machines have no graphics card, and
WebKit drew only 3 to 9 frames per second there. Tests that wait for frames or measure time ran late. The site itself was
not at fault: with drawing slowed down on purpose, the chat still closed every time.

Longer time limits alone did not solve it. A fourth run compared two setups:

| WebKit setup | Result |
|---|---|
| Linux, one test at a time | 117 passed, 3 skipped; each test about twice as fast. **Chosen** |
| macOS, two at a time | 115 passed, 2 failed, 3 skipped |

Desktop WebKit also keeps longer limits: 90 seconds per test and 15 per check. What the tests check is unchanged, and nothing is
retried.

**The macOS failures** are one keyboard test at two sizes. After Tab on the last menu item, the menu stayed open. Safari normally
skips links when Tab is pressed, which is the likely reason. Escape and clicking outside are separate ways to close the menu.
Worth a check in real Safari.

Browser tests use the production build under the GitHub Pages path. The new intro and accessibility tests fail on the older
builds, as they should; only "plays once per tab" also passes there, because that already worked.

## 8. Repository structure

New files are `UnderConstructionNotice.tsx`, `intro.spec.ts` and `accessibility.spec.ts`. The full structure is in
[ARCHITECTURE.md](../ARCHITECTURE.md#2-directory-tree).

## 9. Decisions

1. Use Geist on the whole site?
2. One column of projects on phones?
3. Remove the undisplayed contact detail from the site's code?
4. Trade the blur effects for smoother scrolling, or keep the look? Recommendation: keep it.
5. Merge the pull request?

## 10. Release checklist

- [x] Complete Firefox and WebKit run without failures
- [ ] Pull request reviewed, CI passed in all three browsers, merged
- [ ] Decisions 1 to 4 made
- [ ] Content updated (section 11)
- [ ] Resume and external links opened by hand
- [ ] Site checked on a real phone, and with a screen reader (NVDA or VoiceOver)
- [ ] `npm run deploy` from an up-to-date `main`
- [ ] Live site checked: intro, navigation, assistant, resume

## 11. Content update checklist

Nothing here has been changed. Most of it is in `src/data/profile.ts`.

- [ ] **About me:** summary, availability, location, study year
- [ ] **Education:** years, grade, courses
- [ ] **Work experience:** titles, dates, descriptions, and the "Former: … (temporary)" wording in `AboutSection.tsx`
- [ ] **Technical skills:** groups, and nothing that cannot be backed up in an interview
- [ ] **Projects:** which to show, descriptions, technologies, links
- [ ] **Languages:** levels
- [ ] **Resume:** `public/Romi_cv.pdf` agrees with the site; check its contact details and metadata
- [ ] **Contact information:** what should be public
- [ ] **SEO metadata:** `shortDescription`, and the picture `public/og-image.png`
- [ ] **Assistant responses:** `aiIntents.ts` agrees with the new content
- [ ] **Under Construction sections:** decide which are ready, then remove their setting in `navigation.ts`
