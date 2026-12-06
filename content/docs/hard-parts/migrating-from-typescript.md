---
title: Migrating from TypeScript
section: docs
tier: hard-parts
description: How a TypeScript program becomes a MambaScript program and back again: the two syntaxes side by side, the type-system table with what each type becomes, the measured speed of the two compilers, and runnable examples of every translation.
sessions: [9.1, 9.6]
go-deeper: ["TypeScript Handbook — https://www.typescriptlang.org/docs/handbook/intro.html", "MDN: JavaScript data types and data structures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Book: 08 Object Orientation"]
---
# Migrating from TypeScript

TypeScript and MambaScript both compile to JavaScript and both add types, and they make opposite bets. TypeScript keeps JavaScript's syntax and adds a complete static type system on top, one that must be satisfied before the build passes. MambaScript changes the syntax to read like sentences and adds a small, gradual type system that warns: you annotate what you want checked, everything else is `Any`, and a mistake prints a message in plain words unless you ask for it to fail the build. Moving between them is a translation in both directions; this page gives the two tables that translation follows, the numbers for how fast each compiler is, and a runnable example of each kind of type as it looks on the MambaScript side. It is drawn from the compiler's `docs/vs-typescript.md` and its benchmark (`npm run bench:ts`, 2026-12-05).

> **If you already know JavaScript:** a MambaScript annotation is `::` after the name (`age :: Int = 30`, `(a :: Int) :: String ->`), erased at compile time like a TypeScript one; `struct` is `interface`; `T?` is `T | null | undefined`; `T[]` is the same; `(A, B) -> R` is `(a: A, b: B) => R`; `Any` is `any`. There are no unions, literal types, narrowing, `keyof`, mapped or conditional types, enums, declaration files or `as`; the checker warns by default and fails only with `--strict`.

## Syntax

The two tables from the compiler's comparison. First the language, then the types.

| | MambaScript | TypeScript |
|---|---|---|
| Blocks | indentation | braces |
| Statement end | newline | semicolon (optional) |
| Equality | `is` / `isnt`, always strict; no loose `==` | `===` and `==` |
| Logic | `and`, `or`, `not` (symbols also work) | `&&`, `\|\|`, `!` |
| Booleans, null | `yes`/`no`/`on`/`off`, `nothing`/`missing` (the JavaScript words also work) | `true`/`false`, `null`/`undefined` |
| Classes | `blueprint`, `inheritsFrom`, `@field`, `make C` | `class`, `extends`, `this.field`, `new C()` |
| Branching | `if` / `unless` / `otherwise`, postfix `x if c`, `consider` / `when` without fallthrough | `if` / `else`, `switch` with `break` |
| Loops | `forEvery x in list`, `forEvery k, v of obj`, `forEvery x from iterable`, `until`, `loop`, `bail`, `keepGoing`, labels | `for`, `for…of`, `for…in`, `while`, `break`, `continue`, labels |
| Expressions | everything is an expression: `x = if c then 1 else 2`, `r = attempt … onFail …`, loops collect their values | statements and expressions are separate; ternary `?:` |
| Comprehensions, ranges, slices | `(x * 2 for x in xs when x > 1)`, `[1..10]`, `list[1..3]` | none (array methods) |
| Errors | `attempt` / `onFail` / `regardless`, `panic` | `try` / `catch` / `finally`, `throw` |
| Async | `waitForIt p` (the function becomes async by itself), `waitForAll` | `async` on the function, `await`, `Promise.all` |
| Existence | `x?`, `a ? b` / `orElse`, `a?.b`, `a ?= b` | `a ?? b`, `a?.b`, `a ??= b` |
| Modules | `grab x from 'm'`, `share {x}`; CommonJS or ES modules from the same source | `import` / `export`; module kind by configuration |
| Strings | `"#{x}"`, heredocs, heregex `///…///`, tagged `tag"…"` | template literals, tagged templates |
| Not in MambaScript | getters/setters syntax, `#private`, decorators, enums, namespaces as in TypeScript, JSX | all present |

| | MambaScript | TypeScript |
|---|---|---|
| Philosophy | gradual: annotate what you want checked, everything else is `Any`; mistakes warn by default (`--strict` makes them fail) | whole-program: everything has a type, inference fills the gaps, errors fail the build |
| Annotation | `x :: Int = 1`, `(a :: Int) :: String -> …` | `let x: number = 1`, `(a: number): string => …` |
| Structural types | `struct Point` with `x :: Int` lines, inline `{x :: Int, y :: Int}`, `implements` | interfaces, type literals, `implements` |
| Nullable | `T?` (nothing and missing) | `T \| null \| undefined`, `strictNullChecks` |
| Arrays and functions | `T[]`, `(A, B) -> R`, `A * B -> R`, curried `A -> B -> C` | `T[]`, `(a: A, b: B) => R` |
| Generics | `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, instantiated at the call | full generics with constraints, inference, conditional and mapped types |
| Numbers | `Int`, `Float`, `Number` form a chain; `BigInt` separate | `number`, `bigint` |
| Unions, literals, narrowing, keyof, utility types | none (2.1 roadmap) | yes |
| Declaration files, DefinitelyTyped | none; untyped JavaScript flows in as `Any` | `.d.ts` for the whole ecosystem |
| Output | types leave no trace; the JavaScript is plain ES5-style with a few helpers | types erased; output target configurable (ES3 to ESNext) |

## Examples

Each example is the MambaScript side of a TypeScript original, with the original shown first as text.

```ts
interface Player { name: string; level: number; guild: string | null; }
function describe(player: Player): string {
  const guild = player.guild ?? 'no guild';
  return `${player.name} (level ${player.level}, ${guild})`;
}
```

```mamba
# the TypeScript interface and function, in MambaScript: a struct, annotations after the name, nothing in the output
struct Player
  name :: String
  level :: Int
  guild :: String?

describe = (player :: Player) :: String ->
  guild = player.guild ? 'no guild'
  "#{player.name} (level #{player.level}, #{guild})"

sera :: Player = {name: 'Sera', level: 12, guild: 'Ravens'}
bran :: Player = {name: 'Bran', level: 3, guild: nothing}
present describe(sera), describe(bran)
```
Prints `Sera (level 12, Ravens) Bran (level 3, no guild)`. `String?` is the whole of `string | null | undefined`; a literal that misses `level`, or passes a string for it, is reported at compile time, and the compiled JavaScript contains no trace of `Player`.

```ts
function parse(json: string): Player {
  const raw: unknown = JSON.parse(json);
  if (typeof raw !== 'object' || raw === null || typeof (raw as any).name !== 'string') throw new Error('player needs a name');
  return raw as Player;
}
```

```mamba
# gradual: an untyped value is Any; annotating it at the boundary is the MambaScript spelling of "as Player"
struct Player
  name :: String
  level :: Int
  guild :: String?

parse = (json :: String) :: Player ->
  raw :: Player = JSON.parse json
  panic 'player needs a name' unless typeof raw.name is 'string'
  panic 'player needs a level' unless Number.isInteger raw.level
  raw

p :: Player = parse '{"name": "Kestrel", "level": 7}'
present p
attempt
  parse '{"name": 42}'
onFail e
  present e.message
```
Prints `{ name: 'Kestrel', level: 7 }` and `player needs a name`. There is no `unknown`, no `as` and no type guard: `JSON.parse` returns `Any`, which fits any slot, so the annotation on `raw` is where the shape is *declared*, and the two `panic` lines are where it is *checked*. That split is the whole philosophy: the checker guards the code after the boundary, and you guard the boundary.

```ts
interface Box<T> { value: T }
interface Named { name: string }
class Guild implements Named { constructor(public name: string, public members: string[] = []) {} size(): number { return this.members.length; } }
const combine: (a: number, b: number) => number = (a, b) => a * b;
const later: (a: number) => (b: number) => number = a => b => a + b;
```

```mamba
# generics, function types and implements
struct Box<T>
  value :: T

struct Named
  name :: String

blueprint Guild implements Named
  name :: String
  constructor: (@name, @members = []) ->
  size: :: Int -> @members.length

ints :: Box<Int> = {value: 1}
words :: Box<String> = {value: "one"}
combine :: (Int, Int) -> Int = (a, b) -> a * b
later :: Int -> Int -> Int = (a) -> (b) -> a + b
g = make Guild 'Ravens', ['Sera', 'Bran']
present ints.value, words.value, combine(3, 4), later(1)(2), g.name, g.size()
```
Prints `1 one 12 3 Ravens 2`. A generic struct is instantiated where it is used (`Box<Int>`), a method's return type goes after the colon (`size: :: Int ->`), and `implements` checks the members the blueprint declares against the struct.

```ts
function describeValue(value: string | number | Date | object): string {
  if (typeof value === 'string') return `text: ${value}`;
  if (typeof value === 'number') return `number: ${value}`;
  if (value instanceof Date) return `date: ${value.getFullYear()}`;
  return `other: ${JSON.stringify(value)}`;
}
type Status = 200 | 404 | 500;
```

```mamba
# the places TypeScript narrows and MambaScript checks at run time instead
describeValue = (value :: Any) :: String ->
  consider typeof value
    when 'string' then "text: #{value}"
    when 'number' then "number: #{value}"
    otherwise
      if value areYouA Date then "date: #{value.getFullYear()}" otherwise "other: #{JSON.stringify value}"

present describeValue 'tea'
present describeValue 42
present describeValue make Date 2026, 0, 1
present describeValue {ok: yes}

status = (code :: Int) :: String ->
  panic "unknown status #{code}" unless code in [200, 404, 500]
  consider code
    when 200 then 'ok'
    when 404 then 'not found'
    otherwise 'failed'
present status(200), status(404)
```
Prints `text: tea`, `number: 42`, `date: 2026`, `other: {"ok":true}` and `ok not found`. A union becomes `Any` with a `consider` on `typeof` or `areYouA`; a literal type becomes an `Int` with a membership check. The checker does not narrow (`value` is `Any` in every branch), so the branches carry the proof themselves.

```ts
interface Order { id: string; customer: string; cents: number; paid: boolean }
interface Receipt { id: string; total: string; paid: boolean }
const money = (cents: number): string => `$${(cents / 100).toFixed(2)}`;
const receipt = (order: Order): Receipt => ({id: order.id, total: money(order.cents), paid: order.paid});
const unpaid = (orders: Order[]): Order[] => orders.filter(o => !o.paid);
```

```mamba
# a realistic one: the order service's typed surface, Any inside, with the checker on the public signatures
struct Order
  id :: String
  customer :: String
  cents :: Int
  paid :: Boolean

struct Receipt
  id :: String
  total :: String
  paid :: Boolean

money = (cents :: Int) :: String -> "$#{(cents / 100).toFixed 2}"

receipt = (order :: Order) :: Receipt ->
  {id: order.id, total: money(order.cents), paid: order.paid}

unpaid = (orders :: Order[]) :: Order[] ->
  (order forEvery order in orders when not order.paid)

orders :: Order[] = [
  {id: 'o-1', customer: 'Sera', cents: 1600, paid: yes}
  {id: 'o-2', customer: 'Bran', cents: 4200, paid: no}
]
present receipt orders[0]
present (order.customer forEvery order in unpaid orders)
```
Prints `{ id: 'o-1', total: '$16.00', paid: true }` and `[ 'Bran' ]`. This is the arrangement the reference applications use: types on the models and the public functions, `Any` inside, `--strict` in the project's `check.js` so a wrong shape fails the build the way a TypeScript error would.

## From TypeScript to MambaScript, type by type

| TypeScript | MambaScript | Notes |
|---|---|---|
| `string`, `boolean` | `String`, `Boolean` | |
| `number` | `Int`, `Float` or `Number` | a chain: `Int` is narrowest, `Float` extends it, `Number` extends `Float`; `1.5` does not fit an `Int` slot |
| `bigint` | `BigInt` | separate from the chain; mixing it with `Int` is MS2007 |
| `any`, `unknown` | `Any` (or no annotation) | `Any` fits everywhere; there is no `unknown` that must be narrowed first |
| `void` | `()` | |
| `T \| null \| undefined`, `T?` optional member | `T?` | `nothing` and `missing` both fit |
| `T[]`, `Array<T>` | `T[]`, `T?[]`, `T[]?` | |
| `(a: A, b: B) => R` | `(A, B) -> R` or `A * B -> R` | |
| `(a: A) => (b: B) => C` | `A -> B -> C` | |
| `interface X { … }`, `type X = { … }` | `struct X` with `m :: T` lines, or inline `{m :: T}` | structural, like TypeScript's |
| `interface X extends A, B` | `struct X implements A, B` | |
| `class C implements X` | `blueprint C implements X` | the blueprint must *declare* the members (`name :: String`) |
| `class C<T>`, `interface S<T>` | `blueprint C<T>`, `struct S<T>` | instantiated at the use site: `Box<Int>`, `f<Int> x`, `make C<Int>` |
| `A \| B`, `'a' \| 'b'`, enums | none | `Any` with a run-time `consider`; a struct with a discriminating field; an `Int` with `in [200, 404]` |
| type guards, narrowing, `as`, `!` | none | the annotation at the boundary (`raw :: Player = JSON.parse json`) plus explicit checks |
| `keyof`, mapped, conditional, utility types (`Partial`, `Pick`) | none (2.1 roadmap) | write the second struct out |
| `readonly`, `private`, `protected` | none | `_name` properties by convention; `Object.freeze` at run time |
| `.d.ts`, `@types/*` | none | library values are `Any`; annotate the functions you write around them |
| `namespace N { … }` | `module N` with an indented body | a dotted type reference `N.T` reaches inside |
| decorators, JSX | none | wrap the function value; MambaView for templates |

The syntax of the code around the types follows [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/): a TypeScript file is a JavaScript file with annotations, so the same table applies once the annotations are moved.

## From MambaScript to TypeScript

The reverse direction is what session 9.6 does to the guild hall, one boundary at a time with the Unit 7 test suite as the proof that nothing changed, and it is mostly mechanical: run `mamba -c` to get the JavaScript (readable, ES5-style, `var`-hoisted; see [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/)), rename `.js` to `.ts`, and put the annotations back. `Int`, `Float` and `Number` all become `number`; `String?` becomes `string | null | undefined` (or `string | null` where you know which); `struct` becomes `interface`; `A * B -> R` becomes `(a: A, b: B) => R`; `A -> B -> C` becomes `(a: A) => (b: B) => C`; `Any` becomes `unknown` at a boundary and `any` elsewhere; `()` becomes `void`; a `blueprint … implements S` becomes `class … implements S`. Three things TypeScript will then ask for that MambaScript never did: a type for every library call that was `Any` (install the `@types` package), a narrowing before every member access on a value that was `Any`, and a decision about `strict` in `tsconfig.json`, which is the equivalent of MambaScript's `--strict` except that in TypeScript it is the norm.

## Speed

Corpus: 110 programs, 629 KB of MambaScript; the JavaScript it compiles to (766 KB) is TypeScript's input, since JavaScript is valid TypeScript and both compilers then see a program of the same size and shape. Best of five rounds after a warm-up; Node v24.13.0, TypeScript 5.9.3, MambaScript 2.0.0, 2026-12-05.

| | MambaScript | TypeScript | how |
|---|---|---|---|
| cold start, one small file (CLI) | 67 ms | 47 ms | node itself: 19 ms |
| parse only | 19551 KB/s | 17832 KB/s | `MambaScript.parse` vs `ts.createSourceFile` |
| transpile, no type check | 612 KB/s | 3053 KB/s | full compile (typeCheck off) vs `ts.transpileModule` |
| compile with type checking | 528 KB/s (1191 ms) | 1278 KB/s (599 ms + 0 ms lib.d.ts) | typeCheck warn vs `createProgram` + `getPreEmitDiagnostics` + emit, skipLibCheck |
| resident memory after the checked run | 653 MB | 730 MB | same process, TypeScript measured after MambaScript |

TypeScript is the faster compiler: five times on transpile-only, about 2.4 times with type checking on. The parsers are equally fast; the gap is MambaScript's back end (the optimiser, scope analysis, the lowering to ES5 and code generation), which does more work per kilobyte than TypeScript's type-stripping emit, and the next lever is listed in [Performance and Big O](/docs/hard-parts/performance-and-big-o/). TypeScript's checker is also far more thorough, and its standard-library load is skipped in the table, so its first checked compile in a real project costs a few hundred milliseconds more than shown. For one small file both CLIs start in well under 100 ms, and a full build of a real MambaScript application (the fifteen files of the Cookout API) takes a fraction of a second: compile time is not where either language is chosen.

## Tooling

TypeScript has first-class editor support everywhere (its language service powers completion, refactoring and inline errors), DefinitelyTyped, ts-node, every bundler and framework. MambaScript 2.0 has `mamba` (run, compile, REPL, project scaffold), a `require` hook and an ES-module loader (`node --import mambascript/esm.js`), a jest transform (`mambascript/jest`), `mamba --json` diagnostics for editors, a webpack loader, syntax highlighting for Atom and VS Code, source maps, two interchangeable parsers (`--parser peg` as the fallback and oracle) and zero runtime dependencies. A language server, an LSP-based editor extension and `mamba lint` are on the 2.1 roadmap. The honest choice: pick TypeScript when the type system is the point (a large codebase, many contributors, typed libraries, editor-driven refactoring); pick MambaScript when readability is the point (code a learner or a client can read after an afternoon, with types where they help and warnings that do not stop you).

## Where it breaks

**Pasting TypeScript syntax.** `let`, `const`, `function`, `import` and `===` are syntax errors with a hint naming the MambaScript spelling (`let is JavaScript; MambaScript spells it differently`, MS1124). Two TypeScript forms are worse, because they compile: `x = 1 as Int` becomes the call `1(as(Int))`, and `(x: number) => x * 2` becomes an implicit object `{x: number}` applied to a bound function; both fail at run time, not at compile time. Translate the code with the JavaScript table first, then move the types.

**A mistake does not stop the program.** In the default `warn` mode the message goes to standard error and the compiled JavaScript still runs. TypeScript developers expect a red build; use `--strict` (or `MAMBA_TYPECHECK=error`) in `check.js`, in the test script and in continuous integration.

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = 'thirty'
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.
```

**No narrowing, no unions.** `x :: Int?` stays `Int?` after `if x?`; there is no `Int | String`. Where a union carried meaning, make it a struct with an optional discriminating field or an `Any` with a run-time `consider`, and write the check where TypeScript would have inferred it.

**An object literal built from `Any` members does not fit a struct.** `(json :: String) :: Player -> {name: raw.name, level: raw.level}` with `raw` untyped is reported (MS2001): the literal's members are `Any`, and a literal is compared member by member. Annotate the untyped value itself at the boundary (`raw :: Player = JSON.parse json`) or convert the members (`String raw.name`), as the second example does.

**A generic instantiated with an array type.** `Box<String[]>` is not matched against `{value: ['one']}` today; `Box<String>` and `Box<Int>` are. Use a plain `T[]` member or a named struct for the array case.

**Known gaps in the checker.** A mixed array literal fits `Int[]`; a blueprint that declares none of a struct's members passes `implements`; a `return` inside a nested block is not checked against the declared return type; `Promise<T>` through `waitForIt` is a roadmap item. The list, with the legacy tests that pin it, is on [Unsupported features](/docs/reference/unsupported/#type-checker-gaps).

**No declaration files.** `express()`, `mongoose.model` and every other library value is `Any`. The pattern is to annotate the functions you write around them, so the typed surface is yours.

**Types are per file.** A `struct` produces no code, so it cannot be `grab`bed; repeat the declaration where it is needed, or keep a typed surface and its types together.

**Output target.** TypeScript emits whatever target you choose; MambaScript emits ES5-style JavaScript with `var`, prototype-chained blueprints, `Math.pow` for `**` and a `null !=` test for `?`. An output-target option with `let`/`const`, native `??` and `?.` is on the 2.1 roadmap.

## In the course

- 9.1 Ancient Runes (TypeScript Fundamentals and Type Safety): a compiler that refuses, a parser that turns unknown JSON into a type you can trust, and the two ways Node 24 runs a `.ts` file; the session teaches the types in MambaScript with TypeScript for comparison — /learn/9-1-ancient-runes/
- 9.6 The Runesmith's Forge (TypeScript Conversion and Design Doc): the guild hall converted in place, one boundary at a time, with the Unit 7 suite as the proof that nothing changed — /learn/9-6-the-runesmiths-forge/

## Go deeper

- The compiler's comparison and its benchmark: `docs/vs-typescript.md` and `scripts/bench-ts.js` in the compiler repository (`npm run bench:ts` installs `typescript@5` into a scratch directory and compiles the same corpus with both); the site's reference copy at [vs TypeScript](/docs/reference/vs-typescript/) and the benchmark page at /benchmarks/vs-typescript/
- TypeScript Handbook, for the other side of every row of the type table — https://www.typescriptlang.org/docs/handbook/intro.html
- MDN: JavaScript data types and data structures, the run-time types both checkers describe — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures
- Smooth MambaScript, chapter 8, Object Orientation (blueprints, inheritance and the shapes a struct describes) — /book/08-object-orientation/
- Reference: Types (grammar, modes, what is checked) — /docs/reference/#types; [Error messages](/docs/reference/errors/) for MS2001 and the other type codes
- Related pages: /docs/basics/structs-and-types/, /docs/hard-parts/types-in-depth/, /docs/fancy/generics-at-call-sites/, /docs/hard-parts/types-and-coercion/, /docs/hard-parts/migrating-from-javascript/, /docs/hard-parts/performance-and-big-o/
