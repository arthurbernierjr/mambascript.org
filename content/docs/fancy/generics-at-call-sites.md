---
title: Generics at call sites
section: docs
tier: fancy
description: Tell the type checker which concrete types a generic function, struct or blueprint is being used with, by writing them in angle brackets at the place you call it.
sessions: [3.11, 9.1]
go-deeper: ["MDN: TypeScript is not JavaScript; see the vs TypeScript reference page", "Book: A1 Language Extras", "Reference: Types"]
---
# Generics at call sites

A *generic* is a function, struct or blueprint written once for many types: a `first` that returns the first
item of a list of anything, a `Box` that holds a value of some type `T`. The letters in angle brackets,
`first<T>` or `Box<T>`, are *type parameters*: placeholders filled in later. At a *call site*, the place
where you actually use the generic, you fill them in: `first<Int> numbers`, `b :: Box<Int>`,
`make Cell<String> 'x'`. The checker then knows the result is an `Int`, that the box holds an `Int`, that the
cell was built from a `String`, and it complains when the values disagree. None of this reaches the running
program: types are erased, and the output is the same as if the brackets were not there.

> **If you already know JavaScript:** there is no JavaScript here at all; `first<Int> xs` compiles to
> `first(xs)`. If you know TypeScript, this is `first<number>(xs)`, checked at compile time and gone at run
> time, with the difference that MambaScript's checker warns by default and only fails under `--strict`.

## Syntax

| Form | Meaning |
|---|---|
| `name<T, U> :: T[] * (T -> U) -> U[]` | declare a generic function type; `T` and `U` are placeholders |
| `name<Int, String> list, fn` | call it with the placeholders filled in (the brackets touch the name, then a space, then the arguments) |
| `struct Box<T>` with `value :: T` | a generic struct |
| `b :: Box<Int> = {value: 1}` | the struct instantiated in an annotation |
| `blueprint Cell<A>` with `constructor :: A -> ()` | a generic blueprint |
| `make Cell<Int> 5`, `new Cell<String>('x')` | construct with the placeholder filled in |

In MambaScript 2.0 a generic function or blueprint must be given its type arguments at every call. The
checker does not infer them from the arguments yet (that is on the roadmap as "generics at call sites" in a
richer checker), and a call without them can crash the checker instead of reporting an error; see below.

## Readable alternative

The plain form is to write the function for one concrete type, or to leave it untyped so it is `Any` and
never checked. Generics earn their brackets when the same helper is used with several types and you want
each use checked.

```mamba
# fancy: generics-at-call-sites: <Int> fills in T so the checker knows first returns an Int (https://mambascript.org/docs/fancy/generics-at-call-sites)
first<T> :: T[] -> T
first = (list) -> list[0]
n :: Int = first<Int> [7, 8]

# the plain form: one type, no placeholders
firstNumber = (list :: Int[]) :: Int -> list[0]
m :: Int = firstNumber [7, 8]
present [n, m]
```
It prints `[ 7, 7 ]`.

## Examples

```mamba
first<T> :: T[] -> T
first = (list) -> list[0]
n :: Int = first<Int> [7, 8]
present n
s :: String = first<String> ['a', 'b']
present s
```
It prints `7` and `a`. One function, two instantiations, both checked.

```mamba
map<T, U> :: T[] * (T -> U) -> U[]
map = (list, fn) -> (fn item forEvery item in list)
labels :: String[] = map<Int, String> [1, 2, 3], (n) -> "#{n} items"
present labels
```
It prints `[ '1 items', '2 items', '3 items' ]`. `T` is the type going in, `U` the type coming out, and the
callback is checked against `T -> U`: a callback returning a number here would be a type error.

```mamba
struct Box<T>
  value :: T
b :: Box<Int> = {value: 1}
present b
```
It prints `{ value: 1 }`. The struct produces no code; only the annotation on `b` is checked.

```mamba
blueprint Cell<A>
  constructor :: A -> ()
  constructor: (@a) ->
c = make Cell<Int> 5
present c.a
d = make Cell<String>('x')
present d.a
```
It prints `5` and `x`. Both spellings of construction accept the type argument.

## Where it breaks

**The wrong type argument is an error at the annotation, not a guess.** The checker trusts the brackets you
wrote and compares the result with the declaration on the left (shown as text, because this program is
meant not to compile under `--strict`).

```text
map<T, U> :: T[] * (T -> U) -> U[]
map = (list, fn) -> (fn item forEvery item in list)
bad :: Int[] = map<Int, String> [1], (n) -> 's'

app.mamba:3:1  TypeError  bad is declared as Int[], but this value is String[]
```
With `--strict` the compile fails; without it the message is a warning and the program still runs.

**A struct instantiation checks every member.** `b :: Box<Int> = {value: 'x'}` reports
`b is declared as Box<Int>, but this value is {value :: String}`, and `make Cell<Int> 'nope'` reports
`expected Int, but this value is String` with the frame under the call.

**Leaving the brackets off is not inference.** Calling a generic function without type arguments
(`map [1, 2], (n) -> n * 2`) makes the 2.0 checker crash with `Cannot read properties of undefined (reading
'identifier')` instead of a diagnostic, and `make Cell 5` on a generic blueprint reports `expected A, but this
value is Int`, because the placeholder was never filled. Always write the brackets, or run with
`--no-typecheck` while porting.

**A structural return type on a generic function crashes the checker.** `pair<A, B> :: A * B -> {left :: A,
right :: B}` stops the compiler with `Cannot read properties of undefined (reading 'typeRef')`. Name the shape
as a struct and return the struct type instead.

**A generic struct as a return type is not instantiated.** With `wrap<T> :: T -> Box<T>`, the call
`wrap<Int> 3` is typed `Box<T>`, so `b :: Box<Int> = wrap<Int> 3` is rejected (`b is declared as Box<Int>, but
this value is Box<T>`). Until the checker learns to substitute there, annotate the variable from the value
(`b :: Box<Int> = {value: wrap<Int>(3).value}`) or leave the return type out.

**The brackets must touch the name.** `first <Int> xs` with a space is a chained comparison, not a type
argument: `a < b > c` compiles to `a < b and b > c`.

## In the course

- 3.11 Structs and types ([/learn/3-11-structs-and-types/](/learn/3-11-structs-and-types/)): annotations,
  nullable types, arrays, and the first struct.
- 9.1 Ancient Runes ([/learn/9-1-ancient-runes/](/learn/9-1-ancient-runes/)): types in MambaScript, with
  TypeScript for comparison, generics included.

## Go deeper

- Reference: [Types](/docs/reference/#types), the grammar table with every generic form, and
  [vs TypeScript](/docs/reference/vs-typescript/) for how the two type systems differ.
- The Basics page [Structs and types](/docs/basics/structs-and-types/) and the Hard Parts page
  [Types in depth](/docs/hard-parts/types-in-depth/).
- Smooth MambaScript, appendix A1 Language Extras ([/book/a1-language-extras/](/book/a1-language-extras/)).
- MDN has no page for this: generics exist only in the checker and leave nothing in the JavaScript.
