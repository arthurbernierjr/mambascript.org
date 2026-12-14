---
title: Variables and assignment
section: docs
tier: basics
description: How a name comes to hold a value, how to change it, and where in a program that name can be seen.
sessions: [3.1, 3.13]
go-deeper: ["YDKJS: Scope & Closures ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch1.md", "MDN: var — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var", "Book: 02 Basic MambaScript"]
---
# Variables and assignment

A variable is a name that holds a value. In MambaScript you make one by giving it a value: `score = 0` creates `score` the first time, and `score = score + 10` changes it afterwards; there is no separate "declare" step and no keyword before the name. A variable belongs to the function it is first assigned in and can be seen anywhere inside that function, including inside smaller functions written within it.

> **If you already know JavaScript:** every first assignment becomes a single `var` hoisted to the top of the enclosing function; there is no `let`, `const` or block scope, and an assignment inside a nested function to a name that exists outside reuses the outer variable instead of shadowing it.

## Syntax

| Form | Meaning |
|---|---|
| `name = value` | create `name` (first time) or change it |
| `a = b = 0` | several names, one value |
| `total += 5`, `hp -= 1`, `n *= 2`, `n /= 2`, `n %= 3` | update in place |
| `name or= "anon"` | assign only when the current value is `no`-like |
| `options ?= {}` | assign only when the current value is `nothing` or `missing` |
| `flag and= ready` | assign `ready` only if the current `flag` is truthy |
| `[a, b] = pair`, `{name, level} = player` | take a value apart into names ([Destructuring](/docs/basics/destructuring/)) |

An assignment is also an expression with the assigned value as its result, so `present (n = 5) + 1` prints `6` and `if match = text.match pattern` tests the result it just stored. Names use letters, digits, `_` and `$`, and cannot start with a digit; the sentence words (`share`, `make`, `bail`, …) are [reserved](/docs/reference/reserved-words/).

## Examples

```mamba
score = 0
score = score + 10
score += 5
present score
```
Prints `15`. The first line creates `score`; the next two change it.

```mamba
a = b = 3
present a, b
present (c = 4) + 1
present c
```
Prints `3 3`, `5`, `4`. Chained assignment gives several names one value, and an assignment in parentheses is a value you can use at once.

```mamba
title = missing
title or= "untitled"
present title
options = nothing
options ?= {port: 3000}
present options.port
```
Prints `untitled` and `3000`. `or=` and `?=` fill in a value only when nothing useful is there yet; see [Comparisons](/docs/basics/comparisons/) for the difference between them.

```mamba
count = 0
bump = -> count += 1
bump()
bump()
present count

reset = -> count = 0
reset()
present count
```
Prints `2` then `0`. A function that assigns to a name that already exists outside it changes that outer variable; that is what lets a counter or a cache be shared.

```mamba
inventory = {potion: 2, sword: 1}

take = (item) ->
  stock = inventory[item] orElse 0
  if stock is 0
    present "no #{item} left"
    return no
  inventory[item] = stock - 1
  present "took a #{item}, #{inventory[item]} left"
  yes

take "potion"
take "potion"
take "potion"
take "shield"
present typeof stock
```
Prints `took a potion, 1 left`, `took a potion, 0 left`, `no potion left`, `no shield left`, and finally `undefined`. `stock` is first assigned inside `take`, so it belongs to `take` and does not exist outside; `inventory` was created at the top level, so `take` can see and change it.

## Where it breaks

**A variable exists from the top of its function, with the value `missing`, before the line that assigns it.** Reading it early is not an error, which can hide a bug:

```mamba
present typeof hoisted
hoisted = 5
present hoisted
```
Prints `undefined` then `5`. Assign a variable before the code that reads it, and read [Scope and closures](/docs/hard-parts/scope-and-closures/) for why the language works this way.

**There is no block scope.** A variable first assigned inside an `if` or a loop body belongs to the whole function around it and is still there after the block ends:

```mamba
if yes
  stays = "set inside the if"
present stays

forEvery n in [1, 2, 3]
  last = n
present n, last
```
Prints `set inside the if` and then `3 3`. The loop variable `n` also keeps its last value after the loop.

**Assigning to an outer name inside a function reuses it; it never makes a new, local variable.** The only way to get a local variable with the same name is to make it a parameter:

```mamba
score = 100
sameName = -> score = 1
sameName()
present score

asParameter = (score) -> score = 2
asParameter 50
present score
```
Prints `1` (the outer `score` was changed) and then `1` again (the parameter version left it alone). Pick a different name inside the function, or pass the value in as a parameter.

**Closures made in a loop share the loop variable.** Three functions created in a loop all see the loop's final value:

```mamba
callbacks = []
forEvery n in [1, 2, 3]
  callbacks.push -> n
present (cb() forEvery cb in callbacks)

captured = []
forEvery n in [1, 2, 3]
  captured.push do (n) -> -> n
present (cb() forEvery cb in captured)
```
Prints `[ 3, 3, 3 ]` and then `[ 1, 2, 3 ]`. `do (n) ->` calls a function at once with the current `n`, giving each callback its own copy; it is a Fancy form, explained at [do](/docs/fancy/do/).

**A keyword or a literal cannot be assigned to.** `share = 1`, `yes = 2` and `5 = x` are compile errors (MS1105, MS1106); the message says which word you hit. Rename the variable.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.13 Scope and closures: how MambaScript declares variables, hoisting as compiled, `do`, closures in loops (/learn/3-13-scope-and-closures/)

## Go deeper

- You Don't Know JS: Scope & Closures, chapter 1 "What's the Scope?" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch1.md; chapter 5 "The (Not So) Secret Lifecycle of Variables" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch5.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: var — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- The Hard Parts: Scope and closures (/docs/hard-parts/scope-and-closures/)
- Reference: Program structure (/docs/reference/#program-structure)
