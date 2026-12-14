---
title: waitForIt
section: docs
tier: basics
description: Pausing until a slow job finishes, so code that reads a file or talks to a server reads like code that does arithmetic.
sessions: [3.12, 4.2]
go-deeper: ["YDKJS: Async & Performance ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch3.md", "MDN: await — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await", "Book: 10 Modularity"]
---
# waitForIt

Some work takes time: reading a file, asking a server, waiting a second. Such a job hands back a promise, a placeholder for a value that is not ready yet. `waitForIt promise` pauses the current function until the value arrives and gives you the value itself, so `text = waitForIt readFile "menu.txt"` reads like any other assignment. A function that contains `waitForIt` becomes a waiting function automatically and itself returns a promise; the caller writes `waitForIt` again to get the result. `waitForAll [a, b, c]` waits for several promises together. Call the job functions first to start the work.

> **If you already know JavaScript:** `waitForIt` is `await`; any function whose body contains it is emitted as `async function` (there is no `async` keyword); `waitForAll xs` is `await Promise.all(xs)`; a top-level `waitForIt` wraps the program in an async function (or is a top-level `await` in an ES module); `waitForIt` in a constructor is a compile error.

## Syntax

| Form | Meaning |
|---|---|
| `value = waitForIt promise` | pause here; `value` is what the promise delivers |
| `waitForIt job()` | pause until `job` finishes, ignore its value |
| `f = -> … waitForIt … ` | `f` is now a waiting function: calling it returns a promise |
| `results = waitForAll [jobA(), jobB()]` | start all, wait for all, get a list of results in the same order |
| `attempt` + `waitForIt job()` + `onFail err` | a failed job becomes an error you catch the usual way |
| `forEvery x in list` + `waitForIt step x` | one at a time, in order |
| `(waitForIt promise).member` | `waitForIt` binds like a unary operator; parenthesise to reach into the result |
| `make Promise (resolve, reject) -> …` | make your own promise around a callback-style job |

`waitForIt` may sit at the top level of a file; the whole program then waits where it must. It cannot sit inside a `blueprint` constructor.

## Examples

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

greeting = waitForIt wait 10, "hello after 10 ms"
present greeting
```
Prints `hello after 10 ms`. `wait` wraps a timer in a promise; `waitForIt` turns the promise back into its value.

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

loadPlayer = (name) ->
  waitForIt wait 5
  {name, level: name.length}

p = loadPlayer "Bo"
present p areYouA Promise
present waitForIt p
present waitForIt loadPlayer "Ava"
```
Prints `true`, `{ name: 'Bo', level: 2 }`, `{ name: 'Ava', level: 3 }`. Because `loadPlayer` waits inside, it hands back a promise; the caller waits for it in turn.

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

start = Date.now()
forEvery i in [1..3]
  waitForIt wait 20
inTurn = Date.now() - start

start = Date.now()
waitForAll [wait(20), wait(20), wait(20)]
together = Date.now() - start

present "one after another took longer: #{inTurn > together}"
present waitForAll (wait 1, n * n forEvery n in [1, 2, 3])
```
Typically prints `one after another took longer: true` and `[ 1, 4, 9 ]`. A loop with `waitForIt` runs its rounds one at a time; the calls inside the list start all three timers before `waitForAll` waits once, which is faster when the jobs do not depend on each other.

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

fetchStock = (item) ->
  waitForIt wait 1
  panic "no such item: #{item}" if item is "unicorn"
  {item, count: item.length}

attempt
  present waitForIt fetchStock "tea"
  present waitForIt fetchStock "unicorn"
onFail err
  present "caught: #{err.message}"
```
Prints `{ item: 'tea', count: 3 }` and `caught: no such item: unicorn`. A failure inside a waiting function arrives at the `waitForIt` that is waiting for it, where `attempt` / `onFail` catches it like any other error.

```mamba
grab {readFile, writeFile, unlink} from "fs/promises"

wait = (ms) -> make Promise (resolve) -> setTimeout resolve, ms

blueprint OrderBook
  constructor: (@file) ->
    @orders = []
  load: ->
    attempt
      text = waitForIt readFile @file, "utf8"
      @orders = JSON.parse text
    onFail err
      panic err unless err.code is "ENOENT"
      complain "starting fresh: #{err.code}"
      @orders = []
    @
  add: (order) ->
    @orders.push order
    waitForIt writeFile @file, JSON.stringify @orders
    @
  total: -> (o.total forEvery o in @orders).reduce ((a, b) -> a + b), 0

file = "orders-demo-#{process.pid}.json"
book = make OrderBook file
waitForIt book.load()
waitForIt book.add {id: 1, total: 12.5}
waitForIt book.add {id: 2, total: 30}
again = waitForIt (make OrderBook file).load()
present again.orders.length, again.total()
waitForIt unlink file
```
Prints a warning `starting fresh: ENOENT` (the file did not exist yet) and then `2 42.5`. Reading and writing a file are slow jobs; the methods that do them wait, the top level waits for the methods, and the second `OrderBook` proves the data really reached the disk. The `unlink` at the end removes the demo file.

## Where it breaks

**Forgetting `waitForIt` gives you the promise, not the value.** Nothing warns you; the value just looks wrong when printed or compared:

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
load = -> waitForIt wait 1, 5

present load() areYouA Promise
present (waitForIt load()) + 1
present (load()) + 1
```
Prints `true`, `6`, `[object Promise]1`. If a value prints as `[object Promise]` or a comparison is always `no`, a `waitForIt` is missing.

**`waitForIt` binds tightly, like `not` or `-`.** `waitForIt load().name` waits for `load().name`, which is `missing`; parenthesise to reach into the result:

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
load = -> waitForIt wait 1, {name: "Ava"}
present (waitForIt load()).name
```
Prints `Ava`.

**An `attempt` must await a promise to catch its rejection here.** The failure happens after the `attempt` has already finished:

```mamba
wait = (ms) -> make Promise (resolve) -> setTimeout resolve, ms
fail = ->
  waitForIt wait 1
  panic "late failure"

attempt
  waitForIt fail()
onFail err
  present "caught #{err.message}"
```
Prints `caught late failure`. Without the `waitForIt` on `fail()`, the attempt would end at once and the failure would become an "unhandled rejection" that stops the program.

**Waiting in a loop is sequential.** Three waits of 20 ms take 60 ms. When the jobs do not depend on each other, collect them and `waitForAll` them; when they do (each step needs the last result), the loop is right.

**`waitForAll` fails as soon as one job fails.** Other jobs continue running even though the combined promise has already rejected. When you need every outcome, successes and failures alike, use `Promise.allSettled` and look at each `status`:

```mamba
wait = (ms, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
fail = ->
  waitForIt wait 1
  panic "nope"
settled = waitForIt Promise.allSettled [wait(1, "ok"), fail()]
present (s.status forEvery s in settled)
```
Prints `[ 'fulfilled', 'rejected' ]`.

**A constructor cannot wait.** `waitForIt` inside `constructor:` is a compile error, because `make` must hand back the object at once. Put the slow part in a method (`load`) and call it after `make`, as the `OrderBook` example does.

**Code after a `waitForIt` runs later than code that follows the call.** A plain line after `present waitForIt slowJob()` waits; but inside a function, the caller's next line runs before the function's second half if the caller did not wait. The [Asynchrony](/docs/hard-parts/asynchrony/) page walks through the order of events.

## In the course

- 3.12 waitForIt: async functions without the keyword, `waitForAll`, errors in async code (/learn/3-12-waitforit/)
- 4.2 The Waiting Room: Promises, await, and the three ways a request ends (/learn/4-2-the-waiting-room/)

## Go deeper

- You Don't Know JS: Async & Performance, chapter 3 "Promises" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch3.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: await — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await; Promise.all — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
- Smooth MambaScript: 10 Modularity (/book/10-modularity/)
- The Hard Parts: Asynchrony (/docs/hard-parts/asynchrony/); Iterators and generators (/docs/hard-parts/iterators-and-generators/)
- Reference: Async (/docs/reference/#async)
