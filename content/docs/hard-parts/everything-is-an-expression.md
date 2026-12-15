---
title: Everything is an expression
section: docs
tier: hard-parts
description: Follow the value of a condition, a loop or an error handler into an assignment or a function result.
sessions: [3.1, 3.2, 3.8, 9.3]
---
# Everything is an expression

What does a function return when it ends in a loop? Try predicting the last line before running this example.

```mamba
register = (names) ->
  roster = {}
  forEvery name in names
    roster[name] = yes

present register ["Ada", "Bo"]
```

It prints `[ true, true ]`. Each assignment gives back the value it stored. The loop collects those two values into a list, and the function returns the list. The roster was built correctly, but the caller never received it.

An **expression** is code that produces a value. A **statement** is a step in a program. Many MambaScript constructs can do either job. A **value position** is a place where a result is needed, such as the right side of an assignment, an argument to a call or the final expression of a function. In that last position MambaScript supplies an **implicit return**.

## Choose what the caller receives

Move the roster onto its own line after the loop. Now the loop does the work and the last line chooses the result.

```mamba
register = (names) ->
  roster = {}
  forEvery name in names
    roster[name] = yes
  roster

present register ["Ada", "Bo"]
```

It prints `{ Ada: true, Bo: true }`. With no names, this version returns an empty record. The first version returns an empty list.

If a function only sends output, end it with a bare `return` to avoid collecting the results of all those calls.

```mamba
announce = (names) ->
  forEvery name in names
    present "Welcome, #{name}"
  return

result = announce ["Ada", "Bo"]
present result
```

It prints `Welcome, Ada`, `Welcome, Bo` and `undefined`. A bare `return` ends the function with `missing`. Without that line, each call to `present` would contribute one `missing` to the returned list.

## Syntax

| Form | Result |
|---|---|
| `if test then a otherwise b` | The selected branch's last expression. `unless` reverses the test. |
| `consider item` with `when` branches | The first matching branch's last expression, or the fallback. |
| `attempt` with `onFail` | The successful block's last expression, or the handler's if it recovers. |
| `forEvery`, `while`, `until` or `loop` in a value position | A list of the body results collected before the loop stops. |
| `(value forEvery item in items when test)` | A comprehension that collects one value per item passing the filter. |
| `a = (b = 4) + 1` | Stores `4` in `b` and `5` in `a`. |
| `do -> …` | Runs the function immediately and gives back its result. |
| `Local = blueprint` | Stores the blueprint's constructor in `Local`. |

The title is shorthand. Control words like `return`, `bail` and `keepGoing` direct execution. You cannot use them as ordinary values wherever a number or string would fit.

## Turn a decision into a value

A menu board needs one line per item. `consider` selects the availability text, `if` chooses a marker for higher prices, and the final string combines the answers.

```mamba
menu = [
  {name: "coffee", price: 3, stock: 12}
  {name: "bagel", price: 2, stock: 0}
  {name: "soup", price: 6, stock: 2}
]

describe = (item) ->
  availability = consider
    when item.stock is 0 then "sold out"
    when item.stock < 3 then "only #{item.stock} left"
    otherwise "in stock"
  badge = if item.price >= 5 then "*" otherwise ""
  "#{item.name}#{badge}: #{availability}"

board = (describe item forEvery item in menu)
present board.join "\n"
```

It prints three lines.

```text
coffee: in stock
bagel: sold out
soup*: only 2 left
```

With no subject after `consider`, each `when` supplies its own test. The bagel satisfies both tests. Put the zero check first so the board never says “only 0 left”. To hide sold-out items entirely, add `when item.stock > 0` after `in menu` in the comprehension.

### What happens when no branch runs?

```mamba
badge = if no then "New"
label = consider 3
  when 1 then "Small"
  when 2 then "Medium"

present badge, label
present label orElse "Other size"
```

It prints `undefined undefined` and `Other size`. Both decisions produced `missing`. Use `otherwise` when every path needs a result, or `orElse` when the caller should choose the default. A trailing condition can also skip a whole assignment and preserve an earlier value. See [Postfix forms](/docs/fancy/postfix-forms/).

## Recover a value from a failed step

```mamba
readCount = (text) ->
  attempt
    JSON.parse text
  onFail err
    panic err unless err areYouA SyntaxError
    missing
  regardless
    present "Checked input"

present readCount "0"
present readCount "oops"
```

It prints `Checked input`, `0`, `Checked input` and `undefined`. The successful parse supplies the first result. The handler supplies the second. Cleanup runs first on the way out, and its last expression leaves the chosen result intact. An explicit `return` or `panic` in `regardless` can override that result. See [Error handling](/docs/basics/attempt-onfail/).

## Decide which iterations contribute a result

A filter leaves out entries. A conditional **inside** the loop can leave a place for each input, even if its result is `missing`.

```mamba
stock = [3, 0, 2]

byShelf = forEvery count in stock
  if count > 0 then count

available = forEvery count in stock
  keepGoing if count is 0
  count

present byShelf
present available
present (count forEvery count in stock when count > 0)
```

It prints `[ 3, undefined, 2 ]`, `[ 3, 2 ]` and `[ 3, 2 ]`. The first list keeps shelf positions aligned with the original list. `keepGoing` jumps over the collection step. A `when` filter gives the shorter list directly.

```mamba
countdown = (n) ->
  while n > 0
    n -= 1

present countdown 3
present countdown 0
```

It prints `[ 2, 1, 0 ]` and `[]`. The assignment produces the new count on every pass. A loop that never runs contributes no values. A collected loop needs room for its results, so let it run as a statement when you only need its effects.

## Follow the evaluation order

```mamba
trail = []
note = (value) ->
  trail.push value
  value

total = note(1) + note(2) * note(3)
present total, trail
```

It prints `7 [ 1, 2, 3 ]`. The calls run left to right. Multiplication has higher precedence than addition, so the arithmetic is `1 + (2 * 3)`. If `note` ended at `trail.push value` it would return the new length of the list. Try `note(4)` as the first call. The total becomes `10` with the final `value` line and stays `7` without it.

## What it compiles to

Save the menu example in `menu.mamba` and run `mamba -c -p menu.mamba`. Look for a `switch` inside a function called immediately to supply `availability`. The simple `if` becomes a conditional expression. The comprehension builds an array named something like `accum$` and pushes each description into it. Compare that with the second `register` example, where the loop fills the roster and needs no result array. See [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/).

## Where it breaks

**A label can become a record key.** In the final position of a function, `rows: forEvery …` can produce a record with a `rows` field holding the collected results. Put a separate result after a labeled loop when you intend to use the name for control flow.

**Check which construct `bail` exits.** An ordinary `bail` inside a `when` exits the surrounding `consider`. To leave the entire loop, name it and use `bail` with that name.

```mamba
seen = []
items: forEvery item in [1, 2, 3, 4]
  consider item
    when 2 then bail
    when 3 then bail items
  seen.push item
present seen
```

It prints `[ 1, 2 ]`. At `2`, execution continues after `consider` and pushes the item. At `3`, execution leaves the loop before the push.

## If you already know JavaScript

JavaScript's `if` and `switch` are statements. MambaScript can use them to produce values by placing returns inside the branches or wrapping a statement in a function. Look at the result a caller needs before deciding whether a final loop should collect its body values.

## In the course

Read the last line of `minSubarrayLen` in [9.3 Trial of Wits](/learn/9-3-trial-of-wits/). If no stretch of days reaches the target, `best` stays at `Infinity`. Which number does the final `if` expression give the caller?

## Go deeper

- [if, unless, otherwise](/docs/basics/if-unless-otherwise/), [consider and when](/docs/basics/consider-when/) and [Comprehensions](/docs/fancy/comprehensions/)
- [Program structure](/docs/reference/#program-structure), [Conditionals](/docs/reference/#conditionals) and [Loops](/docs/reference/#loops)
- [Smooth MambaScript, chapter 3](/book/03-functions/)
- [You Don't Know JS, Types & Grammar, chapter 5](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md) by Kyle Simpson, CC BY-NC-ND 4.0
- [MDN, Expressions and operators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators)
