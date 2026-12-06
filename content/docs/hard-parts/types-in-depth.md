---
title: Types in depth
section: docs
tier: hard-parts
description: The optional type system in full - annotations, structs, nullable and array types, function types, generics, implements, the three checking modes, and exactly what the checker does and does not catch.
sessions: [9.1, 9.6, 10.1]
go-deeper: ["MDN: JavaScript data types and data structures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Reference: docs/vs-typescript — /docs/reference/vs-typescript/", "Book: 04 Data Structures"]
---
# Types in depth

A type annotation is a note to the compiler about what kind of value a name is meant to hold: `age :: Int`, `name :: String`, `items :: Order[]`. The compiler reads the notes, follows every assignment and every call, and tells you when a value does not fit, before the program runs. Everything you do not annotate is `Any` and flows anywhere without comment; this is *gradual* typing, where you add notes to the places that matter (the public surface of a model, a controller, a utility) and leave the rest alone. The notes cost nothing at run time, because they vanish from the compiled output. The hard part is knowing what the checker actually verifies, so that you trust it exactly as far as it deserves.

> **If you already know JavaScript:** annotations are `::` after the name, erased at compile time; `struct` is an interface; `T?` is `T | null | undefined`; `T[]`, `(A, B) -> R`, `A -> B -> C` are the array, function and curried function types; `blueprint C implements S` checks members against a struct; generics are `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, instantiated at the call. The checker warns by default and fails with `--strict`; there are no unions, literal types, narrowing or `.d.ts` files (see [vs TypeScript](/docs/reference/vs-typescript/)).

## Syntax

| Form | Meaning |
|---|---|
| `x :: T` | declare `x` of type `T` |
| `x :: T = v` | declare and assign |
| `(a :: T, b :: U) :: R -> …` | parameter and return types |
| `T?` | nullable: `T`, `nothing` or `missing` |
| `T[]`, `T?[]`, `T[]?` | an array of `T`; of nullable `T`; a nullable array |
| `(A, B) -> R`, `A * B -> R` | a function type, two spellings |
| `A -> B -> C` | a curried function type |
| `()` | `Void` |
| `{x :: Int, y :: Int}` | an inline structural type |
| `struct Name` + indented `m :: T` lines | a named structural type |
| `struct Name implements A, B` | a struct that extends others |
| `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, `f<Int> x`, `make C<Int>` | generics, instantiated where used |
| `blueprint X inheritsFrom Y implements Z` | a class whose members are checked against `Z` |
| `T...` | a splat parameter type |

Built-in types: `Any`, `String`, `Int`, `Float` (which extends `Int`), `Number` (which extends `Float`), `Boolean`, `BigInt`, `Null`, `Undefined`, `Void`.

## Examples

```mamba
# annotate the public surface; the compiler checks every assignment and call against it
struct Point
  x :: Int
  y :: Int

distance = (a :: Point, b :: Point) :: Number ->
  Math.hypot a.x - b.x, a.y - b.y

origin :: Point = {x: 0, y: 0}
present distance origin, {x: 3, y: 4}

anything = JSON.parse '7'
count :: Int = anything
present count
```
Prints `5` and `7`. The untyped `anything` flows into an `Int` slot without complaint: that is the gradual part, and it is how JSON, library results and the rest of the untyped world enter a typed program.

```mamba
# nullable, arrays and function types, in both spellings
maybeName :: String? = nothing
maybeName = 'Sera'
scores :: Int[] = [90, 85]
add :: (Int, Int) -> Int = (a, b) -> a + b
mul :: Int * Int -> Int = (a, b) -> a * b
curried :: Int -> Int -> Int = (a) -> (b) -> a + b
present maybeName, scores.length, add(1, 2), mul(3, 4), curried(1)(2)
```
Prints `Sera 2 3 12 3`. `String?` accepts `nothing`; a plain `String` would not.

```mamba
# a generic struct is instantiated where it is used; implements checks a blueprint against a struct
struct Box<T>
  value :: T

ints :: Box<Int> = {value: 1}
words :: Box<String> = {value: 'one'}

struct Named
  name :: String

blueprint User implements Named
  name :: String
  constructor: (@name) ->

present ints.value, words.value, (make User 'ann').name
```
Prints `1 one ann`.

```mamba
# a realistic one: a typed model layer, where the checker guards the shapes the rest of the app relies on
struct Order
  id :: String
  customer :: String
  cents :: Int
  shipped :: Boolean

struct Summary
  count :: Int
  cents :: Int
  pending :: String[]

orders :: Order[] = [
  {id: 'o-1', customer: 'Sera', cents: 1600, shipped: yes}
  {id: 'o-2', customer: 'Bran', cents: 4200, shipped: no}
  {id: 'o-3', customer: 'Kestrel', cents: 275, shipped: no}
]

summarise = (list :: Order[]) :: Summary ->
  pending = (order.customer forEvery order in list when not order.shipped)
  total = 0
  forEvery order in list
    total += order.cents
  {count: list.length, cents: total, pending}

money = (cents :: Int) :: String -> "$#{(cents / 100).toFixed 2}"

report = summarise orders
present report.count, money(report.cents), report.pending.join ', '
```
Prints `3 $60.75 Bran, Kestrel`. A caller who passes `summarise` a list of the wrong shape, or reads `report.total` instead of `report.cents`, hears about it at compile time; the output has no trace of `Order` or `Summary`.

## What is checked

The checker runs after parsing and before code generation, as a walk over the whole file. Where a type is known on both sides, it compares them; where either side is `Any`, it stays quiet. In order:

- **Assignments to annotated variables.** `x :: Int = 'a'` and a later `x = 'later'` are both reported: a name keeps the type of its first declaration. Plain reassignment with a fitting value is fine; a second annotation with a different type is an error.
- **Function arguments and returns.** Calling `add 1, 'x'` where `add` takes two `Int`s is reported; so is a body whose last expression does not fit the declared return type (`(n :: Int) :: String -> n`). A callback passed to a typed function parameter is checked against that parameter's function type.
- **Structs and `implements`.** An object assigned to a struct type must have every member with a fitting type; a `blueprint … implements S` must declare the members of `S` with fitting types.
- **Nullability.** `T` rejects `nothing`; `T?` accepts it. There is no narrowing: after `if x?`, `x` is still `T?` to the checker.
- **Arrays.** `Int[]` rejects a `String[]` value and a reassignment to one.
- **Generics.** A `struct Box<T>` used as `Box<Int>` has its `T` replaced by `Int` for that use, and the member values are checked against the result.
- **BigInt mixing.** `1n + 1` is reported (MS2007), because the engine would throw at run time.
- **Double declarations.** Two annotations for one name with different types.

Unknown patterns (a type the checker cannot resolve, a member access it cannot follow) are accepted with a warning rather than refused, so the checker never blocks code it does not understand.

The numeric chain deserves a word: `Int` is the narrowest, `Float` extends it, `Number` extends `Float`. A whole number fits a `Float` slot and a decimal fits a `Number` slot; a decimal does not fit an `Int` slot (`n :: Int = 1.5` is reported). `String` and `Boolean` stand alone.

## The three modes

| Mode | How to select | What happens |
|---|---|---|
| `warn` (default) | nothing to do | every type error and warning is printed to standard error; the compile continues and the program runs |
| `error` | `mamba --strict`, `mambascript --strict`, `typeCheck: 'error'`, `MAMBA_TYPECHECK=error` | the first error throws a `MambaScript.TypeError`; `mamba -c` exits 1 |
| `off` | `--no-typecheck`, `typeCheck: 'off'`, `MAMBA_TYPECHECK=off` | the checker is skipped |

A message names the file and position, the two types, a reason, and a fix, with a frame that underlines the span:

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = 'thirty'
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.

  Fix: make the value Int, or change the annotation to age :: String if String is what you meant.

  See https://mambascript.org/docs/reference/errors#ms2001
```

In a project, the usual arrangement is `warn` while writing, `--strict` in `check.js` and in continuous integration, and `MAMBA_TYPECHECK=error` for a test run that must fail on a type mistake (`npm run test:strict` in the reference applications).

## Where it breaks

**The checker trusts `Any` completely.** A value from `JSON.parse`, a request body, a library call or an unannotated variable flows into any typed slot. The annotation then *documents* the shape and *checks later code against it*, but does not verify the value at run time. Validate at the boundary (see [Error-handling design](/docs/hard-parts/error-handling-design/)); annotate after it.

**A mixed array literal is accepted as `Int[]`.** `xs :: Int[] = [1, 'two']` is not reported today (a known gap, listed in the compiler's to-do file). Keep array literals uniform, or check them.

**A blueprint that declares none of a struct's members passes `implements`.** The check compares the members the blueprint *declares*; a blueprint with no `name :: String` line and no `name` member at all is not refused (another known gap). Declare the members you implement, as `User` does above.

**No narrowing, no unions.** `x :: Int?` stays nullable after `if x?`; there is no `Int | String`, no literal type, no `keyof`. Where you need one of several shapes, use a struct with an optional discriminating field, or `Any` with a run-time `consider`.

**Types are structural, not nominal.** Two structs with the same members are interchangeable; a `{x :: Int, y :: Int}` literal fits `Point` whatever it was called. That is usually what you want, and occasionally lets a wrong-but-same-shaped value through.

**Annotations on the left, dots for modules.** `x :: App.Models.User` refers to a type inside a `module` namespace; a type the checker cannot find produces a warning and is treated as `Any`.

**`struct` produces no code.** You cannot `grab` a struct from another file at run time, because nothing exists to grab. Structs are per-file today; repeat the declaration or keep the typed surface and its types in the same file.

**Untyped JavaScript libraries stay untyped.** There are no declaration files, so `express()`, `mongoose.model` and friends are `Any`. Annotate the functions *you* write around them.

**Generics are instantiated at the use site only.** `f<T> :: (T) -> T` checks each call with the `T` that call supplies; there is no inference of `T` from the argument when it is not written, so `f<Int> 1` is the explicit form.

**A type error in `warn` mode still runs the program.** The output is produced and executed; the message went to standard error. If a mistake "did nothing", check the terminal, or run with `--strict`.

## In the course

- 9.1 Ancient Runes (TypeScript Fundamentals and Type Safety): the session teaches types in MambaScript with TypeScript for comparison, and builds the parser that turns unknown JSON into a shape you can trust — /learn/9-1-ancient-runes/
- 9.6 The Runesmith's Forge (TypeScript Conversion and Design Doc): the guild hall converted one boundary at a time, with the Unit 7 suite as proof — /learn/9-6-the-runesmiths-forge/
- 10.1 Barrier Magic (OWASP, Input Validation, and Secrets Management): validate every body into a shape you chose, then annotate it — /learn/10-1-barrier-magic/
- Unit 3 addition, "Structs and types" (`struct`, `::` annotations, nullable, arrays, function types, `--strict`, the warning messages): this page is its deep reading.

## Go deeper

- MDN: JavaScript data types and data structures (the run-time types the annotations describe) — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures
- MambaScript against TypeScript: where each wins, with measured numbers — /docs/reference/vs-typescript/
- Smooth MambaScript, chapter 4, Data Structures — /book/04-data-structures/
- Reference: Types (grammar and modes), `implements`, `struct` — /docs/reference/#types, /docs/reference/#implements-struct
- Related pages: /docs/basics/structs-and-types/, /docs/fancy/generics-at-call-sites/, /docs/hard-parts/types-and-coercion/, /docs/hard-parts/migrating-from-typescript/
