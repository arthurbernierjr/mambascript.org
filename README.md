# mambascript.org

The registry-driven static site for MambaScript 2.0, built with MambaScript. One document,
`build/pages.md`, names every page; the build renders exactly those pages whose source
exists; the gates check both directions and the global acceptance criteria.

```bash
npm ci --include=dev # install the locked compiler and build tools from npm
npm run build        # build the authoring snapshot and the language site
npm test             # build, then every gate; non-zero when one fails
npm start            # serve language-dist/ with Express
npm run screenshots  # public/ at 1440 / 834 / 390 -> screenshots/ (needs `npx playwright install chromium`)
```

`npm run build -- --strict` (or `npm run build:strict`) fails when a registry page has no source or any
warning fires; without it the missing pages are listed. `npm test -- --strict` does the same for the
gates, and `npm test -- --external` makes the links gate fetch every external URL.

## Building a standalone checkout

The build uses the pinned `mambascript` npm dependency. No sibling compiler checkout or globally installed CLI is required. Include dev dependencies even when building for production: the renderer and browser bundler are build tools. Set `PORT` when starting the server if your host assigns one.

```bash
git pull --ff-only
npm ci --include=dev
npm run build:strict
```

The reviewed book chapters and test guides absent from the npm package live in `build/compiler-content/`, with source revision, licenses and file checksums. Reference docs and the README come from the installed package. See that directory's README when updating the compiler version. `MAMBA_COMPILER_REPO` is an optional explicit override for compiler development; leave it unset for deployment.

For the standalone site gates, run `MAMBA_SITE_SKIP=examples npm test -- --strict`. The separate `examples` integration gate requires the example application repositories; those repositories are not needed to build or serve the docs. Browser checks also require `npx playwright install chromium`.

## Checking the visual guides

Run `npm run build:strict` before checking the guides. The checks above cover the course and the rendered site. These additional checks exercise the interactive material.

- `npm run test:visual` opens all five guides at three screen widths, exercises each diagram and checks the practice prompts. It requires Playwright Chromium.
- `npm run test:guide-examples` runs the programs on both parsers. Install `mambascript@2.0.4` and `@codecomeup/kofu@2.0.4` in the test environment. To test another clean install, set `GUIDE_MODULES` to the absolute path of its `node_modules` directory.
- `npm run test:references` compares the 20 reviewed annotations with the sibling source checkouts named in `scripts/reference-sources.json`. This maintainer check needs those checkouts. Ordinary site builds use the reviewed text in `build/render/reference-text.json`.

## Architecture

```
build/pages.md   the registry: sections, page IDs, URLs, templates, sources, gates
content/                      markdown pages (front matter: title, description, lede, course, deeper, ydkjs, editorial)
build/
  index.mamba                 the build: registry -> pages -> public/, manifest, search index, sitemap, redirects
  registry.mamba              parses the registry; expands LEARN-n.m (content/learn/schedule.md), BOOK-nn (book/src), PR-*
  site.config.mamba           name, navigation (the registry's order), tiers, acts, attributions
  sources.config.mamba        installed compiler and reviewed documentation sources
  compiler.mamba              every ```mamba block compiled with both parsers under --strict; the fragment
                              wrapper cascade; diagnostics in the CLI's shape; the browser bundle (esbuild)
  highlight.mamba             Shiki with a grammar generated from the compiler's syntax tables
  learn.mamba                 the course schedule (PLAN.md's session map) joined to the registry
  util.mamba                  file and string helpers (slugify, githubSlug, truncate, …)
  parsers/                    frontmatter · markdown (marked + code panels + callouts) · sections (reference.md) · book
  render/                     layout (shell, nav, palette, drawers) · doc (sidebar, rail, pager) · landing · components · path
  pages/                      home · plain (T-PLAIN, T-DOC) · ref (generated reference, benchmarks, ecosystem)
                              learn (T-SESSION, /learn/) · book (T-BOOK, /book/) · examples (T-EXAMPLE, playground) · global
  client/                     app.js · search.js · worker.js · playground.js · sandbox-runtime.js · save-point.js
                              term.js · git.js · styles.css · sandbox.css  (copied to public/ as they are)
  assets/                     self-hosted fonts and the brand marks
  codeblock-allow.txt         the only way a MambaScript block may skip compiling (file:line + reason)
  test/                       the gates (below) and run.mamba, the `npm test` runner
server.mamba                  Express 5: CSP, the sandboxed runner document, group redirects, clean URLs, 404
scripts/screenshots.mamba     Playwright captures of one page per template at the three widths
legacy/                       the 0.5.5 source and assets, for historical reference
```

Everything on a page comes from its registry source: a content file, a compiler document (`docs/reference.md`,
`docs/coverage.md`, `docs/perf.md`, `docs/vs-typescript.md`, `README.md`, `CHANGELOG.md`, plus the reviewed limitations guide), the
installed compiler's built tables (`lib/syntax-tables.js` for keywords, operators and reserved words; `lib/diagnostics.js`
for the error catalogue, one `#msNNNN` anchor per code, where the compiler's `See` links land), the book
(`book/src/*.mamba` with `book/expected/*.txt`), or reviewed public content in `content/examples/` and `content/ecosystem/`.

Every ```` ```mamba ```` block compiles at build time with the hand-written parser and the PEG parser under
`--strict`; the page shows the MambaScript and the compiled JavaScript as two tabs. A block marked
```` ```mamba fragment ```` is wrapped (a function body, a loop body, a blueprint body, an object literal)
before compiling. A block that does not compile renders a "did not compile" callout, the build prints the
file and fence line with the compiler's own frame, and exits non-zero after every page has rendered.

`run=<name>` blocks (and the playground) compile and run in the browser: `public/assets/mamba-browser.js` is
the published `lib/browser.js` bundled by esbuild; app.js runs it in an opaque-origin
sandbox frame (`/sandbox/runner`) inside a Web Worker, with Node's assert/util/events/url shimmed; compile
errors render exactly as `mamba` prints them. `live=<name>` blocks run against an `html stage=<name>` fence;
`bash term=<name>` fences replay in the simulated terminal.

## Adding a page

1. Add the row to `build/pages.md` first (ID, URL, template, source). The build renders only
   registry pages, and the registry gate fails on a page that is rendered but not listed, or listed
   with a source but not rendered.
2. Write the source: `content/<url>.md` or `content/<url>/index.md` (front matter `title`,
   `description`; docs pages add `course: [1.1, 2.3]`, `deeper: ["Title | href"]`, `ydkjs: "Chapter | href"`),
   a course session as `content/learn/sessions/n-m-slug.md` with the eight H2s of the Super Coder
   template, or nothing when the page is generated from the compiler (`GENERATED` in registry.mamba and a
   generator in pages/ref.mamba).
3. `npm run build`, then `npm test`. A MambaScript block that is meant not to compile (a style guide's
   "# no", an elided body) is listed in `build/codeblock-allow.txt` with its file, fence line and reason.

## The gates (`npm test`)

| Gate | What it checks |
|---|---|
| build | the build itself: every registry page with a source renders; every mamba block compiles (file and line otherwise) |
| unit | the build's parsers and helpers: front matter, sections, the book parser, fence lines, the fragment cascade, diagnostics, the registry, slugs |
| registry | the registry both directions (missing pages are a warning; `--strict` fails), titles `{Title} · {Section} · MambaScript`, one H1, H2 ids, the right rail, the template's parts (docs blocks G11/G12, session H2 order and docs links both ways, book sections, example proof), the home numbers, sitemap, redirects, the active-content policy mirroring the CSP |
| links | every internal href/src resolves, every anchor exists on its target (including the compiler's `See` links and one anchor per diagnostic code), img alt, canonical; external URLs counted (fetched with `--external`) |
| codeblocks | every mamba block re-compiled with both parsers under `--strict` and compared to the build; fragments counted; allow-list entries used; parser parity (a mismatch is reported as a compiler bug); every JS block parses |
| runblocks | every `run=` block executes under Node and prints its `ok:` line; the runner's approved-source list |
| search | one index entry per rendered page with title, section, url, headings; MiniSearch answers known queries |
| coverage | docs/coverage.md's features map to registry docs pages (the Site column); quoted reference headings exist |
| ydkjs | every page citing You Don't Know JS carries the attribution line and the link, never its code |
| privacy | generated pages, search and compiled assets contain no private workspace details, deployment mappings or credential patterns |
| examples | each example repository's own `check.js` (every file, both parsers, identical output) re-run; internal inventories stay out of public descriptions |
| a11y | landmarks, skip link, one H1, no skipped heading levels, alt, button and input names, ARIA on tabs and trees, unique ids, focus style, reduced motion, token contrast ≥ 4.5:1 |
| ui | Chromium at 1440/834/390: HTTP 200, no horizontal overflow, no broken images, tap targets ≥ 44 px, ⌘K search by keyboard, the mobile menu with focus restored, the MambaScript/JavaScript tabs, the playground compiling and running in the browser, live stages, reduced motion, 404 and redirects. Without Chromium: a DOM-level check with jsdom, and it says so |

Warnings become failures under `--strict`; `MAMBA_SITE_SKIP=ui,examples` skips gates; `MAMBA_SITE_VERBOSE=1`
lists every failure.

## Design

The Super Coder course site's design system (typography, components, the ⌘K palette, the right rail, the
prev/next pager, reveal motion off under `prefers-reduced-motion`) with MambaScript's own palette: ink-dark
rooms, mamba green acting, gold highlighting, coral punctuating. Dark first, high contrast, no pure white,
self-hosted fonts, zero external network calls.

## Course and language outputs

`npm run build:strict` writes the complete authoring snapshot to `public/` and the language site to `language-dist/`. Use `npm run start:author` to test lessons in the authoring snapshot. Use `npm start` to check the language site. The language site sends old course links to the matching Code Come Up lesson. Verify the lessons at their destination before enabling those redirects.

### Checking the example applications

The site builds with its locked npm packages alone. The full integration suite also checks the five original applications. Set `MAMBA_EXAMPLES_ROOT` to the parent directory containing the example repositories when they live outside the default sibling layout. Run `npm run test:examples` to repeat that check after building.
