---
title: Types in depth
section: docs
tier: hard-parts
description: Try structs, generics, nullable values and function types in strict mode. Trace a string that slips into an integer and a missing field the checker can catch.
sessions: [9.1, 9.6, 10.1]
go-deeper: ["MDN: JavaScript data types and data structures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Reference: docs/vs-typescript — /docs/reference/vs-typescript/", "Book: 04 Data Structures"]
---
# Types in depth

Why can strict mode catch a misspelled field in an order summary and still let a string into a total? Follow the type of the value back to its source. A function that returns a named struct tells the checker which fields to expect. A value from `JSON.parse` can arrive as `Any` and pass through a typed assignment. This is *gradual typing*. You can add annotations one function at a time. The checker uses the types it knows and the generated JavaScript contains no runtime checks for those annotations.

> **Coming from TypeScript?** A `struct` plays a similar role to a structural interface. A nullable `T?` accepts both JavaScript `null` and `undefined`. See [MambaScript vs TypeScript](/docs/reference/vs-typescript/) for the differences.

**Running the examples.** The total uses a standard library helper to combine amounts. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

| Form | Meaning |
|---|---|
| `x :: T` | declare `x` of type `T` |
| `x :: T = v` | declare and assign |
| `(a :: T, b :: U) :: R -> …` | parameter and return types |
| `T?` | `T`, `nothing` or `missing` |
| `T[]`, `T?[]`, `T[]?` | an array of `T`, an array of nullable entries, a nullable array |
| `(A, B) -> R`, `A * B -> R` | a function type, two spellings |
| `A -> B -> C` | a curried function type |
| `()` | `Void` |
| `{x :: Int, y :: Int}` | an inline structural type |
| `struct Name` + indented `m :: T` lines | a named structural type |
| `struct Name implements A, B` | a struct that extends others |
| `struct S<T>`, `blueprint C<A>`, `f<T> :: …`, `f<Int> x`, `make C<Int>` | generics, instantiated where used |
| `blueprint X inheritsFrom Y implements Z` | a class whose members are checked against `Z` |
| `T...` | a splat parameter type |

The built-in types include `Any`, `String`, `Int`, `Float`, `Number`, `Boolean`, `BigInt`, `Object`, `Null`, `Undefined` and `Void`.

## Examples

In a project with MambaScript installed, save one block at a time as `app.mamba`. Run `npx mamba --strict app.mamba`. Try the suggested changes one at a time so you can tell which line changed the result.

### Which input can the compiler see?

```mamba
struct Point
  x :: Int
  y :: Int

distance = (a :: Point, b :: Point) :: Number ->
  Math.hypot a.x - b.x, a.y - b.y

origin :: Point = {x: 0, y: 0}
present distance origin, {x: 3, y: 4}

anything = JSON.parse '"7"'
count :: Int = anything
present typeof count, count + 1
```

Prints `5` and `string 71`. Replace `{x: 3, y: 4}` with `{x: 3}` and strict mode stops at the call to `distance`. Restore the point, then change the JSON from `'"7"'` to `'7'`. Both versions compile. Only the second prints `number 8`. The parser receives a quoted string in the first case and a number in the second.

What should you do if a count comes from outside? Try `Number.isSafeInteger anything` before you add one. If the count must also be nonnegative, check that separately. The question about a negative number belongs to your application.

### Three ways to add or multiply two integers

```mamba
maybeName :: String? = nothing
maybeName = 'Sera'
scores :: Int[] = [90, 85]
add :: (Int, Int) -> Int = (a, b) -> a + b
mul :: Int * Int -> Int = (a, b) -> a * b
curried :: Int -> Int -> Int = (a) -> (b) -> a + b
present maybeName, scores.length, add(1, 2), mul(3, 4), curried(1)(2)
```
Expect `Sera 2 3 12 3`. Both `add` and `mul` take two arguments at once. `curried` takes one and gives back a function. What would `curried(1)` give you without the second pair of parentheses?

### Can I leave out the field?

In [Ancient Runes](/learn/9-1-ancient-runes/) a clerk leaves the hero off a quest card. That’s different from saying the job is free. Try all three cards.

```mamba
struct Assignment
  title :: String
  hero :: String?

show = (card :: Assignment) :: String ->
  return 'Check the card' if card.hero is missing
  return 'Unclaimed' if card.hero is nothing
  "Taken by #{card.hero}"

present show {title: 'Gate', hero: 'Sera'}
present show {title: 'Gate', hero: nothing}
present show {title: 'Gate'}
```

Expect `Taken by Sera`, `Unclaimed` and `Check the card`. The checker accepts all three objects. A nullable member can be omitted. The missing key reads as `missing` and a JSON `null` reads as `nothing`. The program can distinguish them. What would happen if you replaced the two guards with `return 'Unclaimed' unless card.hero exists`?

Now remove `title` from one card. It’s required, even though `show` never reads it. That mismatch stops a strict build.

### Pick the type of the box

```mamba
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
Expect `1 one ann`. Change just the first box to `{value: 'one'}`. The `Int` between angle brackets tells the checker which type to substitute for `T`. Restore it. Now take out the `name :: String` line **inside the blueprint**. The `@name` parameter still supplies the member promised by `implements Named`. Change the constructor to `constructor: ->` as well and you’ll see [MS2008](/docs/reference/errors/#ms2008).

### Summarise the orders

All three orders count toward revenue. Which customers are still waiting for a shipment? What should we print if the list is empty?

```mamba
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
  addCents = (sum :: Int, order :: Order) :: Int -> sum + order.cents
  total :: Int = _.reduce list, addCents, 0
  {count: list.length, cents: total, pending}

money = (cents :: Int) :: String -> "$#{(cents / 100).toFixed 2}"

report = summarise orders
present report.count, money(report.cents), report.pending.join ', '
empty = summarise []
present empty.count, money(empty.cents), empty.pending.length
```

Prints `3 $60.75 Bran, Kestrel` and `0 $0.00 0`. The explicit zero in `_.reduce` supplies the total for an empty list. The filtered loop collects only the names of customers awaiting a shipment.

Try `present report.total`. Even though `report` has no annotation of its own, the checker can use the return type of `summarise`. It reports [MS2009](/docs/reference/errors/#ms2009), “Summary has no member total”. The local variable `total` goes into the field named `cents`. Read `report.cents` to get it back.

## What is checked

The checker runs after parsing and before code generation. Here are small changes you can try in the examples above.

| Change | What to expect |
| --- | --- |
| After `scores :: Int[] = [90, 85]`, write `scores = ['high']` | Reassignment still has to fit `Int[]`. Even a single string in `[90, '85']` is a mismatch. |
| Write `n :: Int = 1` and then `n :: String = 'one'` | A conflicting second declaration gives [MS2002](/docs/reference/errors/#ms2002). Use `n = 2` to update the same integer. |
| Call `add 1, 'x'` | The second argument fails its `Int` check. The checker also uses function types to check callbacks. |
| Define `show = (n :: Int) :: String -> n` | The last expression returns the wrong type. |
| Use `String` in place of `String?` for `maybeName` | The initial `nothing` fails its check. |
| Try `present 1n + 1` | Mixing `BigInt` and `Int` gives [MS2007](/docs/reference/errors/#ms2007). |

**Numeric types widen in one direction.** An `Int` fits a `Float` or a `Number`. A `Float` fits a `Number`. To test the reverse, write `n :: Number = 2` and then `m :: Int = n`. The checker sees the declared `Number` and rejects the second assignment, even though the original literal was a whole number.

## The three modes

| API option | CLI command | What happens |
| --- | --- | --- |
| `typeCheck: 'warn'` (default) | `npx mamba app.mamba` | Reports type problems on standard error and lets the program run |
| `typeCheck: 'error'` | `npx mamba --strict app.mamba` | Stops on a type error with exit code 1 |
| `typeCheck: 'off'` | `npx mamba --no-typecheck app.mamba` | Skips the type checker and still parses the source |

The `mambascript` CLI also accepts `--strict` and `--no-typecheck`. When Node loads source through `mambascript/register`, `MAMBA_TYPECHECK` sets the hook’s mode to `warn`, `error` or `off`. Use the command flags above for `mamba` itself.

Put `age :: Int = 'thirty'` in `app.mamba`. Run `npx mamba app.mamba` to see the disagreement and a suggested fix.

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = 'thirty'
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.

  Fix: make the value Int, or change the annotation to age :: String if String is what you meant.

  See https://mambascript.org/docs/reference/errors#ms2001
```

Run `npx mamba --strict --json app.mamba` to get an array of diagnostics on standard error. The first entry’s `code` is `MS2001`. Use `--strict` in builds that must stop on a type mistake.

### Does a struct strip extra fields?

Two programmers agree on what a letter needs. One sends along the entire incoming draft. The other builds a new object with just the fields the writer controls. Predict which one will still carry a sender supplied by the writer.

```mamba
struct Letter
  body :: String

incoming = JSON.parse '{"body":"Mind the step.","sender":"Sera"}'
copied :: Letter = incoming
picked :: Letter = {body: incoming.body}
present Object.hasOwn copied, 'sender'
present Object.hasOwn picked, 'sender'
```

You get `true`, then `false`. The annotation leaves the first object intact. Selecting a field still leaves you responsible for checking its value. Try a numeric body. In [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/), check the text and recipient before building the draft and take the sender from the authenticated request.

### Who decides which fields leave the server?

Sera’s registration draft asks for the role of host. The workshop issues every new arrival a learner seat. What happens if the whole draft goes back to the browser?

```mamba
struct Seat
  name :: String
  role :: String

seatFor = (draft) :: Seat? ->
  return nothing unless typeof draft?.name is 'string'
  name = draft.name.trim()
  return nothing unless name
  {name, role: 'Learner'}

present seatFor {name: ' Sera ', role: 'Host'}
present seatFor {name: '   '}
```

Look for Sera and Learner, then `null`. The rule lives in the function that builds a fresh seat. The struct alone would accept either role as a string. Compare this exercise with the public account reply in [Barrier Magic](/learn/10-1-barrier-magic/).

## Where it breaks

### My annotation was right and the value was wrong

A library result, a request body or the result of `JSON.parse` can flow into an annotated variable as `Any`. MambaScript doesn’t read TypeScript declaration files for packages. Wrap the read in a small function, check what you received and return a fresh object with just the accepted fields. See [Error-handling design](/docs/hard-parts/error-handling-design/) for deciding what the caller should receive on failure.

### My array was present but one entry was empty

`String?[]` describes an array with nullable entries. `String[]?` describes a list that can itself be absent. Try assigning `nothing` to each. Only the second accepts it. There’s a limit to the element check in MambaScript 2.0. Even `names :: String[]? = ['Sera', nothing]` can pass strict checking. Check every entry before using it as text.

### I already checked for an empty value

Define `x :: Int? = 3`. Inside `if x exists` try `n :: Int = x`. The guard runs at the right time, but the checker still treats `x` as nullable in the branch. This is a limit on **narrowing**, the ability to learn a more specific type from a condition. For several possible shapes, give each a tag such as `kind`. Use `consider` to select a branch and check the fields it needs. MambaScript 2.0 has no TypeScript literal unions or `keyof`.

### The wrong record has the right shape

A point on a map and a position on a screen can both have `x` and `y`. Structural checking looks at the fields. If you need to distinguish the coordinate systems, carry the units or the system along and test them. Adding a second struct name alone won’t do it.

**Check the spelling of type names.** `x :: App.Models.User` refers to a type inside a `module` namespace. A typo such as `x :: Nummber = 10` triggers [MS2010](/docs/reference/errors/#ms2010) and stops a strict build.

**A struct disappears.** There’s no runtime `Quest` value to `grab` in another file. With the single-file CLI, keep the struct near the functions that rely on it. A build tool using [incremental projects](/docs/reference/#incremental-projects) can also check statically imported local functions across participating files.

**Supply the type argument when it matters.** Define an identity function with `f<T> :: (T) -> T` followed by `f = (item) -> item`. Try `n :: Int = f "ten"`. This passes strict checking. Change the call to `f<Int> "ten"` and the checker reports MS2001. The explicit type argument tells the checker which value type to require.

## In the course

- [3.11 Structs and Types](/learn/3-11-structs-and-types/) checks saved scores before importing them.
- [9.1 Ancient Runes](/learn/9-1-ancient-runes/) puts a quest parser between JSON and the board.
- [9.6 The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) strengthens the guild hall one boundary at a time and checks its behavior with the Unit 7 tests.
- [10.1 Barrier Magic](/learn/10-1-barrier-magic/) applies validation to incoming requests.

## Go deeper

- [JavaScript data types and data structures on MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures) covers the values that remain at runtime.
- Compare [MambaScript and TypeScript](/docs/reference/vs-typescript/) and try [Migrating from TypeScript](/docs/hard-parts/migrating-from-typescript/).
- Review [Structs and types](/docs/basics/structs-and-types/), [Generics at call sites](/docs/fancy/generics-at-call-sites/) and [Types and coercion](/docs/hard-parts/types-and-coercion/).
- Read [Data Structures](/book/04-data-structures/) in Smooth MambaScript or look up [Types](/docs/reference/#types) in the language reference.
