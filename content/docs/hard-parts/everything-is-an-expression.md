---
title: Everything is an expression
section: docs
tier: hard-parts
description: Most control structures can produce a value, so an if, a consider, an attempt or a loop can sit on the right of an equals sign or be the last line of a function, and a function returns its last line without being told.
sessions: [3.1, 3.2, 9.3]
go-deeper: ["YDKJS: Types & Grammar (1st ed.) ch5 Grammar — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: Expressions and operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators", "Book: 03 Functions"]
---
# Everything is an expression

In many languages a program is made of two kinds of thing: *statements*, which do something (an `if`, a loop, a `try`), and *expressions*, which are worth something (`2 + 2`, a function call). MambaScript lets many familiar statements serve as expressions. An `if` is worth the branch that ran; a `consider` is worth its matching `when`; an `attempt` is worth whichever of its blocks finished; a loop is worth the list of its body's values; and a function is worth its last line, so `return` is rarely written. This removes a whole category of temporary variables and makes a function read as a description of its answer. It also has a few consequences you must know, because a loop that quietly builds a list, or a `return` that is quietly missing, will surprise you until you do.

> **If you already know JavaScript:** JavaScript does not allow an `if` statement on the right of an assignment. MambaScript compiles `x = if c then a otherwise b` to an `if` that assigns in each branch (or a ternary), `x = consider …` to a `switch` inside an immediately-called function, and a loop in value position to a collecting function with an `accum$` array. A function implicitly returns its final expression. Finish with an explicit `return` when a trailing loop should run only for its side effects.

## Syntax

| Form | Meaning |
|---|---|
| `x = if c then a otherwise b` | the value of the branch that ran; `if` with no `otherwise` is `missing` when false |
| `x = consider v` + `when` lines | the value of the matching `when` body (or `otherwise`) |
| `x = attempt … onFail e …` | the last expression of the block that finished |
| `x = (expr forEvery item in list when cond)` | a comprehension: the collected values |
| `x = (body while cond)`, loops in tail position | the collected body values |
| `f = -> … last` | a function returns its last expression |
| `return` on its own line | return `missing` and stop collecting |
| `a = (b = 4) + 1` | assignment is an expression worth the assigned value |
| `do -> …` | run a block as a value |

## Examples

```mamba
# if, consider and attempt as values
grade = (score) ->
  if score >= 90 then 'A' otherwise if score >= 80 then 'B' otherwise 'C'

sizeOf = (n) ->
  consider n
    when 0 then 'none'
    when 1, 2 then 'few'
    otherwise 'many'

safeParse = (text) ->
  attempt
    JSON.parse text
  onFail
    'invalid'

present grade(95), grade(85), grade(10)
present sizeOf(0), sizeOf(2), sizeOf(7)
present safeParse('{"ok":1}'), safeParse('{nope')
```
Prints `A B C`, `none few many` and `{ ok: 1 } invalid`. None of the three functions says `return`, and none needs a temporary to hold the answer.

```mamba
# a loop used as a value collects its body
doubled = (n * 2 forEvery n in [1, 2, 3])
present doubled

tens = (xs) ->
  forEvery x in xs
    x * 10
present tens [1, 2]

countdown = (n) ->
  while n > 0
    n -= 1
present countdown 3
```
Prints `[ 2, 4, 6 ]`, `[ 10, 20 ]` and `[ 2, 1, 0 ]`. The second function has no comprehension syntax at all; the loop is simply its last line, so its values are returned. The third shows that `while` collects too, and that the collected value is the body's last expression (`n -= 1` is worth the new `n`).

```mamba
# an explicit return turns collecting off; an if that is not taken is worth missing
quiet = (xs) ->
  forEvery x in xs
    x * 10
  return
present quiet [1, 2]

maybe = (flag) -> if flag then 'taken'
present maybe(yes), maybe(no)
```
Prints `undefined` and `taken undefined`.

```mamba
# assignment is an expression and side effects happen in reading order
b = 0
a = (b = 4) + 1
present a, b
i = 1
present i++, ++i, i += 2
trail = []
note = (v) -> trail.push v; v
total = note(1) + note(2) * note(3)
present total, trail
```
Prints `5 4`, `1 3 5` and `7 [ 1, 2, 3 ]`.

```mamba
# a realistic one: a menu board computes every line as a value
struct Item
  name :: String
  price :: Float
  stock :: Int

menu = [
  {name: 'coffee', price: 3.5, stock: 12}
  {name: 'bagel', price: 2.75, stock: 0}
  {name: 'soup', price: 6, stock: 2}
]

describe = (item :: Item) :: String ->
  availability = consider
    when item.stock is 0 then 'sold out'
    when item.stock < 3 then "only #{item.stock} left"
    otherwise 'in stock'
  badge = if item.price >= 5 then '*' otherwise ''
  "#{item.name}#{badge}: #{availability}"

board = (describe item forEvery item in menu when item.stock > 0 or item.price < 3)
present board.join '\n'
cheapest = menu.reduce (best, item) -> if item.price < best.price then item otherwise best
present cheapest.name
```
Prints `coffee: in stock`, `bagel: sold out`, `soup*: only 2 left` and `bagel`. Every variable in `describe` is assigned from a construct that would be a statement elsewhere; `reduce`'s callback is a one-line `if` whose value is the accumulator.

## What a construct is worth

**`if` / `unless`.** The last expression of the branch that ran. With no `otherwise`, a skipped branch produces `missing`. That happens for a false `if` condition or a true `unless` condition. The postfix forms (`x if c`, `x unless c`) are the same `if` written after its body and are also expressions, though they read best as statements.

**`consider`.** The last expression of the `when` body that matched, or of `otherwise`. With no match and no `otherwise`, `missing`. Without a subject, each `when` is a boolean test and the first true one wins.

**`attempt`.** The last expression of the attempt block if it finished, otherwise of the `onFail` block. `regardless` runs but is never the value.

**Loops.** `forEvery`, `while`, `until` and `loop` in value position collect the last expression of each iteration into a new array, skipping iterations that `keepGoing` past the end. A comprehension `(expr forEvery x in xs when c)` is this with the body written first. A loop in *statement* position (not the last line, not on the right of `=`) still runs its body but skips the result array.

**Functions.** The last expression of the body. If the last line is an `if`, the return is pushed into each branch; if it is a loop, the loop is collected; if it is an assignment, the assigned value is returned; if it is a call to something that returns nothing, so does the function. `return` on its own line returns `missing`.

**Assignment.** The value assigned, which is why `a = b = 0` and `a = (b = 4) + 1` work. `x ?= v` and `x or= v` are expressions too.

**Blueprints and `do`.** `blueprint` is an expression worth the constructor (`Local = blueprint`), and `do ->` runs a block and is worth its result.

## What it compiles to

Reading the output of `mamba -c -p` makes the rules concrete. A function ending in `if` becomes an `if` with a `return` in each branch. A `consider` on the right of `=` becomes a `switch` inside a function that is called immediately, with `return` in each case. A collected loop becomes a function taking an `accum$` array, pushing each body value and returning the array; the comprehension and the tail-position loop produce the same code. An `attempt` as a value can become an immediately invoked function with a `return` in both `try` and `catch`. None of this costs anything you would not have written by hand, and when a `waitForIt` is inside, the wrapping function becomes `async` and is awaited. See [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) for the helpers' names.

## Where it breaks

**A function that ends in a loop returns a list you did not ask for.** Event handlers, setup functions and test bodies often end with a loop; each one builds and returns an array. An unexpected array can fail a test when the runner expects a promise or no return value. End the function with `return` when the loop's values are not the answer.

```mamba
setup = (names) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
present setup ['a', 'b']

setupQuiet = (names) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
  registry
present setupQuiet ['a', 'b']
```
Prints `[ true, true ]` and `{ a: true, b: true }`. The first version returns the collected `yes` values; the second says what it means.

**A function whose last line prints returns `missing`.** `present` returns nothing, so a helper that ends with `present …` returns `missing`, and so does a function ending in `return`. If a caller uses the value, put the value on the last line.

**`if` without `otherwise` is a legitimate value.** `x = if no then 1` leaves `x` as `missing`. Give the default branch a value, or use `x = (if c then 1) ? fallback` when `missing` is the signal you want.

**Side effects run in reading order, including inside one expression.** `note(1) + note(2) * note(3)` reads the three calls left to right even though `*` is applied first. Chained comparisons read each operand once, in order. A default parameter expression runs only when the argument is `nothing` or `missing`.

**A labeled loop in value position is an object.** `rows: forEvery …` on the last line of a function is read as an object with a key `rows`, not a label, because that is what the syntax means in value position. Put a result line after a labeled loop that ends a function.

**A `bail` inside `consider` leaves the `consider`, not the loop.** Because `consider` compiles to a `switch`, `bail` is its `break`. Label the loop (`items: forEvery …`, `bail items`) to leave the loop from inside a `when`.

**The value of a `consider` with no match is `missing`, not an error.** Add an `otherwise` that panics when every case should be covered: `otherwise panic "unknown kind #{kind}"`.

**Postfix forms bind to the nearest value, not the whole statement, after an implicit object.** `save name: n if ok` makes the `if` part of the value of `name`. Use an indented `if ok` block to guard the whole call. For a short inline record, `save {name: n} if ok` works too.

## In the course

- 3.1 Mana Basics (Variables, Data Types, Operators, and Control Flow): the first `if` that is worth something, and `consider` without `break` — /learn/3-1-mana-basics/
- 3.2 Spell Crafting (Functions, Scope, Closures, and Array Methods): the implicit return, and why `map` callbacks need no `return` — /learn/3-2-spell-crafting/
- 9.3 Trial of Wits (Algorithm Patterns and Whiteboard Practice): the slow version as the oracle, written as a comprehension — /learn/9-3-trial-of-wits/
- Unit 3 addition, "Everything is an expression" (`if`/`consider`/`attempt` as values, loops that collect, implicit return): this page is its reading.

## Go deeper

- You Don't Know JS: Types & Grammar, 1st edition, chapter 5 "Grammar" (statements and expressions, completion values, operator precedence) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapter; the explanations and code here are original.
- MDN: Expressions and operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators
- Smooth MambaScript, chapter 3, Functions — /book/03-functions/
- Reference: Program structure, Conditionals, Comprehensions — /docs/reference/#program-structure, /docs/reference/#conditionals, /docs/reference/#comprehensions
- Related pages: /docs/basics/if-unless-otherwise/, /docs/basics/consider-when/, /docs/fancy/comprehensions/, /docs/fancy/postfix-forms/, /docs/fancy/consider-without-subject/, /docs/hard-parts/reading-the-compiled-javascript/
