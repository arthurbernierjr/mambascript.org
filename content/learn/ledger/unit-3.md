# Unit 3 learner-state and verification ledger

Status: complete lessons integrated into the session sources. The lessons teach MambaScript 2.0. Publication and the whole-site release checks are separate integration steps.

Each lesson contains the eight required H2 sections, a concrete artifact, learner exercises, side quests, a save point, docs references and teach-back prompts. Sessions 3.1–3.6 retain the foundational project sequence and exercises; sessions 3.7–3.19 extend that sequence with substantial language workshops and project-reference reading laboratories.

## Learner state

The input column states what the learner carries into the session. The artifact is student work to complete; verification of the included teaching examples does not claim that a learner has already completed that work.

| Session | Input state | Output artifact | Evidence to save |
|---|---|---|---|
| 3.1 Mana Basics | Unit 2 static page; a working compiler and playground | npc-dialogue.mamba: eight player variables, a reputation ladder, a class switch, three if expressions and nothing but interpolated strings | Branch boundaries, strict equality and absence checks |
| 3.2 Spell Crafting | Names, values, branches and NPC dialogue | spellbook.mamba: ten spells, a closure-based mana pool, and the first two query functions built on filter | Implicit returns, predicates and independent mana pools |
| 3.3 The Proving Grounds | Functions, callbacks, closures and the spellbook queries started in 3.2 | spellbook.mamba finished with all six queries and pushed to mamba-fundamentals, plus PROVING.md with your three worked answers | Six array queries; callback tracing; fixed loop captures |
| 3.4 Objects and Orcs | Array transformations and the completed spellbook | monster-manual.mamba: a Monster class, five subclasses, a three-phase Boss and a battle loop | Independent instances, inheritance, receiver behavior and battle rules |
| 3.5 Casting on the World | Blueprints, instances and the monster manual | quest-log.html + quest-log.mamba: a Quest class, a form that adds cards, event delegation on the list, a live counter and one-button Clear Completed | Required selectors, event delegation, render updates and reset behavior |
| 3.6 The Arena | DOM selection, events and the quest log | A browser game of your choice (Memory, Whack-a-Mole, Quiz, RPG Battle, or your own) in index.html + style.css + app.mamba (compiled to app.js), with a win, a lose, a restart, one real class, two event types, a README, and a live GitHub Pages URL | Guess/reset and tic-tac-toe win/reset browser interactions; learner game rubric |
| 3.7 Words Instead of Symbols | The arena project and the first six language sessions | gatekeeper.mamba: a rule engine with a truth table and explicit absence handling | Explicit absence versus false and zero; complete gate decisions |
| 3.8 Everything Is an Expression | Word operators and an explicit gatekeeper truth table | reward-board.mamba: expression-oriented rewards with checked branch coverage | Branch results including fallback and rejected input |
| 3.9 Comprehensions, Ranges and Slices | Expression-valued branches and the reward board | round-planner.mamba: selected rounds, batches and nonmutating previews | Inclusive/exclusive endpoints, filtering and nonmutating slices |
| 3.10 Blueprints and @ | Collections, ranges and the round planner | arena-actors.mamba: independently tested blueprints, inheritance and static factories | Instance state isolation, overrides and static factories |
| 3.11 Structs and Types | Blueprint contracts, methods and the actor model | typed-scoreboard.mamba: shape contracts plus runtime boundary validation | Typed shapes plus negative runtime boundary cases |
| 3.12 waitForIt | Typed records and runtime input validation | async-board.mamba: controlled promise flow, ordered results and explicit failures | Ordering, awaited values and caught rejection |
| 3.13 Scope and Closures | Promise flow and an explicit async failure policy | closure-lab.mamba: independent counters and captured menu actions | Independent counters and per-iteration captured values |
| 3.14 The @ Rules | Function scope, independent closures and captured actions | receiver-lab.mamba: detached methods, explicit receivers and bound callbacks | Detached ordinary methods versus bound callbacks |
| 3.15 Types and Coercion | Receiver rules and bound callbacks | score-input.mamba: explicit conversion and noncoercing comparisons | Empty text, numeric conversion, strict equality and invalid scores |
| 3.16 Generators and Iterators | Validated score input and explicit conversion | round-stream.mamba: lazy rounds, delegation and early cleanup | Lazy advancement, delegation and cleanup on early exit |
| 3.17 Modules | Lazy iteration, generator cleanup and round streams | arena-modules: separate rules and interface modules with a checked entry point | Factory isolation plus real CommonJS and ESM source loading |
| 3.18 Reading Your Compiled JavaScript | Separate modules and a verified module entry point | compiled-reading.md plus source/output fixtures with annotated helper behavior | Same fixture and options under both parsers; emitted behavior |
| 3.19 Regular Expressions | Source/output comparisons and compiler parity fixtures | command-parser.mamba: readable patterns, escaped interpolation and adversarial cases | Anchors, captured fields, escaped interpolation and rejected commands |

## Completed checks

- All 333 Mamba fenced examples compile with strict type checking under both the fast and PEG parsers, with identical emitted JavaScript for matching options. This includes indented fences and reference examples.
- All 38 runnable checkpoints produce their required `ok:` marker; asynchronous checkpoints are awaited.
- All nine live HTML/Mamba stages execute in a DOM harness and Chromium. The guessing-game guess/reset flow and tic-tac-toe win/reset flow were exercised in Chromium. The intentionally broken-selector stage catches and displays its expected diagnostic.
- The two-file module exercise executes through both the CommonJS register hook and the ES module loader; each prints `ok: module-loader`.
- All 66 frontmatter docs references and 115 explicit internal Markdown links resolve in the page registry.
- Every lesson exceeds the 2,400 prose-word floor, excluding frontmatter and fenced code. No reduced floor is declared.
- Exactly eight required H2 headings per lesson. No JavaScript, JSX or TypeScript fenced examples remain, including indented fences. Generated JavaScript semantics are discussed explicitly as compiled output.
- Privacy review excludes personal paths, private provenance and operational deployment details from the lessons. No old diagram dependencies remain.

## Per-lesson teaching checks

Counts below are included source examples and executable checkpoints, not completed student submissions.

| Session | Prose words | Strict dual-parser examples | Runnable checkpoints | Live stages |
|---|---:|---:|---:|---:|
| 3.1 | 3544 | 6 | 5 | 0 |
| 3.2 | 3972 | 7 | 6 | 0 |
| 3.3 | 5021 | 8 | 6 | 0 |
| 3.4 | 3043 | 8 | 6 | 0 |
| 3.5 | 3679 | 5 | 0 | 5 |
| 3.6 | 4566 | 6 | 1 | 4 |
| 3.7 | 3068 | 26 | 1 | 0 |
| 3.8 | 3456 | 17 | 2 | 0 |
| 3.9 | 3446 | 28 | 1 | 0 |
| 3.10 | 3207 | 26 | 1 | 0 |
| 3.11 | 3434 | 11 | 1 | 0 |
| 3.12 | 3268 | 19 | 1 | 0 |
| 3.13 | 3816 | 32 | 1 | 0 |
| 3.14 | 4028 | 31 | 1 | 0 |
| 3.15 | 4095 | 27 | 1 | 0 |
| 3.16 | 3291 | 19 | 1 | 0 |
| 3.17 | 3693 | 15 | 1 | 0 |
| 3.18 | 3823 | 16 | 1 | 0 |
| 3.19 | 3549 | 26 | 1 | 0 |

## Native MambaScript review

The Unit 3 examples use `present` and `complain`, whitespace calls, indented records, ordinary `->` callbacks unless receiver capture is required, and implicit final results. Early returns remain for guards; intentional void-return counterexamples and generator cleanup/collection examples explain their purpose. Grouping stays where nested arguments, chaining, arithmetic precedence, destructuring or computed keys require it. The lessons distinguish MambaScript source words from runtime output spellings and keep `.mamba` authoring separate from generated `.js` files. Both-parser compilation, runnable checkpoints and all nine Chromium stages were rechecked after this review.

## Integration boundary

The site integration must regenerate course backreferences and run the complete registry, course, link, browser and privacy gates. This ledger records lesson-level checks; it does not replace those release gates.

## Adversarial version 2 audit — December 6, 2026

This audit supersedes the earlier native-style approval. The governing source is the compiler repository's `docs/MAMBASCRIPT-2.0-QA-CHECKLIST.md` (Q01–Q25). Scope is all 19 Unit 3 lesson sources, all Mamba fences including indented panels, connected prose, exercises and module/browser commands. No public site build was run by the Unit 3 author.

### Findings and corrections

| Lesson | Rules and concrete corrections |
|---|---|
| 3.1 | Q10/Q14/Q20: typed foundational values and numerical/text functions; named printing actions and a value-selecting conditional; existence prose uses `exists`. Deliberate hoisting/coercion observations remain. |
| 3.2 | Q06–Q09/Q20: explains compiled `_` module binding versus REPL `stdlib`; adds a typed Hero helper checkpoint with zero power, empty filter/reduce and maximum tie assertions. Ordinary roster queries use pluck/filter/reduce/max. Native array algorithms remain specifically to teach callback results, mutation and missing reducer seeds. |
| 3.3 | Q04/Q07–Q09/Q10/Q20/Q22: replaces repeated `_` destructuring bindings with `unusedFirst`/`unusedSecond` and teaches direct indexing. Replaces deep-copy workaround with cloneDeep for plain records; replaces spellbook transformations with typed Spell contracts and library helpers. Tests empty lists, no matches, zero-cost spells, tie policy and count equivalence. Manual frequency algorithm remains with its library alternative. |
| 3.4 | Q07/Q14/Q20: inventory formatting uses _.map; charge announcements use a typed named function and forEvery. Native map is retained in the receiver experiment. Quest prose requests forEvery. |
| 3.5 | Q06/Q07/Q20/Q21: DOM field extraction uses pluck, quest queries use find/filter, and multi-step DOM actions use forEvery. Fixes script filenames to generated .js; provides an explicit esbuild browser-bundling command and explains that `_` is not a browser global. Quest creation/completion verified in Chromium. |
| 3.6 | Q07/Q08/Q14/Q18/Q20/Q21: multi-step render loops use forEvery; query and tally operations use find/map/reduce; nullish mark fallback uses orElse. Manual Fisher–Yates retained because the shipped runtime has no shuffle helper; sortBy/isEqual validate multiset preservation including duplicate cards and empty input. |
| 3.7 | Q07/Q10/Q14: explains preferred isnt and equivalent aint; content equality uses isEqual; every/some use library helpers. Filtered printing uses a named function. Corrects the falsy list to include BigInt zero. |
| 3.8 | Q10/Q14/Q20: native forEvery/otherwise vocabulary and typed expression functions; min uses an actual criterion callback. New native-control checkpoint tests both conditional values and actions plus included/excluded/empty filtered-loop input, with deliberate void results. |
| 3.9 | Q07/Q08/Q14/Q20: named printing functions, typed ranges, seeded reducer totals, reject for unpaid data and flatten for nested collections. Comprehensions and slice mutation remain because they are the lesson's subject; helper alternatives and recursive flatten semantics are explicit. |
| 3.10 | Q10/Q20: make/@ vocabulary and useful constructor, field and method types. Shape/Circle/Rect uses typed fields with forwarding constructors because of the narrowly reproduced checker limitation below. |
| 3.11 | Q07/Q20: typed summary uses reject/pluck/reduce with an explicit zero; instructions extend types beyond public APIs. Runtime validation remains separate from annotations. |
| 3.12 | Q04/Q07/Q10/Q19/Q20: unusedResolve replaces both `_` executor bindings; make replaces new; forEvery replaces older comprehensions; generic payload helpers have typed timer arguments, and summaries use seeded library reductions. Specialized Promise APIs remain for their actual distinct semantics. |
| 3.13 | Q07/Q10/Q16/Q20: ordinary transformations use _.map and numerical functions are typed. Shared-binding/capture loops remain deliberate scope experiments. |
| 3.14 | Q07/Q10/Q16/Q20: @ is the source receiver spelling; numeric map/sort and order aggregation use helpers and useful types. Native callback APIs remain in the receiver-context experiments, with their purpose explained. |
| 3.15 | Q07/Q09/Q18/Q20: compact/some/every/isEqual replace equivalent data workarounds; includes 0n in falsy inputs. Heterogeneous boundary inputs remain unannotated until validation; no Any annotation or disabled strict checking added. Native includes NaN demonstrates its distinct equality behavior. |
| 3.16 | Q10/Q13/Q19/Q20: forEvery and @ replace compatibility spellings; counts/timer arguments and concrete sequence inputs are typed. Iterator return/throw names, explicit generator returns and lazy loops are intentional protocol/behavior examples. |
| 3.17 | Q07/Q10/Q18/Q20: seeded statistics reducer has an explicit empty-mean result; numerical module APIs are typed; absence checks use exists/orElse. Explicit CommonJS module.exports inspection remains labeled target-specific. Real companion modules and both documented loaders were executed. |
| 3.18 | Q07/Q10/Q14/Q20/Q22: order report uses reject and a named filtered printing action; prose explains its actual emitted library call, not the obsolete accumulator. Native call-boundary/chaining examples remain specifically for parsing/output study. |
| 3.19 | Q04/Q07/Q10/Q20: wholeMatch replaces the `_` replace callback binding; finite regex matches transform through map/filter/reduce; parsing and escaping text parameters are typed; invalid and unmatched commands remain asserted. |

### Verification and interpretation

- **333/333 fences:** strict `typeCheck: 'error'`, `bare: true`, `optimise: true` under fast and PEG; emitted JavaScript identical for each pair.
- **38/38 runnable checkpoints:** required ok markers and embedded assertions pass; asynchronous checkpoints awaited. New cases test conditional branches, filtered actions, empty/duplicate/falsy data, count equivalence and last-on-tie maximum selection.
- **9/9 live stages:** DOM harness and headless Chromium pass. Chromium uses the site's actual `liveScript` renderer and shipped stdlib bundle. Exercised quest add/complete, guessing-game guess/reset, and tic-tac-toe win/reset. This is not a claim that every possible gameplay sequence or viewport was covered.
- **324 non-live panels attempted under each parser:** 318 execute directly in an isolated Node VM. Six module panels require companion files. Panels 3, 7 and 10 of 3.17 additionally execute with real compiled companions under both parsers. Panel 15 executes through both exact documented source-loading commands: `node -r mambascript/register main.mamba` and `node --import mambascript/esm.js main.mamba`.
- **Two architecture fragments are compile-verified only:** 3.17 panels 11–12 contain labeled portions of several files and require the learner's assembled router/models/helpers or Express project. They are not presented here as standalone runtime-tested programs. Panel 10's dynamic-import function is defined but not invoked; loading a chart is not claimed as tested.
- **Token/AST guard:** zero compatibility-keyword findings and zero authored bindings of `_`, `present` or `complain`, including destructuring, parameters, loops and error bindings. Generated output and external property names are distinguished from source tokens.
- **Runtime boundaries:** helper signatures and results were checked against the shipped runtime. `_.max` with a callback selects the last tied maximum; countBy uses ordinary object buckets, so lesson keys stay in a validated domain vocabulary. No unsupported shuffle helper remains. cloneDeep claims are limited to the tested nested plain records.
- **Content:** all lessons retain eight required H2 sections and exceed the 2,400 prose-word minimum; whitespace checks pass. Whole-site rendered responsive, privacy, link and coverage gates remain root integration work.

Executing a panel that only defines functions verifies loading, not all future calls. The inventory below explicitly distinguishes such panels, observational runs, assertion checkpoints and live stages. Intentional failures caught within a panel remain instructional successes; unexpected uncaught failures are not accepted.

### Narrow constructor-checker limitation

Both parsers reject this minimal source with strict checking:

```text
blueprint Shape
  constructor: (@name :: String) ->
blueprint Circle inheritsFrom Shape
  constructor: (@radius :: Number) ->
    super "circle"
```

Exact diagnostic headline: `<input>:4:16  TypeError  expected (Number) -> Any, but this value is (String) -> Void` (MS2001). The highlighted location is the child constructor parameter. This is recorded as a checker limitation, not a claim that forwarding a string to the parent is a runtime error. The lesson keeps typed `name`, `radius`, `w` and `h` fields and unannotated forwarding-constructor parameters for this example. Strict checking stays enabled. The resulting Shape/Circle/Rect example executes under both parsers and prints the described areas. No compiler implementation was changed in this task.

### Example inventory

Numbers count Mamba fences within the named lesson. Source lines are the opening fence. Every row has strict fast/PEG byte parity; the last column records execution evidence, not a promise about uncalled paths.

| Lesson | Panel | Source line | Execution evidence |
|---|---:|---:|---|
| 3.1 | 1 | 78 | Checkpoint assertions + marker, both parsers |
| 3.1 | 2 | 107 | Checkpoint assertions + marker, both parsers |
| 3.1 | 3 | 130 | Checkpoint assertions + marker, both parsers |
| 3.1 | 4 | 160 | Checkpoint assertions + marker, both parsers |
| 3.1 | 5 | 239 | Observational execution, both parsers |
| 3.1 | 6 | 261 | Checkpoint assertions + marker, both parsers |
| 3.2 | 1 | 74 | Checkpoint assertions + marker, both parsers |
| 3.2 | 2 | 116 | Checkpoint assertions + marker, both parsers |
| 3.2 | 3 | 154 | Checkpoint assertions + marker, both parsers |
| 3.2 | 4 | 211 | Checkpoint assertions + marker, both parsers |
| 3.2 | 5 | 247 | Checkpoint assertions + marker, both parsers |
| 3.2 | 6 | 270 | Definitions/statements execute; uncalled paths not tested |
| 3.2 | 7 | 293 | Checkpoint assertions + marker, both parsers |
| 3.3 | 1 | 46 | Checkpoint assertions + marker, both parsers |
| 3.3 | 2 | 95 | Checkpoint assertions + marker, both parsers |
| 3.3 | 3 | 137 | Checkpoint assertions + marker, both parsers |
| 3.3 | 4 | 186 | Checkpoint assertions + marker, both parsers |
| 3.3 | 5 | 262 | Definitions/statements execute; uncalled paths not tested |
| 3.3 | 6 | 285 | Definitions/statements execute; uncalled paths not tested |
| 3.3 | 7 | 302 | Checkpoint assertions + marker, both parsers |
| 3.3 | 8 | 373 | Checkpoint assertions + marker, both parsers |
| 3.4 | 1 | 67 | Checkpoint assertions + marker, both parsers |
| 3.4 | 2 | 100 | Checkpoint assertions + marker, both parsers |
| 3.4 | 3 | 142 | Checkpoint assertions + marker, both parsers |
| 3.4 | 4 | 183 | Checkpoint assertions + marker, both parsers |
| 3.4 | 5 | 284 | Observational execution, both parsers |
| 3.4 | 6 | 305 | Checkpoint assertions + marker, both parsers |
| 3.4 | 7 | 322 | Definitions/statements execute; uncalled paths not tested |
| 3.4 | 8 | 349 | Checkpoint assertions + marker, both parsers |
| 3.5 | 1 | 123 | Live stage: DOM + Chromium |
| 3.5 | 2 | 164 | Live stage: DOM + Chromium |
| 3.5 | 3 | 228 | Live stage: DOM + Chromium |
| 3.5 | 4 | 284 | Live stage: DOM + Chromium |
| 3.5 | 5 | 363 | Live stage: DOM + Chromium |
| 3.6 | 1 | 55 | Definitions/statements execute; uncalled paths not tested |
| 3.6 | 2 | 110 | Live stage: DOM + Chromium |
| 3.6 | 3 | 199 | Live stage: DOM + Chromium |
| 3.6 | 4 | 319 | Live stage: DOM + Chromium |
| 3.6 | 5 | 401 | Checkpoint assertions + marker, both parsers |
| 3.6 | 6 | 483 | Live stage: DOM + Chromium |
| 3.7 | 1 | 69 | Observational execution, both parsers |
| 3.7 | 2 | 78 | Observational execution, both parsers |
| 3.7 | 3 | 88 | Observational execution, both parsers |
| 3.7 | 4 | 100 | Observational execution, both parsers |
| 3.7 | 5 | 111 | Observational execution, both parsers |
| 3.7 | 6 | 136 | Observational execution, both parsers |
| 3.7 | 7 | 149 | Observational execution, both parsers |
| 3.7 | 8 | 186 | Observational execution, both parsers |
| 3.7 | 9 | 194 | Observational execution, both parsers |
| 3.7 | 10 | 202 | Observational execution, both parsers |
| 3.7 | 11 | 213 | Observational execution, both parsers |
| 3.7 | 12 | 224 | Observational execution, both parsers |
| 3.7 | 13 | 247 | Observational execution, both parsers |
| 3.7 | 14 | 259 | Observational execution, both parsers |
| 3.7 | 15 | 269 | Observational execution, both parsers |
| 3.7 | 16 | 278 | Observational execution, both parsers |
| 3.7 | 17 | 312 | Observational execution, both parsers |
| 3.7 | 18 | 319 | Observational execution, both parsers |
| 3.7 | 19 | 329 | Observational execution, both parsers |
| 3.7 | 20 | 339 | Observational execution, both parsers |
| 3.7 | 21 | 349 | Observational execution, both parsers |
| 3.7 | 22 | 371 | Observational execution, both parsers |
| 3.7 | 23 | 380 | Observational execution, both parsers |
| 3.7 | 24 | 389 | Observational execution, both parsers |
| 3.7 | 25 | 399 | Observational execution, both parsers |
| 3.7 | 26 | 410 | Checkpoint assertions + marker, both parsers |
| 3.8 | 1 | 54 | Observational execution, both parsers |
| 3.8 | 2 | 77 | Observational execution, both parsers |
| 3.8 | 3 | 94 | Observational execution, both parsers |
| 3.8 | 4 | 107 | Observational execution, both parsers |
| 3.8 | 5 | 123 | Observational execution, both parsers |
| 3.8 | 6 | 175 | Checkpoint assertions + marker, both parsers |
| 3.8 | 7 | 207 | Observational execution, both parsers |
| 3.8 | 8 | 269 | Observational execution, both parsers |
| 3.8 | 9 | 284 | Observational execution, both parsers |
| 3.8 | 10 | 293 | Observational execution, both parsers |
| 3.8 | 11 | 303 | Observational execution, both parsers |
| 3.8 | 12 | 311 | Observational execution, both parsers |
| 3.8 | 13 | 337 | Observational execution, both parsers |
| 3.8 | 14 | 352 | Observational execution, both parsers |
| 3.8 | 15 | 365 | Observational execution, both parsers |
| 3.8 | 16 | 376 | Observational execution, both parsers |
| 3.8 | 17 | 393 | Checkpoint assertions + marker, both parsers |
| 3.9 | 1 | 55 | Observational execution, both parsers |
| 3.9 | 2 | 63 | Observational execution, both parsers |
| 3.9 | 3 | 69 | Observational execution, both parsers |
| 3.9 | 4 | 76 | Observational execution, both parsers |
| 3.9 | 5 | 83 | Observational execution, both parsers |
| 3.9 | 6 | 107 | Observational execution, both parsers |
| 3.9 | 7 | 117 | Observational execution, both parsers |
| 3.9 | 8 | 125 | Observational execution, both parsers |
| 3.9 | 9 | 134 | Observational execution, both parsers |
| 3.9 | 10 | 176 | Observational execution, both parsers |
| 3.9 | 11 | 193 | Observational execution, both parsers |
| 3.9 | 12 | 203 | Observational execution, both parsers |
| 3.9 | 13 | 214 | Observational execution, both parsers |
| 3.9 | 14 | 225 | Observational execution, both parsers |
| 3.9 | 15 | 248 | Observational execution, both parsers |
| 3.9 | 16 | 261 | Observational execution, both parsers |
| 3.9 | 17 | 272 | Observational execution, both parsers |
| 3.9 | 18 | 295 | Observational execution, both parsers |
| 3.9 | 19 | 338 | Observational execution, both parsers |
| 3.9 | 20 | 353 | Observational execution, both parsers |
| 3.9 | 21 | 365 | Observational execution, both parsers |
| 3.9 | 22 | 373 | Observational execution, both parsers |
| 3.9 | 23 | 385 | Observational execution, both parsers |
| 3.9 | 24 | 400 | Observational execution, both parsers |
| 3.9 | 25 | 413 | Observational execution, both parsers |
| 3.9 | 26 | 428 | Observational execution, both parsers |
| 3.9 | 27 | 438 | Observational execution, both parsers |
| 3.9 | 28 | 455 | Checkpoint assertions + marker, both parsers |
| 3.10 | 1 | 58 | Observational execution, both parsers |
| 3.10 | 2 | 74 | Observational execution, both parsers |
| 3.10 | 3 | 86 | Observational execution, both parsers |
| 3.10 | 4 | 103 | Observational execution, both parsers |
| 3.10 | 5 | 118 | Observational execution, both parsers |
| 3.10 | 6 | 151 | Observational execution, both parsers |
| 3.10 | 7 | 168 | Observational execution, both parsers |
| 3.10 | 8 | 181 | Observational execution, both parsers |
| 3.10 | 9 | 223 | Observational execution, both parsers |
| 3.10 | 10 | 238 | Observational execution, both parsers |
| 3.10 | 11 | 255 | Observational execution, both parsers |
| 3.10 | 12 | 274 | Observational execution, both parsers |
| 3.10 | 13 | 301 | Observational execution, both parsers |
| 3.10 | 14 | 332 | Observational execution, both parsers |
| 3.10 | 15 | 347 | Observational execution, both parsers |
| 3.10 | 16 | 400 | Observational execution, both parsers |
| 3.10 | 17 | 417 | Observational execution, both parsers |
| 3.10 | 18 | 431 | Observational execution, both parsers |
| 3.10 | 19 | 444 | Observational execution, both parsers |
| 3.10 | 20 | 456 | Observational execution, both parsers |
| 3.10 | 21 | 466 | Observational execution, both parsers |
| 3.10 | 22 | 486 | Observational execution, both parsers |
| 3.10 | 23 | 504 | Observational execution, both parsers |
| 3.10 | 24 | 516 | Observational execution, both parsers |
| 3.10 | 25 | 527 | Observational execution, both parsers |
| 3.10 | 26 | 544 | Checkpoint assertions + marker, both parsers |
| 3.11 | 1 | 64 | Observational execution, both parsers |
| 3.11 | 2 | 72 | Observational execution, both parsers |
| 3.11 | 3 | 80 | Observational execution, both parsers |
| 3.11 | 4 | 94 | Observational execution, both parsers |
| 3.11 | 5 | 107 | Observational execution, both parsers |
| 3.11 | 6 | 162 | Observational execution, both parsers |
| 3.11 | 7 | 208 | Observational execution, both parsers |
| 3.11 | 8 | 228 | Observational execution, both parsers |
| 3.11 | 9 | 240 | Observational execution, both parsers |
| 3.11 | 10 | 261 | Observational execution, both parsers |
| 3.11 | 11 | 362 | Checkpoint assertions + marker, both parsers |
| 3.12 | 1 | 54 | Observational execution, both parsers |
| 3.12 | 2 | 62 | Observational execution, both parsers |
| 3.12 | 3 | 76 | Observational execution, both parsers |
| 3.12 | 4 | 93 | Observational execution, both parsers |
| 3.12 | 5 | 109 | Observational execution, both parsers |
| 3.12 | 6 | 146 | Observational execution, both parsers |
| 3.12 | 7 | 158 | Observational execution, both parsers |
| 3.12 | 8 | 167 | Observational execution, both parsers |
| 3.12 | 9 | 184 | Observational execution, both parsers |
| 3.12 | 10 | 220 | Observational execution, both parsers |
| 3.12 | 11 | 233 | Observational execution, both parsers |
| 3.12 | 12 | 247 | Observational execution, both parsers |
| 3.12 | 13 | 266 | Observational execution, both parsers |
| 3.12 | 14 | 287 | Observational execution, both parsers |
| 3.12 | 15 | 321 | Observational execution, both parsers |
| 3.12 | 16 | 357 | Observational execution, both parsers |
| 3.12 | 17 | 377 | Observational execution, both parsers |
| 3.12 | 18 | 405 | Observational execution, both parsers |
| 3.12 | 19 | 426 | Checkpoint assertions + marker, both parsers |
| 3.13 | 1 | 52 | Observational execution, both parsers |
| 3.13 | 2 | 66 | Observational execution, both parsers |
| 3.13 | 3 | 77 | Observational execution, both parsers |
| 3.13 | 4 | 93 | Observational execution, both parsers |
| 3.13 | 5 | 113 | Observational execution, both parsers |
| 3.13 | 6 | 140 | Observational execution, both parsers |
| 3.13 | 7 | 152 | Observational execution, both parsers |
| 3.13 | 8 | 162 | Observational execution, both parsers |
| 3.13 | 9 | 176 | Observational execution, both parsers |
| 3.13 | 10 | 187 | Observational execution, both parsers |
| 3.13 | 11 | 211 | Observational execution, both parsers |
| 3.13 | 12 | 227 | Observational execution, both parsers |
| 3.13 | 13 | 237 | Observational execution, both parsers |
| 3.13 | 14 | 251 | Observational execution, both parsers |
| 3.13 | 15 | 263 | Observational execution, both parsers |
| 3.13 | 16 | 301 | Observational execution, both parsers |
| 3.13 | 17 | 309 | Observational execution, both parsers |
| 3.13 | 18 | 317 | Observational execution, both parsers |
| 3.13 | 19 | 327 | Observational execution, both parsers |
| 3.13 | 20 | 340 | Observational execution, both parsers |
| 3.13 | 21 | 365 | Observational execution, both parsers |
| 3.13 | 22 | 374 | Observational execution, both parsers |
| 3.13 | 23 | 387 | Observational execution, both parsers |
| 3.13 | 24 | 401 | Observational execution, both parsers |
| 3.13 | 25 | 447 | Observational execution, both parsers |
| 3.13 | 26 | 466 | Observational execution, both parsers |
| 3.13 | 27 | 483 | Observational execution, both parsers |
| 3.13 | 28 | 498 | Observational execution, both parsers |
| 3.13 | 29 | 507 | Observational execution, both parsers |
| 3.13 | 30 | 533 | Observational execution, both parsers |
| 3.13 | 31 | 553 | Observational execution, both parsers |
| 3.13 | 32 | 567 | Checkpoint assertions + marker, both parsers |
| 3.14 | 1 | 55 | Observational execution, both parsers |
| 3.14 | 2 | 70 | Observational execution, both parsers |
| 3.14 | 3 | 83 | Observational execution, both parsers |
| 3.14 | 4 | 99 | Observational execution, both parsers |
| 3.14 | 5 | 117 | Observational execution, both parsers |
| 3.14 | 6 | 146 | Observational execution, both parsers |
| 3.14 | 7 | 161 | Observational execution, both parsers |
| 3.14 | 8 | 174 | Observational execution, both parsers |
| 3.14 | 9 | 193 | Observational execution, both parsers |
| 3.14 | 10 | 211 | Observational execution, both parsers |
| 3.14 | 11 | 229 | Observational execution, both parsers |
| 3.14 | 12 | 280 | Observational execution, both parsers |
| 3.14 | 13 | 297 | Observational execution, both parsers |
| 3.14 | 14 | 311 | Observational execution, both parsers |
| 3.14 | 15 | 324 | Observational execution, both parsers |
| 3.14 | 16 | 336 | Observational execution, both parsers |
| 3.14 | 17 | 346 | Observational execution, both parsers |
| 3.14 | 18 | 366 | Observational execution, both parsers |
| 3.14 | 19 | 384 | Observational execution, both parsers |
| 3.14 | 20 | 396 | Observational execution, both parsers |
| 3.14 | 21 | 407 | Observational execution, both parsers |
| 3.14 | 22 | 446 | Observational execution, both parsers |
| 3.14 | 23 | 453 | Observational execution, both parsers |
| 3.14 | 24 | 461 | Observational execution, both parsers |
| 3.14 | 25 | 473 | Observational execution, both parsers |
| 3.14 | 26 | 487 | Observational execution, both parsers |
| 3.14 | 27 | 514 | Observational execution, both parsers |
| 3.14 | 28 | 523 | Observational execution, both parsers |
| 3.14 | 29 | 534 | Observational execution, both parsers |
| 3.14 | 30 | 546 | Observational execution, both parsers |
| 3.14 | 31 | 566 | Checkpoint assertions + marker, both parsers |
| 3.15 | 1 | 54 | Observational execution, both parsers |
| 3.15 | 2 | 64 | Observational execution, both parsers |
| 3.15 | 3 | 75 | Observational execution, both parsers |
| 3.15 | 4 | 86 | Observational execution, both parsers |
| 3.15 | 5 | 96 | Observational execution, both parsers |
| 3.15 | 6 | 143 | Observational execution, both parsers |
| 3.15 | 7 | 169 | Observational execution, both parsers |
| 3.15 | 8 | 218 | Observational execution, both parsers |
| 3.15 | 9 | 224 | Observational execution, both parsers |
| 3.15 | 10 | 231 | Observational execution, both parsers |
| 3.15 | 11 | 240 | Observational execution, both parsers |
| 3.15 | 12 | 250 | Observational execution, both parsers |
| 3.15 | 13 | 276 | Observational execution, both parsers |
| 3.15 | 14 | 284 | Observational execution, both parsers |
| 3.15 | 15 | 295 | Observational execution, both parsers |
| 3.15 | 16 | 306 | Observational execution, both parsers |
| 3.15 | 17 | 317 | Observational execution, both parsers |
| 3.15 | 18 | 347 | Observational execution, both parsers |
| 3.15 | 19 | 352 | Observational execution, both parsers |
| 3.15 | 20 | 364 | Observational execution, both parsers |
| 3.15 | 21 | 371 | Observational execution, both parsers |
| 3.15 | 22 | 388 | Observational execution, both parsers |
| 3.15 | 23 | 409 | Observational execution, both parsers |
| 3.15 | 24 | 419 | Observational execution, both parsers |
| 3.15 | 25 | 430 | Observational execution, both parsers |
| 3.15 | 26 | 440 | Observational execution, both parsers |
| 3.15 | 27 | 452 | Checkpoint assertions + marker, both parsers |
| 3.16 | 1 | 54 | Observational execution, both parsers |
| 3.16 | 2 | 71 | Observational execution, both parsers |
| 3.16 | 3 | 84 | Observational execution, both parsers |
| 3.16 | 4 | 106 | Observational execution, both parsers |
| 3.16 | 5 | 119 | Observational execution, both parsers |
| 3.16 | 6 | 155 | Observational execution, both parsers |
| 3.16 | 7 | 178 | Observational execution, both parsers |
| 3.16 | 8 | 212 | Observational execution, both parsers |
| 3.16 | 9 | 233 | Observational execution, both parsers |
| 3.16 | 10 | 297 | Observational execution, both parsers |
| 3.16 | 11 | 318 | Observational execution, both parsers |
| 3.16 | 12 | 330 | Observational execution, both parsers |
| 3.16 | 13 | 342 | Observational execution, both parsers |
| 3.16 | 14 | 356 | Observational execution, both parsers |
| 3.16 | 15 | 369 | Observational execution, both parsers |
| 3.16 | 16 | 395 | Observational execution, both parsers |
| 3.16 | 17 | 418 | Observational execution, both parsers |
| 3.16 | 18 | 434 | Observational execution, both parsers |
| 3.16 | 19 | 458 | Checkpoint assertions + marker, both parsers |
| 3.17 | 1 | 60 | Definitions/statements execute; uncalled paths not tested |
| 3.17 | 2 | 67 | Definitions/statements execute; uncalled paths not tested |
| 3.17 | 3 | 75 | Companion modules execute, both parsers |
| 3.17 | 4 | 89 | Observational execution, both parsers |
| 3.17 | 5 | 100 | Observational execution, both parsers |
| 3.17 | 6 | 115 | Observational execution, both parsers |
| 3.17 | 7 | 151 | Companion modules execute, both parsers |
| 3.17 | 8 | 190 | Observational execution, both parsers |
| 3.17 | 9 | 210 | Definitions/statements execute; uncalled paths not tested |
| 3.17 | 10 | 219 | Companion modules execute, both parsers; dynamic import not called |
| 3.17 | 11 | 230 | Compile only: labeled multi-file architecture fragment |
| 3.17 | 12 | 244 | Compile only: labeled multi-file architecture fragment |
| 3.17 | 13 | 341 | Checkpoint assertions + marker, both parsers |
| 3.17 | 14 | 362 | Definitions/statements execute; uncalled paths not tested |
| 3.17 | 15 | 369 | Real CJS register + ESM source loaders |
| 3.18 | 1 | 55 | Observational execution, both parsers |
| 3.18 | 2 | 66 | Observational execution, both parsers |
| 3.18 | 3 | 77 | Observational execution, both parsers |
| 3.18 | 4 | 87 | Observational execution, both parsers |
| 3.18 | 5 | 98 | Observational execution, both parsers |
| 3.18 | 6 | 227 | Observational execution, both parsers |
| 3.18 | 7 | 240 | Observational execution, both parsers |
| 3.18 | 8 | 250 | Observational execution, both parsers |
| 3.18 | 9 | 260 | Observational execution, both parsers |
| 3.18 | 10 | 271 | Observational execution, both parsers |
| 3.18 | 11 | 294 | Observational execution, both parsers |
| 3.18 | 12 | 308 | Observational execution, both parsers |
| 3.18 | 13 | 319 | Observational execution, both parsers |
| 3.18 | 14 | 335 | Observational execution, both parsers |
| 3.18 | 15 | 347 | Observational execution, both parsers |
| 3.18 | 16 | 364 | Checkpoint assertions + marker, both parsers |
| 3.19 | 1 | 57 | Observational execution, both parsers |
| 3.19 | 2 | 72 | Observational execution, both parsers |
| 3.19 | 3 | 83 | Observational execution, both parsers |
| 3.19 | 4 | 93 | Observational execution, both parsers |
| 3.19 | 5 | 112 | Observational execution, both parsers |
| 3.19 | 6 | 151 | Observational execution, both parsers |
| 3.19 | 7 | 163 | Observational execution, both parsers |
| 3.19 | 8 | 216 | Observational execution, both parsers |
| 3.19 | 9 | 232 | Observational execution, both parsers |
| 3.19 | 10 | 242 | Observational execution, both parsers |
| 3.19 | 11 | 255 | Observational execution, both parsers |
| 3.19 | 12 | 268 | Observational execution, both parsers |
| 3.19 | 13 | 281 | Observational execution, both parsers |
| 3.19 | 14 | 290 | Observational execution, both parsers |
| 3.19 | 15 | 299 | Observational execution, both parsers |
| 3.19 | 16 | 311 | Observational execution, both parsers |
| 3.19 | 17 | 336 | Observational execution, both parsers |
| 3.19 | 18 | 343 | Observational execution, both parsers |
| 3.19 | 19 | 352 | Observational execution, both parsers |
| 3.19 | 20 | 363 | Observational execution, both parsers |
| 3.19 | 21 | 373 | Observational execution, both parsers |
| 3.19 | 22 | 388 | Observational execution, both parsers |
| 3.19 | 23 | 398 | Observational execution, both parsers |
| 3.19 | 24 | 408 | Observational execution, both parsers |
| 3.19 | 25 | 418 | Observational execution, both parsers |
| 3.19 | 26 | 434 | Checkpoint assertions + marker, both parsers |
