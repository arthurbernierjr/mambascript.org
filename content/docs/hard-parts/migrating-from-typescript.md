---
title: Migrating from TypeScript
section: docs
tier: hard-parts
description: Compare the same function in TypeScript and MambaScript. Translate a record, check an incoming value and decide what to test when a type has no exact equivalent.
sessions: [9.1, 9.6]
go-deeper: ["TypeScript Handbook — https://www.typescriptlang.org/docs/handbook/intro.html", "MDN: JavaScript data types and data structures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Book: 08 Object Orientation"]
---
# Migrating from TypeScript

TypeScript and MambaScript both compile to JavaScript. TypeScript keeps JavaScript syntax and can check types across a project. Its settings determine whether a type error prevents JavaScript output. MambaScript uses indentation and a smaller type system. The CLI examples here check one file at a time. By default, type errors produce warnings. Use `--strict` to fail the build. Compare the tables below, then run the examples to see how a translation behaves.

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
| Expressions | control flow can produce values, as in `x = if c then 1 otherwise 2`, `r = attempt … onFail …`, loops collect their values | statements and expressions are separate; ternary `?:` |
| Comprehensions, ranges, slices | `(x * 2 forEvery x in xs when x > 1)`, `[1..10]`, `list[1..3]` | none (array methods) |
| Errors | `attempt` / `onFail` / `regardless`, `panic` | `try` / `catch` / `finally`, `throw` |
| Async | `waitForIt p` (the function becomes async by itself), `waitForAll` | `async` on the function, `await`, `Promise.all` |
| Existence | `x?`, `a ? b` / `orElse`, `a?.b`, `a ?= b` | `a ?? b`, `a?.b`, `a ??= b` |
| Modules | `grab x from 'm'`, `share {x}`; CommonJS or ES modules from the same source | `import` / `export`; module kind by configuration |
| Strings | `"#{x}"`, heredocs, heregex `///…///`, tagged `tag"…"` | template literals, tagged templates |
| Not in MambaScript | getters/setters syntax, `#private`, decorators, enums, namespaces as in TypeScript, JSX | all present |

| | MambaScript | TypeScript |
|---|---|---|
| Philosophy | gradual: annotate important boundaries, with `Any` for unknown types; mistakes warn by default (`--strict` makes them fail) | whole-program: everything has a type, inference fills the gaps, `noEmitOnError` prevents output on errors |
| Annotation | `x :: Int = 1`, `(a :: Int) :: String -> …` | `let x: number = 1`, `(a: number): string => …` |
| Structural types | `struct Point` with `x :: Int` lines, inline `{x :: Int, y :: Int}`, `implements` | interfaces, type literals, `implements` |
| Nullable | `T?` (nothing and missing) | `T \| null \| undefined`, `strictNullChecks` |
| Arrays and functions | `T[]`, `(A, B) -> R`, `A * B -> R`, curried `A -> B -> C` | `T[]`, `(a: A, b: B) => R` |
| Generics | `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, instantiated at the call | full generics with constraints, inference, conditional and mapped types |
| Numbers | `Int`, `Float`, `Number` form a chain; `BigInt` separate | `number`, `bigint` |
| Unions, literals, narrowing, keyof, utility types | none | yes |
| Declaration files, DefinitelyTyped | none; untyped JavaScript flows in as `Any` | `.d.ts` for the whole ecosystem |
| Output | types leave no trace; the JavaScript is plain ES5-style with a few helpers | types erased; output target configurable |

## Examples

Each example is the MambaScript side of a TypeScript original, with the original shown first as text.

```ts
interface Player { name: string; level: number; guild?: string | null; }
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
  if (!Number.isInteger((raw as any).level)) throw new Error('player needs a level');
  if ((raw as any).guild != null && typeof (raw as any).guild !== 'string') throw new Error('invalid guild');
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
  panic 'player needs a name' unless typeof raw?.name is 'string'
  panic 'player needs a level' unless Number.isInteger raw.level
  panic 'invalid guild' if raw.guild? and typeof raw.guild isnt 'string'
  raw

p :: Player = parse '{"name": "Kestrel", "level": 7}'
present p
attempt
  parse '{"name": 42}'
onFail e
  present e.message
```
Prints `{ name: 'Kestrel', level: 7 }` and `player needs a name`. There is no `unknown`, no `as` and no type guard: `JSON.parse` returns `Any`, which fits any slot, so the annotation on `raw` is where the shape is *declared*, and the three `panic` lines are where it is *checked*. That split is the whole philosophy: the checker guards the code after the boundary, and you guard the boundary.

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
| `number` | `Int`, `Float` or `Number` | an `Int` fits a `Float` slot and a `Float` fits a `Number` slot. The reverse can fail. Try `count :: Int = 1.5` |
| `bigint` | `BigInt` | separate from the chain; mixing it with `Int` is MS2007 |
| `any`, `unknown` | `Any` (or no annotation) | `Any` fits everywhere; there is no `unknown` that must be narrowed first |
| `void` | `()` | |
| `T \| null \| undefined`, `T?` optional member | `T?` | `nothing` and `missing` both fit |
| `T[]`, `Array<T>` | `T[]`, `T?[]`, `T[]?` | |
| `(a: A, b: B) => R` | `(A, B) -> R` or `A * B -> R` | |
| `(a: A) => (b: B) => C` | `A -> B -> C` | |
| `interface X { … }`, `type X = { … }` | `struct X` with `m :: T` lines, or inline `{m :: T}` | structural, like TypeScript's |
| `interface X extends A, B` | `struct X implements A, B` | |
| `class C implements X` | `blueprint C implements X` | Supply the required members. A constructor parameter such as `@name :: String` can provide `name`. |
| `class C<T>`, `interface S<T>` | `blueprint C<T>`, `struct S<T>` | instantiated at the use site: `Box<Int>`, `f<Int> x`, `make C<Int>` |
| `A \| B`, `'a' \| 'b'`, enums | none | `Any` with a run-time `consider`; a struct with a discriminating field; an `Int` with `in [200, 404]` |
| type guards, narrowing, `as`, `!` | none | the annotation at the boundary (`raw :: Player = JSON.parse json`) plus explicit checks |
| `keyof`, mapped, conditional, utility types (`Partial`, `Pick`) | none (2.1 roadmap) | write the second struct out |
| `readonly`, `private`, `protected` | none | `_name` properties by convention; `Object.freeze` at run time |
| `.d.ts`, `@types/*` | none | library values are `Any`; annotate the functions you write around them |
| `namespace N { … }` | `module N` with an indented body | a dotted type reference `N.T` reaches inside |
| decorators, JSX | none | wrap the function value; MambaView for templates |

For ordinary JavaScript expressions see [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/). Check constructs like enums separately. Removing their types alone can change what runs.

## From MambaScript to TypeScript

Start with a test that exercises the public function. For the receipt above, keep the expected text `$16.00` and the unpaid customer list. Read [the generated JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) if you’re unsure what the original function returns. The compiler removes annotations, so keep the MambaScript source beside you.

Translate the order and receipt structs to interfaces. Use `string` for `String`, `boolean` for `Boolean` and `number` for `Int`. A TypeScript number can hold a fraction. If your app accepts only whole cents, keep that check when you read the order. For a nullable name, use `string | null | undefined` if the program accepts either kind of absence.

Give untrusted data the type `unknown` until you have inspected it. Check the shape, then build an order with the fields you need. Run the same tests again. [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) shows how a test can catch an extra field even when the type checker accepts the record.

## Speed

The two command-line programs compiled matching typed order services. The benchmark
checked both exit codes, ran both outputs and compared the printed reports. On this
machine MambaScript finished that small job sooner. TypeScript processed the larger
corpus faster.

| Local measurement | MambaScript | TypeScript |
| --- | ---: | ---: |
| Fresh CLI process, typed order service | 80 ms | 251 ms |
| Parse only | 17,345 KiB/s | 15,359 KiB/s |
| Emit without checking | 425 KiB/s | 2,354 KiB/s |
| Corpus with diagnostics and emit | 2,049 ms | 866 ms |
| Typed order service, compiler API | 4.49 ms | 120.40 ms |

Each number is the best of three rounds after warmup on Node 24.13.0 with
the local MambaScript 2.0.1 development build and TypeScript 5.9.3 on December 13, 2026.
The typed API test builds a fresh program 20 times per round. It includes TypeScript's
standard library setup. It does not measure incremental editor performance.

The corpus uses 127 MambaScript sources (752 KiB) and feeds their generated
JavaScript (914 KiB) to TypeScript as TypeScript source. That produced 831
TypeScript diagnostics. This measures throughput on different inputs with
different checks. Use the typed pair for a comparison where both programs
compile cleanly. Run `npm run bench:ts -- --rounds 3` in the compiler checkout
to repeat the experiment with the examples available locally.

## Tooling

Try a small port before choosing tools for the team. Use the TypeScript language service to find references to a field, then run the equivalent MambaScript example with `npx mamba --strict`. Try changing the type of a field supplied by a dependency. Which tool can see that declaration? Which test exercises the value at runtime? For compiler flags, see the [CLI reference](/docs/reference/).

## Where it breaks

**Pasting TypeScript syntax.** `let`, `const`, `function`, `import` and `===` are syntax errors with a hint naming the MambaScript spelling (`let is JavaScript; MambaScript spells it differently`, MS1124). Two TypeScript forms are worse, because they compile: `x = 1 as Int` becomes the call `1(as(Int))`, and `(x: number) => x * 2` becomes an implicit object `{x: number}` applied to a bound function; both fail at run time, not at compile time. Translate the code with the JavaScript table first, then move the types.

**A warning still lets the program run.** Use `npx mamba --strict app.mamba` to make a type error stop this command. In `app.mamba`, try the assignment below.

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = 'thirty'
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.
```

**No narrowing, no unions.** `x :: Int?` stays `Int?` after `if x?`; there is no `Int | String`. Where a union carried meaning, make it a struct with an optional discriminating field or an `Any` with a run-time `consider`, and write the check where TypeScript would have inferred it.

**An object built from `Any` members may pass unchecked.** With `raw = JSON.parse json`, a function returning `{name: raw.name, level: raw.level}` can satisfy a `Player` return annotation even if the input lacks a level. Check every required property before returning, as the second example does.

**A generic instantiated with an array type.** In version 2.0.4, `Box<String[]>` accepts `{value: ['one']}`. A numeric array such as `{value: [1]}` in that slot fails a strict build.

**What strict mode catches.** A string in an `Int[]` literal or a missing required member in a blueprint that uses `implements` will stop a strict build. Values inferred as `Any` still need runtime checks. See [Type checker gaps](/docs/reference/unsupported/#type-checker-gaps).

**No declaration files.** `express()`, `mongoose.model` and every other library value is `Any`. The pattern is to annotate the functions you write around them, so the typed surface is yours.

**Where is the type checked?** A `struct` creates no runtime export for `grab`. Keep a parser and its input shape together. The separate `createProject` API can check named imports between supplied source files. It still needs your runtime checks for data coming from outside the project.

**Read the output.** Run `npx mamba --strict -p app.mamba` on a valid function. Find the generated `return`. Which annotations survived? Compare with the JavaScript your TypeScript project emits.

## In the course

- [9.1 Ancient Runes](/learn/9-1-ancient-runes/) compares `interface Quest` with `struct Quest`. Follow a line of JSON through `readQuest` and `parseQuest` to see where the program checks the status a player actually sent.
- [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) keeps the API in MambaScript. Use the same request tests to protect a translation into another language.

## Go deeper

- The compiler's comparison and its benchmark: `docs/vs-typescript.md` and `scripts/bench-ts.js` in the compiler repository (`npm run bench:ts` installs `typescript@5` into a scratch directory and compiles the same corpus with both); the site's reference copy at [vs TypeScript](/docs/reference/vs-typescript/) and the benchmark page at /benchmarks/vs-typescript/
- TypeScript Handbook, for the other side of every row of the type table — https://www.typescriptlang.org/docs/handbook/intro.html
- MDN: JavaScript data types and data structures, the run-time types both checkers describe — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures
- Smooth MambaScript, chapter 8, Object Orientation (blueprints, inheritance and the shapes a struct describes) — /book/08-object-orientation/
- Reference: Types (grammar, modes, what is checked) — /docs/reference/#types; [Error messages](/docs/reference/errors/) for MS2001 and the other type codes
- Related pages: /docs/basics/structs-and-types/, /docs/hard-parts/types-in-depth/, /docs/fancy/generics-at-call-sites/, /docs/hard-parts/types-and-coercion/, /docs/hard-parts/migrating-from-javascript/, /docs/hard-parts/performance-and-big-o/
