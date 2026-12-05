---
title: Migrating from CoffeeScript
section: docs
tier: hard-parts
description: What a CoffeeScript 1 or 2 program keeps when it becomes MambaScript, what it must change (the renamed keywords, the stricter lines, the forms that are gone), and what changed between MambaScript 0.5 and 2.0, each with a runnable before and after.
sessions: [3.1, 3.4, 9.6]
go-deeper: ["coffeescript.org: Language reference — https://coffeescript.org/#language", "coffeescript.org: Breaking changes from CoffeeScript 1 — https://coffeescript.org/#breaking-changes", "MDN: Strict mode — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode", "Book: 02 Basic MambaScript"]
---
# Migrating from CoffeeScript

MambaScript began as a fork of CoffeeScript Redux, Michael Ficarra's rewrite of the CoffeeScript compiler, and it still reads like CoffeeScript at a glance: indentation for blocks, `->` for functions, `@` for `this`, `?` for existence, ranges, slices, comprehensions, heredocs. The resemblance is historical, and the owner's rule for 2.0 is that MambaScript is not a CoffeeScript superset: it renamed the control-flow and class keywords to sentences, tightened the rules for what a line may do, dropped a few forms that read badly, and grew a type checker and a module system of its own. This page is the migration in three parts: what carries over unchanged, what you must rewrite (with the compiler's message for each), and what moved between MambaScript 0.5 and 2.0. The CoffeeScript facts are adapted from the language reference at coffeescript.org (MIT licence) and checked against the 2.0 compiler; the legacy-suite notes come from the compiler's CHANGELOG, where the 695 tests of the 0.x CoffeeScript-Redux suites were triaged when they were brought back under jest.

> **If you already know JavaScript:** this page assumes CoffeeScript, not JavaScript; the JavaScript-side account of every construct is on [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/). The one JavaScript fact that matters here is that both CoffeeScript 1 and MambaScript emit ES5 with `var`, prototype-chained classes and no strict mode, while CoffeeScript 2 emits ES2015 (`class`, arrow functions, `let`-free but `async`-capable); a MambaScript program behaves like a CoffeeScript 1 program at run time.

## Syntax

The renamed keywords. The CoffeeScript spelling in the left column still compiles in every case marked "accepted", so a CoffeeScript 1 file is very often a MambaScript file already; the right column is what the [style guide](/docs/reference/style-guide/) asks for.

| CoffeeScript | MambaScript | The old spelling |
|---|---|---|
| `class` / `extends` / `new` | `blueprint` / `inheritsFrom` / `make` | accepted |
| `try` / `catch` / `finally` / `throw` | `attempt` / `onFail` / `regardless` / `panic` | accepted (`throw 'x'` keeps throwing the bare string) |
| `switch` / `when` / `else` | `consider` / `when` / `otherwise` | accepted |
| `if` / `else` | `if` / `otherwise` | accepted |
| `for x in xs`, `for k, v of o`, `for own k of o`, `for x from it` | `forEvery x in xs`, `forEvery k, v of o`, `forEvery own k of o`, `forEvery x from it` | accepted |
| `break` / `continue` | `bail` / `keepGoing` | accepted |
| `await` (CoffeeScript 2) | `waitForIt` (no `async` marker; `waitForAll` for `Promise.all`) | **not accepted**: `await` is a plain name |
| `import` / `export` (CoffeeScript 2) | `grab` / `share` | **not accepted** (MS1124) |
| `null` / `undefined` | `nothing` / `missing` | accepted |
| `instanceof`, `delete` | `areYouA`, `thanos` | accepted |
| `a ? b` (existential default) | `a ? b` or `a orElse b` | accepted |
| `a?` | `a?` or `a exists` | accepted |
| `'k' of o` | `'k' of o` or `o has 'k'` | accepted |
| `&&`, `\|\|`, `!`, `==`, `!=` | `and`, `or`, `not`, `is`, `isnt` (also `also`, `aint`) | accepted; `===` is an error |
| `{...a}` (CoffeeScript 2) | `{a...}` (the dots go after, as in `f xs...`) | **not accepted** (MS1128) |
| `yield*` | `yield from` | **not accepted** |
| `a // b`, `a %% b` | `Math.floor a / b`, `((a % b) + b) % b` | **not accepted** (see "Where it breaks") |
| `a[1..2] = x` (splice assignment) | `a.splice 1, 2, x...` | **not accepted** (MS1105) |
| `while c when g` | `while c` with `keepGoing unless g` in the body | **not accepted** |
| `console.log` | `present` (`complain` for `console.warn`) | accepted |

Reserved in 2.0, so a variable, parameter or property-shorthand named with one of these must be renamed: `waitForIt`, `waitForAll`, `panic`, `attempt`, `onFail`, `regardless`, `otherwise`, `keepGoing`, `bail`, `consider`, `exists`, `orElse`, `aint`, `nothing`, `missing`, `has`, `grab`, `share`, `make`. `from` stays usable; it is only a keyword after `grab` and in a `from` loop.

## Examples

```mamba
# a CoffeeScript class, untouched, and its MambaScript twin: both compile to the same JavaScript
class Hero
  constructor: (@name, @hp = 10) ->
  hit: (n) ->
    @hp -= n
    throw new Error("#{@name} has fallen") if @hp <= 0
    this

blueprint Knight inheritsFrom Hero
  constructor: (name) ->
    super name, 20
  hit: (n) ->
    attempt
      super n
    onFail e
      present "caught: #{e.message}"
      this

k = make Knight 'Bran'
k.hit(15).hit 10
present k.hp, k areYouA Hero, k instanceof Hero
```
Prints `caught: Bran has fallen` and then `-5 true true`. `class`, `throw new Error`, `instanceof` and `blueprint`, `panic`, `areYouA` compile to the same JavaScript, so a file can be moved a keyword at a time.

```mamba
# the keyword table, one program: every renamed word next to the CoffeeScript word it replaces
load = (id) ->
  consider id
    when 1 then {name: 'tea', stock: 0}
    when 2 then nothing
    otherwise panic "no item #{id}"

forEvery id in [1, 2, 3]
  item = attempt
    load id
  onFail e
    {name: e.message, stock: missing}
  regardless
    present "looked up #{id}"
  keepGoing unless item?
  bail if item.stock is missing
  present item.name, item.stock ? 'unknown', item has 'stock'
present (x for x in [1, 2, 3] when x isnt 2)
```
Prints `looked up 1`, `tea 0 true`, `looked up 2`, `looked up 3` and `[ 1, 3 ]`. Read it with the CoffeeScript words in your head (`switch`, `else`, `try`, `catch`, `finally`, `continue`, `break`, `null`, `undefined`) and nothing else changes: `attempt` is a value, `regardless` only runs, and the comprehension is exactly CoffeeScript's.

```mamba
# what carried over, in one program: the CoffeeScript you already write
config = {port: 3000}
port = config.port ? 8080
host = config.host ? 'localhost'
config.name ?= 'guild hall'
present "#{host}:#{port}", config.name, config.missing?.deep?.value
evens = (n for n in [1..10] by 2 when n > 2)
present evens, [1..10][-3..], 'mamba'[1...3]
present 1 < 2 < 3, 5 in [1, 5], 'port' of config
makeAdder = (a) -> (b) => a + b
present do -> makeAdder(2) 3
text = """
  Dear #{config.name},
    the port is #{port}.
  """
present text
word = /// ^ [a-z]+ (\d*) $ ///i
present word.test('mamba2'), `typeof 1`
```
Prints `localhost:3000 guild hall undefined`, `[ 3, 5, 7, 9 ] [ 8, 9, 10 ] am`, `true true true`, `5`, the two-line letter with its common indentation stripped, and `true number`. Existence (`?`, `?.`, `?=`), ranges with `by` and `when`, negative slices, string slices, chained comparisons, `in` and `of`, `->` and `=>`, `do`, heredocs, heregexes and backtick JavaScript are all CoffeeScript's, unchanged.

```mamba
# bare super forwards every argument, as in CoffeeScript 1; a parent method is reached through ::
blueprint Animal
  constructor: (@name, @legs) ->
  describe: -> "#{@name} on #{@legs} legs"
blueprint Dog inheritsFrom Animal
  constructor: ->
    super
  describe: -> "#{Animal::describe.call this}, wagging"
present (make Dog 'Rex', 4).describe()
```
Prints `Rex on 4 legs, wagging`. CoffeeScript 2 made a bare `super` an error and required `super()`; MambaScript keeps the CoffeeScript 1 meaning (`Parent.apply this, arguments`). `super.describe()`, which CoffeeScript 2 allows, is rejected (MS1117); `Parent::method.call this` is the form, as it was in CoffeeScript 1.

```mamba
# a realistic one: a CoffeeScript 2 module brought across; grab and share, waitForIt without async
grab {promisify} from 'util'
sleep = promisify setTimeout

blueprint Kitchen
  constructor: -> @orders = []
  take: (order) ->
    @orders.push order
    order
  serve: ->
    waitForIt sleep 5
    served = (order.toUpperCase() for order in @orders)
    @orders = []
    served

kitchen = make Kitchen
kitchen.take 'tea'
kitchen.take 'scone'
kitchen.serve().then (served) -> present served, kitchen.orders.length
share {Kitchen, sleep}
```
Prints `[ 'TEA', 'SCONE' ] 0`. The CoffeeScript 2 original had `import {promisify} from 'util'`, `serve: -> await sleep 5` and `export {Kitchen, sleep}`; the function became async because its body contains `waitForIt`, and `share` at the bottom produces `module.exports` or `export` depending on the package's module kind (see [Modules in depth](/docs/hard-parts/modules-in-depth/)).

## What must change

**The lines are stricter.** CoffeeScript's lexer is forgiving about where a continuation may go; MambaScript's is not, and it says why. A line indented between two open levels is MS1021 ("indented more than the block it ends and less than the block above it"); a line indented where nothing opened a block is MS1101; a tab and spaces mixed in one block is an error; and the first line of the file sets the base indentation that every statement must respect. Any width works as long as a block is consistent, tabs included. A trailing comma does not continue an implicit call, and the legacy suites' "dedented comma style" arrays and "chained blocks" (two function literals passed to one call on separate lines, `sum ->` … `, ->` …) are the forms the triage marked as syntax errors and left skipped.

```text
f = (a, b) -> a + b
present f 1,
  2
# MS1101: this line is indented but nothing opened a block
```

```mamba
# a trailing comma no longer continues an implicit call: open a parenthesis, or keep one line
add = (a, b, c) -> a + b + c
present add(
  1
  2
  3
)
present add 1, 2, 3
server = {listen: (options) -> "listening on #{options.host}:#{options.port}"}
present server.listen
  port: 3000
  host: 'localhost'
```
Prints `6`, `6` and `listening on localhost:3000`. Arguments continue inside parentheses with no commas needed, and an implicit object may still continue below its call, as in CoffeeScript.

**Splice assignment is gone.** CoffeeScript lets you write into a slice (`hand[1..2] = ['X', 'Y']`); MambaScript's parser rejects a slice as an assignment target (MS1105, "the left side of = is not something that can be assigned to"), in both parsers, because the form hides a `splice` call that changes the array's length behind what looks like a read.

```mamba
# splice assignment is gone: a slice reads, splice writes
hand = ['A', 'K', 'Q', 'J', '10']
present hand[1..2]
hand.splice 1, 2, 'X', 'Y'
present hand
hand.splice 3, hand.length - 3
present hand
```
Prints `[ 'K', 'Q' ]`, `[ 'A', 'X', 'Y', 'J', '10' ]` and `[ 'A', 'X', 'Y' ]`.

**`while … when` is gone.** CoffeeScript allows a guard on a `while` or `until` (`while i < 6 when i % 2 is 0`); MambaScript stops at the `when` ("expected an indented block or then, found 'when'"). The guard is a `keepGoing` in the body, or the loop is a comprehension with `when`, which still exists.

```mamba
# while … when is gone: the guard moves into the body
i = 0
evens = []
while i < 6
  i += 1
  keepGoing unless i % 2 is 0
  evens.push i
present evens
present (n for n in [1..6] when n % 2 is 0)
```
Prints `[ 2, 4, 6 ]` twice.

**`panic 'text'` throws an `Error`.** CoffeeScript's `throw 'text'` throws the string, which has no stack and no `message`. `panic` with a string wraps it (`throw new Error('text')`); `panic` with anything else throws the value as is, and the old `throw` spelling is untouched, so a program that moves to `panic` gains stack traces and a program that keeps `throw` keeps its behaviour.

```mamba
# panic 'text' throws an Error; throw 'text' still throws the bare string
attempt
  panic 'the kettle is empty'
onFail e
  present e areYouA Error, e.message
attempt
  throw 'the kettle is empty'
onFail e
  present e areYouA Error, typeof e
attempt
  panic {code: 42}
onFail e
  present e.code
```
Prints `true the kettle is empty`, `false string` and `42`.

**No `//` and no `%%`.** CoffeeScript's floor division and true modulo operators are not in MambaScript; `%%` is a syntax error, and `//` is worse: it reads as an empty regular expression, so `7 // 2` compiles to a call and fails at run time. Spell both out, or wrap them in a named function.

```mamba
# no // and no %%: spell the floor division and the true modulo out
floorDiv = (a, b) -> Math.floor a / b
mod = (a, b) -> ((a % b) + b) % b
present floorDiv(7, 2), floorDiv(-7, 2)
present -7 % 3, mod(-7, 3)
present 2 ** 10
```
Prints `3 -4`, `-1 2` and `1024`. `**` carries over (it compiles to `Math.pow`, so it does not take BigInt).

**The reserved words.** `make = (x) -> …`, `share = …` or `{has}` in a pattern is MS1106 or MS1124. Rename, and run `mamba -c` over the tree: the parser names each one.

**Property access after `super`.** `super.method()` is MS1117; see the `Animal::describe.call this` example.

**Spreads and modules from CoffeeScript 2.** `{...a}` is MS1128 with the fix in the message; `import`/`export` are MS1124 with `grab`/`share` in the message; `await` is not a keyword, so `x = await p` compiles to a call of a function named `await` and fails at run time: replace it with `waitForIt`, and drop any `async` marker (a function with `waitForIt` in its body is async by itself).

## What is new, and what is not here

MambaScript adds to CoffeeScript 1: `blueprint` and the sentence keywords; a gradual type checker (`x :: Int`, `struct`, `implements`, generics, `--strict`; see [Types in depth](/docs/hard-parts/types-in-depth/)); `grab`/`share` with CommonJS or ES-module output from the same source; `waitForIt`/`waitForAll`; generators with `yield from` and `forEvery x from`; object rest and spread with trailing dots; destructuring defaults; computed keys; labeled loops (`rows: forEvery …`, `bail rows`); tagged templates (`tag"…"`, no space); numeric separators and BigInt literals; `present` and `complain`; the `_` standard library; MambaView templates and the Decision component helper; a hand-written parser about 150 times faster than the PEG one, with error messages that name the construct, the opener and a fix.

It leaves out, as CoffeeScript 2 also does, getters and setters, `#private` fields, decorators and class fields; and, unlike CoffeeScript 2, it leaves out JSX (MambaView is the template layer), `//` and `%%`, splice assignment, `while … when`, literate `.litcoffee` files, and ES2015 output: every variable is a hoisted `var`, every blueprint a prototype-chained function, and there is no `'use strict'`, so an unbound `this` is the global object and a write to a frozen property is silent (an output-target option is on the 2.1 roadmap; see [Unsupported features](/docs/reference/unsupported/)).

## From MambaScript 0.5 to 2.0

0.5.5 was the last release of the 0.x line: a fork with `blueprint`, `forEvery`, `also`, `thanos`, `areYouA`, MambaView and Decision, a type checker that was present but inert, and the `coffeescript` package as a dependency for compiling `.coffee` files. 2.0 is the "final form": most 0.5.5 programs compile unchanged, and the compiler's compatibility gate compiles the sister projects and the original 43-file `private-reference-api` on every build with byte-identical output unless a change is listed. What can break, from the CHANGELOG's Breaking section:

- the nineteen new reserved words above (`share` was the one the legacy suites tripped on: a test variable was renamed);
- `complain` and `_` are built-ins, like `present` (a program that assigns its own keeps it);
- type warnings print to standard error, where 0.5.5 swallowed every type error; `--no-typecheck` silences them, `--strict` makes them fatal, and the legacy type suites ask for `typeCheck: 'error'` because 2.0 only warns by default;
- the `present` declaration is a real `var` statement, so it survives in compact output;
- `MambaScript.parse` rethrows `TypeError` objects instead of bare strings;
- the REPL prompt is `mambaScript🐐>> ` and `__COFFEE_VERSION__` is `__MAMBA_VERSION__`;
- nine 0.x type-checker rejections that 2.0 accepts are skipped and listed on [Unsupported features](/docs/reference/unsupported/#type-checker-gaps);
- the legacy REPL tests only passed because a `return` inside their `finally` swallowed the failures; they now test the REPL as it is;
- `.coffee` files compile through MambaScript itself (`--self` and the `coffeescript` package are gone), and `--minify`, `--nodejs` and the `-z` regex rewriter are gone (`-z` is an alias of `--esm`).

Unchanged for existing projects: `require('mambascript').register()`, `{MambaView} = require 'mambascript'`, `Decision = require 'mambascript/decision'` and `Decision(React).$`. The full list with a fix per line is [Breaking changes](/docs/reference/breaking-changes/).

## Where it breaks

**`7 // 2` compiles.** It becomes `7(/(?:)/(2))`, a call on a number, and throws at run time. The empty-regex reading is also why `// comment` is not a comment: use `#`.

**`a ? b : c` compiles.** As `a ? {b: c}`: the existential default with an implicit object. CoffeeScript has the same trap; write `if a then b otherwise c`.

**A `when` branch binds the postfix `if` to the last value of a brace-less object.** `f a: 1 if c` is `f({a: c ? 1 : missing})` in both languages; use braces, as the style guide asks.

**`[1...n]` with a variable `n` follows its bounds.** A range loop without `by` counts in the direction of its bounds at run time, as CoffeeScript's does; `forEvery i in [1...n]` with `n = 0` visits `1`. Write `by 1` when the loop must only go up: a written step pins the direction and the loop runs zero times.

**`for x in list by -1` walks from the end.** It used to loop forever in 0.5; in 2.0 a negative step over a list walks backwards, and a step with the wrong sign for its range is empty rather than endless.

**A chain after a bare callback.** `.map (x) -> x * 2` on one line and `.filter …` on the next attaches the `.filter` to `x * 2`, in CoffeeScript and here; wrap the callback (`.map((x) -> x * 2)`) to chain past it.

**`name: forEvery …` in statement position is a label.** A line that in CoffeeScript built a one-member object and threw it away now labels the loop; as the last line of a function it is still an object, and `bail name` there is MS1131.

**`get`/`set` in a class body.** Neither language has accessor syntax; `get size: ->` is a call to a function named `get`. Use a method or `Object.defineProperty`.

**The PEG fallback.** `--parser peg` is the previous CoffeeScript-Redux-style parser, kept for one release as the oracle; it rejects an implicit call on a leading-dot line (`.join ', '`: write `.join(', ')`) and a statement that starts with `(`. The default parser is right in each case (`tdd/parser/parity-exceptions.txt`).

## In the course

- 3.1 Mana Basics (Variables, Data Types, Operators, and Control Flow): the sentence keywords from the first line; the CoffeeScript spellings are accepted but never taught — /learn/3-1-mana-basics/
- 3.4 Objects and Orcs (Object-Oriented Programming): `blueprint`, `inheritsFrom`, `super` and `::`, which is where a CoffeeScript class file lands — /learn/3-4-objects-and-orcs/
- 9.6 The Runesmith's Forge (TypeScript Conversion and Design Doc): a project converted one boundary at a time with the test suite as proof; the same method moves a CoffeeScript project — /learn/9-6-the-runesmiths-forge/

## Go deeper

- coffeescript.org, the language reference (classes, the existential operator, splats, comprehensions, `super`) — https://coffeescript.org/#language — and its list of breaking changes from CoffeeScript 1 to 2 — https://coffeescript.org/#breaking-changes. The CoffeeScript facts on this page are adapted from that reference, MIT licence, Copyright Jeremy Ashkenas; the MambaScript behaviour is verified against the 2.0 compiler.
- The legacy suites: `tdd/legacy/*.spec.mamba` in the compiler repository (25 suites, 695 tests from the CoffeeScript-Redux harness, run under both parsers), and the triage in `CHANGELOG.md`
- MDN: Strict mode, for what the ES5 sloppy-mode output does differently — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
- Smooth MambaScript, chapter 2, Basic MambaScript (the Smooth CoffeeScript book by E. Hoigaard, brought across chapter by chapter) — /book/02-basic-mambascript/
- Reference: Indentation and lines, Classes, Reserved words — /docs/reference/#indentation-and-lines, /docs/reference/#classes, /docs/reference/#reserved-words; [Breaking changes](/docs/reference/breaking-changes/); [Unsupported features](/docs/reference/unsupported/)
- Related pages: /docs/basics/indentation/, /docs/basics/blueprints/, /docs/fancy/prototype-patching/, /docs/fancy/slices/, /docs/hard-parts/migrating-from-javascript/, /docs/hard-parts/reading-the-compiled-javascript/
