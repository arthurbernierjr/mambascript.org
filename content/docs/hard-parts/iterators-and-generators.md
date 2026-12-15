---
title: Iterators and generators
section: docs
tier: hard-parts
description: Walk an iterable with forEvery, produce values on demand with yield and close a run when you have enough.
sessions: [3.16, 3.2, 4.2, 9.2]
go-deeper: ["YDKJS: Async & Performance (1st ed.) ch4 Generators — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch4.md", "YDKJS: ES6 & Beyond (1st ed.) ch3 Organization — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: Iterators and generators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators", "Book: 06 Functional Programming"]
---
# Iterators and generators

Use `forEvery item from source` when the source can supply its values one at a time. Use a **generator function** to describe how to produce those values. Its body can pause at `yield` and resume when the caller asks for more.

An **iterable** supplies an iterator. An **iterator** keeps track of a walk and answers `next()`. A generator object plays both roles. That distinction matters when you need a second pass.

> **Coming from JavaScript?** `from` drives a `for…of` loop. The compiler recognizes `yield` in a function body and emits `function*`. It translates `yield from` to `yield*` and `forEvery waitForIt` to `for await…of`.

## Syntax

| Form | Use |
|---|---|
| `forEvery item from source` | Visit each value supplied by a synchronous iterable |
| `forEvery [key, value] from pairs` | Unpack one pair on each pass |
| `(item forEvery item from source when keep item)` | Collect the values that pass the test |
| `draw = -> yield 'ace'` | Make a function that produces a new generator object on each call |
| `step = it.next()` | Advance a synchronous iterator and read `step.done` and `step.value` |
| `reply = yield question` | Pause with a question and receive the argument of the next call |
| `result = yield from other()` | Relay another generator’s yields and keep its return value |
| `it.return value` | Ask a generator to finish early |
| `it.throw error` | Raise an error at a generator’s pause |
| `[Symbol.iterator]: -> …` | Define how a braced object supplies an iterator |
| `Inventory::[Symbol.iterator] = -> …` | Supply that method to every instance |
| `Array.from source`, `[source...]` | Collect all remaining items of a finite synchronous iterable |
| `forEvery waitForIt item from source` | Await each step of an asynchronous iterable |

## Examples

### Pick the loop that fits the source

Use `in` for positions in an array and `of` for enumerable string keys of an object. Use `from` for values supplied by an iterator. A Map supplies pairs, a Set supplies distinct values in insertion order and a string supplies Unicode code points.

```mamba
scores = make Map [['East', 3], ['West', 5]]
showScore = (team :: String, points :: Int) -> present "#{team} #{points}"
showScore team, points forEvery [team, points] from scores when points > 3

seats = make Set [3, 1, 3, 2]
present [seats...]
present (letter forEvery letter from 'win')
```

Expect `West 5`, `[ 3, 1, 2 ]` and `[ 'w', 'i', 'n' ]`. The pair in square brackets is **one** pattern for **one** value. If you need positions for an array, walk `list.entries()` with `forEvery [index, item] from list.entries()`.

### Take three from an endless source

The ticket dispenser can issue as many numbers as needed. The only way to find out how much work it does is to count inside the dispenser. A list of three printed numbers could hide a fourth request.

```mamba
issued = []
tickets = ->
  number = 0
  loop
    number += 1
    issued.push number
    yield number
  return

take = (count :: Int, source) ->
  return unless count > 0
  forEvery item from source
    yield item
    count -= 1
    bail if count is 0
  return

present Array.from take 3, tickets()
present issued
issued = []
present Array.from take 0, tickets()
present issued
```

The first two lines both show `[ 1, 2, 3 ]`. The next two both show `[]`. To see why, follow the third item. The collector asks `take` for another step. That resumes `take` immediately below its `yield`. It reduces the count to zero and leaves the loop before requesting a fourth ticket. The early guard handles a count of zero without starting the source.

Never run `Array.from tickets()` here. It would keep asking forever. The `issued` list is there for the experiment. Remove that log for a long-running dispenser so it doesn’t retain every number.

## The protocol

A synchronous `from` loop calls `source[Symbol.iterator]()` to get an iterator. It calls `next()` and checks `done` on each result. If the result says the walk is over, the loop stops. Otherwise it binds `value` and runs the body. Only `next` is required on the iterator. A generator also offers `return` and `throw`.

### Give each walk a fresh count

```mamba
countdown = {
  start: 3
  [Symbol.iterator]: ->
    remaining = @start
    next: ->
      return {done: yes} unless remaining > 0
      number = remaining
      remaining -= 1
      {value: number, done: no}
}

first = countdown[Symbol.iterator]()
present first.next()
present Array.from countdown
present first.next()
present [countdown...]
```

The manual calls give you three and then two, each with `done: false`. Both lists contain `[ 3, 2, 1 ]`. Each call to the symbol method creates a fresh local `remaining` for its own `next` function. Put braces around the object so the computed key `[Symbol.iterator]` is clear to the parser.

Try pointing to the method that makes `countdown` iterable. Does the small object returned by that method have one of its own? This particular iterator only exposes `next`. Give the loop `countdown` and keep `first` for manual calls.

### Let a collection do the walking

```mamba
blueprint Inventory
  constructor: (@items) ->
  add: (item :: String) ->
    @items.push item
    @

Inventory::[Symbol.iterator] = -> @items.values()

pack = make Inventory ['map']
pack.add('torch').add 'rope'
present Array.from pack
showItem = (item :: String) -> present item.toUpperCase()
showItem item forEvery item from pack when item isnt 'rope'
```

The list contains `'map'`, `'torch'` and `'rope'`. The announcements are `MAP` and `TORCH`. The method on `Inventory` uses the array’s own `values()` method to start a new walk each time.

## Generators

Calling a generator function gives you an object that remembers where it paused. Its own symbol method returns that very object. Compare these three ways to read a count.

```mamba
count = ->
  yield 1
  yield from [2, 3]
  'finished'

walk = count()
present walk[Symbol.iterator]() is walk
present walk.next()
present Array.from walk
present Array.from walk
present Array.from count()
```

You get `true`, then `{ value: 1, done: false }`, then `[ 2, 3 ]`, `[]` and `[ 1, 2, 3 ]`. To see the final report, replace both collections of `walk` with four more calls to `present walk.next()`. After two and three, the next call gives `{ value: 'finished', done: true }`. Another call gives `{ value: undefined, done: true }`.

### Delegate a branch at a time

```mamba
inorder = (node) ->
  return unless node
  yield from inorder node.left
  yield node.rank
  yield from inorder node.right
  return

ranks =
  rank: 'knight'
  left: {rank: 'squire'}
  right: {rank: 'captain'}

present Array.from inorder ranks
```

The result is `[ 'squire', 'knight', 'captain' ]`. A missing child finishes immediately. Each `yield from` lets the child supply its values before the parent continues. The first request can reach the squire before the captain’s branch has been visited.

### Close a walk or send it an error

```mamba
closed = no
gate = ->
  attempt
    yield 'open'
    yield 'playing'
  regardless
    closed = yes
  'finished'

walk = gate()
present walk.next().value, closed
walk.return()
present closed

closed = no
forEvery state from gate()
  bail if state is 'open'
present closed

guarded = ->
  attempt
    yield 'waiting'
  onFail error
    yield "handled #{error.message}"
  'finished'

watch = guarded()
present watch.next().value
present watch.throw(make Error 'timeout').value
present watch.next()
```

The gate prints `open false`, then `true` twice. A manual pause leaves the gate open. Call `return()` when you’ve finished with it. Leaving a `from` loop by `bail` or an early function return asks the iterator to close if it has a `return` method. Here the active `regardless` runs in either case. Closing an unstarted generator skips the body entirely.

The second example prints `waiting`, `handled timeout` and `{ value: 'finished', done: true }`. The method named `throw` raises an error at the paused `yield`. The handler can yield another value. Use `panic` to raise an error directly in MambaScript code.

## Asynchronous iteration

An async generator’s `next()` returns a promise for a record. A function with both `waitForIt` and `yield` in its body becomes an async generator. The producer below waits for each local page. The loop waits for the next record and closes the generator after page two.

```mamba
requested = []
loadPage = (page :: Int) ->
  requested.push page
  Promise.resolve "page #{page}"

pages = ->
  attempt
    forEvery page in [1, 2, 3]
      yield waitForIt loadPage page
  regardless
    requested.push 'closed'
  return

seen = []
forEvery waitForIt label from pages()
  seen.push label
  bail if seen.length is 2
present seen, requested
```

Expect `[ 'page 1', 'page 2' ] [ 1, 2, 'closed' ]`. Remove the `bail` line to see a third request and the same cleanup. In both runs, the request happens inside the generator. Creating an array of already started requests before entering the loop would defeat that saving.

## Where it breaks

**A second pass is empty.** Call the generator function again. Two names for the same generator object share one position.

**The loop can’t start.** An ordinary score record has no iterator. Use `forEvery team, points of scores` or `forEvery [team, points] from Object.entries scores`. A Map uses `from` directly. An array destructuring assignment reads positions, so convert a Set first with `[a, b] = Array.from values`.

**The loop header fails to compile.** A second variable after a comma, `own` and `by` are invalid on a `from` loop. The default parser reports `MS4003`. Filter with `when` or unpack one pair as shown above.

**A long run keeps a list.** A final loop ending in `yield item` can collect the replies sent to that pause as its implied return value. A collector such as `Array.from` ignores that final result even though the generator built it. Put a bare `return` after the loop to skip the work. See [Yield expressions](/docs/fancy/yield-expressions/#where-it-breaks) for an experiment.

**Delegation fails.** A bare `yield from` is incomplete (`MS4002` in the default parser). Giving a synchronous generator a plain record to delegate to compiles, then fails at runtime. Supply an iterable such as `Object.entries scores`.

## In the course

- [3.16 Generators and iterators](/learn/3-16-generators-and-iterators/) follows one arena preview from its first request to cleanup.
- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) shows when an array operation suits the job.
- [4.2 The Waiting Room](/learn/4-2-the-waiting-room/) follows a request through its possible outcomes.
- [9.2 Trial of Blades](/learn/9-2-trial-of-blades/) builds a linked list. Try writing a generator that yields one value at a time. Where would you follow the `next` link if the caller might stop after the first value?

## Go deeper

- Kyle Simpson’s *You Don’t Know JS*, first edition, covers [Generators](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch4.md) in *Async & Performance* and [Organization](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md) in *ES6 & Beyond*. CC BY-NC-ND 4.0. The examples here are original.
- MDN’s [Iterators and generators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators) covers the JavaScript protocol.
- Compare [Functional Programming](/book/06-functional-programming/) and the [Generators reference](/docs/reference/#generators).
- See [forEvery](/docs/basics/forevery/), [Yield expressions](/docs/fancy/yield-expressions/), [Comprehensions](/docs/fancy/comprehensions/) and [Asynchrony](/docs/hard-parts/asynchrony/).
