---
title: yield expressions
section: docs
tier: fancy
description: Read both sides of a yield, pass a reply through yield from and tell a yielded item from the final return value.
sessions: [3.16, 3.8, 9.3]
go-deeper: ["YDKJS: ES6 & Beyond ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch4.md", "MDN: yield — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield", "Book: A1 Language Extras", "Reference: Generators"]
---
# yield expressions

Read `name = yield 'Your name?'` in two passes. On the way out, the generator gives the caller a question and pauses. On the way back, the caller sends an answer with `next 'Ada'`. Only then does the generator assign `'Ada'` to `name`.

The question and the answer travel in opposite directions. To see only the values going out, use a [from loop](/docs/hard-parts/iterators-and-generators/). To answer a question, keep the iterator and call `next` yourself.

> **Coming from JavaScript?** The compiler turns the enclosing function into a `function*`. The expression `yield from other()` becomes `yield* other()`.

## Syntax

| Expression | What happens |
|---|---|
| `yield question` | Send the question and pause |
| `answer = yield question` | Assign the reply when the caller resumes the pause |
| `yield` | Pause with `missing` as the outgoing value |
| `yield a + b` | Compute the sum first, then send it |
| `(yield a) + (yield b)` | Pause twice and add the two replies |
| `report = yield from other()` | Forward the conversation and keep the other generator’s final value |
| `return report` | Finish and deliver the report with `done: true` |
| `deal: =>` with `yield` | Keep the method’s receiver when passing it around |

## Readable alternative

If you already have the guest list, you can print greetings in a single pass. Each name arrives as an ordinary input. Nobody has to remember which question is waiting.

```mamba
greetings = (names :: String[]) ->
  forEvery name in names
    yield "Welcome, #{name}"
  return

show = (line :: String) -> present line
show line forEvery line from greetings ['Ada', 'Bo']
```

Expect `Welcome, Ada` and `Welcome, Bo`. Use a two-way generator when an answer decides what the next question will be. Give each answer a name on its own line.

## Examples

### Take an order

```mamba
order = ->
  # fancy: yield-expressions: the next call supplies the name (https://mambascript.org/docs/fancy/yield-expressions)
  name = yield 'Your name?'
  dish = yield "What would you like, #{name}?"
  "#{dish} for #{name}"

desk = order()
present desk.next()
present desk.next 'Ada'
present desk.next 'jollof'
present desk.next()
```

| Call | Assignment completed | Outgoing value | done |
|---|---|---|---|
| `desk.next()` | None | `'Your name?'` | false |
| `desk.next 'Ada'` | `name = 'Ada'` | `'What would you like, Ada?'` | false |
| `desk.next 'jollof'` | `dish = 'jollof'` | `'jollof for Ada'` | true |
| `desk.next()` | None | `undefined` | true |

The first call starts the body. Any argument on that call is ignored because no `yield` is waiting yet. Try moving `'Ada'` to the first call and passing nothing on the second. The question now ends in `undefined?`. The missing reply tells you exactly which call to fix.

The order comes back once, in a completed record. `Array.from order()` collects the two questions and supplies no answers. It skips the completed order.

### Add the replies

```mamba
score = ->
  total = (yield 1) + (yield 2)
  yield total
  'recorded'

judge = score()
present judge.next()
present judge.next 10
present judge.next 5
present judge.next()
```

The outgoing values are one, two, fifteen and `'recorded'`. Only the last record has `done: true`. Ten completes the left operand of the addition. Five completes the right. The numbers one and two identify the rounds being scored.

If you need to validate each score, split the calculation into `first = yield 1` and `second = yield 2`, then write `yield first + second`. It’s easier to put a check beside the answer that needs it.

### Send a reply through another generator

```mamba
kitchen = ->
  dish = yield 'Which dish?'
  "Cooking #{dish}"

counter = ->
  yield 'Welcome'
  report = yield from kitchen()
  "Desk heard #{report}"

visit = counter()
present visit.next()
present visit.next()
present visit.next 'rice'
present Array.from counter()
```

The first call gives `'Welcome'`. The second reaches `yield from` and gets `'Which dish?'` from the kitchen. The third call sends `'rice'` through the counter to the paused kitchen. The kitchen returns `'Cooking rice'`. The counter gets that string in `report` and finishes with `'Desk heard Cooking rice'`, all in the same call.

The fresh collection contains only `[ 'Welcome', 'Which dish?' ]`. Add `yield report` just above the counter’s last line. Now the collection also includes `'Cooking undefined'`. Why? The collector advanced the kitchen without supplying a dish. Change the manual reply to `'beans'` and call `visit.next()` once more. You’ll get the kitchen’s report as an item and the desk’s version as the final return.

### Hand a bound method to someone else

```mamba
blueprint Deck
  constructor: (@cards) ->
  deal: =>
    yield @cards[0]
    yield @cards[1]
  top: ->
    yield @cards[0]

deck = make Deck ['A', 'K', 'Q']
dealer = deck.deal
present Array.from dealer()
topCard = deck.top
walk = topCard()
attempt
  present walk.next()
onFail error
  present error.constructor.name
present Array.from deck.top()
```

The bound method prints `[ 'A', 'K' ]`. The detached `topCard` loses its deck. Calling it still creates a generator object. The `TypeError` appears on `walk.next()`, when the body actually tries to read the cards. Calling `deck.top()` keeps the receiver and produces `[ 'A' ]`.

## Where it breaks

### The last loop returns a list of replies

A function can return the value of its final loop. When each pass ends with `yield question`, the value collected on that pass is the reply. Compare the completed records here.

```mamba
collect = ->
  forEvery question in ['Name?', 'Dish?']
    yield question

ask = ->
  forEvery question in ['Name?', 'Dish?']
    yield question
  return

answer = (desk) ->
  desk.next()
  desk.next 'Ada'
  desk.next 'rice'

present answer collect()
present answer ask()
```

The first prints `{ value: [ 'Ada', 'rice' ], done: true }`. The second prints `{ value: undefined, done: true }`. Both asked the same two questions. The bare `return` after the loop in `ask` prevents a list from being built. Use it on a long stream when you don’t need a report.

Replace the last two calls inside `answer` with empty `desk.next()` calls. The first list now contains two `undefined` values. To inspect the difference, run `mamba --strict -p scratch.mamba` and look for the call that pushes a reply into a list.

### A returned value disappears from a collection

```mamba
menu = ->
  yield 'soup'
  return 'sold out'
  yield 'rice'

present Array.from menu()
walk = menu()
walk.next()
present walk.next()
```

The list contains only `'soup'`. The second manual call gives `{ value: 'sold out', done: true }`. The explicit return ends the run before the last `yield`.

### A pause is in the wrong place

- For two received operands, write `(yield 1) + (yield 2)`. Both parsers reject `yield 1 + yield 2`.
- Put `yield` inside a function or method. Top-level use, a generator constructor and a pause directly in a blueprint body are rejected with `MS4001`.
- Supply an iterable after `yield from`. The default parser reports `MS4002` for an incomplete delegation. A plain record supplied as the source fails at runtime.
- In a `from` loop, use one binding or one pattern. The default parser reports `MS4003` for `forEvery item, index from list`. Try `forEvery [index, item] from list.entries()`.

## In the course

- [3.8 Everything is an expression](/learn/3-8-everything-is-an-expression/) explains how a loop can become a result.
- [3.16 Generators and iterators](/learn/3-16-generators-and-iterators/) lets you rehearse a pause, delegation and cleanup.
- [9.3 Trial of Wits](/learn/9-3-trial-of-wits/) records two drops on day five. As an extension, yield a snapshot after each drop. What sum should the caller see at the first pause? What changes on the next request?

## Go deeper

- Kyle Simpson’s *You Don’t Know JS*, *ES6 & Beyond*, first edition, covers [Async Flow Control](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch4.md) and [Organization](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md). CC BY-NC-ND 4.0.
- MDN describes [yield](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield) and [yield*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/yield*).
- Consult [Language Extras](/book/a1-language-extras/) and the [Generators reference](/docs/reference/#generators).
- See [Iterators and generators](/docs/hard-parts/iterators-and-generators/) for the protocol and [Asynchrony](/docs/hard-parts/asynchrony/) for asynchronous work.
