---
title: Generators and Iterators
subtitle: Generating values on demand with yield, yield from and asynchronous iteration
hook: "A function that pauses and hands out values one at a time, and the loop that walks anything that can be walked."
read: 55
artifact: "round-stream.mamba: lazy rounds, delegation and early cleanup"
docs:
  - /docs/hard-parts/iterators-and-generators/
  - /docs/fancy/yield-expressions/
say:
  - "The iterable protocol produces an iterator, and an iterator produces records describing the next value and whether it is done."
  - "A generator advances on demand, and leaving iteration early must still allow its cleanup to run."
---

## The hook

The round planner eagerly builds every round, but the player may leave after the second. A generator lets you describe values that appear as a consumer asks for them. It is not merely a shorter array function. Calling the generator creates an iterator; advancing it resumes the suspended function. Today you will distinguish creating, advancing, exhausting and closing that iterator, then use those states to explain why one pass works and a second pass appears empty.

## The idea

The iterable protocol produces an iterator, and an iterator produces records describing the next value and whether it is done. A generator function is a convenient producer of those records. `yield` suspends the generator with a value. `yield from` delegates to another iterable. `forEvery x from source` uses the iterator protocol. Async iteration adds a promise boundary to the next result, so it requires awaiting each step. Decide whether your consumer needs all values, a prefix or a streaming response before choosing an eager array.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Create one iterator and advance it twice by hand. Predict the value and done fields each time, then exhaust it and call next once more. Predict the result of Array.from on that spent object. Now call the generator function again and explain why the new iterator starts over. Finally set a cleanup flag inside `regardless` and predict its value after using `bail` in a `forEvery … from` loop and after simply stopping manual `next()` calls.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: iterators and generators

An *iterator* is an object with one job: hand over the next value when asked, and say when there are no more. Anything that can produce such an object is *iterable*, and one loop, `forEvery x from source`, walks all of them the same way: arrays, strings, maps, sets and even a sequence that never ends. A *generator* is a function that builds an iterator for you: it runs until it reaches `yield`, hands out that value, pauses, and picks up exactly where it stopped when the next value is wanted. Together they let you write "the values in order" without first putting all of them in memory.

> **If you already know JavaScript:** `forEvery x from it` is `for (x of it)`, a function containing `yield` is `function*`, `yield from` is `yield*`, `forEvery waitForIt x from s` is `for await`, and a function with both `waitForIt` and `yield` is an async generator. The iterator protocol (`next()` returning `{value, done}`, `Symbol.iterator`, `return()`, `throw()`) is unchanged. `[x...]` compiles to `Array.from(x)`, so iterables spread.

### Syntax

| Form | Meaning |
|---|---|
| `forEvery x from iterable` | walk any iterable; one variable, no index, no `by` |
| `(f x forEvery x from iterable when cond)` | collect from an iterable, with an optional filter |
| `g = -> … yield v …` | a function that yields is a generator; calling it returns an iterator |
| `received = yield v` | hand out `v`, pause, and resume with the value passed to `next` |
| `yield from other` | hand out every value of `other` in turn; evaluates to `other`'s return value |
| `it.next v`, `it.return v`, `it.throw err` | drive an iterator by hand: resume, finish early, raise at the pause |
| `{[Symbol.iterator]: -> …}` | make a plain object iterable (braces required for the computed key) |
| `Blueprint::[Symbol.iterator] = -> …` | make every instance of a blueprint iterable |
| `forEvery waitForIt x from source` | walk an asynchronous iterable |
| `Array.from iterable`, `[iterable...]` | drain an iterable into an array |

### Examples

```mamba
# a generator pauses at each yield; its last expression is the final value
numbers = ->
  yield 1
  yield from [2, 3]
  'done'

g = numbers()
present g.next()
present g.next()
present g.next()
present g.next()
present g.next()
present Array.from numbers()
```
Prints `{ value: 1, done: false }`, `{ value: 2, done: false }`, `{ value: 3, done: false }`, `{ value: 'done', done: true }`, `{ value: undefined, done: true }` and then `[ 1, 2, 3 ]`. The return value travels with `done: yes` and is not part of the sequence `Array.from` collects.

```mamba
# forEvery … from walks every kind of iterable with one spelling
letters = (ch forEvery ch from 'hey')
present letters
pairs = ([k, v] forEvery [k, v] from make Map [['a', 1], ['b', 2]])
present pairs
unique = []
forEvery n from make Set [3, 1, 3, 2]
  unique.push n
present unique
```
Prints `[ 'h', 'e', 'y' ]`, `[ [ 'a', 1 ], [ 'b', 2 ] ]` and `[ 3, 1, 2 ]`.

```mamba
# an endless sequence is fine, because nothing runs until a value is asked for
naturals = ->
  n = 0
  loop
    n += 1
    yield n
  return

firstFive = []
forEvery value from naturals()
  firstFive.push value
  bail if firstFive.length is 5
present firstFive

take = (count :: Int, source) ->
  return unless count > 0
  forEvery x from source
    yield x
    count -= 1
    bail if count is 0
  return

present Array.from take 3, naturals()
```
Prints `[ 1, 2, 3, 4, 5 ]` and `[ 1, 2, 3 ]`. `take` stops after the requested item without requesting an extra value. The final `return` keeps each loop out of result position so the generator does not build a hidden list as it runs.

```mamba
# two-way messaging: yield sends a value out and receives the argument of the next call
doubler = ->
  received = yield 'ready'
  yield received * 2

d = doubler()
present d.next().value
present d.next(21).value
present d.next().done
```
Prints `ready`, `42` and `true`. The first `next` runs to the first `yield`; the value passed to the second `next` becomes `received`.

```mamba
# a realistic one: a player's inventory is iterable, and a tree of guild ranks walks itself in order
blueprint Inventory
  constructor: (@items) ->
  add: (item) ->
    @items.push item
    @
Inventory::[Symbol.iterator] = -> @items.values()

pack = make Inventory ['sword']
pack.add('potion').add 'rope'
present Array.from pack
present (item.toUpperCase() forEvery item from pack when item isnt 'rope')

inorder = (node) ->
  return unless node
  yield from inorder node.left
  yield node.rank
  yield from inorder node.right

ranks =
  rank: 'knight'
  left: {rank: 'squire'}
  right: {rank: 'captain'}
present Array.from inorder ranks
```
Prints `[ 'sword', 'potion', 'rope' ]`, `[ 'SWORD', 'POTION' ]` and `[ 'squire', 'knight', 'captain' ]`. The blueprint delegates to the array's own iterator; the tree walk is three lines because `yield from` hands the recursion's values straight through.

### The protocol

An iterator is any object with a `next` method that returns `{value, done}`. An iterable is any object with a `Symbol.iterator` method that returns an iterator. Arrays, strings, Maps, Sets, `arguments`, and the `keys()`, `values()` and `entries()` views are iterable out of the box; a plain object is not, which is why `forEvery k, v of obj` (keys) and `forEvery x from obj` (iterator) are different loops.

`forEvery x from source` does exactly this: call `source[Symbol.iterator]()`, then call `next()` until `done` is `yes`, binding each `value` to `x`. Leaving the loop early with `bail` or `return` calls the iterator's `return()` method, if it has one, so that a generator's `regardless` blocks run and a resource is released. Spread (`[source...]`, `f source...`), `Array.from`, `make Map`, `make Set` and `Promise.all` all follow the same protocol.

You can write an iterator by hand when you need full control:

```mamba
countdown = {
  from: 3
  [Symbol.iterator]: ->
    n = @from
    next: -> if n > 0 then {value: n--, done: no} otherwise {value: missing, done: yes}
}
seen = []
forEvery x from countdown
  seen.push x
present seen
present [countdown...]
```
Prints `[ 3, 2, 1 ]` twice. Note the braces around the object literal: a computed key `[Symbol.iterator]` needs the braced form.

### Generators

A generator is an iterator written as ordinary control flow. Calling the function runs none of its body; it returns a generator object that is both an iterator and iterable (its `Symbol.iterator` returns itself). Each `next()` runs the body to the next `yield` and returns that value with `done: no`. When the body finishes, `next()` returns the function's last expression with `done: yes`. After that, every call returns `{value: missing, done: yes}`, and a second `Array.from` on the same generator object collects nothing: a generator is spent after one pass. Call the function again for a fresh one.

`yield` is an expression. It binds looser than every operator except `=`, so `yield a + b` yields the sum and `(yield x) + 1` is how a received value is used as an operand. `yield from other` delegates: every value of `other` is handed out as if yielded here, and the whole expression evaluates to `other`'s return value, which is how `inorder` above passes the recursion through.

Generators can be stopped and told about errors from outside. `it.return v` finishes the generator early, running any `regardless` block it is paused inside. `it.throw err` raises `err` at the paused `yield`, where an `attempt`/`onFail` inside the generator can handle it and keep yielding.

```mamba
cleaned = no
resource = ->
  attempt
    yield 'a'
    yield 'b'
    yield 'c'
  regardless
    cleaned = yes
taken = []
forEvery x from resource()
  taken.push x
  bail if x is 'b'
present taken, cleaned

guarded = ->
  attempt
    yield 'waiting'
  onFail err
    yield "handled #{err.message}"
  'finished'
h = guarded()
present h.next().value
present h.throw(make Error 'injected').value
present h.next()
```
Prints `[ 'a', 'b' ] true`, then `waiting`, `handled injected` and `{ value: 'finished', done: true }`.

A method can be a generator (`upTo: (n) -> … yield …`), a bound function can be one (`deal: => yield @cards[0]`, keeping `@`), and `do -> yield 'x'` makes a one-off. `yield` cannot appear at the top level of a file, inside a constructor, or directly in a blueprint body.

### Asynchronous iteration

A function that contains both `waitForIt` and `yield` is an *async generator*: each `next()` returns a promise of `{value, done}`, and `forEvery waitForIt x from source` awaits each step. This is the shape for a stream of pages from a service, lines from a file, or messages from a socket:

```mamba
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

pages = ->
  page = 1
  while page <= 3
    yield waitForIt later "page #{page}"
    page += 1
  return

seen = []
forEvery waitForIt p from pages()
  seen.push p
present seen
```
Prints `[ 'page 1', 'page 2', 'page 3' ]`. Before `waitForIt` existed, a generator driven by a small runner that resumed it with each promise's value was the way to write asynchronous code that reads top to bottom; today `waitForIt` compiles to native `await`.

### Where it breaks

**A generator can both yield items and return a final value.** In `twice`, the loop yields each item twice because the body contains two `yield` statements. The loop also collects a final array. You can see that array by calling `next()` until `done` is true. `Array.from` only includes the yielded items.

```mamba
twice = (xs :: Int[]) ->
  forEvery x in xs
    yield x
    yield x
present Array.from twice [1, 2]

once = (xs :: Int[]) ->
  forEvery x in xs
    yield x
  return
present Array.from once [1, 2]
```
Prints `[ 1, 1, 2, 2 ]` (the body yields `x` twice, as written) and `[ 1, 2 ]`. The explicit `return` in `once` prevents the loop from constructing a final result array.

**A generator object is spent after one pass.** `g = numbers()` then `Array.from g` twice gives the values once and then `[]`. Keep the function, not the object, when you need to iterate again.

**`forEvery … from` takes one binding or destructuring pattern.** `forEvery x, i from xs` (an index), `forEvery own x from xs` and `forEvery x from xs by 2` are errors (MS4003). Count with your own variable, or walk `xs.entries()` and destructure `[i, x]`.

**`in`, `of` and `from` are three different loops.** `forEvery x in list` indexes an array; `forEvery k, v of obj` walks keys; `forEvery x from it` drives an iterator. A Map walked with `of` gives you its (absent) own keys, not its entries; a generator walked with `in` gives nothing at all, because it has no `length`.

**A plain object is not iterable.** `forEvery x from {a: 1}` throws a `TypeError` at run time. Walk `Object.entries obj` with `from`, or use `forEvery k, v of obj`.

**A loop and a manual iterator handle early exit differently.** `bail` out of `forEvery x from gen` *does* call `gen.return()`, so `regardless` blocks run. Driving the iterator by hand with `next()` and simply stopping does not; call `return()` yourself.

**`yield` as an operand needs parentheses.** `total = yield 1 + yield 2` is not what it looks like; write `(yield 1) + (yield 2)`, which is also how the compiler prints it.

**`yield from` needs an iterable.** `yield from` with nothing after it is an error (MS4002), and `yield from obj` with a non-iterable object throws at run time.

### Reading laboratory: yield expressions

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

### Syntax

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

### Readable alternative

Start with a generator that only hands values out and walk it with `forEvery … from`. Keep the two-way conversation for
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
greetings = (names :: String[]) ->
  forEvery name in names
    yield "hello #{name}"
  return
present (line forEvery line from greetings ['Ada'])
```
It prints `what is your name?`, `hello Ada` and `[ 'hello Ada' ]`. The agent skill writes the comment
above whenever a `yield` is on the right of `=`, inside an expression, or delegated with `yield from`.

### Examples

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
present talk.next 'jollof'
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

### Where it breaks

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

**A plain `->` method loses `@` when detached.** `plain = d.dealPlain` then `plain()` creates an iterator. Advancing it throws, because
the detached call has lost its deck as the receiver. Use `=>` for a generator method that will be passed around, or call it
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

### Checkpoint: round-stream

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=round-stream
produced = []
closed = no
rounds = ->
  attempt
    forEvery n in [1..4]
      produced.push n
      yield n
  regardless
    closed = yes
  return
iterator = rounds()
panic 'not lazy' unless produced.length is 0
panic 'first round' unless iterator.next().value is 1
iterator.return()
panic 'not closed' unless closed
sequence = ->
  yield 0
  yield from [1, 2]
  return
panic 'delegation failed' unless Array.from(sequence()).join(',') is '0,1,2'
present 'ok: round-stream'
```

## Where it breaks

An iterator object usually represents progress, not a reusable collection. Keeping that object and expecting a fresh second pass produces empty output. Plain objects are not automatically iterable; use entries or an object loop. A generator with a loop at the tail needs careful return semantics, so end with an explicit return when only the written yields should be observed. Manual consumers own cleanup when they stop early. Do not assume that an unconsumed iterator releases every resource by itself.

## Your turn

Write a round generator yielding numbered records. Consume a prefix manually and inspect the next result, then consume a fresh iterator with `forEvery round from rounds()`. Add a delegating generator that yields a warmup round followed by the numbered rounds. Finally add cleanup under `regardless` and use `bail` after one round. Assert the cleanup flag instead of inferring cleanup from the last printed message.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build a lazy training schedule with warmup, numbered rounds and a final summary. The schedule generator should yield only the rounds requested so far; keep an event array recording production so laziness is observable. Compose the warmup and main generator with yield from. Write one consumer that collects everything and another that stops after a fixed number of rounds. Add a cleanup marker and test that early loop exit closes the iterator. Then create an async variant that yields fixed promised round data without contacting a service. The async consumer must await iteration and preserve order. Your evidence includes next records, a spent-iterator example, a fresh-iterator example, the production trace and cleanup after early exit. Explain which object holds progress and which function can create a new run. Integrate only the synchronous version into the arena until the streaming contract is clear.

## Side quests

Read [Iterators and generators](/docs/hard-parts/iterators-and-generators/), [Yield expressions](/docs/fancy/yield-expressions/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

Generator and iterator examples retain `forEvery … from` and explicit cleanup because lazy protocol behavior is the lesson. An eager collection helper is not an equivalent replacement for an endless sequence or early iterator closing. The public iterator methods are literally named `next`, `return` and `throw`; `iterator.throw error` is an external protocol call, not the language statement replaced by `panic`.

Explain why calling a generator does not immediately execute its whole body. Distinguish the iterator from the function that creates it. State who closes a manually consumed iterator when the consumer stops early. Keep the lazy trace: it is the proof that you changed when work happens, not just the notation used to make a list.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
