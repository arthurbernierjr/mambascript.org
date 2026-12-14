---
title: Structs and Types
subtitle: struct, :: annotations, nullable, arrays, function types, --strict and the warnings
hook: "Say what shape a value has and let the compiler tell you, in a sentence with a fix, where you broke the promise."
read: 55
artifact: "typed-scoreboard.mamba: shape contracts plus runtime boundary validation"
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/reference/errors/
say:
  - "A struct names a record shape; an annotation says what a value or function is expected to provide."
  - "A type annotation checks a declared relationship; runtime validation still decides whether external input is acceptable."
---

## The hook

Your scoreboard works until one saved record says its score is the string “ten”. The display still looks like text, so the mistake survives until sorting or addition. Types let you state an intention near the function that depends on it and ask the compiler to check the connections it can see. That promise has limits: an annotation does not inspect arbitrary JSON at runtime. Today you build both halves, a typed core for trusted records and a boundary that checks the untrusted values before they reach it.

## The idea

A struct names a record shape; an annotation says what a value or function is expected to provide. Neither is a magic constructor or a database validator. Distinguish a compile-time contradiction from a runtime input failure. The former should stop a strict build, and the latter should produce the application’s chosen error behavior. Guard nullable values before reading their properties. The current checker does not narrow their types after a guard. Array and function annotations describe element and call contracts, not just the appearance of one example object.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Before compiling, annotate the input and output of a totalScore function. Predict which mismatch strict mode can identify when a literal string is supplied where a number is required. Then consider a value returned by JSON.parse: explain why parsing successfully does not prove its fields match your struct. Finally predict the behavior of a nullable lookup that returns nothing for a missing player. Write separate expected outcomes for compilation and execution.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: structs and types

A type annotation says what kind of value a name is meant to hold: `age :: Int` means `age` holds a whole number. The compiler checks the program against its annotations before it runs and tells you, with a code frame, when a value does not fit. A `struct` names a shape for records (`struct Item` with `name :: String` and `price :: Float`), so a whole record can be checked at once. Annotations are optional and disappear from the compiled program. The checker can determine some types from context and treats unknown values as `Any`.

> **If you already know JavaScript:** types are erased at compile time like TypeScript's, but the system is small and gradual: `Any` by default, warnings by default (`--strict` makes them errors), structural `struct` types, `T?` for nullable, `T[]` for arrays and `(A, B) -> R` for functions; there are no union types, interfaces as such, or general inference for every expression.

### Syntax

| Form | Meaning |
|---|---|
| `age :: Int` | declare `age` as an `Int` |
| `age :: Int = 30` | declare and assign |
| `(name :: String, level :: Int) -> …` | parameter types |
| `(name :: String) :: String -> …` | a return type after the parameter list |
| `label :: String?` | nullable: `String`, `nothing` or `missing` |
| `names :: String[]` | a list of strings |
| `add :: (Int, Int) -> Int` | a function type (also `Int * Int -> Int`) |
| `struct Item` + indented `name :: String` lines | a named shape for records |
| `struct Item3 implements Item` + more lines | a shape that extends another |
| `blueprint Pixel implements Point` | check a blueprint's members against a struct |
| `struct Box<T>` with `value :: T`, used as `Box<Int>` | a generic struct |

Built-in types: `Any`, `String`, `Int`, `Float`, `Number`, `Boolean`, `BigInt`, `Object`, `Null`, `Undefined`, `Void`. `Int` values are accepted where `Float` or `Number` is required; not the other way round. The annotation needs spaces around `::`: `a :: B` is a type, `a::b` reaches a prototype.

| Mode | How | What happens on a mismatch |
|---|---|---|
| warn (default) | nothing to do | the message prints, the program still compiles and runs |
| error | `mamba --strict`, `MAMBA_TYPECHECK=error` | the compile fails with exit code 1 |
| off | `mamba --no-typecheck`, `MAMBA_TYPECHECK=off` | nothing is checked |

### Examples

```mamba
age :: Int = 30
name :: String = "Ava"
scores :: Int[] = [72, 95]
present age, name, scores.length
```
Prints `30 Ava 2`. The annotations are documentation the compiler reads; the output is three plain assignments.

```mamba
greet = (who :: String) :: String -> "hi #{who}"
present greet "Ava"
add :: (Int, Int) -> Int = (a, b) -> a + b
present add 1, 2
```
Prints `hi Ava` and `3`. Parameter and return types on the function; a function type on a variable. Call `greet 42` and `--strict` refuses with "expected String, but this value is Int".

```mamba
struct Item
  name :: String
  price :: Float

tea :: Item =
  name: "tea"
  price: 2.5
describe = (item :: Item) :: String -> "#{item.name} costs $#{item.price.toFixed 2}"
present describe tea
present describe {name: "cake", price: 4.75}
```
Prints `tea costs $2.50` and `cake costs $4.75`. A struct names the shape once; any record with those members (a literal included) fits it. Leave `price` out of the literal and the compiler says the value is `{name :: String}`, not an `Item`.

```mamba
label :: String? = nothing
label = "set"
present label
count :: Int = 2
total :: Float = count * 2.5
present total
anything :: Any = 1
anything = "two"
present anything
```
Prints `set`, `5`, `two`. `String?` admits `nothing`; an `Int` is accepted as a `Float`; `Any` accepts values of different kinds.

```mamba
struct Point
  x :: Number
  y :: Number

struct Point3 implements Point
  z :: Number

blueprint Pixel implements Point
  x :: Number
  y :: Number
  constructor: (@x, @y) ->

struct Box<T>
  value :: T

distance = (a :: Point, b :: Point) :: Number ->
  Math.sqrt (a.x - b.x) ** 2 + (a.y - b.y) ** 2

origin :: Point =
  x: 0
  y: 0
deep :: Point3 =
  x: 3
  y: 4
  z: 12
px = make Pixel 6, 8
wrapped :: Box<Int> =
  value: 42
present distance(origin, deep), distance(origin, px), wrapped.value
```
Prints `5 10 42`. A `Point3` is a `Point` with more; a `Pixel` promises the `Point` members and the compiler checks the promise; a generic `Box<T>` is filled in where it is used. `distance` accepts the values that have the required point fields.

### Where it breaks

**By default a type error is a warning: the program still runs with the wrong value.** Save `age :: Int = "thirty"` followed by `present age` in a disposable file. Here is the relevant part of the warning, then the printed value.

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = "thirty"
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.

  Fix: make the value Int, or change the annotation to age :: String if String is what you meant.

  See https://mambascript.org/docs/reference/errors#ms2001
thirty
```

Run with `--strict` in your build and test scripts so a mismatch stops the build (exit code 1) instead of scrolling past. Keep examples designed to trigger warnings separate from the files you expect to pass.

**A plain type does not admit `nothing`.** `x :: String = nothing` is a type error ("this value is Null"). Say what you mean with `?`:

```mamba
x :: String? = nothing
x = "later"
present x
```
Prints `later`.

**A decimal is not an `Int`.** `i :: Int = 1.5` is an error, while `f :: Float = 1` is fine: whole numbers fit the wider types, not the reverse. Pick `Float` or `Number` for anything that may carry a fraction (prices, averages).

**Redeclaring a name with a different type is an error; reassigning it is not.** `n :: Int = 1` then `n = 2` is fine; `n :: String = "x"` afterwards is a double bind (MS2002). Annotate once, at the first assignment.

**Checks follow annotations, not values.** The checker knows the type of literals and of annotated names; a value that arrives untyped (from `JSON.parse`, a library, a parameter without an annotation) is `Any` and flows anywhere. Validate the data first. Then pass it to a function such as `(body :: Order) ->` so the compiler can check how the function uses the record. The [Types in depth](/docs/hard-parts/types-in-depth/) page covers what is and is not checked.

**Give a generic function a body.** For a form that works with both parsers, put `first<T> :: T[] -> T` on one line and `first = (items) -> items[0]` on the next. The annotation alone creates no function at runtime. See [Generics at call sites](/docs/fancy/generics-at-call-sites/).

**Types leave no trace.** Nothing checks at run time: a record built from user input with the wrong shape passes straight through an `:: Item` annotation unless the checker could see where it came from. Validate input with code; use types to keep the code honest.

### Reading laboratory: types in depth

A type annotation is a note to the compiler about what kind of value a name is meant to hold: `age :: Int`, `name :: String`, `items :: Order[]`. The compiler reads the notes, follows every assignment and every call, and tells you when a value does not fit, before the program runs. Where the checker cannot establish a type, `Any` lets the value pass through. This is *gradual* typing, where you add notes to the places that matter (the public surface of a model, a controller, a utility) and leave the rest alone. The notes cost nothing at run time, because they vanish from the compiled output. The hard part is knowing what the checker actually verifies, so that you trust it exactly as far as it deserves.

> **If you already know JavaScript:** annotations are `::` after the name, erased at compile time; `struct` is an interface; `T?` is `T | null | undefined`; `T[]`, `(A, B) -> R`, `A -> B -> C` are the array, function and curried function types; `blueprint C implements S` checks members against a struct; generics are `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, instantiated at the call. The checker warns by default and fails with `--strict`; there are no unions, literal types, narrowing or `.d.ts` files (see [vs TypeScript](/docs/reference/vs-typescript/)).

### Syntax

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

Built-in types: `Any`, `String`, `Int`, `Float`, `Number`, `Boolean`, `BigInt`, `Object`, `Null`, `Undefined`, `Void`.

### Examples

```mamba
# annotate the public surface; the compiler checks every assignment and call against it
struct Point
  x :: Int
  y :: Int

distance = (a :: Point, b :: Point) :: Number ->
  Math.hypot a.x - b.x, a.y - b.y

origin :: Point =
  x: 0
  y: 0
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

ints :: Box<Int> =
  value: 1
words :: Box<String> =
  value: 'one'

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
  unshipped = _.reject list, (order :: Order) -> order.shipped
  pending :: String[] = _.pluck unshipped, 'customer'
  addCents = (sum :: Int, order :: Order) :: Int -> sum + order.cents
  total :: Int = _.reduce list, addCents, 0
  {count: list.length, cents: total, pending}

money = (cents :: Int) :: String -> "$#{(cents / 100).toFixed 2}"

report = summarise orders
present report.count, money(report.cents), report.pending.join ', '
```
Prints `3 $60.75 Bran, Kestrel`. A caller who passes `summarise` a list of the wrong shape, or reads `report.total` instead of `report.cents`, hears about it at compile time; the output has no trace of `Order` or `Summary`.

### What is checked

The checker runs after parsing and before code generation, as a walk over the whole file. Where a type is known on both sides, it compares them; where either side is `Any`, it stays quiet. In order:

- **Assignments to annotated variables.** `x :: Int = 'a'` and a later `x = 'later'` are both reported: a name keeps the type of its first declaration. Plain reassignment with a fitting value is fine; a second annotation with a different type is an error.
- **Function arguments and returns.** Calling `add 1, 'x'` where `add` takes two `Int`s is reported; so is a body whose last expression does not fit the declared return type (`(n :: Int) :: String -> n`). A callback passed to a typed function parameter is checked against that parameter's function type.
- **Structs and `implements`.** An object assigned to a struct type must have every member with a fitting type; a `blueprint … implements S` must declare the members of `S` with fitting types.
- **Nullability.** `T` rejects `nothing`; `T?` accepts it. There is no narrowing: after `if x?`, `x` is still `T?` to the checker.
- **Arrays.** `Int[]` rejects a `String[]` value and a reassignment to one.
- **Generics.** A `struct Box<T>` used as `Box<Int>` has its `T` replaced by `Int` for that use, and the member values are checked against the result.
- **BigInt mixing.** `1n + 1` is reported (MS2007), because the engine would throw at run time.
- **Double declarations.** Two annotations for one name with different types.

An unknown type name can stop a strict build. An untyped value inferred as `Any`, on the other hand, can pass through without a diagnostic. Check external data at runtime.

The numeric chain deserves a word: `Int` is the narrowest, `Float` is wider and `Number` is the broadest of the three. A whole number fits a `Float` slot and a decimal fits a `Number` slot; a decimal does not fit an `Int` slot (`n :: Int = 1.5` is reported). `String` and `Boolean` stand alone.

### The three modes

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

### Where it breaks

**The checker trusts `Any` completely.** A value typed as `Any`, such as a parsed JSON response, flows into any typed slot. The annotation then *documents* the shape and *checks later code against it*, but does not verify the value at run time. Validate at the boundary (see [Error-handling design](/docs/hard-parts/error-handling-design/)); annotate after it.

**Check the elements of typed arrays.** The strict checker rejects `xs :: Int[] = [1, 'two']` because the second value is a string. Use `[1, 2]` for integers. Choose `Any[]` only when mixed values are intentional.

**Define every required member.** If `Named` requires `name :: String`, a blueprint that `implements Named` must provide it. A constructor parameter such as `@name` defines the member. An empty constructor alone fails the strict check with MS2008.

**No narrowing, no unions.** `x :: Int?` stays nullable after `if x?`; there is no `Int | String`, no literal type, no `keyof`. Where you need one of several shapes, use a struct with a required tag that distinguishes the cases, or `Any` with a run-time `consider`.

**Types are structural, not nominal.** Two structs with the same members are interchangeable; a `{x :: Int, y :: Int}` literal fits `Point` whatever it was called. That is usually what you want, and occasionally lets a wrong-but-same-shaped value through.

**Annotations on the left, dots for modules.** `x :: App.Models.User` refers to a type inside a `module` namespace; a type the checker cannot find produces a warning and is treated as `Any`.

**`struct` produces no code.** You cannot `grab` a struct from another file at run time, because nothing exists to grab. Structs are per-file today; repeat the declaration or keep the typed surface and its types in the same file.

**Untyped JavaScript libraries stay untyped.** There are no declaration files, so `express()`, `mongoose.model` and friends are `Any`. Annotate the functions *you* write around them.

**Generics are instantiated at the use site only.** `f<T> :: (T) -> T` checks each call with the `T` that call supplies; there is no inference of `T` from the argument when it is not written, so `f<Int> 1` is the explicit form.

**A type error in `warn` mode still runs the program.** The output is produced and executed; the message went to standard error. If a mistake "did nothing", check the terminal, or run with `--strict`.

### Checkpoint: typed-scoreboard

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=typed-scoreboard
struct ScoreEntry
  name :: String
  score :: Number
formatEntry = (entry :: ScoreEntry) :: String -> "#{entry.name}: #{entry.score}"
validEntry = (entry) ->
  entry? and typeof entry.name is 'string' and typeof entry.score is 'number' and Number.isFinite(entry.score) and entry.score >= 0
sample =
  name: 'Aria'
  score: 0
panic 'zero rejected' unless validEntry sample
panic 'string score accepted' if validEntry {name: 'Bron', score: '10'}
panic 'format failed' unless formatEntry(sample) is 'Aria: 0'
present 'ok: typed-scoreboard'
```

## Where it breaks

A successful strict compile is not proof that external data is valid. A missing field can still arrive through an unchecked runtime boundary, and an annotation should not replace an explicit check there. A broad or unknown value may hide the very contradiction you expected the checker to find. Keep an intentional bad example in your own temporary file for a diagnostic drill, then remove it from the accepted program. Do not weaken strict mode just to make the message disappear.

## Your turn

Define a ScoreEntry struct with name and score fields, then annotate a formatting function and a total function. Test an empty array, a zero score and two positive scores. Write a validator for parsed input that checks the object, the field kinds and any domain restriction such as a nonnegative score. Distinguish an absent player from a player with score zero. Make the invalid-input message describe the field that failed.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build a typed scoreboard import flow. Read a JSON string containing fictional entries, parse it under attempt, and validate every entry before passing it to typed calculations. Return a tagged failure with an index and reason if one entry is malformed. Keep parsing errors separate from shape errors and shape errors separate from domain errors. The accepted core should calculate total, highest score and display lines without converting strings or inventing defaults. Your evidence includes a valid list, an empty list, malformed JSON, a missing score, a string score and a negative score. Create a temporary compile-time mismatch and record the diagnostic code, location and fix in your notes; the final checked source must not contain the mismatch. Explain one case the checker can catch and one case only your runtime validator can catch. Add the import flow to a copy of your arena scoreboard so a failed import cannot overwrite a valid existing result.

## Side quests

Read [Structs and types](/docs/basics/structs-and-types/), [Types in depth](/docs/hard-parts/types-in-depth/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

### Read the whole diagnostic before changing a type

The error reference maps diagnostic codes to the rule, cause and repair. In a disposable copy of your scoreboard, introduce one incompatible annotated assignment. Record the code, highlighted source location and suggested fix; then repair the actual value or contract and compile again. Do not switch strict checking off to make the message disappear. A passing compile proves the checker accepts the declared relationship, so retain separate runtime validation for untrusted input. Read [read the whole diagnostic before changing a type](/docs/reference/errors/) and save the result with this session’s artifact.

## Before next session

Keep adding useful annotations to internal calculations, collections and named callbacks, not just exported functions. The typed summary uses `_.reject` for shipped orders, `_.pluck` for customer names and `_.reduce` with an explicit zero for cents. Empty input therefore produces zero cents and an empty pending list. Runtime boundary validation still handles data that did not originate in checked source.

State which checks happen before JavaScript is emitted and which happen when imported data arrives. Explain why a struct declaration alone is not a runtime validator. Keep the diagnostic evidence separate from the accepted runnable source. In the async workshop, the same typed core will receive values after waiting, and those values still need trustworthy boundaries.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
