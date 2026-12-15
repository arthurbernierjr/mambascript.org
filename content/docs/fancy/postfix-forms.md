---
title: Postfix forms
section: docs
tier: fancy
description: Put a short condition or loop after an action, and check whether it controls a call, an assignment or just one value.
sessions: [3.1, 3.8]
---
# Postfix forms

`present "Free shipping" if total > 100` reads like a rule on a checkout page. **Postfix** means the condition comes after the action in the source. The program still tests the condition first.

## Readable alternative

For one short action, either version below works. Put the condition first when it is long or when several actions depend on it.

```mamba
total = 120
present "Free shipping" if total > 100

if total > 100
  present "Free shipping"
```

This prints `Free shipping` twice. Try `total = 100` and both calls are skipped. Use `>=` if an order of exactly 100 should also qualify.

## Syntax

| Form | When the action runs |
|---|---|
| `action if condition` | Once if the condition is truthy |
| `action unless condition` | Once if the condition is falsy |
| `action while condition` | Repeatedly while the condition is truthy |
| `action until condition` | Repeatedly while the condition is falsy |
| `action forEvery item in list` | Once per item, with an optional `when` filter |
| `return value if condition` | Leave the function early if the condition passes. |
| `bail if condition`, `keepGoing unless condition` | Leave a loop or skip to its next iteration. |

## Stop at the first matching rule

A large order ships free. Smaller orders cost 5 to ship within the US and 15 elsewhere. Keeping each early `return` beside its condition makes the priority visible.

```mamba
shippingFor = (order) ->
  return 0 if order.total > 100
  return 5 if order.country is "US"
  15

present shippingFor {total: 120, country: "US"}
present shippingFor {total: 100, country: "US"}
present shippingFor {total: 60, country: "NG"}
```

It prints `0`, `5` and `15`. The first order meets both conditions. The first `return` ends the call before the second test.

## Repeat one action

```mamba
count = 5
count -= 1 while count > 2
present count

level = 7
level -= 1 until level is 7
present level
```

It prints `2` and `7`. Both loops test before every pass. The second loop already meets its stopping condition, so it runs zero times.

```mamba
menu = ["rice", "cheese", "beans"]
present food.toUpperCase() forEvery food in menu when food isnt "cheese"
```

It prints `RICE` and `BEANS`. The `when` filter skips cheese. Use a [comprehension](/docs/fancy/comprehensions/) to collect the names in a list.

## What does the condition control?

### An assignment or its value

```mamba
total = 40
label = "Standard"
label = "Free" if total > 100
present label

label = ("Free" if total > 100)
present label

label = if total > 100 then "Free" otherwise "Standard"
present label
```

It prints `Standard`, `undefined` and `Standard`. The first condition skips the assignment, preserving the old label. The parentheses in the second assignment turn the conditional into a value. A failed test gives `missing`, which prints as `undefined`. A trailing `if` has no `otherwise`. Put `if` first when both outcomes should supply a label.

### A call or one field

Imagine that `save` writes a customer record. Should an unfinished record be saved with a missing name, or should you skip saving entirely?

```mamba
save = (record) -> present record
ready = no

save name: ("Ada" if ready)

if ready
  save {name: "Bo"}

save {name: "Cy"} if ready
present "Done"
```

It prints `{ name: undefined }` and `Done`. The parentheses limit the first condition to the name field. The indented block and the braced record both guard the whole call. Set `ready` to `yes` and all three records print before `Done`.

## Where it breaks

**Watch for an unbraced record.** In `save name: "Ada" if ready` the condition applies to the last field. MambaScript 2.0.4 warns with [MS2011](/docs/reference/errors/#ms2011) and still calls `save` in the default mode. With `--strict`, compilation stops. Use one of the explicit forms above.

**Avoid stacking conditions.** In `tick() if ready unless paused` the last condition runs first. When paused, the program skips the check of `ready`. Preserve that order with a single condition, especially if either check calls a function.

```mamba
ready = yes
paused = no
if not paused and ready
  present "tick"
```

It prints `tick`. Change `paused` to `yes` and nothing prints.

**Give `of` an indented body.** Both `present key forEvery key, count of stock` and `(key forEvery key, count of stock)` are invalid. The default parser reports [MS1121](/docs/reference/errors/#ms1121). You can still collect the result of a block loop.

```mamba
stock = {tea: 2, cake: 0}
available = forEvery own key, count of stock
  keepGoing if count is 0
  key
present available
```

It prints `[ 'tea' ]`. `own` limits the loop to the record's own keys. `keepGoing` skips the sold-out cake before its key reaches the list.

## If you already know JavaScript

`go() if ready` compiles to a regular JavaScript `if` with `go()` inside it. The same test-first rule applies to trailing `while` and `until`, even though the action appears first on the page.

## Go deeper

- [if, unless, otherwise](/docs/basics/if-unless-otherwise/) and [while, until, loop](/docs/basics/while-until-loop/)
- [Everything is an expression](/docs/hard-parts/everything-is-an-expression/) and the [style guide](/docs/reference/style-guide/)
- [Conditionals](/docs/reference/#conditionals) and [Loops](/docs/reference/#loops)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- MDN on [if...else](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else) and [while](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while)
