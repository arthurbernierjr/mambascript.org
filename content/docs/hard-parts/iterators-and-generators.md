---
title: Iterators and generators
section: docs
tier: hard-parts
description: One protocol for walking anything one value at a time, functions that pause with yield and resume where they left off, and the forEvery … from loop that drives them.
sessions: [3.2, 4.2, 9.2]
go-deeper: ["YDKJS: Async & Performance (1st ed.) ch4 Generators — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch4.md", "YDKJS: ES6 & Beyond (1st ed.) ch3 Organization — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: Iterators and generators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators", "Book: 06 Functional Programming"]
---
# Iterators and generators

An *iterator* is an object with one job: hand over the next value when asked, and say when there are no more. Anything that can produce such an object is *iterable*, and one loop, `forEvery x from source`, walks all of them the same way: arrays, strings, maps, sets, the characters of a file, the pages of a paginated service, a sequence that never ends. A *generator* is a function that builds an iterator for you: it runs until it reaches `yield`, hands out that value, pauses, and picks up exactly where it stopped when the next value is wanted. Together they let you write "the values in order" without first putting all of them in memory. Combine them with `waitForIt` to process values as they arrive.

> **If you already know JavaScript:** `forEvery x from it` is `for (x of it)`, a function containing `yield` is `function*`, `yield from` is `yield*`, `forEvery waitForIt x from s` is `for await`, and a function with both `waitForIt` and `yield` is an async generator. The iterator protocol (`next()` returning `{value, done}`, `Symbol.iterator`, `return()`, `throw()`) is unchanged. `[x...]` compiles to `Array.from(x)`, so iterables spread.

## Syntax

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

## Examples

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
    yield n += 1
  return

firstFive = []
forEvery n from naturals()
  bail if n > 5
  firstFive.push n
present firstFive

take = (count, source) ->
  return unless count > 0
  forEvery x from source
    yield x
    count -= 1
    bail if count is 0
  return
present Array.from take 3, naturals()
```
Prints `[ 1, 2, 3, 4, 5 ]` and `[ 1, 2, 3 ]`. `take` is itself a generator that stops its source early; chains of small generators like this are how large data is processed without holding it all.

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
  add: (item) -> @items.push item; @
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

ranks = {rank: 'knight', left: {rank: 'squire'}, right: {rank: 'captain'}}
present Array.from inorder ranks
```
Prints `[ 'sword', 'potion', 'rope' ]`, `[ 'SWORD', 'POTION' ]` and `[ 'squire', 'knight', 'captain' ]`. The blueprint delegates to the array's own iterator; the tree walk is three lines because `yield from` hands the recursion's values straight through.

## The protocol

An iterator is any object with a `next` method that returns `{value, done}`. An iterable is any object with a `Symbol.iterator` method that returns an iterator. Arrays, strings, Maps, Sets, `arguments`, and the `keys()`, `values()` and `entries()` views are iterable out of the box; a plain object is not, which is why `forEvery k, v of obj` (keys) and `forEvery x from obj` (iterator) are different loops.

`forEvery x from source` does exactly this: call `source[Symbol.iterator]()`, then call `next()` until `done` is `yes`, binding each `value` to `x`. Leaving the loop early with `bail` or `return` calls the iterator's `return()` method, if it has one, so that a generator's `regardless` blocks run and a resource is released. Spread (`[source...]`, `f source...`), `Array.from`, `make Map`, `make Set` and `Promise.all` all follow the same protocol. Array destructuring reads by index. Convert a Set first with `[a, b] = Array.from values`.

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

## Generators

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

## Asynchronous iteration

A function that contains both `waitForIt` and `yield` is an *async generator*: each `next()` returns a promise of `{value, done}`, and `forEvery waitForIt x from source` awaits each step. This is the shape for a stream of pages from a service, lines from a file, or messages from a socket:

```mamba
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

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
Prints `[ 'page 1', 'page 2', 'page 3' ]`. Before `waitForIt` existed, a generator driven by a small runner that resumed it with each promise's value was the way to write asynchronous code that reads top to bottom; `waitForIt` is that runner built into the language.

## Where it breaks

**A generator can both yield items and return a final value.** In `twice`, the loop yields each item twice because the body contains two `yield` statements. The loop also collects a final array. You can see that array by calling `next()` until `done` is true. `Array.from` only includes the yielded items.

```mamba
twice = (xs) ->
  forEvery x in xs
    yield x
    yield x
present Array.from twice [1, 2]

once = (xs) ->
  forEvery x in xs
    yield x
  return
present Array.from once [1, 2]
```
Prints `[ 1, 1, 2, 2 ]` (the body yields `x` twice, as written) and `[ 1, 2 ]`. The explicit `return` in `once` prevents the loop from constructing a final result array.

**A generator object is spent after one pass.** `g = numbers()` then `Array.from g` twice gives the values once and then `[]`. Keep the function, not the object, when you need to iterate again.

**`forEvery … from` takes one variable and nothing else.** `forEvery x, i from xs` (an index), `forEvery own x from xs` and `forEvery x from xs by 2` are errors (MS4003). Count with your own variable, or walk `xs.entries()` and destructure `[i, x]`.

**`in`, `of` and `from` are three different loops.** `forEvery x in list` indexes an array; `forEvery k, v of obj` walks keys; `forEvery x from it` drives an iterator. A Map walked with `of` gives you enumerable property names, not its entries; a generator walked with `in` gives nothing at all, because it has no `length`.

**A plain object is not iterable.** `forEvery x from {a: 1}` throws a `TypeError` at run time. Walk `Object.entries obj` with `from`, or use `forEvery k, v of obj`.

**A loop and a manual iterator handle early exit differently.** `bail` out of `forEvery x from gen` *does* call `gen.return()`, so `regardless` blocks run. Driving the iterator by hand with `next()` and simply stopping does not; call `return()` yourself.

**`yield` as an operand needs parentheses.** `total = yield 1 + yield 2` is not what it looks like; write `(yield 1) + (yield 2)`, which is also how the compiler prints it.

**`yield from` needs an iterable.** `yield from` with nothing after it is an error (MS4002), and `yield from obj` with a non-iterable object throws at run time.

## In the course

- 3.2 Spell Crafting (Functions, Scope, Closures, and Array Methods): `map`, `filter` and `reduce` are the array-shaped way to walk values; this page is the general one — /learn/3-2-spell-crafting/
- 4.2 The Waiting Room (Promises, await, and the three ways a request ends): a stream of pages is an async generator — /learn/4-2-the-waiting-room/
- 9.2 Trial of Blades (Arrays, Objects, Big O, and Core Data Structures): linked lists, trees and tries become iterable with one method — /learn/9-2-trial-of-blades/
- Unit 3 addition, "Generators and iterators" (`yield`, `yield from`, `forEvery x from`, async generators): this page is its reading.

## Go deeper

- You Don't Know JS: Async & Performance, 1st edition, chapter 4 "Generators", and ES6 & Beyond, chapter 3 "Organization" (iterators, generators, modules) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch4.md and https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: Iterators and generators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators
- Smooth MambaScript, chapter 6, Functional Programming — /book/06-functional-programming/
- Reference: Generators — /docs/reference/#generators
- Related pages: /docs/basics/forevery/, /docs/fancy/yield-expressions/, /docs/fancy/comprehensions/, /docs/hard-parts/asynchrony/
