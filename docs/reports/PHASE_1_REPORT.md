# Phase 1 Report: Functional Bug Fixes

- **Date:** 2026-12-22
- **Reference:** `PROJECT_AUDIT.md`, findings B3, B4 and B5
- **Status:** complete and verified locally. Nothing is committed, pushed or deployed.

## 1. Initial Git status and baseline

| Check | Result |
|---|---|
| Branch | `main` at `993f98d` |
| Working tree | Clean except for the untracked `PROJECT_AUDIT.md`, which is unchanged |
| After `git fetch` | Level with `origin/main` (0 ahead, 0 behind); no merge needed |
| Type check, lint, build before changes | All pass |
| Browser checks before changes | 57 of 76 pass |
| Assistant phrases before changes | 43 of 68 pass |

## 2. Root causes and fixes

### Blank pages (B3)
- **Cause:** no route handled unknown addresses. Navbar links use addresses like `#skills-section`, which `HashRouter` reads as the page `/skills-section`.
- **Fix:** one catch-all route redirects to Home and passes the name along. Home scrolls to that section if it exists; otherwise it stays at the top. Existing and already shared links now work, and `HashRouter`, the base path and the link addresses are unchanged.

### Ctrl+click ignored in the navbar (found during this phase)
- **Cause:** the click handlers always cancelled the browser's own action.
- **Fix:** clicks with Ctrl, Cmd, Shift or Alt are left to the browser.
- **Correction to the audit:** B3 says Ctrl+click opened a blank page. In fact it did not open a tab at all. "Open in new tab" and copied links did lead to a blank page.

### Pages opening at the wrong position (B5)
- **Cause:** nothing reset the scroll position when the page changed, so the old position carried over.
- **Fix:** a new page opens at the top. Section links are still scrolled by Home, and Back/Forward are left to the browser. No scroll listeners or timers were added.

### Back jumping to an old section (found during this phase)
- **Cause:** Home repeated its original section jump whenever that history entry was reopened.
- **Fix:** Back and Forward skip the jump. A refresh still returns to the section, as before.

### Assistant matching (B4)
- **Cause:** keywords matched inside other words ("top" in "laptop"), and the first matching intent won, so "work" beat "work experience". There was no resume intent.
- **Fix:**
  - Match whole words, ignoring case, accents and punctuation.
  - The keyword with the most words wins.
  - "work", "about" and "profile" count only if nothing more specific matches.
  - "start" and "top" count only as the whole message.
  - "Resume" and "CV" open the existing PDF in a new tab.

## 3. Files modified

| File | Change |
|---|---|
| `src/App.tsx` | Catch-all redirect |
| `src/layout/RootLayout.tsx` | Open new pages at the top; tell Home whether this is the initial entry |
| `src/pages/HomePage.tsx` | No repeated section jump on Back/Forward |
| `src/layout/TopNavbar.tsx` | Respect modified clicks |
| `src/components/assistant/detectIntent.ts` | New matching rules |
| `src/components/assistant/aiIntents.ts` | Resume intent and adjusted keywords |

`PHASE_1_REPORT.md` was added. No dependencies, styles, profile content or overlay code changed.

## 4. Before and after

| Scenario | Expected | Before | After |
|---|---|---|---|
| Open `#/nope` | Home, at the top | Blank page | Home, at the top |
| Open `#skills-section` directly | Skills section | Blank page | Skills section |
| Same, with the intro playing | Skills section | Blank page | Skills section |
| Ctrl+click About or Experience | New tab at the section | No new tab | New tab at the section |
| Phone: ask for "about" from the bottom of Home | Top of About | 1019px down, the very bottom | Top of About |
| Phone: "← Home" from the bottom of About | Top of Home | 1019px down | Top of Home |
| Back to Home, left at 1200px after a section link | About 1200px | Jumped to Skills | About 1200px |
| "Work experience" | Experience | Projects | Experience |
| "Resume", "CV" | Resume PDF | Not recognized | PDF in a new tab |
| "What laptop do you use" | No navigation | Home | No navigation |

## 5. Validation results

| Check | Result |
|---|---|
| `tsc -b` | **Pass** |
| `eslint .` | **Pass** |
| `vite build` | **Pass** (in a temporary folder; `dist/` was not touched) |
| Assistant phrases | **68 of 68** (was 43) |
| Browser checks on the production build | **76 of 76** (was 57) |
| Browser console | No errors or warnings |
| Built CSS | Identical file |
| Layout comparison | 0 differences in 2,607 elements, across 5 routes and 3 screen sizes |

### Browser checks

Headless Chrome, served under the GitHub Pages base path. The first six groups ran at both 1280×800 and 375×667.

| Group | Checks | Before | After |
|---|---:|---:|---:|
| Direct opening and refresh of all five routes | 20 | 20 | 20 |
| Invalid addresses | 4 | 0 | 4 |
| Direct section links | 6 | 0 | 6 |
| Page changes, Back and Forward | 12 | 7 | 12 |
| Assistant section navigation and refresh after it | 6 | 6 | 6 |
| Every navbar section, from Home and from About | 24 | 24 | 24 |
| Ctrl+click, link during intro, resume (one size) | 4 | 0 | 4 |

### Assistant phrases requested

| Phrase | Result |
|---|---|
| Experience, Employment, Work history, Work experience | Experience |
| Projects | Projects |
| Skills | Skills |
| Education | Education |
| Resume, CV | Resume PDF |
| Contact | Contact links on Home |
| About me | About |
| homework, coursework, topic, stop, "when did you start" | No navigation |

The layout comparison ran with reduced motion and left out continuously animated parts: the logo, the "Ask AI" button and the overlay letters. Their code and CSS did not change.

**One regression was caught and fixed.** My first version stopped a refresh from returning to the linked section. The final version keeps the original behavior, and a check covers it.

## 6. Remaining issues and limitations

- **Overlay:** links to Projects, Education, Experience, Skills and Languages work, but visitors still see "Under Construction".
- **Refresh on Home** after scrolling by hand often returns to the top. This happened before too, because the browser restores the position before the page has rendered.
- **After refreshing a section link**, leaving and pressing Back can jump to that section again.
- **Typing a page address by hand** while scrolled down counts as browser navigation, so the scroll reset does not apply.
- **"Is he open to work?"** still opens Projects, through the word "work". Contact might suit it better.
- **Unmatched questions** still get only "I understood: ...".
- **Partial words** such as "emailing" no longer match. This is the cost of avoiding false matches.
- **Not tested:** real phones, Safari, Firefox, screen readers and the deployed site.
- **Tests are not in the repository,** because that needs a test tool and your approval.

## 7. Recommended next steps

1. Review and commit this phase, then deploy when ready.
2. **Phase 2:** review the site's content.
3. **Phase 3:** dependency cleanup.
4. **Phase 4:** add Vitest and turn the 68 assistant phrases into permanent tests.
