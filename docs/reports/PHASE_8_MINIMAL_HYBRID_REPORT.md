# Phase 8: Minimal Hybrid redesign

24 December 2026. Implements the approved design on the branch `feature/minimal-hybrid-redesign`. It was
reviewed and approved before the pull request; merging and deploying need separate approval.

## What changed

| Approved decision | Result |
|---|---|
| Geist consistently | Everywhere, from the site itself. Inter, Poppins and Montserrat are gone |
| Unified dark cards, no blur | One card style with shared tokens in `global.css`. Blur stays behind the assistant |
| Software Developer in the hero | The orange, reactive line. Computer Science Student is below it |
| Scroll hint | A small arrow, hidden from screen readers |
| Calmer sky | Deep blue instead of teal while scrolling. Stars and movement are as before |
| ID badge | Kept, with its current icon, in a simpler style |
| Badge sway | 4 degrees on hover; never by itself, and not with reduced motion |
| Project cards | One column up to 1023 px, three above |
| Content-based heights | The page is 4,456 px high at 1440 px wide, was 7,644 |
| Section order | Projects, Experience, Technical Skills, Education and Languages, About Me, Contact |
| Contact | The hero's four links again. No phone number |
| Assistant | "ASK" opens "Quick Answers": facts from the profile, topic buttons, honest when it cannot answer |
| Intro | Orange. Same length, Skip button and rules |
| Kept | Stars, cursor, reactive letters, progress bar |

No professional content was changed: descriptions, dates, titles, grade, project facts, contact details and the resume are as
before. Some section headings and the assistant's own wording are new. No dependency was added.

## Decisions worth knowing

- **Navbar highlight.** "Nearest section" was wrong for short sections. It is now the last section that has started. A clicked
  section stays highlighted until the page arrives or the visitor scrolls elsewhere; the former 1.5 s timer is gone.
- **Overlay rule.** The overlay used to follow the section that filled most of the screen. With short sections, unfinished
  content could show uncovered, so now all unfinished sections in view are added up; above a third of the screen, the overlay shows.
  What it covers and how it blocks clicks, focus and screen readers is unchanged.
- **Back and Forward.** The global smooth-scroll rule also animated the browser's own restoring of the position. With the new
  page, Firefox then ended at the top. The rule is gone; links to sections still scroll smoothly.
- **Links to a section wait for the font,** because the font changes section heights.
- **`#languages-section` links** lead to Education and Languages.

## Differences from the prototype

- No diagrams, placeholder pictures or shortened descriptions. Projects can have a real screenshot later (`image`).
- No availability line in the hero. The badge has the icon, not initials.
- About Me keeps all its facts, as a list.
- For unfinished sections the assistant gives the fact, says the section is still being finished, and offers no "Show on page".
- `/about`, `/projects`, `/education` and `/experience` have the same style. `/about` lost its background picture, so
  `public/images/portrait.jpg` is no longer used. The file is still there.

## Validation

Clean clone and `npm ci`: type check, lint, 78 unit tests and build pass. `npm audit` finds 0 vulnerabilities, with and
without development dependencies. The resume file is identical to the published one.

Browser tests on that build, in Chromium, Firefox and WebKit, at desktop and phone size: **459 passed, 0 failed**, 45 skipped
because they are about the other screen size. This was on a local computer, before the pull request; see
[WebKit on GitHub](#webkit-on-github) for what happened there.

New tests: short sections, the order of highlights, fast clicks, scrolling away after a click, sections on a tall screen,
overlay coverage in both directions, ten screen widths from 320 to 1920 px, Contact links, topic buttons, and answers that
hold no contact details. Tests were changed only where the design intentionally changed.

**Accessibility.** axe finds nothing on any page or in the assistant, with one false alarm: it reads the launcher's hidden
decorative letters as text. The whole site works with the keyboard. **Not tested:** real phones, real Safari, screen readers.

**Links.** All GitHub links answer. LinkedIn refuses automated requests, so that link needs a click by hand.

## Performance

Median of 7 alternating runs against the published build, Chromium, 1440 × 900, without a graphics card.

| | Before | After |
|---|---|---|
| Initial JavaScript, gzip | 144.4 kB | 143.6 kB |
| CSS, gzip | 13.3 kB | 11.5 kB |
| First paint | 120 ms | 124 ms |
| Page visible, after the intro | 1,129 ms | 1,124 ms |
| Intro | 1,028 ms | 1,022 ms |
| Page visible, reduced motion | 172 ms | 169 ms |
| Main-thread blocking tasks while loading | 62 ms | 60 ms |
| Font files | 1 | 1 |
| Assistant opens | 245 ms | 244 ms |
| Background, standing still | 60 fps | 60 fps |
| Scrolling, overlay hidden for the test | 58 fps | 60 fps |
| Scrolling, as published | 41 fps | 36 fps |

The last row is not caused by the new design. While the overlay is visible, its blur limits scrolling to about 30 fps in both
versions (30 before, 32 after). In the new order it covers 83 % of the measured distance instead of 53 %, because Projects now
follows the hero. On a computer with a graphics card the difference should be smaller; this was not measured. It ends when
sections are finished and uncovered.

## WebKit on GitHub

Chromium and Firefox passed every time. The WebKit job failed three times, in different tests. GitHub's machines have no
graphics card, and WebKit draws very slowly there. The published and the new build were compared in Linux WebKit in a local
container with 4 processors.

| Failure | Finding | Change, in tests only |
|---|---|---|
| Warnings about preloaded files, in 4 screen-width tests | Not reproduced on either build; cause not proven. Each test loaded the site five times in one tab | The site is loaded once per width. Warnings still fail a test |
| Assistant test out of time (30 s) | The test waited for 30 frames with the assistant open: 20 to 27 s on **both** builds, because of its stars and blur | Every page movement since before the question is recorded, then 5 frames are checked |
| Intro over its limit of 2 s | The timer is still 1 s. Locally, 2 of 123 loads were over the limit on **each** build. This does not fully explain two failures in a row | The length is checked with a controlled clock in all browsers |

**WebKit no longer checks the intro's length in real time.** That check remains in Chromium and Firefox. Slow drawing during the
intro would therefore go unnoticed in WebKit. The controlled clock, skipping the intro and playing it once per tab are still tested there.

The changed tests were tried against builds with faults added on purpose: an intro of 0.6 s, an intro of 2 s, and a page that
moves when the assistant answers. They failed in all three browsers, as they should.

**Open: the assistant draws more slowly in Linux WebKit.** Without a graphics card, on a desktop-size screen, the open assistant
draws about 0.9 frames per second in the new design and 1.2 in the published one. On GitHub, several assistant tests with the
same steps take about 45 % longer. The topic buttons and the new header bar are not the cause; the cause was not found, and nothing was
changed. WebKit on Windows showed no difference (31 frames per second on both), and with the assistant closed the new
design draws about twice as fast in the container.

## Known issues

- Escape in the first few milliseconds of the intro is ignored (existed before).
- The green overlay letters have low contrast, 2.16:1 (existed before).
- Inside the site, nothing links to the standalone pages any more. Before, the assistant opened three of them. Their addresses
  still work.
- The assistant draws more slowly than before in Linux WebKit without a graphics card (see above).
- The WebKit job on GitHub took about 18 of its 20 allowed minutes, because there are more tests.
- Some browser tests with short time limits can fail when many browsers run at once on one computer. They pass alone.

## Decisions after the review

- The assistant may give facts about unfinished sections, as long as it says that they are still being completed.
- The adapted overlay rule stays for now.
- The hero gets no availability line yet.
- `portrait.jpg` and all standalone pages stay.
- No placeholder pictures for projects.

The purpose of the standalone pages, a portrait, project screenshots and removing overlays belong to a later content phase.
