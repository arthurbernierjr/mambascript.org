# Units 9–12 verification ledger

Status: 19 full lessons in sessions reviewed for native MambaScript style on 2026-12-06. This review does not imply a new build or deployment.

## Scope

The lessons preserve the data-structure challenges, financial-model exercises, two funding routes, four capstone sprints, and final handoff. Application and test source is MambaScript 2.0. TypeScript appears only as a comparison; generated JavaScript and necessary runner bridges are identified as such.

## Evidence

- 85 MambaScript fences, including indented numbered-step fences, compile with strict type checking under both fast and PEG parsers; generated output is identical.
- All 19 standalone run checkpoints execute their assertions and print the expected ok line.
- The site Markdown parser confirms exactly eight required H2 headings per lesson, valid schedule titles, and no unresolved local links against the sitemap and course filenames.
- All lessons exceed the unchanged 2,400 rendered-word floor.
- Exact source tests exercise quest boundaries, queue order, 500 sliding-window oracle cases, and 400 profit oracle cases. Additional probes cover invalid quantities, Error subclass messages, delayed checkout association and duplicate events, synchronous duplicate-submit prevention, React effect cleanup return values, and real JWT verification of malformed subjects: 25 checks pass. Six additional native-style probes verify in-place mutations and intentional void results, empty rotation, RPN operation order and malformed-input rejection, and unique intersections.
- Current primary references were reviewed for Stripe fulfillment/webhook delivery, Anthropic model selection and token counting, Express proxy trust, SEC Regulation Crowdfunding, YC SAFE terms, Kickstarter fees, and the Indiegogo platform change. Links are placed beside the teaching claims.

## Native style review

- Reviewed all 85 MambaScript fences and their connected prose against the language style guide and Reading MambaScript. Punctuation and final-return simplifications were checked against compiled AST equivalence before manual restructuring.
- Examples use present and complain, whitespace calls, indentation objects, word operators, ordinary unbound arrows, implicit final values, and explicit early-exit guards. Compound negative guards use if not with grouping; unless is reserved for a single condition.
- React trees use named elements and properties rather than deeply nested calls. Effects start asynchronous helpers and return synchronous cleanup functions. Startup and error parsing use attempt, waitForIt, and onFail.
- Braces remain for destructuring, object arguments, shorthand objects, and arrays of object records. Parentheses remain where argument boundaries, chaining, zero-argument invocation, or precedence require them. Explicit void returns in timing callbacks, in-place mutators, and route mounting have an explanation.
- Lesson depth is retained: every lesson still exceeds 2,400 rendered words, with the same eight required sections and runnable checkpoint.

## Integration notes

- Unit 10 uses the Unit 4 webpack loader scaffold, extensionless local imports, and node with mambascript/register for the API. Unit 12 follows Unit 7's MambaScript Jest transform and explicit Playwright fixture bridge.
- The AI allowance is based on the provider's full-prompt count plus a stated margin and output ceiling. It is explicitly an estimate, not a hard dollar cap; reservations and actual usage are reconciled.
- Checkout event processing preserves retryability while the checkout session association is pending. An interrupted association requires the documented reconciliation step.
- Demo seeding is limited to two fictional accounts, requires an explicit flag, and belongs in an isolated demo database.
- Diagram text changes for the profit benchmark and AI budget were sent to the integrating author; shared diagrams.json was not modified by this task.

## Limits

No paid provider calls, live payments, real fundraising, database deployment, or full site build were performed for this unit review. Provider and database edges in the focused runtime probes use controlled substitutes; the lesson handoffs explicitly require sandbox integration, browser, concurrency, index, and recovery checks on the learner's own application.

## Lesson inventory

| Lesson | Rendered words | Checkpoint |
|---|---:|---|
| 9-1-ancient-runes.md | 3216 | passes |
| 9-2-trial-of-blades.md | 3555 | passes |
| 9-3-trial-of-wits.md | 4771 | passes |
| 9-4-trial-of-patience.md | 4927 | passes |
| 9-5-grand-architecture.md | 3038 | passes |
| 9-6-the-runesmith-s-forge.md | 3520 | passes |
| 10-1-barrier-magic.md | 3621 | passes |
| 10-2-sealed-gates.md | 3402 | passes |
| 10-3-binding-the-great-spirits.md | 3518 | passes |
| 10-4-warding-the-kingdom.md | 3448 | passes |
| 11-1-rallying-the-villagers.md | 4045 | passes |
| 11-2-the-noble-houses.md | 4360 | passes |
| 11-3-the-royal-court.md | 3911 | passes |
| 11-4-war-council.md | 4510 | passes |
| 12-1-sprint-1-foundation.md | 3603 | passes |
| 12-2-sprint-2-build.md | 3176 | passes |
| 12-3-sprint-3-harden.md | 3992 | passes |
| 12-4-sprint-4-polish.md | 3065 | passes |
| 12-5-coronation-day.md | 3108 | passes |

## Approved checklist audit, December 6, 2026

The approved MambaScript 2.0 QA checklist was applied to all 19 lessons, including indented
fences, inline syntax, project snippets and checkpoints. All 85 MambaScript fences compile
strictly under fast and PEG with identical JavaScript; all 19 checkpoints pass. Focused runtime
probes pass 31 checks, including 900 seeded algorithm comparisons, invalid inputs, mutation,
JWT boundaries, checkout association races and replay, and React duplicate-submit protection.
The metadata gate confirms eight required sections, no invalid local links and at least 2,400
rendered words per lesson (70,786 across the 19 lessons). No source was condensed.

| Source | Applicable rules and corrections | Evidence / status |
|---|---|---|
| 9-1 | Q04–Q14, Q20: named unused parameters, native modules/branches, typed algorithms | strict both; checkpoint; seeded search/window oracle — pass |
| 9-2 | Q07–Q09, Q13, Q17, Q20: typed mutation contracts and explicit library intersection alternative | strict both; checkpoint; empty rotation, in-place/void behavior, unique intersection — pass |
| 9-3 | Q10–Q14, Q20: native modules, typed search/benchmark helpers | strict both; checkpoint; seeded output comparisons — pass |
| 9-4 | Q10–Q20: has membership, native branch/error vocabulary, typed balance checks | strict both; checkpoint; RPN branch order, invalid expression and empty collection probes — pass |
| 9-5 | Q10, Q20, Q22: native module boundaries and assertion helper types | strict both; checkpoint — pass; application integrations remain learner checks |
| 9-6 | Q10, Q19–Q20: native modules/errors, explicit custom Error message initialization | strict both; checkpoint; boundary validators — pass |
| 10-1 | Q07–Q09, Q17: _.extend fresh copies and explicit shallow mutation explanation; local port consistency | strict both; checkpoint; effect cleanup probes — pass |
| 10-2 | Q10, Q18–Q20: native import/branch forms, meaningful absent-value guards | strict both; checkpoint; JWT issuer/audience/subject boundaries — pass |
| 10-3 | Q10, Q13, Q19–Q21: native module forms; preserved synchronous effect cleanup and separate async helpers | strict both; checkpoint; duplicate submit and cleanup mocks — pass |
| 10-4 | Q10, Q18–Q20: native source throughout payment handoff | strict both; checkpoint; session association race and duplicate event mocks — pass |
| 11-1 | Q10, Q20, Q23: native modules and fictional launch inputs | strict both; checkpoint — pass |
| 11-2 | Q10, Q14, Q20: typed ownership calculations and named action loop | strict both; checkpoint — pass |
| 11-3 | Q10, Q20: typed presale domain record and validated boundary | strict both; checkpoint — pass |
| 11-4 | Q07–Q08, Q10, Q14, Q20: typed ARR helpers, named filtered action loop, library collection operations | strict both; checkpoint — pass |
| 12-1 | Q07–Q08, Q10, Q20: native modules and library story transformations | strict both; checkpoint — pass |
| 12-2 | Q07–Q08, Q10, Q22: collection helpers and consistent learner-local API configuration | strict both; checkpoint — pass |
| 12-3 | Q07–Q08, Q10, Q19: native modules and preserved recovery/error semantics | strict both; checkpoint — pass; live services unverified |
| 12-4 | Q07–Q08, Q10, Q22: native collection selection and Unit 7 browser-test command | strict both; checkpoint — pass; full browser suite owned by integration |
| 12-5 | Q07–Q08, Q10, Q22: native collection predicates and complete launch command continuity | strict both; checkpoint — pass; deployment unverified |

Intentional exceptions: Unit 9 implements algorithms manually because those algorithms are the
lesson; the library alternative is shown where it fits. JavaScript tool configuration and emitted
JavaScript comparisons remain explicitly identified. Early exits, generator endings, event-handler
void returns and React cleanup returns preserve their required behavior. Parentheses remain for
zero-argument calls, precedence, callback and argument boundaries. External API field names keep
their required spelling. No paid API, payment provider, production database or deployment was used.
The focused substitutes establish local behavior, not provider integration or production readiness.
