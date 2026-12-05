---
title: Breaking changes
section: docs
tier: reference
description: Everything that changed between MambaScript 0.5.5 and 2.0 that can break an existing program or build, with the one-line fix for each.
---
# Breaking changes

MambaScript 2.0 is the "final form" release: sentence keywords, a type checker that speaks up, `waitForIt`,
zero runtime dependencies, a hand-written parser, and the 2026-12-05 language additions (destructuring
defaults, object rest and spread, numeric separators and BigInt, computed keys, labeled loops, generators,
tagged templates, ES-module output). Most 0.5.5 programs compile unchanged; the compiler's own
compatibility gate compiles the sister projects and the original 43-file `private-reference-api` on every build, and
the output for them is byte-identical to 0.5.5 unless a change is listed in `scripts/golden-allow.txt`.
This page is the list of what can break, taken from the CHANGELOG's Breaking and Changed sections, the
legacy test-suite triage, and the parser-update notes.

## Breaking

| Change | What breaks | Fix |
|---|---|---|
| New reserved words: `waitForIt`, `waitForAll`, `panic`, `attempt`, `onFail`, `regardless`, `otherwise`, `keepGoing`, `bail`, `consider`, `exists`, `orElse`, `aint`, `nothing`, `missing`, `has`, `grab`, `share`, `make` | a variable, parameter or property-shorthand named with one of them (`share = …`, `make = (x) ->`) is a syntax error (MS1106 for an assignment, MS1124 for a value) | rename it; `from` stays usable, it is only a keyword after `grab` |
| `complain` and `_` are built-ins, like `present` | nothing breaks, but a program that assigns its own `complain` or `_` keeps its value and gets no injection | none needed |
| Type warnings print (to stderr) | a build that captured stderr sees messages it never saw; 0.5.5 swallowed every type error (`has_errors` always returned false) | fix the annotation or the value; `--no-typecheck` or `MAMBA_TYPECHECK=off` silences, `--strict` makes them fatal |
| The `present` declaration is a real `var` statement | compact or minified output now contains `var present = console.log` | none needed |
| `MambaScript.parse` rethrows `TypeError` objects instead of bare strings | code that matched the thrown string must read `.message`, `.errors` and `.file` | `typeCheck: 'error'` is required for the throw at all |
| Property access after `super` is rejected (MS1117) | `super.method()` from 0.x CoffeeScript habits | `Parent::method.call this` |
| `tag"text"` is a tagged template, `` tag`text` `` is an error (MS1132) | a value glued to a string without a space used to be a syntax error; now it calls the value | leave the space for an ordinary call; backticks stay embedded JavaScript |
| `name: forEvery …` in statement position is a label | a line that used to build a one-member object and throw it away now labels the loop; as a value (the last line of a function) it stays an object, and `bail name` there is MS1131 | put a result line or `return` after a labeled loop that ends a function |
| A slice is not an assignment target (`a[1..2] = x`, MS1105) | 0.x accepted the splice assignment in one parser | `a.splice 1, 2, x...` |
| Spreads use `Array.from` | `[set...]`, `f map.values()...` now spread iterators (they gave `[]`); a spread of a sparse array keeps holes as `missing` | none needed unless you relied on the empty result |
| Range loops count in the direction of their bounds | `forEvery i in [10..0]` and `[a..b]` with `a > b` ran zero times; now they count down. A written `by 1` pins the count upwards (`[2..n] by 1` is empty when `n < 2`); a step with the wrong sign is empty instead of endless; a negative step over a list walks from the end | add `by 1` to a variable range that must only go up |
| The step of a loop is evaluated once | `by step()` ran the call every iteration | none needed |
| Bare output declares its temporaries | `--bare`, the jest transform and ES-module output emit `var a, b, cache$;` for top-level destructuring instead of leaking globals (a ReferenceError in strict code) | none needed |
| `regardless` runs, it does not return | the last expression of a `regardless` block used to override the `attempt` value | none needed |
| `mamba -p file.mamba` prints the compiled JavaScript | `-p` alone used to run the file | use `mamba file.mamba` to run |
| `-z/--svelte` is an alias of `--esm` | the old regex rewrite of CommonJS text is gone (kept only as `jsEsm` for compatibility) | use `--esm`, or `"type": "module"` in `package.json` |

```text
share = -> 'this would be a syntax error'
```
That line does not compile: `share` is reserved. The program below is its 2.0 shape.

```mamba
publish = -> 'renamed, and fine'
present publish()
```
It prints `renamed, and fine`.

## Changed

| Change | Effect |
|---|---|
| Zero runtime dependencies | escodegen 0.0.28, estraverse 1.3.2, source-map 0.1.11 and mambacodegen 0.1.1 are vendored under `vendor/` at the versions the 0.5.5 lockfile pinned, patched in-house; pegjs is a build tool under `tools/pegjs/`; lodash became the stdlib, nopt and kofu-optimist became `src/optparse.mamba`, StringScanner became `src/string-scanner.mamba`, colors became a `colourise` helper. `npm install mambascript` installs nothing else |
| `bin/mamba` is generated from `src/mamba.mamba` | the command is compiled MambaScript, not hand-edited JavaScript; `bin/mambascript` uses the in-repo option parser |
| `module.mamba` is a thin layer over `light-module.mamba` | the two entry points can no longer drift apart |
| The type scope and the reporter reset on every compile | `persistScope: yes` keeps the REPL's state; compiler helpers (`extends$`, `in$`) no longer leak between compilations |
| Root `decision.js` is regenerated | `require 'mambascript/decision'` always matches `lib/decision` |
| `engines.node` is `>=18` | Node 16 and older are not supported; the ES-module hook wants Node 22 or later for CommonJS files loaded through it |
| The hand-written parser is the default | parsing is about 150x faster; `--parser peg` and `MAMBA_PARSER=peg` select the old PEG.js parser for one release; `mambascript --tokens` prints the token stream |
| Error messages were rewritten | every diagnostic is `file:line:col  Kind  headline`, a code frame, a paragraph, a `Fix:` and a `See` link to a stable code (`MS1101`…); `mamba --json` prints them as JSON for editors. Tooling that parsed the old `required:/assignee:` type-error blocks must read the new shape |
| The `require` hook installs itself | loading the package registers `.mamba`; `register()` is a harmless no-op kept for existing code; `node -r mambascript index.js` for JavaScript entry points |
| `_` is the standard library | `var _ = require('mambascript/stdlib')` is inserted when a program uses `_`; `_.cloneDeep` and `_.once` are new; `each`, `find` and `last` tolerate `null`; `_.flatten`, `_.range`, `_.template` and `_.bind` were broken in the 0.x port and are fixed |

## Parser update: behaviour differences, all improvements

The default parser builds the same tree as the PEG parser with the same positions, so the type checker,
optimiser, compiler and source maps are unchanged. Where the two disagree, the new one is right:

- line numbers after a backslash-newline inside a string are correct (the preprocessor used to delete
  it, so every later line was one too low);
- `offset` and `toBasicObject().range` are offsets into the original file;
- an indented member chain with no call (`x = o` newline `.a` newline `.b`) keeps every access (the PEG
  grammar silently dropped all but the first);
- `super(...)` can be followed by accesses;
- `f (a)` with a space no longer crashes the parser;
- a trailing dot continues a member access on the next line (`floor.` newline `Eagerly`), as the PEG
  grammar always allowed; the fast parser used to reject it;
- keywords work as implicit object keys (`label for: 'email'`, `f if: 1`), and `make X` may be followed
  by an indented implicit object;
- syntax errors name the construct and the opener (`unclosed "(": the ( on line 2, column 11 is never
  closed`) with the same line:column and code frame as before.

## Removed

- `--minify` (esmangle), `--nodejs`, the `--svelte`/`--typed2cs` placeholders and the `--watch` stub of
  the `mambascript` command.
- The `coffeescript` package and the `--self` switch: `.coffee` files compile through MambaScript itself.
- Dead files: root `build.js`, root `mamba`, `msast.js`, `lib/esm.js`, `lib/module-esm.js`,
  `lib/processor-esm.js`, `lib/prodParser.js`, `lib/pegjs-mamba-plugin.js`, `bin/updateImports`,
  `utils/gulpfile.js`, `utils/gulp-mamba.js`, `utils/msast.*`, `utils/kocky.cr`, `examples/compiled/`, the
  Makefile bootstrap.
- Deprecated and gone in the next release: the PEG parser, `src/preprocessor.mamba` and `tools/pegjs/`.
  `src/grammar.pegjs` stays as the reference grammar.

## What the legacy test suites found

The 25 0.x suites (695 tests on the CoffeeScript-Redux `suite`/`test`/`eq` harness) were never picked up
by jest. They now run under `tdd/legacy/` behind a small adapter, under both parsers. The triage:

- `share` is a keyword, so a test variable was renamed;
- the REPL prompt is `mambaScript🐐>> `;
- `__COFFEE_VERSION__` is `__MAMBA_VERSION__`;
- the type suites ask for `typeCheck: 'error'`, because 2.0 only warns by default;
- nine 0.x type-checker rejections that 2.0 accepts are skipped and listed on
  [Unsupported features](/docs/reference/unsupported/#type-checker-gaps);
- the legacy REPL tests only passed because a `return` inside their `finally` swallowed the failures; they
  now test the REPL as it is (Ctrl-V multiline mode and `.history` were repaired along the way).

## Unchanged for existing projects

`require('mambascript').register()`, `{MambaView} = require 'mambascript'`,
`Decision = require 'mambascript/decision'` and `Decision(React).$` all work exactly as in 0.5.5. The
`class`, `extends`, `new`, `try`/`catch`/`finally`, `throw`, `switch`, `else`, `for`, `break`, `continue`,
`true`/`false`/`null`/`undefined`, `&&`/`||`/`!` and `==`/`!=` spellings remain accepted as synonyms of
the sentence words.

```mamba
class Greeter
  constructor: (@name) ->
  greet: -> "hello #{@name}"

for name in ['Ada', 'Bo']
  try
    present new Greeter(name).greet()
  catch err
    present err.message
```
It prints `hello Ada` and `hello Bo`: a 0.5.5 program, untouched.

## Migrating a 0.5.5 project, in order

1. Run `mamba -c` over the sources and rename anything the parser flags as a reserved word.
2. Read the type warnings that now print; fix them or decide on `--no-typecheck` per project.
3. Delete `register()` calls if you like (they are harmless), and `node -r mambascript` any JavaScript
   entry point that loads `.mamba` files.
4. Replace `--minify` with your bundler's minifier and `-z` with `--esm`.
5. Add `check.js` from the templates so every file compiles strictly under both parsers with identical
   JavaScript, and `mambascript/jest` to `package.json`.

See also [Unsupported features](/docs/reference/unsupported/) for the JavaScript forms the language
leaves out, and [Migrating from CoffeeScript](/docs/hard-parts/migrating-from-coffeescript/) for the
CoffeeScript 2 habits that do not carry over.
