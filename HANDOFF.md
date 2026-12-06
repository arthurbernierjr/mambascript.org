# Approved adversarial QA checkpoint — December 6, 2026

This checkpoint supersedes earlier completion claims. The approved checklist and reusable prompt are in the compiler repository's `docs/MAMBASCRIPT-2.0-QA-CHECKLIST.md` and `docs/QA-PROMPT.md`; findings, commands and limitations are in `docs/QA-REPORT.md`.

All **79 lessons / 589 MambaScript fences** were reviewed for native 2.0 vocabulary, protected builtin names, meaningful types, `unless`, concise conditionals, filtered named-function action loops and actual Underscore behavior. `isnt` is preferred; `aint` is taught. The live runner now supplies the shipped standard library inside its isolated stages. Token/AST checks catch nested/destructured bindings and inline output calls, distinguish code from data, and report failed analysis instead of treating it as clean.

**Acceptance:** all 14 site gates pass with zero failures or warnings: 232 pages, 1,443 strict dual-parser blocks, 89 checkpoints, 94 pages at three Chromium widths, all 25 live stages, and 454 public text assets. The strengthened course gate separately passes 832 checks. The compiler suite passes 116 suites / 2,540 tests (42 existing skips); all five project suites and generated templates pass. Per-unit ledgers and `docs/QA-BOOK-REPORT.md` distinguish runtime assertions, controlled dependencies, fragments and intentional exceptions.

The historical PDF is redacted, marked as a historical draft and excluded from the npm package. Five private PDF versions were removed from unpublished local history and local snapshot refs; published refs are unchanged. Local privacy commit `a3b70b0` contains only the sanitized PDF. Existing course and QA changes remain local and preserved. No remote push, publication or deployment occurred.

Known limits are explicit in the QA report: the existing inherited-constructor type-checker limitation has a lesson workaround; two Unit 3 architectural fragments are compile-only; three Unit 7 full hall-client journeys and real external-provider deployments are not runtime-verified. Do not replace these bounded results with a claim that every possible environment or execution path was tested.

---

# Native MambaScript course review — December 6, 2026

This checkpoint supersedes the completion evidence below. The earlier compilation checks missed JavaScript-style teaching patterns. All **79 lessons and 587 MambaScript fences** have now been reviewed and reworked for native MambaScript 2.0 style: `present`/`complain`, space-separated calls, indentation-based records, `unless`, ordinary arrows and implicit results. Necessary grouping, compact records, early exits and intentional void results remain where their semantics require them.

- Lesson 3.3 now uses a native `check` helper, `role` instead of the distracting `class` property, simpler named reducers and corrected explanations of implicit results and mutation. All six checkpoints pass; the proving exercise also passed in the preview browser.
- The style guide documents these conventions. The course gate checks all 587 fences for selected translation artifacts, with regression fixtures based on the reported example.
- Native output exposed a live-stage runner bug: its local console was initialized after the compiler's `present` binding. Stage bindings now initialize before compiled code; a regression test verifies both output helpers and DOM access. Browser checks require each stage's success output.
- Reviewed React effect cleanup, corrected two cleanup examples and aligned the deployment lesson's environment/startup instructions with its code. Per-unit verification is recorded in `content/learn/ledger/`.

**Final acceptance after these edits:** `MAMBA_SITE_REQUIRE_BROWSER=1 npm test -- --strict` passed all **14 gates**, zero failures or warnings. It checked 232 rendered pages, compiled **1,443 MambaScript blocks** strictly under both parsers with zero output mismatches, executed **87 checkpoints**, and visited **94 pages at 1440, 834 and 390 pixels** in Chromium, including all 79 lessons and all **25 live stages**. Privacy inspected 450 public text assets. Actual dojo tests passed 13 assertions under each parser; API/model exercises passed 18 tests under each parser. The prior terminal replay remains applicable; terminal scripts were not changed in this review.

These changes are local. No compiler implementation, remote push, npm publication or deployment was part of this review.

---

# Course completion checkpoint — December 6, 2026

All **79 MambaScript 2.0 lessons** are authored in `content/learn/sessions/` and integrated into the Learn route. All **232/232 registered pages** render. The older checkpoints below describe earlier states.

- The twelve-unit course contains about **310,000 rendered prose words**, 87 executable checkpoints, 25 live browser stages, 37 simulated terminal scripts and 190 responsive text figures. Every lesson retains the eight-section teaching structure, exercises, teaching cues and documentation side quests.
- All **56 language features** map to both documentation and written lessons. The coverage page shows both; reciprocal course links appear on the referenced docs pages.
- Fixed session source resolution and canonical apostrophe slugs, the homepage code alignment, mobile course-link sizing, and isolation of HTML lesson examples from the surrounding document. Example markup remains inert until Run starts its sandbox.
- Full-depth learner-state and verification ledgers are in `content/learn/ledger/`. Root integration includes actual API/database tests, terminal replay, strict dual-parser examples and responsive browser checks.
- The Unit 7 Playwright exercises use a small CommonJS fixture adapter around compiled MambaScript journeys because Playwright inspects parameter syntax. Jest examples use the shipped MambaScript transform; database setup documents the verified MongoDB runtime-adapter workaround.
- Local preview: `/learn/`; start at `/learn/1-1-welcome-to-the-new-world/`. Course writing is complete. Publishing npm packages, pushing the course and deploying the site are separate release work and were not performed in this course task.

**Final acceptance:** `MAMBA_SITE_REQUIRE_BROWSER=1 npm test -- --strict` passed all **14 gates**, with zero failures and warnings. The run compiled **1,441 MambaScript blocks** strictly with both parsers (zero output mismatches), executed all **87 checkpoints**, and visited **94 pages at 1440, 834 and 390 pixels** in Chromium. All 79 course pages were included; all 25 live stages and course checkpoints ran in the browser. Privacy checked 450 generated text assets. The separate terminal replay covered all 37 scripts and 560 commands. Actual backend/model integration passed 18 Jest tests under both parsers, and the pure-function dojo passed 13 assertions.

Final copy edits after that run changed the homepage completion wording and the cloud lesson's billing/backup references. A strict rebuild and focused checks cover those edits. External links were checked for valid local references and selected provider guidance was reviewed; the entire external web was not fetched. No real payment, AI-provider, cloud deployment or learner GitHub account was operated.

---

# Privacy remediation checkpoint — December 6, 2026

Public examples now use curated descriptions. Private operational details, contact metadata and selected personal media have been removed from current content and rewritten histories across all eight projects. Previously published GitHub branches received privacy-only history updates; unfinished release work remains local. See the compiler repository's `docs/PRIVACY-REVIEW.md` for verification and the limits of cache/clone removal.

This historical checkpoint was superseded by the course completion checkpoint above. Privacy constraints remain in force.

---

# Current checkpoint: site finish completed (December 5, 2026, America/New_York)

This checkpoint supersedes the starting handoff below. The agreed first work package (design,
site surfaces, ecosystem documentation) is implemented locally. The author chose **A, the folded M**.

- `DESIGN.md` records the design. `design/README.md` records asset provenance and reproduction.
  `scripts/brand.mamba` exports the SVG, favicon/touch PNGs and 1200×630 social card.
- The homepage lockup, page/social titles, social card and Start Here explicitly identify MambaScript 2.0.
- Follow-up: Goat Cafe now uses KingChrissy’s near-black/champagne-gold palette, Clash/DM Sans
  typography and rounded controls; the Examples image is refreshed from its real ordering screen.
  Learn’s unit/session map now teaches MambaScript 2.0, Decision, waitForIt and strict types, with
  JavaScript/TypeScript retained for compiled-output and comparison lessons. Its 79 sessions have
  consistent week labels across the 27-week route.
- Home has the corrected display lockup, responsive phrase labels, green light, keyword strip and
  working proof card. Learn now shows the course cover and route rather than the production PRD.
- Docs have calm reading surfaces and tier rules. Start Here has a persistent four-step checklist;
  Book has a keyboard-operated chapter deck; Examples has real local app screenshots; Story has
  an in-flow opener with the author's text unchanged; Ecosystem has tool cards; prompt packets have
  whole-packet copy; Benchmarks has build-time SVG charts from the measured source table.
- `content/ecosystem/bundlers.md` and `editors.md` are written. VS Code currently offers highlighting
  and snippets, **not** diagnostics (its entry is empty). Vite remains planned. Node's actual loader
  command is `node --import mambascript/esm.js app.mamba`; the extensionless command fails. The
  compiler README/reference and site module pages now use the verified spelling.
- The registry now maps all **56 features** to docs (zero coverage warnings). The inheritance example
  calls `super()` into a named variable before `.replace`, so all **854 MambaScript blocks** compile
  strictly under both parsers with **zero output mismatches**.
- **153/232 pages render. Exactly 79 missing sources remain: the course sessions.** Full `npm test`
  passed all 12 gates with Chromium required. Browser checks cover the checklist, chapter keys,
  prompt clipboard, reduced motion, navigation and playground at 1440/834/390. Strict registry
  intentionally fails only on those 79 missing session sources. Compiler coverage gate also passes.
- Browser acceptance must use `MAMBA_SITE_REQUIRE_BROWSER=1`; it prevents the jsdom fallback from
  silently replacing real browser checks. Do not rebuild `public/` while a UI gate or screenshot
  process is reading it. Run builds first, then browser checks.
- Final screenshots live in ignored `screenshots/`; `before/` and `references/` retain comparisons.
  No Mack Man image was supplied in the local Story assets. No real session exists yet to capture
  its complete template; inspect it with the first authored lesson.

**Next work package:** write Unit 3's 19 full-depth sessions, followed by Units 1–2, Unit 4, Units 5–8 and Units 9–12.
Keep all eight teaching sections, learner-state continuity, strict runnable examples and reciprocal
links. The PRD is `content/learn/PLAN.md`. Publishing, pushing and hosting remain separate decisions.

---

# Hand-off: finishing mambascript.org (2026-12-06)

This document is for the agent who finishes the site. It covers two jobs: give the site the designed
finish of the three gift sites and the Super Coder site, and write the 81 pages that do not exist
yet. Read all of it before changing anything. The compiler-side hand-off is
`../mambascript/docs/HANDOFF.md`; the plan both follow is `../mambascript/docs/PLAN-2.0.md` (Part C).

## 1. Where things stand (verified 2026-12-06 in a real Chromium)

- `npm run build && npm test` passes all 12 gates: build, unit, registry, links, codeblocks,
  runblocks, search, coverage, ydkjs, examples, a11y, ui. 151 pages render. 854 MambaScript blocks
  compile under `--strict` with both parsers.
- The 81 missing pages are listed by `npm run build`. `npm test -- --strict` fails until they exist;
  that is intended.
- The generator is MambaScript (`build/`, ported from the Super Coder site's generator). Content is
  markdown with front matter in `content/`. The registry `SITEMAP-AND-USER-STORIES.md` is the
  contract: a page not in the registry must not exist, and a registered page without a source fails
  `--strict`.
- The compiler (`../mambascript`, branch `mambascript-2.0`) is done and committed. Its docs
  (`docs/reference.md`, `features.md`, `vs-*.md`, `tests/*.md`) are pulled into the Reference
  section at build time. Fix doc errors in the compiler repo, not in the generated pages.
- Nothing is deployed, pushed or published. Those are the author's decisions (section 7).

### Rules that cost time when broken
- **Never trust a green `ui` gate without Chromium.** Without Playwright's Chromium the gate falls
  back to a jsdom check that cannot see layout. It passed while the home page overflowed at 1440px.
  Chromium is installed on this machine; the gate prints a warning when it falls back.
- Edit `build/client/styles.css` and `build/render/*.mamba`, never `public/` (it is regenerated).
- The site's own code is MambaScript: `mamba build/index.mamba`. Its code style follows the style
  guide (`content/docs/reference/style-guide.md`): readable first.
- Commit after every finished piece, with the gates green. Do not push.

## 2. The standard: what "beautiful" means here

The author's sites share one design family. MambaScript.org already uses part of it (Clash Display,
DM Sans, JetBrains Mono, dark rooms, the route strip) but not its finish. The aim is a site that
looks as deliberately designed as kingchrissy.com, Eleven28, Devonie's trip site and the Super Coder
site, **without giving up readability**, which is MambaScript's selling point. Docs pages are for
reading; the showpiece effects go on the landing pages.

### 2.1 The sources (read-only; open them, run them, screenshot them at 1440 / 834 / 390)

| Source | Path | Run it |
|---|---|---|
| Super Coder site | `<local reference source>` | see its `README.md` |
| Super Coder design reference | `<local reference source>` (§0–§14) and `DESIGN-REFERENCE-RESPAWN.md` (§R0–§R14; it wins where they disagree) | |
| kingchrissy.com | `<local reference source>` (MambaScript rebuild: `../mamba-sites/kingchrissy/`) | `cd ../mamba-sites && npm run build`, then serve as its README says |
| Eleven28 | `<local reference source>` (rebuild: `../mamba-sites/eleven28/`) | same |
| Devonie's trip site | `<local reference source>` (rebuild: `../mamba-sites/devonie/`) | same |
| The family's style guide | `<local reference source>` ("Exo Ape style": hierarchy, type, colour, motion, components, quality checklist) | |

### 2.2 What each source contributes (from their stylesheets and scripts)

**Shared by all four (the base layer).** Dark rooms `#08080A` / `#111114` / `#16161A` / `#1C1C22`
(Devonie is the light exception), Clash Display for headings and DM Sans for body text, generous
section rhythm, IntersectionObserver reveals, a marquee band, hard "sticker" shadows, and
`prefers-reduced-motion` honoured everywhere.

**Super Coder** (the closest relative; the course lives on this site):
- the film grain and the dot-grid
- the sticker shadow on display type
- Fraunces italic used only for the story voice (pull quotes, chapter openers)
- the three act colours (green, yellow, red) carried by unit stamps, route bars and session chips
- session stamps (large, medium and small, with written and unwritten states)
- the save-point card, the side-quest banner, the `flag` and `sword` icons
- the cover lockup with the struck word, and the hover redraw of the strike

The site already has the route strip, the session template and the act colours.

**kingchrissy** (gold on near-black):
- the loader (`loaderPulse`, `loaderFill`)
- floating glow orbs behind the hero (`orbFloat`, `glowPulse`, `heroFloat`)
- the scroll-line cue (`scrollLine`), the marquee, the custom cursor
- the gallery, back-to-top, the mobile menu with Escape

**Eleven28** (lilac and champagne on near-black):
- the entrance gate (`gate-ring`, `gate-nudge`, `entry-reveal`)
- the floating portrait (`portrait-float`), the slow background drift
- the flipbook (page turns)

**Devonie's trip site** (plaster `#f7f3ec`, blue, pink, terracotta; Fraunces and Inter):
- the data-driven itinerary and timeline
- the carousel and the weather tabs
- the checklist persisted in localStorage, with a toast
- the floating ticket (`ticket-float`), the entrance ring
- the "today" button

### 2.3 Where each effect goes on mambascript.org (recommendation)

| Surface | Borrow | Keep out |
|---|---|---|
| Home | Super Coder cover lockup for the MambaScript wordmark (sticker shadow, big Clash); kingchrissy orbs behind the hero; a keyword marquee (`is · isnt · forEvery · blueprint · waitForIt · attempt …`) between hero and route strip; scroll-line cue; reveals; the one-program proof card stays (it is the best thing on the page) | music, cursor that hides the pointer over code |
| Start Here | Devonie's itinerary pattern: install → first program → first blueprint → first app, as a timeline with a persisted checklist ("done" ticks in localStorage, toast on completion) | |
| Learn (landing, path) | Super Coder in full: cover lockup with the struck word, act colours, stamps, save-point card, route strip (now 27 weeks in two rows) | |
| Session pages | Super Coder session template exactly: chapter opener in Fraunces, stamp, side-quest banner, checkpoints, terminals | |
| Docs (Basics, Hard Parts, Fancy, Reference) | Restraint. Dark rooms, the existing three-column layout, reveals only on section headings, grain at most at very low opacity behind the margins, never under text. Tier identity by colour: Basics green, Hard Parts yellow, Fancy red, as eyebrow and left rule | loader, orbs, cursor, marquee, any motion in the text column |
| Book (Smooth MambaScript) | Eleven28 flipbook for the chapter index (page-turn cards), Fraunces for chapter epigraphs, solutions toggle | |
| Examples | kingchrissy gallery and Devonie carousel: real screenshots of MambaScript Cafe, the Cookout API, kingchrissy, Eleven28, Devonie's site, each with "how it was built" | |
| Ecosystem | a card grid with sticker shadows; KofuJS as "coming" with its spec | |
| Prompts | copyable RTTPOC cards (the Super Coder card style) | |
| Benchmarks | measured numbers as large Clash figures; simple SVG bar charts generated at build time (no chart library) | adjectives without numbers |
| Story | Eleven28 entrance gate ("Enter the story"), drift background, Fraunces voice, Mack Man as the opening image | anything that rewrites the author's words |

### 2.4 Defects visible today (screenshots 2026-12-06 at 1440)
1. The home hero's "MambaScript" wordmark renders at about 18px, with a sub-line too small to read;
   it should be the cover lockup (section 2.3).
2. The eyebrow "MAMBASCRIPT 2.0.0 · ZERO RUNTIME DEPENDENCIES · COMPILES TO PLAIN JAVASCRIPT" wraps
   mid-phrase under the rule.
3. Trailing arrows wrap onto their own line after "Read the story" and "Why MambaScript": keep the
   arrow with the last word (`white-space: nowrap` on the last word + icon).
4. The left half of the hero is empty above the eyebrow; the composition needs the lockup and the
   orbs to carry it.
5. The nav logo is a generic green square with an "M". MambaScript needs a mark of its own: design it
   (section 3.1), with favicon sizes like Super Coder's §R2.

### 2.5 Constraints
- Readability first: body text ≥ 17px on desktop, measure 60–75 characters, contrast AA (the a11y
  gate checks it), code at 14–15px with the existing highlighter.
- Fonts are self-hosted in `public/assets/fonts/` (`@font-face` in `build/client/styles.css`). Add
  Fraunces the way Super Coder did (latin subset of the variable italic). No third-party requests:
  the UI gate reports CSP refusals.
- Every animation stops under `prefers-reduced-motion: reduce`. Touch devices get no custom cursor.
  The loader, if used, shows once per visit, is skippable, and never delays content longer than the
  fonts do.
- Dark only, like Super Coder (§R1), unless the author decides otherwise (section 7). Devonie's light
  palette is a reference for the Start Here timeline's composition, not for a light theme.
- No runtime dependencies in the client beyond what the site already ships (`mamba-browser.js` for
  the playground). Effects are CSS plus small MambaScript client files.

## 3. How to do the design work

1. **Write the design reference first**: `DESIGN.md` in this repo, numbered like Super Coder's
   (§D0 …), three frames (1440, 834, 390). It covers:
   - tokens (one palette for the whole site; recommended: the shared dark rooms `#08080A …`, which
     replace today's bluish `#0B0E12 …`, with MambaScript green as the brand colour and yellow/red
     as tier and act colours)
   - the type scale
   - the MambaScript lockup and mark
   - every component
   - per-page compositions (from section 2.3)
   - the motion list with durations and reduced-motion behaviour
   Get it right on paper before code.
2. **The mark.** A MambaScript logo built from the snake and the script, in the family's sticker
   language. Produce SVG and the favicon set (16, 32, 180, OG image 1200×630) the way Super Coder's
   §R12 did.
3. **Implement one surface at a time.** Order:
   1. global tokens, nav and lockup
   2. home
   3. Learn landing and session template
   4. docs chrome
   5. Start Here
   6. Book
   7. Examples
   8. Story
   9. Ecosystem, Prompts, Benchmarks

   After each one:
   - run `npm run build && npm test` with Chromium
   - take screenshots at the three widths next to the matching gift-site screenshots
   - commit
4. **Extend the UI gate as you add behaviour.** Add checks to `build/test/ui.mamba`:
   - the loader can be skipped and shows only once
   - the checklist survives a reload
   - the flipbook pages with the keyboard
   - no animation runs under reduced motion
   - no horizontal overflow at the three widths (already checked)

## 4. The missing pages (81)

### 4.1 Course sessions (79): `content/learn/sessions/`
**The product requirements are `content/learn/PLAN.md`; follow it exactly.** In short:
- All 66 Super Coder sessions are ported to MambaScript, plus the thirteen new Unit 3 sessions
  (3.7–3.19). The session map with titles and hooks is PLAN §7.
- Sources: `<local reference source>` (66 files).
  Each has the eight fixed H2s: The hook, The idea, The demonstration, Where it breaks, Your turn,
  The quest, Side quests, Before next session. Session 3.3 is 448 lines; that is the depth expected
  of every session, new ones included.
- **Nothing is shrunk.** No summaries or condensed rewrites. Keep the Super Coder voice
  (hand-written, second person, one idea per paragraph). Keep the learner-state ledger, `say` lines,
  checkpoints, terminals and save points.
- Every JavaScript artefact becomes MambaScript 2.0, with an "If you already know JavaScript" aside.
  Every `run=` block prints `ok:`, and every code block compiles under `--strict` with both parsers
  (the codeblocks and runblocks gates enforce this).
- Each session's front matter lists its `docs:` pages, and each docs page lists the session in "In
  the course". The registry gate fails a broken link in either direction.
- Licensing (PLAN §4): YDKJS is cited and linked, never adapted. Smooth CoffeeScript/MambaScript is
  CC-BY 3.0 and coffeescript.org is MIT; both are adapted with attribution.
- **Production order (PLAN §6):**
  1. Unit 3 in full
  2. Units 1–2, with the static template and the three sites as design studies
  3. Unit 4, MambaScript Cafe and the Cookout API, following `../mamba-goat-cafe`'s build guide
  4. Units 5–8
  5. Units 9–12, using `../mambascript/tdd/course/` for algorithms

  Commit after each session.
- Language facts come from `../mambascript/docs/reference.md`, `docs/features.md` and
  `tdd/AUTHORING.md` (verified pitfalls). When a lesson needs a fact, check it against the
  compiler; do not assume CoffeeScript behaviour (`docs/vs-coffeescript.md` lists every difference).

### 4.2 `ECO-LOADER` (`/ecosystem/bundlers/`, template T-PLAIN)
Document bundling MambaScript:
- the webpack loader at `../mamba-goat-cafe/tools/mamba-loader.js`, as used in goat-cafe's webpack
  config
- the require hook `mambascript/register`
- the ESM loader `node --import mambascript/esm`
- `mambascript/jest`
- whether a Vite plugin exists yet. If it does not, say so; never document vapourware as shipped.

Every code block must compile or be marked as config.

### 4.3 `ECO-EDITORS` (`/ecosystem/editors/`, template T-PLAIN)
- the Atom package `language-mambascript` 0.2.0 (the author's editor)
- the VS Code extension in `../mambascript-vscode-extension`
- `mamba --json` diagnostics for editor integrations (format in `../mambascript/docs/reference.md`)
- the agent skill `../mambascript/skills/mambascript/`

## 5. Definition of done
- `npm run build && npm test -- --strict` passes all gates in Chromium (no fallback warning), with
  every registry page present.
- `DESIGN.md` exists, and the screenshots at three widths match it.
- A side-by-side review against the gift sites shows the same level of finish on the landing
  surfaces, while the docs keep a calm reading layout.
- Both coverage gates pass: the compiler's `node scripts/coverage-matrix.js` and the site's coverage
  gate. Every language feature has a page, a test and a session.

## 6. Order of work
1. `DESIGN.md` and the mark
2. global tokens and home
3. the rest of the surfaces (section 3)
4. ECO-LOADER and ECO-EDITORS (small, finish the Ecosystem section)
5. Unit 3 sessions, then the rest in PLAN order

Design and content are independent, so two agents can run them in parallel: one on design files
(`build/client/`, `build/render/`, `DESIGN.md`), one on `content/learn/sessions/` and
`content/ecosystem/`. Give them disjoint files.

## 7. Ask the author; do not decide
- Hosting and deployment of mambascript.org, and the domain.
- Publishing MambaScript 2.0.0 to npm and pushing any branch.
- The MambaScript mark: show two or three options rendered at nav, favicon and OG sizes before
  committing to one.
- Whether the docs get a light reading theme (Super Coder rules out light mode; the gift sites do not
  need one; long-form docs might).
- Music, loader or custom cursor anywhere beyond the home and story pages.
