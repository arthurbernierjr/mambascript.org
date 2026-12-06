# mambascript.org — Sitemap & User Stories (the registry)

If a page is not in this document it must not exist; if it is here it must exist. The build reads
this file: every listed URL must be produced, every produced page must be listed, and the registry
gate fails otherwise. Pages are identified by ID; sources are the files whose content the page
reproduces (nothing on a page may come from anywhere else, except `content/` files whose front
matter says `editorial: true`).

## Principles (the owner's, 2026-12-05)

One site, one project. Borrow and expand, never shrink: the Super Coder course is the base and the
voice; You Don't Know JS depth and the Smooth MambaScript and coffeescript.org quirks are added in
that voice. The docs assume no JavaScript, link to course sessions and are linked back. Three tiers:
Language Basics, The Hard Parts, Fancy Stuff. Readability is the selling point. Licensing: YDKJS is
cited and linked only (CC BY-NC-ND 4.0); Smooth MambaScript is adapted with attribution (CC-BY 3.0);
coffeescript.org's reference is adapted with attribution (MIT); the course, the examples and the
compiler docs are the owner's.

## Top navigation

Start Here · Learn · Docs (Basics / Hard Parts / Fancy Stuff / Reference) · Book · Examples ·
Ecosystem · Prompts · Benchmarks · Resources

## Global acceptance criteria (every page)

- G1 The URL is exactly as listed, served as `<url>index.html`, HTTP 200 (the 404 page: 404).
- G2 `<title>` is "{Title} · {Section} · MambaScript" (home: "MambaScript — code that reads like a sentence").
- G3 One H1 = Title; H2/H3 ids; a right-rail "On this page".
- G4 Every MambaScript code block compiles with `--strict` under both parsers; every `run=` block
  prints `ok:`; blocks marked `fragment` are counted and compile with the fragment wrapper.
- G5 Every docs page shows the compiled JavaScript next to each MambaScript example (the compiler
  runs in the build; the playground runs it in the browser).
- G6 No dead links: internal links resolve to listed pages or anchors; external links return 200/301.
- G7 Responsive at 1440 / 834 / 390; no horizontal scroll; tap targets ≥ 44 px.
- G8 Accessibility: landmarks, skip link, visible focus, contrast ≥ 4.5:1, reduced motion honoured,
  keyboard-operable search, menu, tabs and gates.
- G9 In `search-index.json` with title, section, url, headings.
- G10 A page that cites You Don't Know JS carries the attribution line and links the chapter; it
  never reproduces its text or code.
- G11 Docs pages carry "In the course" (sessions) and "Go deeper" (YDKJS chapter, MDN, book chapter)
  blocks; course sessions carry "Docs" links; both directions are checked by the registry gate.
- G12 Fancy-tier pages carry a "Readable alternative" box with the plain form and the exact
  `# fancy:` comment the agent skill writes.

## Page templates

- T-HOME (1): hero with the lede from the story (two sentences and a link), the one-program proof
  (prompts/why-mambascript excerpt), the three tiers, Start Here, the course, the book, the examples.
- T-DOC: the three-tier docs page: plain-English summary (no JS assumed) · "If you already know
  JavaScript" aside · syntax · examples (MambaScript + compiled JS, runnable) · "Where it breaks" ·
  "In the course" · "Go deeper" · (Fancy) "Readable alternative".
- T-REF: a reference table page (keywords, operators, errors, CLI, API, reserved words, style guide,
  vs TypeScript, coverage matrix).
- T-SESSION: a course session (the Super Coder template: eight fixed H2s, `say` lines, side quests,
  checkpoints, terminals, save points).
- T-BOOK: a book chapter: prose, runnable code, exercises with a solutions toggle.
- T-EXAMPLE: a curated public description of an example application: its purpose, experience, and learning links.
  Operational repository documentation is never imported into public example pages.
- T-PLAIN: any other markdown page.

## Pages by section

### Global (7)
| ID | URL | Template | Source |
|---|---|---|---|
| HOME | / | T-HOME | content/home.md (editorial) + content/story/index.md lede |
| START | /start/ | T-PLAIN | content/start.md: install, first program, the three ways to learn (course, docs, book) |
| STORY | /story/ | T-PLAIN | content/story/index.md (the owner's words, in full) |
| RESOURCES | /resources/ | T-PLAIN | content/resources.md: YDKJS, coffeescript.org, MDN, Eloquent JavaScript, Smooth CoffeeScript, with attributions |
| SEARCH | /search/ | T-PLAIN | the ⌘K palette's full page |
| CREDITS | /credits/ | T-PLAIN | content/credits.md: CoffeeScript Redux (Michael Ficarra), Jeff Nelson, Kyle Simpson, E. Hoigaard, Marijn Haverbeke, the sisters |
| NOT-FOUND | /404.html | T-PLAIN | content/404.md |

### Learn (67 now; 80 after the Unit 3 additions)
| ID | URL | Template | Source |
|---|---|---|---|
| LEARN | /learn/ | T-PLAIN | content/learn/PLAN.md (the PRD and session map until the sessions exist, then the path page) |
| LEARN-n.m | /learn/n-m-slug/ | T-SESSION | content/learn/sessions/n-m-slug.md (66, written next round; the registry lists them from content/learn/PLAN.md's table) |

### Docs: landing pages (4)
| ID | URL | Template | Source |
|---|---|---|---|
| D-INDEX | /docs/ | T-PLAIN | content/docs/index.md |
| D-BASICS | /docs/basics/ | T-PLAIN | content/docs/basics/index.md |
| D-HARD | /docs/hard-parts/ | T-PLAIN | content/docs/hard-parts/index.md |
| D-FANCY | /docs/fancy/ | T-PLAIN | content/docs/fancy/index.md |

### Docs: Language Basics (31)
| ID | URL | Template | Source (compiler repo unless noted) |
|---|---|---|---|
| B-START | /docs/basics/start-here/ | T-DOC | content/docs/basics/start-here.md |
| B-VALUES | /docs/basics/values-and-types/ | T-DOC | docs/reference.md "Values" |
| B-NUMBERS | /docs/basics/numbers/ | T-DOC | "Numbers" |
| B-STRINGS | /docs/basics/strings/ | T-DOC | "Strings, ranges and regular expressions" (strings and interpolation part) |
| B-BOOLEANS | /docs/basics/booleans/ | T-DOC | "Values" (yes/no/on/off), tdd/lang/numbers-and-booleans |
| B-VARIABLES | /docs/basics/variables-and-assignment/ | T-DOC | "Program structure", tdd/lang/assignment |
| B-WORDS | /docs/basics/words-instead-of-symbols/ | T-DOC | README keyword table, "Operators" |
| B-COMPARISONS | /docs/basics/comparisons/ | T-DOC | "Operators" (is/isnt, chained) |
| B-IF | /docs/basics/if-unless-otherwise/ | T-DOC | "Conditionals"; "`if` / `then` / `otherwise` (`else`)"; "`unless` → `if (!…)`" |
| B-CONSIDER | /docs/basics/consider-when/ | T-DOC | "`consider` → `switch`" |
| B-FOREVERY | /docs/basics/forevery/ | T-DOC | "Loops" (in/of/from); "`forEvery … in` → `for` over an array"; "`forEvery … of` → `for … in` over keys"; "`when` as a loop filter" |
| B-WHILE | /docs/basics/while-until-loop/ | T-DOC | "Loops"; "`until` → `while (!…)`, `loop` → `while (true)`"; "`keepGoing` → `continue`, `bail` → `break`" |
| B-RANGES | /docs/basics/ranges/ | T-DOC | "`by` → step", "Strings, ranges and regular expressions" |
| B-ARRAYS | /docs/basics/arrays-and-slicing/ | T-DOC | tdd/lang/objects-and-arrays, slices |
| B-OBJECTS | /docs/basics/objects/ | T-DOC | tdd/lang/objects-and-arrays |
| B-FUNCTIONS | /docs/basics/functions-and-defaults/ | T-DOC | tdd/lang/functions |
| B-REST-SPREAD | /docs/basics/rest-and-spread/ | T-DOC | "Object rest and spread", splats |
| B-DESTRUCTURING | /docs/basics/destructuring/ | T-DOC | "Destructuring defaults" |
| B-COMMENTS | /docs/basics/comments/ | T-DOC | "Comments, embedded JavaScript and macros" (comments part) |
| B-INDENTATION | /docs/basics/indentation/ | T-DOC | "Indentation and lines" |
| B-BLUEPRINTS | /docs/basics/blueprints/ | T-DOC | "`blueprint` → `class`", "`@` → `this`"; "`make` → `new`" |
| B-INHERITS | /docs/basics/inheritsfrom-and-super/ | T-DOC | "`inheritsFrom` → `extends`, `super`" |
| B-TYPES | /docs/basics/structs-and-types/ | T-DOC | "Types" (Grammar); "`implements`, `struct`"; "Grammar"; "Modes" |
| B-ERRORS | /docs/basics/attempt-onfail/ | T-DOC | "Errors"; "`attempt` / `onFail` / `regardless` → `try` / `catch` / `finally`"; "`panic` → `throw`" |
| B-WAITFORIT | /docs/basics/waitforit/ | T-DOC | "Async"; "`waitForIt` → `await`"; "`waitForAll` → `await Promise.all`" |
| B-MODULES | /docs/basics/modules/ | T-DOC | "Modules"; "`module` → namespace" |
| B-PRESENT | /docs/basics/present-and-complain/ | T-DOC | "Output"; "`present` → `console.log`, `complain` → `console.warn`" |
| B-STDLIB | /docs/basics/standard-library/ | T-DOC | "Standard library" |
| B-MAMBAVIEW | /docs/basics/mambaview/ | T-DOC | "MambaView" |
| B-CLI | /docs/basics/command-line/ | T-DOC | "Command line"; "`mamba`"; "`mambascript`" |
| B-TEMPLATES | /docs/basics/project-templates/ | T-DOC | create-mamba-app README |

### Docs: The Hard Parts (20)
| ID | URL | Template | Source |
|---|---|---|---|
| H-SCOPE | /docs/hard-parts/scope-and-closures/ | T-DOC | tdd/lang/scope, tdd/ydkjs/scope-closures; YDKJS Scope & Closures (cited) |
| H-THIS | /docs/hard-parts/this/ | T-DOC | tdd/ydkjs/this-objects; YDKJS this & Object Prototypes (cited) |
| H-PROTOTYPES | /docs/hard-parts/prototypes/ | T-DOC | "`@` → `this`", `::`; YDKJS (cited) |
| H-COERCION | /docs/hard-parts/types-and-coercion/ | T-DOC | tdd/ydkjs/types-grammar, tdd/course/javascript-equality-coercion-gotchas; YDKJS Types & Grammar (cited) |
| H-NUMBERS | /docs/hard-parts/numbers-and-precision/ | T-DOC | tdd/lang/numbers-and-booleans, course numbers-math |
| H-ASYNC | /docs/hard-parts/asynchrony/ | T-DOC | tdd/lang/async, tdd/ydkjs/async; YDKJS Async & Performance (cited) |
| H-ITERATORS | /docs/hard-parts/iterators-and-generators/ | T-DOC | "Generators" |
| H-ERRORS | /docs/hard-parts/error-handling-design/ | T-DOC | tdd/lang/exceptions, book 05 |
| H-MODULES | /docs/hard-parts/modules-in-depth/ | T-DOC | "Modules", esm loader |
| H-TYPES | /docs/hard-parts/types-in-depth/ | T-DOC | "Types", tdd/lang/types |
| H-PATTERNS | /docs/hard-parts/design-patterns/ | T-DOC | the course's 23 GoF pattern pages, in MambaScript |
| H-DSA | /docs/hard-parts/data-structures-and-algorithms/ | T-DOC | tdd/course (algorithms-*) |
| H-REGEX | /docs/hard-parts/regular-expressions/ | T-DOC | tdd/lang/strings, course regex |
| H-EXPRESSIONS | /docs/hard-parts/everything-is-an-expression/ | T-DOC | tdd/lang/control-flow |
| H-COMPILED | /docs/hard-parts/reading-the-compiled-javascript/ | T-DOC | prompts/why-mambascript, tdd/golden |
| H-TESTING | /docs/hard-parts/testing-with-jest/ | T-DOC | jest.js, mamba-cookout/tdd |
| H-PERF | /docs/hard-parts/performance-and-big-o/ | T-DOC | course algorithms, docs/perf.md |
| H-MIGRATE-JS | /docs/hard-parts/migrating-from-javascript/ | T-DOC | the AUTHORING table, `# differs from JavaScript` lines from tdd/course and tdd/ydkjs |
| H-MIGRATE-CS | /docs/hard-parts/migrating-from-coffeescript/ | T-DOC | legacy suite notes, coffeescript.org (cited) |
| H-MIGRATE-TS | /docs/hard-parts/migrating-from-typescript/ | T-DOC | docs/vs-typescript.md |

### Docs: Fancy Stuff (22)
| ID | URL | Template | Source |
|---|---|---|---|
| F-POSTFIX | /docs/fancy/postfix-forms/ | T-DOC | tdd/lang/control-flow |
| F-IMPLICIT | /docs/fancy/implicit-calls/ | T-DOC | tdd/lang/functions, "Indentation and lines" |
| F-SOAKS | /docs/fancy/soak-chains/ | T-DOC | "Existence"; "`x?`, `x exists`"; "`a ? b`, `a orElse b` → existential default"; "`a?.b`, `a?[i]`, `a?()` → soak"; "`a ?= b` → assign when null" |
| F-COMPREHENSIONS | /docs/fancy/comprehensions/ | T-DOC | "Comprehensions" |
| F-SLICES | /docs/fancy/slices/ | T-DOC | tdd/lang/comprehensions-ranges-slices |
| F-CHAINED | /docs/fancy/chained-comparisons/ | T-DOC | tdd/lang/operators |
| F-DO | /docs/fancy/do/ | T-DOC | "`do` → call immediately" |
| F-YIELD | /docs/fancy/yield-expressions/ | T-DOC | "Generators" |
| F-TAGGED | /docs/fancy/tagged-templates/ | T-DOC | "Tagged templates" |
| F-COMPUTED | /docs/fancy/computed-keys/ | T-DOC | "Computed keys" |
| F-LABELS | /docs/fancy/labeled-loops/ | T-DOC | "Labeled loops" |
| F-BACKTICKS | /docs/fancy/embedded-javascript/ | T-DOC | "Comments, embedded JavaScript and macros" |
| F-HEREGEX | /docs/fancy/heregex/ | T-DOC | "Strings, ranges and regular expressions" |
| F-MACROS | /docs/fancy/macros/ | T-DOC | "Comments, embedded JavaScript and macros" |
| F-BODIES | /docs/fancy/blueprint-bodies/ | T-DOC | tdd/lang/classes |
| F-PROTO | /docs/fancy/prototype-patching/ | T-DOC | "`@` → `this`" (`::`) |
| F-SEQ | /docs/fancy/sequences/ | T-DOC | "Indentation and lines" (`;`) |
| F-CONSIDER | /docs/fancy/consider-without-subject/ | T-DOC | "`consider`" |
| F-WHEN-LIST | /docs/fancy/when-lists/ | T-DOC | "`consider`" (when a, b then) |
| F-GENERICS | /docs/fancy/generics-at-call-sites/ | T-DOC | "Types" |
| F-HARDCODE | /docs/fancy/mambaview-hardcode/ | T-DOC | "MambaView" |
| F-DECISION | /docs/fancy/decision/ | T-DOC | "Decision" |

### Docs: Reference (23)
| ID | URL | Template | Source |
|---|---|---|---|
| R-INDEX | /docs/reference/ | T-REF | docs/reference.md (whole, as the long page) |
| R-KEYWORDS | /docs/reference/keywords/ | T-REF | src/syntax-tables.mamba (generated) |
| R-OPERATORS | /docs/reference/operators/ | T-REF | "Operators" + precedence from tables |
| R-ERRORS | /docs/reference/errors/ | T-REF | "Error messages" + lib/diagnostics CATALOGUE (anchors #msNNNN; the compiler's `See` links land here) |
| R-CLI | /docs/reference/cli/ | T-REF | "Command line" |
| R-API | /docs/reference/api/ | T-REF | "API", "Parsers" |
| R-ENV | /docs/reference/environment/ | T-REF | "Environment variables" |
| R-RESERVED | /docs/reference/reserved-words/ | T-REF | "Reserved words" |
| R-UNSUPPORTED | /docs/reference/unsupported/ | T-REF | todos.md roadmap + legacy triage (getters, #private, decorators, let/const output, ==) |
| R-BREAKING | /docs/reference/breaking-changes/ | T-REF | CHANGELOG "Breaking" |
| R-STYLE | /docs/reference/style-guide/ | T-REF | content/docs/reference/style-guide.md |
| R-VS-TS | /docs/reference/vs-typescript/ | T-REF | docs/vs-typescript.md |
| R-COVERAGE | /docs/reference/coverage/ | T-REF | docs/coverage.md extended with the site's pages and sessions (the gate) |
| R-FEATURES | /docs/reference/features/ | T-REF | docs/features.md (the 100 distinctive features, Explanation & Demonstration) |
| R-VS-CS | /docs/reference/vs-coffeescript/ | T-REF | docs/vs-coffeescript.md (every syntax quirk against CoffeeScript 2 and 0.5) |
| R-VS-ICED | /docs/reference/vs-iced-coffeescript/ | T-REF | docs/vs-iced-coffeescript.md |
| R-TESTS | /docs/reference/tests/ | T-REF | docs/tests/README.md (what every test suite proves) |
| R-TESTS-LEGACY | /docs/reference/tests/legacy-language/ | T-REF | docs/tests/legacy-language.md |
| R-TESTS-LEGACY-TYPES | /docs/reference/tests/legacy-types-and-repl/ | T-REF | docs/tests/legacy-types-and-repl.md |
| R-TESTS-CLASSIC | /docs/reference/tests/classic/ | T-REF | docs/tests/classic.md |
| R-TESTS-LANG | /docs/reference/tests/lang/ | T-REF | docs/tests/lang.md |
| R-TESTS-CORPORA | /docs/reference/tests/corpora/ | T-REF | docs/tests/corpora.md |
| R-TESTS-GATES | /docs/reference/tests/gates/ | T-REF | docs/tests/gates.md |

### Book: Smooth MambaScript (16)
| ID | URL | Template | Source |
|---|---|---|---|
| BOOK | /book/ | T-PLAIN | book/readme.md |
| BOOK-nn | /book/nn-slug/ | T-BOOK | book/src/nn-*.mamba (00 Foreword … 10 Modularity, A1–A4), each with its expected output and a solutions toggle |

### Examples (7)
| ID | URL | Template | Source |
|---|---|---|---|
| EX | /examples/ | T-PLAIN | the list |
| EX-CAFE | /examples/mambascript-cafe/ | T-EXAMPLE | content/examples/mambascript-cafe.md |
| EX-COOKOUT | /examples/cookout-api/ | T-EXAMPLE | content/examples/cookout-api.md |
| EX-KINGCHRISSY | /examples/kingchrissy/ | T-EXAMPLE | content/examples/kingchrissy.md |
| EX-ELEVEN28 | /examples/eleven28/ | T-EXAMPLE | content/examples/eleven28.md |
| EX-DEVONIE | /examples/devonie/ | T-EXAMPLE | content/examples/devonie.md |
| EX-PLAYGROUND | /examples/playground/ | T-PLAIN | the in-browser compiler (src/browser.mamba bundled), diagnostics from --json |

### Ecosystem (10)
| ID | URL | Template | Source |
|---|---|---|---|
| ECO | /ecosystem/ | T-PLAIN | the list |
| ECO-COMPILER | /ecosystem/compiler/ | T-PLAIN | README.md |
| ECO-CREATE | /ecosystem/create-mamba-app/ | T-PLAIN | content/ecosystem/create-mamba-app.md |
| ECO-LOADER | /ecosystem/bundlers/ | T-PLAIN | content/ecosystem/bundlers.md |
| ECO-JEST | /ecosystem/jest/ | T-PLAIN | jest.js, README "Using with Node and Jest" |
| ECO-EDITORS | /ecosystem/editors/ | T-PLAIN | content/ecosystem/editors.md |
| ECO-MAMBAVIEW | /ecosystem/mambaview/ | T-PLAIN | "MambaView" |
| ECO-DECISION | /ecosystem/decision/ | T-PLAIN | "Decision" |
| ECO-STDLIB | /ecosystem/stdlib/ | T-PLAIN | "Standard library" |
| ECO-KOFU | /ecosystem/kofujs/ | T-PLAIN | content/ecosystem/kofujs.md (the specification; "coming") |

### Prompts (10)
| ID | URL | Template | Source |
|---|---|---|---|
| PR | /prompts/ | T-PLAIN | content/prompts/index.md |
| PR-* (8) | /prompts/<slug>/ | T-PLAIN | content/prompts/<slug>/index.md |
| PR-WHY | /prompts/why-mambascript/ | T-PLAIN | content/prompts/why-mambascript/index.md |

### Benchmarks (2)
| ID | URL | Template | Source |
|---|---|---|---|
| BENCH | /benchmarks/ | T-PLAIN | docs/perf.md |
| BENCH-TS | /benchmarks/vs-typescript/ | T-PLAIN | docs/vs-typescript.md "Speed" + bench-ts output |

## Counts
Global 7 · Learn 67 (80) · Docs landing 4 · Basics 31 · Hard Parts 20 · Fancy 22 · Reference 13 · Book 16 · Examples 7 · Ecosystem 10 · Prompts 10 · Benchmarks 2 · **Total 232**.

## Gates (ported from the course site's build and extended)
registry contract both directions · links · every code block compiles `--strict` under both parsers ·
`run=` blocks print `ok:` · example outputs match the repos · search index · UI at 390/834/1440 ·
accessibility · coverage matrix · YDKJS attribution on citing pages · Examples "how it was built"
steps re-run against the repos.
