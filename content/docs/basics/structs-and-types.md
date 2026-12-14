---
title: Structs and types
section: docs
tier: basics
description: Writing down what kind of value a variable, a parameter or a record member is meant to hold, so the compiler can tell you when something does not fit.
sessions: [3.11, 9.1]
go-deeper: ["YDKJS: Types & Grammar ch1 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md", "TypeScript handbook: Everyday types — https://www.typescriptlang.org/docs/handbook/2/everyday-types.html", "Book: A1 Language extras"]
---
# Structs and types

A type annotation says what kind of value a name is meant to hold: `age :: Int` means `age` holds a whole number. The compiler checks the program against its annotations before it runs and tells you, with a code frame, when a value does not fit. A `struct` names a shape for records (`struct Item` with `name :: String` and `price :: Float`), so a whole record can be checked at once. Annotations are optional, a name you leave bare is `Any` and never complained about, and they vanish from the compiled program, so they cost nothing at run time.

> **If you already know JavaScript:** types are erased at compile time like TypeScript's, but the system is small and gradual: `Any` by default, warnings by default (`--strict` makes them errors), structural `struct` types, `T?` for nullable, `T[]` for arrays and `(A, B) -> R` for functions; there are no union types, interfaces as such, or type inference beyond literals.

## Syntax

| Form | Meaning |
|---|---|
| `age :: Int` | declare `age` as an `Int` |
| `age :: Int = 30` | declare and assign |
| `(name :: String, level :: Int) -> …` | parameter types |
| `(name :: String) :: String -> …` | a return type after the parameter list |
| `label :: String?` | nullable: `String` or `nothing` |
| `names :: String[]` | a list of strings |
| `add :: (Int, Int) -> Int` | a function type (also `Int * Int -> Int`) |
| `struct Item` + indented `name :: String` lines | a named shape for records |
| `struct Item3 implements Item` + more lines | a shape that extends another |
| `blueprint Pixel implements Point` | check a blueprint's members against a struct |
| `struct Box<T>` with `value :: T`, used as `Box<Int>` | a generic struct |

Built-in types: `Any`, `String`, `Int`, `Float`, `Number`, `Boolean`, `Null`, `Undefined`, `Void`. `Int` values are accepted where `Float` or `Number` is required; not the other way round. The annotation needs spaces around `::`: `a :: B` is a type, `a::b` reaches a prototype.

| Mode | How | What happens on a mismatch |
|---|---|---|
| warn (default) | nothing to do | the message prints, the program still compiles and runs |
| error | `mamba --strict`, `MAMBA_TYPECHECK=error` | the compile fails with exit code 1 |
| off | `mamba --no-typecheck`, `MAMBA_TYPECHECK=off` | nothing is checked |

## Examples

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

tea :: Item = {name: "tea", price: 2.5}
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
Prints `set`, `5`, `two`. `String?` admits `nothing`; an `Int` is accepted as a `Float`; `Any` accepts everything, which is also what an unannotated name is.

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

origin :: Point = {x: 0, y: 0}
deep :: Point3 = {x: 3, y: 4, z: 12}
px = make Pixel 6, 8
wrapped :: Box<Int> = {value: 42}
present distance(origin, deep), distance(origin, px), wrapped.value
```
Prints `5 10 42`. A `Point3` is a `Point` with more; a `Pixel` promises the `Point` members and the compiler checks the promise; a generic `Box<T>` is filled in where it is used. `distance` accepts the `Point3` record and the `Pixel` instance because both supply `x` and `y`. The example reads `wrapped.value` separately.

## Where it breaks

**By default a type error is a warning: the program still runs with the wrong value.** You see the message, and then the output:

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = "thirty"
    | ^^^^^^^^^^^^^^^^^^^^^

  age :: Int means every value assigned to age must be Int. The value on this line is String.

  Fix: make the value Int, or change the annotation to age :: String if String is what you meant.

  See https://mambascript.org/docs/reference/errors#ms2001
thirty
```

Run with `--strict` in your build and test scripts so a mismatch stops the build (exit code 1) instead of scrolling past. Every example on this site is compiled that way.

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

## In the course

- 3.11 Structs and types: `struct`, `::` annotations, nullable, arrays, function types, `--strict`, the warning messages (/learn/3-11-structs-and-types/)
- 9.1 Ancient Runes: Types in MambaScript, with TypeScript for Comparison (/learn/9-1-ancient-runes/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 1 "Types" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- TypeScript handbook: Everyday types (for comparison) — https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
- Smooth MambaScript: A1 Language extras (/book/a1-language-extras/)
- The Hard Parts: Types in depth (/docs/hard-parts/types-in-depth/); Reference: MambaScript vs TypeScript (/docs/reference/vs-typescript/); Fancy Stuff: Generics at call sites (/docs/fancy/generics-at-call-sites/)
- Reference: Types (/docs/reference/#types)
