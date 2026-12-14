---
title: Asynchrony
section: docs
tier: hard-parts
description: How a program keeps going while it waits for something slow, what a promise is, how waitForIt turns waiting into a straight line, and the ordering rules that decide what runs first.
sessions: [4.2, 4.3, 4.12, 7.2]
go-deeper: ["YDKJS: Async & Performance (1st ed.) ch1–ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/README.md", "MDN: Using promises — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", "Book: 10 Modularity"]
---
# Asynchrony

On one event-loop thread, synchronous code runs one step at a time. A blocking call can delay everything else on that thread. When it asks for something slow, a file, a network reply, a timer, it hands over a function to be called *later* and carries on with the next line. "Later" is organised by the *event loop*, which keeps a queue of work and runs each piece to completion before starting the next. A *promise* is an object standing in for a value that will exist later; `waitForIt` pauses one function until a promise settles, without pausing anything else, so that asynchronous code reads top to bottom like ordinary code. The hard part is the ordering: knowing which of several pending pieces runs first, and what happens to an error thrown after the function that scheduled it has already returned.

> **If you already know JavaScript:** `waitForIt` is `await`, and any function containing it is emitted `async` automatically; `waitForAll xs` is `await Promise.all(xs)`; `attempt`/`onFail`/`regardless` are `try`/`catch`/`finally` across awaits. A top-level `waitForIt` wraps a CommonJS program in an async function and becomes a true top-level `await` in ES-module output. Microtask and timer ordering are the engine's, unchanged.

## Syntax

| Form | Meaning |
|---|---|
| `waitForIt promise` | pause this function until `promise` settles; the value is the result, a rejection is thrown |
| `f = -> waitForIt …` | a function that contains `waitForIt` returns a promise, always |
| `waitForAll [p, q]` | wait for every promise in the list; results in input order; fails on the first rejection |
| `make Promise (resolve, reject) -> …` | wrap a callback-style job as a promise |
| `Promise.resolve v`, `Promise.reject err` | an already-settled promise |
| `Promise.race`, `Promise.allSettled`, `Promise.any` | first to settle; every outcome; first to fulfil |
| `attempt` / `onFail e` around a `waitForIt` | catch a rejection like an ordinary error |
| `forEvery waitForIt x from source` | walk an asynchronous stream of values |
| `setTimeout fn, ms`, `queueMicrotask fn` | a timer callback; a job that runs before any timer |

## Examples

```mamba
# now and later: the lines after a timer run first
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

log = []
setTimeout (-> log.push 'later'), 0
log.push 'now'
present log
waitForIt later nothing, 5
present log
```
Prints `[ 'now' ]` and then `[ 'now', 'later' ]`. The timer callback cannot run until the current run of code has finished, however short its delay.

```mamba
# waitForIt makes a function asynchronous by itself, and its result is a promise
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

compute = (n) ->
  base = waitForIt later n
  base * 2

p = compute 4
present p areYouA Promise
present waitForIt p
```
Prints `true` and then `8`. Nothing in `compute` says "async"; the `waitForIt` inside is enough.

```mamba
# sequential awaits wait one at a time; waitForAll runs them together
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

start = Date.now()
a = waitForIt later 'a', 30
b = waitForIt later 'b', 30
sequential = Date.now() - start

start = Date.now()
[c, d] = waitForAll [later('c', 30), later('d', 30)]
together = Date.now() - start

present a + b, c + d
present sequential >= 55
present together < 55
```
Typically prints `ab cd`, `true`, `true`. Timer delays vary with system load. Two 30 ms waits in a row cost about 60 ms; the same two started together cost about 30.

```mamba
# errors cross the gap: a rejection becomes an ordinary exception at the waitForIt
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
failLater = (message, ms = 1) -> make Promise (unusedResolve, reject) -> setTimeout (-> reject make Error message), ms

trail = []
outcome = ->
  attempt
    v = waitForIt later 'got it'
    trail.push v
    waitForIt failLater 'then failed'
    trail.push 'unreachable'
  onFail e
    trail.push "caught #{e.message}"
  regardless
    trail.push 'cleanup'
  trail
present waitForIt outcome()
```
Prints `[ 'got it', 'caught then failed', 'cleanup' ]`. The same three words that handle a synchronous error handle an asynchronous one.

```mamba
# a realistic one: load a player's orders with a timeout, in parallel, and report every outcome
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
failLater = (message, ms = 1) -> make Promise (unusedResolve, reject) -> setTimeout (-> reject make Error message), ms

fetchOrders = (player) ->
  consider player
    when 'Sera' then later ['sword', 'potion'], 5
    when 'Bran' then failLater 'vault offline', 2
    otherwise later [], 40

withTimeout = (promise, ms) ->
  Promise.race [promise, failLater("timed out after #{ms}ms", ms)]

loadAll = (players) ->
  attempts = (withTimeout fetchOrders(player), 20 forEvery player in players)
  results = waitForIt Promise.allSettled attempts
  forEvery result, i in results
    if result.status is 'fulfilled'
      present "#{players[i]}: #{result.value.length} orders"
    otherwise
      present "#{players[i]}: #{result.reason.message}"
  return

waitForIt loadAll ['Sera', 'Bran', 'Kestrel']
```
Prints `Sera: 2 orders`, `Bran: vault offline` and `Kestrel: timed out after 20ms`. All three requests start at once; `allSettled` waits for each to finish one way or the other, so one failure does not hide the others. A timeout settles the race without cancelling the original work.

## The event loop and the two queues

Every piece of work runs to completion. While one callback runs, no other callback can start, which is why a busy loop inside a timer delays every other timer, and why a program never has two pieces of its own code running at the same instant. Concurrency comes from *interleaving*: two chains of steps take turns, one step each, as their callbacks come due.

For this example, group the work into microtasks and later callbacks. Real runtimes have additional queues and phases. **Microtasks** (promise reactions, `queueMicrotask`) run as soon as the current piece of code finishes, all of them, before the loop looks at anything else. **Timers and I/O callbacks** (`setTimeout`, network replies) run only after the microtask queue is empty. A `then` attached to an already-settled promise still runs later, never synchronously, and a `setTimeout` with a delay of zero still runs after every pending microtask:

```mamba
log = []
log.push 'start'
setTimeout (-> log.push 'timer 1'), 0
Promise.resolve().then(-> log.push 'micro 1').then(-> log.push 'micro 1b')
Promise.resolve().then -> log.push 'micro 2'
setTimeout (-> log.push 'timer 2'), 0
asyncPart = ->
  log.push 'async body'
  waitForIt nothing
  log.push 'after await'
asyncPart()
log.push 'end of sync'
waitForIt make Promise (resolve) -> setTimeout resolve, 5
present log
```
Prints `[ 'start', 'async body', 'end of sync', 'micro 1', 'micro 2', 'after await', 'micro 1b', 'timer 1', 'timer 2' ]`. Read it slowly: the synchronous part of `asyncPart` runs at once, up to its first `waitForIt`; the microtasks run in the order they were queued, with `micro 1b` queued only when `micro 1` finishes; the timers come last, in order.

## Promises

A promise is a placeholder for a future value with three states: pending, fulfilled with a value, or rejected with a reason. Once settled it never changes: a second `resolve` is ignored, and `then` on a settled promise still hands over the same value. Those two guarantees are what callbacks never gave you. A callback-taking function can call you back twice, never, synchronously when you expected later (the "Zalgo" problem), or with an error you have no way to catch; a promise can remain pending or settle once. It can settle immediately, but its handlers always run asynchronously. A throw in a handler rejects the promise that handler returns.

Promises chain. Each `then` returns a new promise; returning a plain value passes it along, returning a promise makes the chain wait for it, and throwing turns the chain into a rejection that skips every later `then` until a `catch`, which may recover by returning a value. `finally` runs either way and passes the outcome through unless cleanup throws or returns a rejected promise. Anything with a `then` method (a "thenable") is adopted by `Promise.resolve` and by `waitForIt`.

The combinators: `Promise.all` (all results, in input order, fail-fast), `Promise.allSettled` (every outcome as `{status, value}` or `{status, reason}`), `Promise.race` (the first to settle, which is how a timeout is written), `Promise.any` (the first to fulfil; an `AggregateError` if none does).

## waitForIt, and what it compiles to

`waitForIt` is sugar over `then`. A function that contains it is emitted as an `async function`, which means three things: it always returns a promise; `waitForIt p` inside it suspends the function until `p` settles and then yields `p`'s value or throws its reason; and the code after a `waitForIt` runs as a microtask, after the caller has continued. The caller is never blocked; only this one function pauses.

Because the function returns a promise, a caller that wants the value must itself `waitForIt`, so the keyword tends to spread upward through the call chain until it reaches the top of the file. At the top level, a `waitForIt` wraps a CommonJS program in an immediately-called async function, and in an ES module becomes a genuine top-level `await`.

Precedence is that of a unary operator: `(waitForIt p).name` and `waitForIt a + b` do what they say. Comprehensions, `consider` and `attempt` used as values that contain a `waitForIt` become awaited async function calls. A `waitForIt` inside a `blueprint` constructor is a compile error, because a constructor cannot return a promise.

`waitForAll list` is `waitForIt Promise.all list`: the readable spelling for "start them all, then wait". A loop that awaits each item in turn is the other choice, and the right one when the order matters or the items must not run at the same time:

```mamba
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

inOrder = (ids) ->
  seen = []
  forEvery id in ids
    seen.push waitForIt later id * 10, 10 - id
  seen

allAtOnce = (ids) -> waitForAll (later id * 10, 10 - id forEvery id in ids)

present waitForIt inOrder [1, 2, 3]
present waitForIt allAtOnce [1, 2, 3]
```
Prints `[ 10, 20, 30 ]` twice. `inOrder` takes about 24 ms; `allAtOnce` takes about 9, and `waitForAll` keeps the input order even though the third promise settled first.

## Where it breaks

**An error thrown later cannot be caught by the `attempt` that scheduled it.** By the time a timer or a promise handler runs, the `attempt` block around `setTimeout` has long since finished. Catch inside the callback, or return a promise and `waitForIt` it inside the `attempt`.

```mamba
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

caughtOutside = no
caughtInside = nothing
attempt
  setTimeout (->
    attempt
      panic 'inside the timer'
    onFail e
      caughtInside = e.message
  ), 1
onFail
  caughtOutside = yes
waitForIt later nothing, 5
present caughtOutside
present caughtInside
```
Prints `false` and `inside the timer`.

**Forgetting to wait.** `orders = fetchOrders 'Sera'` without `waitForIt` gives you a promise, not a list, and `orders.length` is `undefined`. If a value "is a Promise" when you print it, the `waitForIt` is missing.

**Awaiting in a loop when you meant all at once.** `forEvery id in ids` with a `waitForIt` in the body runs the requests one after another. That is correct for a rate-limited API or when each step needs the previous result; for independent requests use `waitForAll`.

**A rejected promise nobody waits for.** A promise that rejects with no `onFail`, no `catch` and no `waitForIt` is an *unhandled rejection*, which Node reports and, by default, uses to end the process. Every promise you create should end in a `waitForIt` inside an `attempt`, or a `.catch`.

**Closures in a loop capture the shared variable.** `forEvery n in [1, 2, 3]` then `setTimeout (-> present n), 1` prints `3` three times. Capture per iteration with `do (n) ->`, exactly as on the [scope page](/docs/hard-parts/scope-and-closures/).

```mamba
later = (value, ms = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

results = []
forEvery n in [1, 2, 3]
  do (n) -> setTimeout (-> results.push n * 2), 1
waitForIt later nothing, 5
present results.sort()
```
Prints `[ 2, 4, 6 ]`.

**`then` with two handlers does not protect the first.** `p.then onOk, onError` catches rejections of `p`, not errors thrown inside `onOk`. Prefer `waitForIt` inside `attempt`, where the whole body is covered.

**Shared state and the last writer.** Two requests that both write `state.answer` finish in the order the network decides, not the order you started them. Collect results with `waitForAll` and assign once, or key them by request.

**Run-to-completion is a promise and a threat.** Long synchronous work delays the next callback on that thread. Work split across multiple waits can still race, so coordinate writes to shared state. Chunk long work with `setTimeout … 0` between slices, or move it to a worker thread.

## In the course

- 4.2 The Waiting Room (Promises, await, and the three ways a request ends): a request leaves your process and nothing comes back for a while — /learn/4-2-the-waiting-room/
- 4.3 The Listening Door (Create a server with Express): route handlers that `waitForIt` the database and answer once — /learn/4-3-the-listening-door/
- 4.12 The Quest Slate (A Kofu todo app with JWT authentication): the screen waits for the server before it says saved — /learn/4-12-the-quest-slate/
- 7.2 Dungeon Trials (Supertest, API Testing, and Integration Tests): every test body is a `waitForIt` chain the runner awaits — /learn/7-2-dungeon-trials/
- Unit 3 addition, "`waitForIt`" (async functions without the keyword, `waitForAll`, errors in async code): this page is its deep reading.

## Go deeper

- You Don't Know JS: Async & Performance, 1st edition, chapters 1 to 3 (asynchrony now and later, callbacks, promises) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/README.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: Using promises — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises
- Smooth MambaScript, chapter 10, Modularity (the web-socket examples are built on promises) — /book/10-modularity/
- Reference: `waitForIt` → `await`, `waitForAll` → `await Promise.all` — /docs/reference/#waitforit--await, /docs/reference/#waitforall--await-promiseall
- Related pages: /docs/basics/waitforit/, /docs/basics/attempt-onfail/, /docs/hard-parts/iterators-and-generators/, /docs/hard-parts/error-handling-design/
