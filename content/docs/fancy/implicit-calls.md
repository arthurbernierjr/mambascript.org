---
title: Implicit calls
section: docs
tier: fancy
description: Call a function without parentheses, pass an object without braces, and continue the arguments on the lines below; the rules that decide where such a call ends, and the three shapes that end somewhere else than you meant.
sessions: [3.2, 3.4, 4.3]
go-deeper: ["MDN: Functions — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions", "Book: 03 Functions", "Reference: Indentation and lines"]
---
# Implicit calls

An *implicit call* is a function call written without parentheses: `present total` instead of
`present(total)`. The function name comes first, a space, then the arguments separated by commas, and the
call runs to the end of the line. Objects passed this way may drop their braces too (`listen port: 3000`),
and the arguments may continue on indented lines below the call. The result reads like an instruction:
`save order`, `greet 'Ada', '?'`. The cost is that the compiler, not you, decides where the call ends,
and it always decides "as far as possible".

> **If you already know JavaScript:** `greet 'Ada', '?'` is `greet('Ada', '?')`; `listen port: 3000` is
> `listen({port: 3000})`; a function name on its own, `present greet`, passes the function as a value, as it
> would in JavaScript, and never calls it.

## Syntax

| Form | Meaning |
|---|---|
| `f a, b` | `f` called with `a` and `b`; the arguments run to the end of the line |
| `f a, key: 1, other: 2` | a trailing object without braces becomes the last argument |
| `f` then indented `key: value` lines | the object continues below the call |
| `f(` then indented arguments then `)` | arguments one per line, no commas needed |
| `list.sort (a, b) -> a - b` | a function written last is the last argument |
| `f (g 2), 3` | parentheses around one argument keep it one argument |
| `f` on its own | not a call: the function itself, as a value |
| `f()` | a call with no arguments; without the parentheses nothing is called |

A string glued to a name with no space, `tag"text"`, is not an implicit call but a
[tagged template](/docs/fancy/tagged-templates/).

## Readable alternative

Parentheses. They cost two characters and remove every question about where the call ends. Use them
whenever a call sits inside another call, whenever the last argument is a function you will chain past,
and whenever an object argument is followed by anything else on the line.

```mamba
listen = (options) -> "listening on #{options.host}:#{options.port}"
# fancy: implicit-calls: the object has no braces and the call has no parentheses (https://mambascript.org/docs/fancy/implicit-calls)
present listen host: 'localhost', port: 3000

# the plain form says the same thing
present listen({host: 'localhost', port: 3000})
```
It prints `listening on localhost:3000` twice. The agent skill writes the comment above when it leaves
a call brace-less and parenthesis-free in a place where a reader would have to stop and count.

## Examples

```mamba
greet = (name, punctuation = '!') -> "hello #{name}#{punctuation}"
present greet 'Ada'
present greet 'Ada', '?'
present Math.max 3, 9, 4
```
It prints `hello Ada!`, `hello Ada?` and `9`. Each call runs to the end of its line, so
`present greet 'Ada', '?'` is one `present` call whose single argument is one `greet` call with two
arguments.

```mamba
present [3, 1, 2].sort (a, b) -> a - b
present [1, 2, 3].map (n) -> n * 2
total = [1, 2, 3].reduce ((sum, n) -> sum + n), 0
present total
```
It prints `[ 1, 2, 3 ]`, `[ 2, 4, 6 ]` and `6`. A function written as the last argument needs no
parentheses; a function that is *not* the last argument (the `reduce` callback, followed by the `0`)
takes a pair of them so the compiler knows where its body stops.

```mamba
listen = (options) -> "#{options.host}:#{options.port}"
present listen
  host: 'localhost'
  port: 3000
present listen host: 'guild.org', port: 80
```
It prints `localhost:3000` and `guild.org:80`. The object continues below the call on indented lines,
one member per line, no braces and no commas, and the brace-less object on one line is the other spelling
of the same call.

```mamba
blueprint Order
  constructor: (@customer, @items = []) ->
  add: (name, price) ->
    @items.push {name, price}
    this
  total: -> (item.price forEvery item in @items).reduce ((sum, price) -> sum + price), 0

order = make Order 'Ada'
order.add 'rice', 12
order.add 'beans', 8
present "#{order.customer} owes #{order.total()}"
```
It prints `Ada owes 20`. `make Order 'Ada'`, `order.add 'rice', 12` and the string in `present` are all
implicit calls; this is the everyday shape, where the arguments are short values and the line ends where
the thought ends.

## Where it breaks

**A call inside a call swallows every argument after it.** `f g 2, 3` means `f(g(2, 3))`: the inner call
takes the `3`, because an implicit call runs to the end of the line, and the outer call receives one
argument. Parenthesise the inner call, or its arguments, to keep the `3` for `f`.

```mamba
f = (a, b) -> [a, b]
g = (x) -> x * 10
present f g 2, 3
present f g(2), 3
present f (g 2), 3
```
It prints `[ 20, undefined ]`, then `[ 20, 3 ]` twice. `g(2)` with no space is a complete value;
`(g 2)` with the space is the same value in parentheses.

**A name alone is a value, not a call.** `present h` prints the function; `present h()` prints what it
returns. Forgetting the parentheses on a call with no arguments does not call anything, and the
program carries on with a function where it expected a result.

```mamba
h = -> 'ran'
present h
present h()
```
It prints `[Function: h]` and then `ran`.

**A space before a minus turns subtraction into a call.** `x -1` is read as `x(-1)`, because a name
followed by a space and an argument-shaped thing is an implicit call. `x - 1` and `x-1` are both
subtraction. Keep the spaces on both sides of an operator, or on neither.

```mamba
x = 5
present x - 1
present x-1
attempt
  present x -1
onFail e
  present e.message
```
It prints `4`, `4` and then `x is not a function`.

**A chain after a brace-less callback attaches to the callback's body.** `.map (n) -> n * 2` followed by
an indented `.filter` line attaches the `.filter` to `2`, so the program fails with `2.filter is not a
function`. Wrap the callback in parentheses to chain past it (the compiler repository lists this as the
next grammar fix).

```mamba
doubled = [1, 2, 3]
  .map((n) -> n * 2)
  .filter((n) -> n > 2)
present doubled
```
It prints `[ 4, 6 ]`.

**A trailing comma does not continue a call.** `f 1,` with the `2` on the next indented line is an
error (`this line is indented but nothing opened a block`, MS1101). Put the arguments on one line or
inside parentheses, one per line.

```mamba
f = (a, b) -> [a, b]
present f(
  1
  2
)
```
It prints `[ 1, 2 ]`.

**A trailing condition after a brace-less object guards the value, not the call.** `save name: 'x' if
ready` always calls `save`. The rule and its fix (braces) are on the
[postfix forms](/docs/fancy/postfix-forms/) page.

## In the course

- 3.2 Spell Crafting ([/learn/3-2-spell-crafting/](/learn/3-2-spell-crafting/)): the first functions,
  called with and without parentheses, and callbacks as the last argument.
- 3.4 Objects and Orcs ([/learn/3-4-objects-and-orcs/](/learn/3-4-objects-and-orcs/)): `make` and method
  calls with implicit arguments.
- 4.3 The Listening Door ([/learn/4-3-the-listening-door/](/learn/4-3-the-listening-door/)): Express
  routes, where `app.get '/menu', (req, res) ->` is an implicit call with a trailing function.

## Go deeper

- MDN: [Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions), the
  parenthesised calls every implicit call compiles to.
- Smooth MambaScript, chapter 03 Functions ([/book/03-functions/](/book/03-functions/)): calling,
  passing and returning functions, written in the implicit style throughout.
- Reference: [Indentation and lines](/docs/reference/#indentation-and-lines) for how a statement ends
  and how arguments continue below a call; [the style guide](/docs/reference/style-guide/) on braces
  around an object passed to a call.
- Basics: [Functions and defaults](/docs/basics/functions-and-defaults/) and
  [Objects](/docs/basics/objects/) for the plain forms; Fancy: [Tagged templates](/docs/fancy/tagged-templates/)
  for the one place a name touching a string is not a call.
