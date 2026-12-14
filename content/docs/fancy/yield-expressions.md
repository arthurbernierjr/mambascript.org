---
title: yield expressions
section: docs
tier: fancy
description: Use yield as a value that receives what the caller sends back, delegate with yield from and keep its result, and know where a generator ends; the parts of generators that read as a conversation rather than a list.
sessions: [3.16, 3.8, 9.3]
go-deeper: ["YDKJS: ES6 & Beyond ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch4.md", "MDN: yield — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield", "Book: A1 Language Extras", "Reference: Generators"]
---
# yield expressions

A function that contains `yield` is a *generator*: calling it does not run the body but hands back an
iterator, and each `yield` pauses the body and hands out one value. That much is the plain use, covered
in [iterators and generators](/docs/hard-parts/iterators-and-generators/). This page is about `yield`
used as a *value*. The caller can send something back when it asks for the next item, and inside the
generator that something is the value of the `yield` it resumed. `yield from` hands the conversation to
another generator and gives back what that generator returned. The result is a function that pauses,
listens and answers, which is powerful and takes a second reading every time.

> **If you already know JavaScript:** `received = yield 'ready'` is the same in a `function*`; `yield
> from other()` is `yield* other()`; the compiler emits `function*` whenever a body contains `yield`, so
> there is no star to write.

## Syntax

| Form | Meaning |
|---|---|
| `yield value` | pause, hand out `value`; resume with whatever the caller passes to `next` |
| `received = yield value` | the resumed value lands in `received` |
| `yield` | pause handing out `missing` |
| `(yield a) + (yield b)` | `yield` as an operand needs parentheses |
| `yield a + b` | yields the sum: `yield` binds looser than every operator except `=` |
| `result = yield from other()` | run `other` to its end, handing out its values; `result` is its return value |
| `return value` | end the generator; `value` is the final `done: true` item |
| `deal: =>` with `yield` | a bound generator method, `@` kept |

`yield` cannot appear at the top level, in a constructor or directly in a blueprint body (MS4001);
`yield from` needs an iterable (MS4002); a `from` loop takes one variable and no `own` or `by` (MS4003).

## Readable alternative

A generator that only hands values out, walked with `forEvery … from`. Keep the two-way conversation for
the rare protocol that needs it, and name the received value on its own line.

```mamba
# fancy: yield-expressions: the yield receives the value passed to next, so this generator listens as well as speaks (https://mambascript.org/docs/fancy/yield-expressions)
conversation = ->
  name = yield 'what is your name?'
  "hello #{name}"
talk = conversation()
present talk.next().value
present talk.next('Ada').value

# the plain form hands values out and lets the caller keep its own state
greetings = (names) ->
  forEvery name in names
    yield "hello #{name}"
  return
present (line forEvery line from greetings ['Ada'])
```
It prints `what is your name?`, `hello Ada` and `[ 'hello Ada' ]`. The agent skill writes the comment
above whenever a `yield` is on the right of `=`, inside an expression, or delegated with `yield from`.

## Examples

```mamba
echo = ->
  received = yield 'ready'
  yield "got #{received}"
g = echo()
present g.next().value
present g.next('orders').value
present g.next()
```
It prints `ready`, `got orders` and `{ value: undefined, done: true }`. The first `next` runs to the
first `yield`; the second `next` carries `'orders'` in as the value of that `yield`.

```mamba
adder = ->
  total = (yield 1) + (yield 2)
  yield total
it = adder()
it.next()
it.next 10
present it.next(5).value
```
It prints `15`. Two received values, `10` and `5`, were added; the parentheses make each `yield` one
operand.

```mamba
inner = ->
  yield 2
  yield 3
  'inner done'
outer = ->
  yield 1
  r = yield from inner()
  yield r
present Array.from outer()
```
It prints `[ 1, 2, 3, 'inner done' ]`. `yield from` handed out `2` and `3` on `outer`'s behalf, then
gave `outer` the string that `inner` returned.

```mamba
conversation = ->
  name = yield 'what is your name?'
  dish = yield "hello #{name}, what will you have?"
  "#{dish} for #{name}, coming up"
talk = conversation()
present talk.next().value
present talk.next('Ada').value
present talk.next('jollof')
```
It prints `what is your name?`, `hello Ada, what will you have?` and `{ value: 'jollof for Ada, coming
up', done: true }`: an order taken as a dialogue, where the return value is the final item.

```mamba
blueprint Deck
  constructor: (@cards) ->
  deal: =>
    yield @cards[0]
    yield @cards[1]
d = make Deck ['A', 'K', 'Q']
dealer = d.deal
present Array.from dealer()
```
It prints `[ 'A', 'K' ]`. A bound generator (`=>`) keeps `@` even when the method is detached from its
deck.

## Where it breaks

**`yield` as an operand needs its own parentheses.** `total = yield 1 + yield 2` is a syntax error
(`yield cannot be used here`), because the first `yield` would swallow `1 + yield 2`. Write
`(yield 1) + (yield 2)`, as in the adder above.

**A loop at the end of a generator collects, and the collection becomes the final value.** Everything
is an expression, so a generator whose last statement is a loop still gathers one entry per iteration.
Each entry is the last expression’s value for that iteration. If the expression is `yield x`, the
generator sends `x` to the caller and collects the value the caller sends back with `next(value)`.
A plain `next()` sends back `missing`. The completed list appears in the final `done: true` result.
End the generator with an explicit `return` to skip building the list.

```mamba
report = (xs) ->
  yield 'start'
  forEvery x in xs
    present x
it = report [1, 2]
present it.next()
present it.next()
quiet = (xs) ->
  yield 'start'
  forEvery x in xs
    present x
  return
it = quiet [1, 2]
it.next()
present it.next()
```
It prints `{ value: 'start', done: false }`, then `1`, `2`, `{ value: [ undefined, undefined ], done:
true }`, then `1`, `2`, `{ value: undefined, done: true }`.

**`return` ends the generator; what follows never runs.** The returned value appears once, with
`done: true`, and `Array.from` and `forEvery … from` do not include it.

```mamba
early = ->
  yield 'a'
  return 'stopped'
  yield 'never'
present Array.from early()
it = early()
it.next()
present it.next()
```
It prints `[ 'a' ]` and then `{ value: 'stopped', done: true }`.

**A plain `->` method loses `@` when detached.** `plain = d.dealPlain` then `plain()` creates an iterator. Advancing that iterator throws when the body tries to read `@cards[0]` without its deck. Use `=>` for a generator method that will be passed around, or call it
on the deck.

```mamba
blueprint Deck
  constructor: (@cards) ->
  dealPlain: ->
    yield @cards[0]
d = make Deck ['A']
plain = d.dealPlain
attempt
  present Array.from plain()
onFail e
  present e.constructor.name
present Array.from d.dealPlain()
```
It prints `TypeError` and then `[ 'A' ]`.

**`yield` has places it cannot go.** At the top level of a file, inside a `blueprint` constructor or
directly in a blueprint body it is an error (MS4001: `yield outside a function`, `yield inside a
constructor`); `yield from` with nothing after it is MS4002; `forEvery x, i from list` is MS4003,
because a `from` loop has no index.

## In the course

- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  why a trailing loop becomes a value, in generators too.
- 3.16 Generators and iterators ([/learn/3-16-generators-and-iterators/](/learn/3-16-generators-and-iterators/)):
  `yield`, `yield from`, `forEvery x from` and async generators.
- 9.3 Trial of Wits ([/learn/9-3-trial-of-wits/](/learn/9-3-trial-of-wits/)): a generator as a lazy
  sequence you can stop early.

## Go deeper

- You Don't Know JS, ES6 & Beyond, [chapter 4: Async Flow Control](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch4.md)
  and [chapter 3: Organization](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md)
  (generators and iterators). You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [yield](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) and
  [yield*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield*).
- Smooth MambaScript, appendix A1 Language Extras ([/book/a1-language-extras/](/book/a1-language-extras/)).
- Reference: [Generators](/docs/reference/#generators).
- Hard Parts: [Iterators and generators](/docs/hard-parts/iterators-and-generators/) for the one-way use
  and `forEvery … from`; [Asynchrony](/docs/hard-parts/asynchrony/) for async generators.
