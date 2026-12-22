# Phase 6: Performance, Accessibility and Browser Compatibility

- **Date:** 2026-12-22
- **Branch:** `refactor/performance-accessibility`, created from `main` at `6a33c8b`
- **Status:** complete. Not pushed, merged or deployed.

**In short**

- On a simulated slow phone, the idle home page went from 16 to 60 frames per second.
- The first download has 22% less JavaScript.
- The assistant works with a keyboard and a screen reader, and in Safari's engine.
- The site respects the reduced motion setting everywhere.
- The intro still delays the page by 3.3 seconds on a first visit. Changing that needs a design decision (section 5).

## 1. Performance

Medians of 5 runs. "Phone" is a 375×667 screen at 2× resolution with the processor slowed down 4 times.

| | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| **Loading** | | | | |
| JavaScript downloaded at first (compressed) | 185.5 kB | **144.3 kB** | 185.5 kB | **144.3 kB** |
| CSS downloaded (compressed) | 13.1 kB | 13.2 kB | 13.1 kB | 13.2 kB |
| Page visible, first visit | 3.33 s | 3.33 s | 3.84 s | 3.81 s |
| Page visible, reduced motion | 0.73 s | **0.18 s** | 1.23 s | **0.56 s** |
| Page visible, later visits in the same tab | 0.14 s | 0.13 s | 0.58 s | 0.52 s |
| First Contentful Paint (FCP), first visit | 132 ms | 132 ms | 436 ms | 500 ms |
| Largest Contentful Paint (LCP), first visit | 3.37 s | 3.37 s | 436 ms | 500 ms |
| Total Blocking Time (TBT), first visit | 14 ms | 17 ms | 614 ms | **336 ms** |
| Layout shift (CLS) | 0 | 0 | 0 | 0 |
| **Home page, idle** | | | | |
| Frames per second | 60 | 60 | 16 | **60** |
| Main thread busy | 81% | **17%** | 98% | **65%** |
| Processor use, whole browser | 108% | **67%** | 133% | 143% |
| **Home page, scrolling** | | | | |
| Frames per second | 39 | 34 | 14 | **51** |
| Main thread busy | 61% | **15%** | 99% | 95% |
| Processor use, whole browser | 169% | **125%** | 179% | 200% |
| **Reduced motion, idle** | | | | |
| Main thread busy | 82% | **4%** | 98% | **14%** |
| **Assistant** | | | | |
| Time to open | 66 ms | **28 ms** | 325 ms | **157 ms** |
| Frames per second while open | 43 | 32 | 13 | **35** |

Processor use counts all the browser's processes, and 100% is one processor core. On the phone it did not fall, because about
four times as many frames are drawn.

**Two results need care:**

- **Desktop scrolling** looks slower here (39 to 34). A second test, alternating between both versions, found no difference:
  32 and 33 frames per second, and 48 and 47 with a graphics card. Something other than the background limits it; see
  section 10.
- **Desktop with the assistant open** was slower in both tests when the computer had no graphics card (43 to 32, and 36
  to 31). With one, both versions reach 60.

**Lighthouse** (medians of 3 runs) gives 100 in all four categories, before and after, on mobile and desktop. Mobile FCP
and LCP are 0.9 s and TBT is about 75 ms in both versions. It mostly measures the intro, so it says little about this work.

### How it was measured

- The production build, served locally with compression. Every scenario used a new browser, one at a time.
- "Page visible" is when the page's content is first shown, not the intro.
- Frame rates were measured over 2 to 2.5 seconds. Scrolling went to the bottom of the page and back.

**Limits**

- The test browser drew everything **without a graphics card**, except where noted. Most real devices have one, and with
  one the original background already reached 60 frames per second when idle.
- No real phone was tested. The gains should be largest on weak or older devices, but that is an expectation, not a result.
- There was no network delay, so a smaller download saves more in practice than these times show.

## 2. Background

**Profile of the original,** switching off one drawing step at a time on the simulated phone:

| | Frames per second |
|---|---:|
| Original | 15 |
| Without scan lines | 16 |
| Without particles | 16 |
| At 1× resolution | 51 |
| **Without the full-screen gradients** | **60** |

JavaScript took only 2% of the time. Nearly all of it went into five full-screen gradients, computed for every pixel on
every frame.

**Changes**

- The gradients are soft, so they are drawn at a quarter of the size and the browser scales them up.
- The particles are on a second canvas in front, at full resolution.
- Nothing is drawn while the intro hides the page. On the simulated phone, the intro itself went from 14 to 52 frames
  per second.
- The speed follows time instead of the screen's refresh rate. Before, a 120 Hz screen played it twice as fast.

**Appearance:** with the same particles and clock, no pixel differs by more than 5 of 255, at three screen sizes and three
scroll positions.

**Checked and left alone:** browsers already pause the animation in hidden tabs; scroll and resize handling was cheap;
everything is cleaned up when the component is removed; resolution was already limited to 2×.

## 3. Assistant

### Safari focus problem

- **Symptom:** in WebKit, the cursor did not return to the input after an unrecognized question.
- **Cause:** the input was disabled while the assistant replied, and focused again right after. In WebKit, `focus()` ran
  before React had enabled the input again, and a disabled input ignores it. In Chromium and Firefox the order was the other
  way round.
- **Fix:** the input is no longer disabled, so it never loses focus. A second message still cannot be sent before the reply.

### Accessibility

| Before | Now |
|---|---|
| Not announced as a dialog | A modal dialog named "AI Assistant" |
| Focus stayed behind the chat | Moves to the input, or to the messages on touch screens so the keyboard does not cover the chat |
| Tab reached the page behind | Stays inside the chat |
| Escape did nothing | Closes the chat |
| Focus was lost on closing | Returns to the "ASK AI" button |
| Replies were silent | Announced, with who said them |
| The input had only a placeholder | Labeled "Message" |
| Decorative "AI" was a main heading | Hidden from screen readers |
| On phones, the input ignored the first tap | Works on the first tap |
| The typing dots had no styles, so the bubble was empty | Three animated dots |

No screen reader was used. The roles, labels and focus are covered by automated tests, but a short check with VoiceOver or
NVDA is still worthwhile. Commands, replies and the overall look are unchanged.

### Loading on demand

The particle library (43 kB compressed) was part of every visitor's first download, but only the open chat uses it. It is now
downloaded once, when the chat first opens. The button and chat appear at once and the stars fade in as before. If
the download fails, the chat works without them.

## 4. Reduced motion

| Effect | With reduced motion |
|---|---|
| Intro | Skipped. It used to show a still logo for 0.6 s |
| Background | A still picture |
| Custom mouse cursor | Off, as before |
| Scroll progress bar | Kept: it only follows the visitor's own scrolling |
| Under Construction letters | In place from the start |
| "ASK AI" button | No cycling letters; hovering still colors it |
| Assistant stars, typing dots | Still |
| Navigation | Jumps instead of scrolling |
| framer-motion | Short fades, no movement |
| Other CSS animations and transitions | Go straight to their end |

## 5. Intro: options

The normal intro is unchanged. These were built and measured outside the repository (medians of 3 runs):

| Option | Page visible, desktop | Page visible, phone |
|---|---:|---:|
| 1. Keep it, but run it smoothly (**done**, section 2) | 3.33 s | 3.85 s |
| 2. Shorten it to about 1 second | 1.14 s | 1.60 s |
| 3. Show the page at once, with the intro on top | 0.14 s | 0.63 s |
| 4. Let visitors skip it, here after half a second | 0.67 s | 1.12 s |
| 5. Skip it with reduced motion (**done**, section 4) | 0.18 s | 0.56 s |

**Recommendation: options 2 and 4 together.** One second keeps the logo moment, and any key, click or tap ends it sooner. Three
seconds is long for a recruiter opening many portfolios. Option 3 is fastest, but draws the logo over the page's own text.

## 6. Metadata and search engines

- `index.html` had its own copies of the name, role, description and skills. The build now writes them from `profile.ts`.
  All 24 resulting tags are identical to the old ones.
- The text is escaped, and unit tests check that profile text cannot break out of a tag and that the email address and phone
  number never appear.
- Each page has its own browser tab title, such as "Projects — Romi Sinizkey".

**Limits of `HashRouter`:** search engines ignore everything after `#`, so they see one page. The other pages cannot have
their own search result or link preview. The new titles help visitors, not search ranking. Changing this would need
different addresses and routing, which was out of scope.

## 7. CSS

- **Orange:** `#f97316` was written out about 30 times. It is now `--brand`. The built CSS has the same colors.
- **Breakpoints:** 640px is repeated in four navbar files. CSS variables do not work in media queries, so sharing it would need
  another build tool. Left as it is, and documented.
- **Fonts:** only Geist is downloaded (28 kB), and only the intro uses it. Inter, Poppins and Montserrat are named but not
  included. The site therefore uses each device's own font, such as Segoe UI on Windows, and looks different on each.

**Font recommendation:** use Geist everywhere. It is already downloaded on a first visit, so it costs nothing extra there, and the
site would look the same on every device. It changes the look, so it needs approval.

## 8. Browsers

All tests now also run in Firefox and WebKit, with `npm run test:e2e:all`:

| | Passed | Skipped | Failed |
|---|---:|---:|---:|
| Chromium, desktop and phone | 95 | 3 | 0 |
| Firefox and WebKit, desktop and phone size | 190 | 6 | 0 |

- **Firefox at phone size:** Playwright's Firefox cannot emulate a phone, only its screen size and touch.
- **Chromium-only features:** no test depends on them. They are used only in the separate performance measurements.
- **Skipped tests:** Ctrl/Cmd + click at phone size, because phones have no such keys, and the touch test at desktop size.
- WebKit is Safari's engine, not Safari itself. A quick check on an iPhone is still worthwhile.

**In CI:** not changed. The two extra browsers take about 1.7 times as long as Chromium alone, so the browser tests would go
from about 3 to an estimated 8 minutes, plus installing the browsers. A second job running at the same time would avoid most
of the wait.

## 9. Validation

Run on `dffbdea`, which has all code changes, after a clean install:

| Check | Result |
|---|---|
| `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` | Pass |
| `npm test` | 71 of 71 |
| `npm run test:e2e` | 95 passed, 3 skipped |
| Firefox and WebKit tests | 190 passed, 6 skipped |
| Assistant, highlight and reduced motion tests, repeated 2 to 3 times in all browsers | 265 passed, 7 skipped |
| `npm audit`, `npm audit --omit=dev` | 0 vulnerabilities |

Nothing failed intermittently in these runs, and no retries were used.

**The new tests were also run on the original version.** All of the assistant and reduced motion tests failed there, as did the
test for loading the star effect on demand.

**Screenshots:** 92 at four screen sizes, compared with the approved version.

| | Identical | Different |
|---|---:|---:|
| Normal motion | 89 | 3: the open assistant's input is brighter, because it now has focus |
| Reduced motion | 1 | 91: the "A" in "ASK AI" is no longer orange; also the brighter assistant input |

All differences are intended. In 30,320 measured elements, nothing outside the assistant changed size, position or color.

## 10. Remaining issues

| Issue | Note |
|---|---|
| Scrolling on desktop stays below 60 frames per second, even with a graphics card (47) | Same before this phase. The blur effects are the likely cause, but this was not profiled |
| Assistant slightly slower on desktops without a graphics card | See section 1 |
| The stars in the assistant are drawn on every frame | As before; drawing them less often would look slightly different |
| Projects page has two narrow columns on phones | A layout change |
| Under Construction pages say nothing to screen readers | The overlay is hidden from them and the page is inactive |
| `og-image.png` is 295 kB | Visitors never download it |

## 11. Decisions for approval

1. **Intro:** shorten it to about one second and let visitors skip it?
2. **Font:** use Geist on the whole site?
3. **CI:** also run Firefox and WebKit?
4. **Background on slow phones:** draw it 30 times per second instead of 60? In the test, scrolling rose from 51 to 59 frames
   per second and the open assistant from 39 to 57, but the particles would move a little less smoothly.

## 12. Commits

| Commit | Change |
|---|---|
| `7f57c11` | Background gradients at a quarter of the size |
| `467f341` | Assistant dialog, Safari focus, typing dots |
| `c86ce94` | Star effect on demand |
| `8aab23c` | Reduced motion |
| `258b20c` | Metadata from the profile, page titles |
| `126d318` | `--brand` color |
| `dffbdea` | Firefox and WebKit tests |

The documentation commit follows these.
