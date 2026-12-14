---
title: Functions and defaults
section: docs
tier: basics
description: Naming a piece of work so you can run it anywhere, giving it inputs with fallback values, getting a result back, and calling it without parentheses.
sessions: [3.2]
go-deeper: ["YDKJS: Scope & Closures ch7 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch7.md", "MDN: Default parameters — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters", "Book: 03 Functions"]
---
# Functions and defaults

A function is a piece of work with a name: `square = (n) -> n * n`. The names in parentheses are its parameters (the inputs it expects), the arrow `->` separates them from the body, and the body's last expression is what the function gives back, so there is usually no need to write `return`. A parameter can carry a default (`greeting = "Hello"`) that is used when the caller leaves it out. Calling a function can be done with parentheses, `square(4)`, or without, `square 4`, as long as there is at least one argument.

> **If you already know JavaScript:** `->` is a `function` expression with an implicit `return` of the last expression; `=>` keeps the outer `this` (it compiles to a function with `this` captured, not to an arrow, so `arguments` is its own); defaults are `== null` checks, so `nothing` triggers them too; there are no function declarations, so a function cannot be called above the line that assigns it.

## Syntax

| Form | Meaning |
|---|---|
| `name = (a, b) -> body` | a function of two parameters; one-line body |
| `name = (a, b) ->` + indented lines | multi-line body; the last expression is the result |
| `name = -> body` | no parameters |
| `(a, b = 2) -> …` | `b` defaults to 2 when the caller passes `nothing`, `missing` or nothing at all |
| `(a, b = a * 2) -> …` | a default may use an earlier parameter |
| `(items...) -> …` | collect any number of arguments into a list ([Rest and spread](/docs/basics/rest-and-spread/)) |
| `({name, level}) -> …` | take a record apart on the way in ([Destructuring](/docs/basics/destructuring/)) |
| `return value`, `return` | leave early with a value, or with `missing` |
| `f a, b`, `f(a, b)`, `f(a)(b)` | calls; without parentheses the arguments run to the end of the line |
| `f()` | a call with no arguments needs the parentheses |
| `(x) => @x + x` | a function that keeps the surrounding `@` ([Blueprints](/docs/basics/blueprints/)) |

A function is a value: it can be stored, passed to another function (`list.map square`) and returned from one.

## Examples

```mamba
square = (n) -> n * n
present square 4
present square(2) + square(3)
```
Prints `16` and `13`. Without parentheses the argument runs to the end of the line, so the sum needs parentheses around each call’s arguments.

```mamba
greet = (name, greeting = "Hello") -> "#{greeting}, #{name}!"
present greet "Ava"
present greet "Ava", "Welcome back"
present greet "Ava", nothing
```
Prints `Hello, Ava!`, `Welcome back, Ava!`, `Hello, Ava!`. A default steps in when the argument is left out, and also when it is `nothing` or `missing`.

```mamba
describe = (player) ->
  if player.hp <= 0
    return "#{player.name} is down"
  status = if player.hp < 50 then "hurt" otherwise "fine"
  "#{player.name} is #{status} (#{player.hp} hp)"

present describe {name: "Ava", hp: 20}
present describe {name: "Bo", hp: 0}
```
Prints `Ava is hurt (20 hp)` and `Bo is down`. `return` leaves early; otherwise the last line is the result.

```mamba
counter = (start = 0) ->
  count = start
  -> count += 1

next = counter 10
next()
next()
present next()
present [1, 2, 3].map((n) -> n * 10)
present [3, 1, 2].sort (a, b) -> a - b
```
Prints `13`, `[ 10, 20, 30 ]`, `[ 1, 2, 3 ]`. A function can return a function that remembers `count`; functions are also handed to `map` and `sort` as arguments, with or without parentheses.

```mamba
prices = {tea: 2.5, cake: 4.75, soup: 3.2}

lineTotal = (item, quantity = 1, discount = 0) ->
  panic "unknown item: #{item}" unless Object.hasOwn prices, item
  price = prices[item]
  price * quantity * (1 - discount)

orderTotal = (lines, memberDiscount = 0) ->
  total = 0
  forEvery {item, quantity} in lines
    total += lineTotal item, quantity, memberDiscount
  total

order = [{item: "tea", quantity: 2}, {item: "cake"}, {item: "soup", quantity: 3}]
present lineTotal "tea"
present lineTotal("cake", 2).toFixed 2
present orderTotal(order).toFixed 2
present orderTotal(order, 0.1).toFixed 2
```
Prints `2.5`, `9.50`, `19.35`, `17.42`. Two functions with defaults, one calling the other; `{item, quantity}` in the loop takes each line apart, and the missing `quantity` on the cake line falls back to 1 inside `lineTotal`. The `panic` line refuses an item that is not on the menu.

## Where it breaks

**A call with no arguments needs parentheses.** `next` by itself is the function; `next()` runs it:

```mamba
hello = -> "hi"
present hello
present hello()
```
Prints `[Function: hello]` and then `hi`.

**Without parentheses, arguments run to the end of the line.** `present square 2 + 1` is `present(square(2 + 1))`, and `f a, g b, c` is `f(a, g(b, c))`:

```mamba
square = (n) -> n * n
present square 2 + 1
present square(2) + 1
add = (a, b) -> a + b
present add 1, add 2, 3
```
Prints `9`, `5`, `6`. When a call is one argument among several, give it parentheses.

**A function that ends with a loop returns the collected list.** Everything is an expression, so a loop in the last position builds a list of its body's values. End with `return` when the loop is there for its effects:

```mamba
announce = (names) ->
  forEvery name in names
    present "welcome #{name}"
  return

present announce ["Ava"]
```
Prints `welcome Ava` then `undefined`. Without the `return`, the result would be `[ undefined ]`.

**A function cannot be called before the line that creates it.** There are no function declarations; `f = -> …` is an assignment, and `f` is `missing` until that line runs:

```mamba
attempt
  early()
onFail err
  present err.message
early = -> "too soon"
present early()
```
Prints `early is not a function` and then `too soon`. Define functions above their first use, or inside another function that runs later.

**Defaults replace `nothing` as well as `missing`.** `greet "Ava", nothing` uses the default; if `nothing` must be a real value, check `arguments.length` or use an explicit sentinel.

**A parameter is local; an assignment to an outer name is not.** `(score) -> score = 0` changes only its own `score`; `-> score = 0` changes the `score` outside. See [Variables and assignment](/docs/basics/variables-and-assignment/).

**`=>` keeps `@`, and that is all it does differently.** Inside a method, a callback written with `->` loses track of the object; `=>` keeps it. `arguments` inside `=>` is the function's own, so use `(args...) ->` when you need the argument list. The [this](/docs/hard-parts/this/) page has the four rules.

## In the course

- 3.2 Spell Crafting: Functions, Scope, Closures, and Array Methods (/learn/3-2-spell-crafting/)

## Go deeper

- You Don't Know JS: Scope & Closures, chapter 7 "Using Closures" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch7.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Default parameters — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters
- Smooth MambaScript: 03 Functions (/book/03-functions/)
- Fancy Stuff: Implicit calls (/docs/fancy/implicit-calls/); do (/docs/fancy/do/); The Hard Parts: Scope and closures (/docs/hard-parts/scope-and-closures/); Everything is an expression (/docs/hard-parts/everything-is-an-expression/)
- Reference: Program structure (/docs/reference/#program-structure); Destructuring defaults (/docs/reference/#destructuring-defaults)
