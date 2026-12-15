# The MambaScript test suite, documented

One page per area. Each explains, suite by suite, what the tests cover, what each assertion protects,
every skipped test with its sourced reason, and everything the 2.0 port dropped or rewrote and why.

## Pages

- [Language conformance](/docs/reference/tests/lang/) checks the 2.0 language rules under both parsers.
- [Legacy language](/docs/reference/tests/legacy-language/) follows the suites inherited from CoffeeScript Redux and explains which results changed in 2.0.
- [Legacy types and REPL](/docs/reference/tests/legacy-types-and-repl/) covers type checking and the interactive prompt.
- [Classic suites](/docs/reference/tests/classic/) covers the libraries, Node integration, keywords and compiler regressions.
- [Program collections](/docs/reference/tests/corpora/) follows complete examples from the course, books and agent skill.
- [Compiler checks](/docs/reference/tests/gates/) compares parser behavior, diagnostic messages, generated JavaScript, compatibility, coverage and speed.

## Totals (`npx jest --silent --json`, 2026-12-05, default parser)

| Area | Files | Tests | Pending | Page |
|---|---|---|---|---|
| Conformance (`tdd/lang`) | 26 | 859 | 1 | lang.md |
| Legacy language (`tdd/legacy`) | 22 | 315 | 21 | legacy-language.md |
| Legacy types and REPL | 3 | 298 | 14 | legacy-types-and-repl.md |
| Classic suites | 18 | 211 | 6 | classic.md |
| Corpora (course, ydkjs, book, skill) | 39 | 717 | 0 | corpora.md |
| Gates (parser, errors, golden) | 7 | 160 | 0 | gates.md |
| **Total** | **115** | **2560** | **42** | |

This run recorded 2,518 passing, 42 pending and zero failing tests. These are historical
counts. A newer compiler checkout can have different suites, results and skip reasons. Under
`MAMBA_PARSER=peg` one more is pending, 43: the PEG-only `generics` skip in the type walker. Many more
tests carry a parser guard (`if parser is 'fast'`) and show as passing; lang.md lists them.

To check your revision, use the compiler source repository with its development
dependencies installed. The npm package alone does not contain these tests.
Run `npx jest --silent --json --outputFile=jest-results.json` at the repository
root, choosing an unused filename. In the resulting file, count
`testResults[].assertionResults[]` by `status`.

## How to read these pages

**Order within a suite.** Every suite section follows the same order: **Covers** (the feature, named
as `docs/reference.md` and `docs/coverage.md` name it, with the test count), **the tests** (grouped;
each test name quoted, with what it asserts and what a user would see if it regressed), **Skipped**,
**Discarded or changed**. Where a test pins a MambaScript rule that differs from CoffeeScript or
JavaScript, the section says so and names the reference section.

**Sources.** A skip or discard reason is never paraphrased from memory. It is one of: the skip
comment in the file (quoted), the commit that introduced or changed the test (hash and message
quoted), a `todos.md` entry, or the CHANGELOG 2.0.0 Breaking/Changed sections. "Pre-existing" means
the skip was already in the 0.x or Redux file; `git show 7109876d^:<old path>` shows the original of
every legacy suite.

**"Today".** This means the date of the review on that page. The skipped body (or the program it
quotes) was re-run by hand with the committed compiler (`bin/mamba`, usually with `--strict` and with
`--parser peg`) while the page was written. That is how several skips were found to pass already and
several "Currently syntax error" comments were found to be stale. These verdicts are the actionable
part: each page ends with, or its skip table carries, an "un-skip?" answer.

**Pending versus guarded.** Jest's "pending" counts only `test.skip`/`it.skip`. A test that does part
of its work only under one parser (`if parser is 'fast'`, `return unless parser is 'fast'`) passes
and is not pending; those guards are inventoried in lang.md and gates.md, and every one is a recorded
PEG gap.

**"Differs from JavaScript".** In the corpora, a line starting `# differs from JavaScript:` marks
where a ported lesson asserts MambaScript behaviour instead of the source's. corpora.md quotes or
summarises every one; they are the raw material for the Hard Parts pages.

**What looks wrong.** Each page ends with (or flags inline) assertions that look like bugs, stale
comments and weak tests. They are findings, not fixes: these pages change no test.
