# Phase 5: Security Report

- **Date:** 2026-12-22
- **Branch:** `refactor/security-hardening`, created from `main` at `3bf0e82`
- **Scope:** every `npm audit` entry, the application code, the published files and the CI workflow
- **Status:** complete. Not deployed.

## 1. Audit results

| | Before | After |
|---|---:|---:|
| **Affected packages, all** | **24** | **0** |
| Critical | 2 | 0 |
| High | 11 | 0 |
| Moderate | 9 | 0 |
| Low | 2 | 0 |
| **Affected packages, production** | **2** | **0** |
| **Separate advisories** | **64** | **0** |

`npm audit` counts affected packages. One package can have many advisories, and seven of the 24 entries were listed only
because they depend on an affected package.

**In short:** one of the 64 advisories could affect visitors of the published site, and only by slowing down their own
tab. It is fixed. The rest concern server features this site does not use, or tools that run only during development.

`npm audit fix` was not used, and no overrides were added.

## 2. Vulnerability analysis

### Production: React Router

`react-router-dom` 7.13.0 is a direct dependency and brings in `react-router` 7.13.0. Both are in the browser bundle.
All 18 advisories are fixed in 7.18.5 or earlier. The site uses `HashRouter`, which React Router calls Declarative Mode.

| Advisory | Severity | Affects | This site |
|---|---|---|---|
| GHSA-x8j4-g9rr-8j87 | High | Slow matching of addresses with many slashes, in every mode | **Reachable** through a crafted link |
| GHSA-wrjc-x8rr-h8h6 | Moderate | Navigation to an address supplied by an attacker | Not exploitable: every destination is fixed in the code |
| GHSA-2j2x-hqr9-3h42, GHSA-7m2v-44vx-v55w | Moderate | `redirect()` with untrusted addresses | Not used |
| GHSA-337j-9hxr-rhxg | Moderate | Restoring server errors in the browser | No server rendering |
| GHSA-49rj-9fvp-4h2h, GHSA-qhgm-jj2j-75wj, GHSA-rxv8-25v2-qmq8 | High | Decoding server data | No server |
| GHSA-8x6r-g9mw-2r78, GHSA-chx6-hx7r-mcp5, GHSA-2rq8-3rm6-2w8f | High | Server route discovery | No server |
| GHSA-84g9-w2xq-vcv6 (low), GHSA-8wpx-2pj4-ggvx (moderate) | | Request forgery checks on a server | No server, forms or login |
| GHSA-f22v-gfqf-p8f3 | Moderate | Pre-rendered redirect pages | No pre-rendering |
| GHSA-8646-j5j9-6r62, GHSA-qwww-vcr4-c8h2 (high); GHSA-h8fp-f39c-q6mh, GHSA-mjj8-rxh9-q8f5 (moderate) | | React Server Components | Not used |

**Measurements for the reachable one**

| Address | Before | After |
|---|---:|---:|
| Route matching, 8,000 slashes | 22 ms | 1 ms |
| Route matching, 32,000 slashes | 286 ms | 3 ms |
| Longest page freeze in Chromium, 50,000 slashes | 316 ms | None recorded |

The time grew with the square of the length, so a longer link could freeze the visitor's tab. It could not read data,
run code or affect other visitors.

### Development server: Vite and esbuild

`vite` 7.3.1 is a direct development dependency. Its server is not part of the published site.

| Advisories | Severity | Applies when |
|---|---|---|
| GHSA-p4f5-76q4-ffq7 | **Critical** | The dev server is exposed to a network with `--host`. This project does not do that |
| GHSA-v2wj-q39q-566r, GHSA-p9ff-h696-f583 (high); GHSA-4w7w-66w2-5vf9, GHSA-fx2h-pf6j-xcff, GHSA-rq7h-c2jc-7f22 (moderate) | | Same condition |
| GHSA-v6wh-96g9-6wx3 (moderate), GHSA-587h-7wmj-h5pm (high), GHSA-698v-4r3x-3vcv (moderate) | | Windows, in the "open in editor" helper. **The first can apply to a normal `npm run dev`** if the developer visits a malicious site at the same time |
| GHSA-r825-w8mm-5pxw | Moderate | Same helper, with specially named files in the project and certain editors |
| GHSA-9jrq-w75r-8gcw | Low | Custom server setups. Not used |

All 11 are fixed in 7.3.8. `esbuild` is covered in [section 4](#4-the-esbuild-decision).

### Build, lint and deploy tools

These packages are indirect development dependencies, except `postcss` and `typescript-eslint`. None are in the browser
bundle. They process only this repository's own files, so exploiting them would require malicious content in the
repository or in another package.

| Package, version | Highest severity | Comes from | Problem | Advisories | Fixed version |
|---|---|---|---|---|---|
| `cross-spawn` 7.0.6 | **Critical** | `eslint` | Command injection on Windows. ESLint loads it only for setup and diagnostic commands, not for linting | GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f | 7.1.1 |
| `brace-expansion` 1.1.12, 2.0.2 | High | `minimatch`, from `eslint` and `typescript-eslint` | Hangs or crashes on crafted patterns | GHSA-f886-m6hf-6m8v, GHSA-3jxr-9vmj-r5cp, GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895, GHSA-q2hr-2g5m-vwhr, GHSA-qhr7-859c-m2p7, GHSA-6j4f-fj2g-mc7p | 1.1.21, 2.1.7 |
| `js-yaml` 4.1.1 | High | `eslint` → `@eslint/eslintrc` | Slow parsing of crafted YAML | GHSA-h67p-54hq-rp68, GHSA-52cp-r559-cp3m, GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh | 4.3.2 |
| `flatted` 3.3.3 | High | `eslint` → `file-entry-cache` → `flat-cache` | Crash or prototype pollution from a crafted cache file | GHSA-25h7-pfq9-p65f, GHSA-rf6f-7fwh-wjgh | 3.4.2 |
| `zod` 4.3.6 | High | `eslint-plugin-react-hooks` | Memory exhaustion | GHSA-mrhx-c7xc-m3w5 | 4.6.6 |
| `postcss` 8.5.6 | High | Direct; also `vite` | Reads local files through crafted CSS | GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 | 8.5.23 |
| `nanoid` 3.3.11 | High | `postcss` | Endless loops and predictable IDs with invalid sizes | GHSA-28wg-ghj8-5hjv, GHSA-2v37-7h3g-55p8, GHSA-xwg4-73v4-xw9w | 3.3.18 |
| `source-map-js` 1.2.1 | High | `postcss` | Hangs on a crafted source map | GHSA-68fv-2mgg-jv7q | 1.2.2 |
| `browserslist` 4.28.1 | High | `autoprefixer`, `@babel/core` | Memory growth; crash on a crafted settings file | GHSA-c83g-rgw3-j3cx, GHSA-73wf-gq98-2v4g | 4.28.7 |
| `picomatch` 2.3.1 | High | `gh-pages` → `globby` → `fast-glob` → `micromatch` | Slow or incorrect matching of crafted patterns | GHSA-3v7f-55p6-f55p, GHSA-c2c7-rcm5-vvqj | 2.3.2 |
| `minimatch` 9.0.9 | Moderate | `typescript-eslint` | Slow or incorrect matching of crafted patterns | GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 | 11.0.8 |
| `typescript-eslint` 8.55.0 and five of its packages | Moderate | Direct | Listed only because of `minimatch` | None of their own | Used 8.77.0 |
| `semver` 6.3.1, 7.7.4 | Moderate | `@babel/core`, `gh-pages`; `typescript-eslint` | Slow parsing of crafted versions | GHSA-rfgr-cjwv-66j6 | 6.3.2, 7.8.6 |
| `@humanfs/node` 0.16.7 | Moderate | `eslint` | Copies files through symbolic links | GHSA-p498-v437-472g | 0.16.8 |
| `@babel/core` 7.29.0 | Low | `@vitejs/plugin-react`, `eslint-plugin-react-hooks` | Reads source maps through crafted code | GHSA-4x5r-pxfx-6jf8 | 7.29.6 |

**Where they run:** the build tools run in development, in CI and before a deploy. The lint tools run in development and
CI. `picomatch` 2 runs only during a deploy, and one copy of `semver` is also used there.

## 3. Dependency updates

Every update except `esbuild` stays within the current major version. `esbuild` is a 0.x package, where a minor release can
be breaking; see section 4. Each group was installed cleanly and checked before the next.

| Commit | Update | Effect on the published files |
|---|---|---|
| `79f7889` | `react-router-dom` 7.13.0 → 7.18.8 | Router code only |
| `513e631` | `vite` 7.3.1 → 7.3.8 | None, byte-identical |
| `697b435` | `postcss` 8.5.6 → 8.5.35, `nanoid` 3.3.20, `source-map-js` 1.3.0, `browserslist` 4.30.0 and its browser data | None, byte-identical |
| `65221cc` | `typescript-eslint` 8.55.0 → 8.77.0, and the other lint, Babel and deploy packages in section 2 | None, byte-identical |
| `c39ec8a` | `esbuild` 0.27.3 → 0.28.2 | None, byte-identical |

- **Compatibility:** Node, React, TypeScript and ESLint requirements were checked. React Router's breaking changes in this
  range concern only unstable features that the site does not use.
- **Package count:** production stays at 52. The total goes from 375 to 379, because newer lint packages split out four
  small dependencies.
- **Not updated:** packages without advisories, such as React, Tailwind CSS and Framer Motion.
- **Not removed:** nothing. Phase 3 already removed the unused packages, and no direct dependency was added since.

## 4. The esbuild decision

No known vulnerabilities remain. `esbuild` was the last one:

| | |
|---|---|
| Package | `esbuild` 0.27.3, an indirect development dependency through `vite` |
| Advisory | GHSA-g7r4-m6w7-qqqr, **low** |
| Problem | esbuild's own development server can expose files on Windows |
| This project | Never reachable. Vite uses esbuild to transform code and never starts its server |
| Decision | **Updated to 0.28.2**, in its own commit |

esbuild labels 0.28 a breaking release, so it was reviewed separately:

- **What is breaking:** the installer now verifies the hash of a binary it downloads as a last resort. The other changes
  are a newer Go compiler, support for text imports and bug fixes. None affect how this project uses esbuild.
- **Vite compatibility:** Vite 7.3.8 declares support for `^0.27.0 || ^0.28.0`. It was a normal update: no override, and
  no new direct dependency.
- **Dependency tree:** only `esbuild` and its platform binaries changed.
- **Build:** all 16 published files are byte-identical.
- **Servers:** the development server opened all five pages without errors. The browser tests run on the production
  preview and passed.

## 5. Application security review

| Area | Result |
|---|---|
| Unsafe HTML | **Pass.** No `innerHTML`, `dangerouslySetInnerHTML`, `eval` or similar in the source |
| Cross-site scripting through the address | **Pass.** HTML, `javascript:`, `//host`, `/\host` and invalid encodings after `#` all led to Home. No code ran, and the site was not left |
| Navigation | **Pass.** Destinations are fixed in the code. Text from the address is only compared with element IDs |
| Assistant input | **Pass.** HTML and script messages appeared as plain text, and a 90,000-character message was handled without delay. Messages stay in the browser |
| External links | **One issue, fixed.** See below |
| Browser storage | **Pass.** One session entry remembers that the intro was shown. No cookies |
| Network requests | **Pass.** A visit with the assistant open contacted only the site itself. The font is self-hosted |
| Credentials | **Pass.** None found in the source, the published files or the added history. GitHub secret scanning and push protection are on |
| Published files | **Pass.** No source maps. The portrait contains no location data |
| Dependency supply chain | **Pass.** Every package comes from the npm registry with an integrity hash, and registry signatures were verified. Three packages declare install scripts: `@tsparticles/engine`, `esbuild` and `fsevents` |
| GitHub Actions | **Pass, with suggestions.** Read-only permissions, no secrets, no deployment. See section 9 |

### Fixed: project links could control the site's tab

The "View on GitHub" button on the Projects page opened a tab without `noopener`, so the opened page could redirect the
portfolio's tab. A browser test confirmed this before the change, and confirmed it was gone afterwards (`5b2db96`). The
risk was low: the links are fixed GitHub addresses, and the page is still behind the Under Construction overlay.

## 6. Regression results

Run on the final code after a clean install:

| Check | Result |
|---|---|
| `npm ci` | Pass |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass, no warnings |
| `npm test` | **68 of 68** |
| `npm run build` | Pass, no warnings |
| Browser tests | **66 passed**, 2 skipped by design |
| Screenshots compared with the approved version | **92 of 92 pixel-identical**, with moving parts frozen or hidden |
| Layout measurements | **0 differences** in 30,472 elements |
| `gh-pages` publishing, to a temporary local repository | Pass; the published files match the build |

No test was added, changed or removed.

### The two skipped tests

Both check that Ctrl/Cmd + click on a navbar link opens a new tab. They run at desktop size and are skipped at phone
size, because phones have no such keys. **This is not a meaningful gap:** the addresses those links open are tested
directly at both sizes. Only the phone browser's own long-press menu is not covered.

### One intermittent failure

The navbar highlighting test failed once, right after the Vite update, although the published files had not changed. It
was investigated before continuing:

- After a click on a distant section, the navbar sometimes briefly highlights the section just before it, usually for
  about a tenth of a second.
- It happened in 9 of 81 clicks on the approved version and 12 of 81 with the updated router. **The site already did this
  before the updates.**
- The likely cause is in `useActiveSection`: the click's highlight is released when scrolling arrives, but a late
  visibility report can still name the previous section.

It is a small visual issue, not a security problem, so it was left for a separate change. Until then, this test can
occasionally fail. CI retries a failed test once.

## 7. Bundle size

| | Before | After | Change |
|---|---:|---:|---:|
| JavaScript | 581.4 kB | 584.8 kB | +3.5 kB |
| JavaScript, gzipped | 183.9 kB | 185.1 kB | +1.2 kB |
| CSS | 61.5 kB | 61.5 kB | None |
| CSS, gzipped | 13.1 kB | 13.1 kB | None |

The increase is the newer React Router.

## 8. Remaining risks

- **The published site keeps the old router** until these changes are merged and deployed.
- **New advisories will appear.** Dependabot alerts are off, so nobody is notified automatically.
- **Browser coverage:** Chromium only. Safari, Firefox and real phones were not tested.
- **No Content Security Policy.** This is an extra layer of protection. The review found no script injection that it would
  need to stop.

## 9. Recommended next steps

1. Deploy after merging, to publish the router fix.
2. Turn on Dependabot alerts in the repository settings.
3. Require the CI check on `main` before merging.
4. In the workflow, pin actions to exact commits and set `persist-credentials: false` on checkout.
5. Fix the brief navbar highlight in `useActiveSection`.
6. Consider a Content Security Policy in `index.html`, tested in a separate change.
