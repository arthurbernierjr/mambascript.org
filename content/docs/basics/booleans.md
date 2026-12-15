---
title: Booleans
section: docs
tier: basics
description: Use yes and no to make decisions, combine conditions and choose when zero or empty text should count as an answer.
sessions: [3.1, 3.7, 3.15]
---
# Booleans

A **boolean** is the answer to a yes-or-no question. Can the café ship this order? The order must be paid, contain at least one item and still be waiting to ship.

```mamba
paid = yes
itemCount = 2
shipped = no
readyToShip = paid and itemCount > 0 and not shipped
present readyToShip
```

It prints `true`. Change `shipped` to `yes` and it prints `false`. Each part of the rule has to pass. The comparison `itemCount > 0` produces a boolean, just like `paid` and `shipped`.

## Syntax

| Form | How to read it |
|---|---|
| `yes`, `on`, `true` | The positive answer, printed as `true` |
| `no`, `off`, `false` | The negative answer, printed as `false` |
| `a and b` or `a also b` | Both conditions must pass. |
| `a or b` | At least one must pass. Both may pass. |
| `not a` | Reverse the answer. |
| `Boolean(a)` or `not not a` | Convert any value to a boolean. |
| `flag and= other` | Assign `other` only if `flag` currently counts as true. |
| `flag or= other` | Assign `other` only if `flag` currently counts as false. |

Use a name like `isOpen`, `hasPaid` or `canEnter` so a reader can tell which question a boolean answers.

```mamba
lights = off
lights = not lights
present lights, typeof lights
present on is yes, off is no
```

It prints `true boolean` and `true true`. The words `on` and `off` work well for switches.

## Which values pass a test?

A value is **truthy** if an `if` would run its body for that value. It is **falsy** if the body would be skipped. That distinction matters when you have a number, a string or a list instead of a boolean.

```mamba
present Boolean(0), Boolean("0"), Boolean("")
present Boolean([]), Boolean({}), Boolean("no")
present 1 is yes, Boolean(1)
```

It prints `false true false`, `true true true` and `false true`. A nonempty string passes even if it says `"no"`. The number `1` passes too, but `is` compares values strictly, so `1 is yes` fails.

Common falsy values include `no`, zero (including negative zero), `BigInt(0)`, empty text (`""`), `nothing`, `missing` and `NaN`. An empty list passes a truthiness test. Ask `items.length is 0` to check for an empty list.

## When the second check can be skipped

`and` stops at the first falsy value. `or` stops at the first truthy value. If neither stops early, the result is the last value checked. This is called **short-circuiting**. It lets you check whether a record exists before looking up one of its fields.

```mamba
customer = nothing
present customer exists and customer.paid

nickname = ""
present nickname or "Guest"
present 1 and 2
```

It prints `false`, `Guest` and `2`. The first line of output is safe because the failed existence check skips `customer.paid`. The other two lines show how `or` and `and` can return text or a number. Use `Boolean` when a caller needs an actual boolean.

## Ask about a whole list

An order that has already shipped should keep that status. Check it before deciding which unpaid or empty orders still have to wait.

```mamba
orders = [
  {id: 1, paid: yes, shipped: no, items: ["tea"]}
  {id: 2, paid: no, shipped: no, items: []}
  {id: 3, paid: yes, shipped: yes, items: ["cake"]}
]

forEvery order in orders
  if order.shipped
    present order.id, "shipped"
  otherwise if order.paid and order.items.length > 0
    present order.id, "ready to ship"
  otherwise
    present order.id, "waiting"

present orders.every (order) -> order.paid
present orders.some (order) -> order.shipped
```

It prints `1 ready to ship`, `2 waiting` and `3 shipped`, then `false` and `true`. The little function after `every` checks each order's payment. Order 2 makes the answer to “Has everyone paid?” false. For `some`, one shipped order is enough. See [Arrays and slicing](/docs/basics/arrays-and-slicing/) for more list operations.

## Where it breaks

**Zero can be a meaningful answer.** When a stock count reaches zero, the café still needs to show it.

```mamba
quantity = 0
present "in stock" if quantity
present "count recorded" if quantity exists
present quantity or 10
present quantity orElse 10
```

It prints `count recorded`, `10` and `0`. The first condition fails because zero is falsy. `exists` checks only for `nothing` and `missing`, so the second condition passes. The same distinction separates `or` from `orElse`. Try `quantity = nothing` and only the two defaults print, both `10`.

**Watch the order of operations.** `not` applies before `is`. To reverse a comparison, write `not (quantity is 0)` or simply `quantity isnt 0`.

## If you already know JavaScript

`yes` and `on` compile to `true`, while `no` and `off` compile to `false`. The words `and`, `or` and `not` follow JavaScript's `&&`, `||` and `!`, including which values they return and which checks they skip.

## Go deeper

- [Comparisons](/docs/basics/comparisons/) and [Types and coercion](/docs/hard-parts/types-and-coercion/)
- [Values](/docs/reference/#values) and [Operators](/docs/reference/operators/)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- [You Don't Know JS, Types & Grammar, chapter 4](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md) by Kyle Simpson, CC BY-NC-ND 4.0
- MDN on [truthy values](https://developer.mozilla.org/en-US/docs/Glossary/Truthy) and [Boolean](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean)
