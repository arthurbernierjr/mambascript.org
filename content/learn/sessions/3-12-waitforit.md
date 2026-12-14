---
title: waitForIt
subtitle: Joining promises with waitForAll and handling asynchronous errors
hook: "The function that waits becomes async by itself; one word in the right place and the callbacks are gone."
read: 55
artifact: "async-board.mamba: controlled promise flow, ordered results and explicit failures"
docs:
  - /docs/basics/waitforit/
  - /docs/hard-parts/asynchrony/
say:
  - "A function containing waitForIt becomes asynchronous and returns a promise."
  - "Awaiting each operation in sequence and awaiting a collection together have different ordering and failure consequences."
---

## The hook

The scoreboard now comes from somewhere that does not answer immediately. Your first attempt prints a promise where the scores should be. Your second starts a request and immediately reads the still-empty result. Neither is a mysterious timing curse. A promise is a future outcome, and the program needs to say which work depends on that outcome. Today you will make waiting explicit, distinguish independent work from dependent work and keep a failure from being mistaken for an empty successful board.

## The idea

A function containing waitForIt becomes asynchronous and returns a promise. Its caller must account for that promise too. Waiting pauses the asynchronous function’s continuation, not the whole runtime. Independent operations can start together and be joined with waitForAll; dependent operations must wait for the prerequisite value. The order of a result array follows the inputs, not completion timing. Error handling belongs around the awaited operation when the failure happens asynchronously.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Trace a fulfilled promise, a rejected promise and two independent promises started before they are awaited together. Label each line as “runs now”, “continues after resolution” or “handles rejection”. Then predict whether a plain attempt around an unawaited promise catches its later rejection. The distinction is between calling the function successfully and the operation succeeding later. Keep those two moments separate in your notes.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: waitforit

Some work takes time: reading a file, asking a server, waiting a second. Such a job hands back a promise, a placeholder for a value that is not ready yet. `waitForIt promise` pauses the current function until the value arrives and gives you the value itself, so `text = waitForIt readFile "menu.txt", "utf8"` reads like any other assignment. A function that contains `waitForIt` becomes a waiting function automatically and itself returns a promise; the caller writes `waitForIt` again to get the result. Start independent jobs together, then use `waitForAll [a, b, c]` to wait for their promises.

> **If you already know JavaScript:** `waitForIt` is `await`; any function whose body contains it is emitted as `async function` (there is no `async` keyword); `waitForAll xs` is `await Promise.all(xs)`; a top-level `waitForIt` wraps the program in an async function (or is a top-level `await` in an ES module); `waitForIt` in a constructor is a compile error.

### Syntax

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

### Examples

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

greeting = waitForIt wait 10, "hello after 10 ms"
present greeting
```
Prints `hello after 10 ms`. `wait` wraps a timer in a promise; `waitForIt` turns the promise back into its value.

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

loadPlayer = (name :: String) ->
  waitForIt wait 5
  {name, level: name.length}

p = loadPlayer "Bo"
present p areYouA Promise
present waitForIt p
present waitForIt loadPlayer "Ava"
```
Prints `true`, `{ name: 'Bo', level: 2 }`, `{ name: 'Ava', level: 3 }`. Because `loadPlayer` waits inside, it hands back a promise; the caller waits for it in turn.

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

start = Date.now()
forEvery i in [1..3]
  waitForIt wait 20
inTurn = Date.now() - start

start = Date.now()
waitForAll [wait(20), wait(20), wait 20]
together = Date.now() - start

present "one after another took longer: #{inTurn > together}"
present waitForAll (wait 1, n * n forEvery n in [1, 2, 3])
```
Usually prints `one after another took longer: true` and `[ 1, 4, 9 ]`. Elapsed times can vary under load. A loop with `waitForIt` runs its rounds one at a time; the calls inside the array start the jobs and `waitForAll` waits once, which is faster when the jobs do not depend on each other.

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

fetchStock = (item :: String) ->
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
grab {readFile, writeFile, unlink, mkdtemp, rmdir} from "fs/promises"
grab {tmpdir} from "os"
grab {join} from "path"

wait = (ms :: Number) -> make Promise (resolve) -> setTimeout resolve, ms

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
  total: -> _.reduce @orders, ((sum, order) -> sum + order.total), 0

folder = waitForIt mkdtemp join(tmpdir(), "orders-demo-")
file = join folder, "orders.json"
book = make OrderBook file
waitForIt book.load()
waitForIt book.add {id: 1, total: 12.5}
waitForIt book.add {id: 2, total: 30}
again = waitForIt (make OrderBook file).load()
present again.orders.length, again.total()
waitForIt unlink file
waitForIt rmdir folder
```
Prints a warning `starting fresh: ENOENT` (the file did not exist yet) and then `2 42.5`. Reading and writing a file are slow jobs; the methods that do them wait, the top level waits for the methods, and the second `OrderBook` proves the data really reached the disk. The example uses a new temporary folder. Only a missing file starts an empty book. Other read errors and malformed JSON propagate to the caller. A successful run removes the file and the folder.

### Where it breaks

**Forgetting `waitForIt` gives you the promise, not the value.** Nothing warns you; the value just looks wrong when printed or compared:

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
load = -> waitForIt wait 1, 5

present load() areYouA Promise
present waitForIt load() + 1
present load() + 1
```
Prints `true`, `6`, `[object Promise]1`. If a value prints as `[object Promise]` or a comparison is always `no`, a `waitForIt` is missing.

**`waitForIt` binds tightly, like `not` or `-`.** `waitForIt load().name` waits for `load().name`, which is `missing`; parenthesise to reach into the result:

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
load = -> waitForIt wait 1, {name: "Ava"}
present (waitForIt load()).name
```
Prints `Ava`.

**An `attempt` around a call catches synchronous exceptions but can miss a later rejection.** The failure happens after the `attempt` has already finished:

```mamba
wait = (ms :: Number) -> make Promise (resolve) -> setTimeout resolve, ms
fail = ->
  waitForIt wait 1
  panic "late failure"

attempt
  waitForIt fail()
onFail err
  present "caught #{err.message}"
```
Prints `caught late failure`. Without the `waitForIt` on `fail()`, the attempt would end at once and the failure would become an "unhandled rejection" that stops the program.

**Waiting in a loop is sequential.** Three waits of 20 ms take about 60 ms or more. When the jobs do not depend on each other, collect them and `waitForAll` them; when they do (each step needs the last result), the loop is right.

**`waitForAll` fails as soon as one job fails.** The combined promise rejects. Other operations can still finish, and you can inspect their individual promises if you kept them. When you need every outcome, successes and failures alike, use `Promise.allSettled` and look at each `status`:

```mamba
wait = (ms :: Number, value) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
fail = ->
  waitForIt wait 1
  panic "nope"
settled = waitForIt Promise.allSettled [wait(1, "ok"), fail()]
present (s.status forEvery s in settled)
```
Prints `[ 'fulfilled', 'rejected' ]`.

**A constructor cannot wait.** `waitForIt` inside `constructor:` is a compile error, because `make` must hand back the object at once. Put the slow part in a method (`load`) and call it after `make`, as the `OrderBook` example does.

**Code after a `waitForIt` runs later than code that follows the call.** A plain line after `present waitForIt slowJob()` waits; but inside a function, the caller's next line runs before the function's second half if the caller did not wait. The [Asynchrony](/docs/hard-parts/asynchrony/) page walks through the order of events.

### Reading laboratory: asynchrony

On one event loop, the current piece of synchronous code runs to completion. When it asks for something slow, a file, a network reply, a timer, it hands over a function to be called *later* and carries on with the next line. "Later" is organised by the *event loop*, which keeps a queue of work and runs each piece to completion before starting the next. A *promise* is an object standing in for a value that will exist later; `waitForIt` pauses one function until a promise settles, without pausing anything else, so that asynchronous code reads top to bottom like ordinary code. The hard part is the ordering: knowing which of several pending pieces runs first, and what happens to an error thrown after the function that scheduled it has already returned.

> **If you already know JavaScript:** `waitForIt` is `await`, and any function containing it is emitted `async` automatically; `waitForAll xs` is `await Promise.all(xs)`; `attempt`/`onFail`/`regardless` are `try`/`catch`/`finally` across awaits. A top-level `waitForIt` wraps a CommonJS program in an async function and becomes a true top-level `await` in ES-module output. Microtask and timer ordering are the engine's, unchanged.

### Syntax

| Form | Meaning |
|---|---|
| `waitForIt promise` | pause this function until `promise` settles; the value is the result, a rejection is thrown |
| `f = -> waitForIt …` | a function that contains `waitForIt` returns a promise, always |
| `waitForAll [p, q]` | wait for every promise in the list; results in input order; fails on the first rejection |
| `make Promise (resolve, reject) -> …` | wrap a callback-style job as a promise |
| `Promise.resolve v`, `Promise.reject err` | adopt the value or promise `v`, or reject with `err` |
| `Promise.race`, `Promise.allSettled`, `Promise.any` | first to settle; every outcome; first to fulfil |
| `attempt` / `onFail e` around a `waitForIt` | catch a rejection like an ordinary error |
| `forEvery waitForIt x from source` | walk an asynchronous stream of values |
| `setTimeout fn, ms`, `queueMicrotask fn` | a timer callback; a job that runs before any timer |

### Examples

```mamba
# now and later: the lines after a timer run first
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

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
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

compute = (n :: Number) ->
  base = waitForIt later n
  base * 2

p = compute 4
present p areYouA Promise
present waitForIt p
```
Prints `true` and then `8`. Nothing in `compute` says "async"; the `waitForIt` inside is enough.

```mamba
# sequential awaits wait one at a time; waitForAll runs them together
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

start = Date.now()
a = waitForIt later 'a', 30
b = waitForIt later 'b', 30
sequential = Date.now() - start

start = Date.now()
[c, d] = waitForAll [later('c', 30), later 'd', 30]
together = Date.now() - start

present a + b, c + d
present sequential >= 55
present together < 55
```
Usually prints `ab cd`, `true`, `true`. A busy event loop may change those timing comparisons. Two 30 ms waits in a row cost about 60 ms; the same two started together cost about 30.

```mamba
# errors cross the gap: a rejection becomes an ordinary exception at the waitForIt
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
failLater = (message :: String, ms :: Number = 1) -> make Promise (unusedResolve, reject) -> setTimeout (-> reject make Error message), ms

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
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms
failLater = (message :: String, ms :: Number = 1) -> make Promise (unusedResolve, reject) -> setTimeout (-> reject make Error message), ms

fetchOrders = (player :: String) ->
  consider player
    when 'Sera' then later ['sword', 'potion'], 5
    when 'Bran' then failLater 'vault offline', 2
    otherwise later [], 40

withTimeout = (promise, ms :: Number) ->
  Promise.race [promise, failLater "timed out after #{ms}ms", ms]

loadAll = (players :: String[]) ->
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
Prints `Sera: 2 orders`, `Bran: vault offline` and `Kestrel: timed out after 20ms`. All three requests start at once; `allSettled` waits for each to finish one way or the other, so one failure does not hide the others.

### The event loop and the two queues

One event loop runs one scheduled callback at a time. A busy loop inside a timer delays other timers on that thread. Workers on other threads can still run. Concurrency comes from *interleaving*: two chains of steps take turns, one step each, as their callbacks come due.

For these examples, group the pending work into two categories. **Microtasks** (promise reactions, `queueMicrotask`) run as soon as the current piece of code finishes, all of them, before the loop looks at anything else. **Timers and I/O callbacks** (`setTimeout`, network replies) run only after the microtask queue is empty. A `then` attached to adopt the value or promise `v`, or reject with `err` still runs later, never synchronously, and a `setTimeout` with a delay of zero still runs after every pending microtask:

```mamba
log = []
log.push 'start'
setTimeout (-> log.push 'timer 1'), 0
Promise.resolve().then(-> log.push 'micro 1').then -> log.push 'micro 1b'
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

### Promises

A promise is a placeholder for a future value with three states: pending, fulfilled with a value, or rejected with a reason. Once settled it never changes: a second `resolve` is ignored, and `then` on a settled promise still hands over the same value. Those two guarantees are what callbacks never gave you. A callback-taking function can call you back twice, never, synchronously when you expected later (the "Zalgo" problem), or with an error you have no way to catch; a promise settles at most once and may stay pending. It can settle immediately, but its handlers run asynchronously. A throw inside a handler rejects the promise returned by `then`.

Promises chain. Each `then` returns a new promise; returning a plain value passes it along, returning a promise makes the chain wait for it, and throwing turns the chain into a rejection that skips every later `then` until a `catch`, which may recover by returning a value. `finally` runs either way and preserves the outcome unless its handler throws or returns a rejected promise. Anything with a `then` method (a "thenable") is adopted by `Promise.resolve` and by `waitForIt`.

The combinators: `Promise.all` (all results, in input order, fail-fast), `Promise.allSettled` (every outcome as `{status, value}` or `{status, reason}`), `Promise.race` (the first to settle, which is how a timeout is written), `Promise.any` (the first to fulfil; an `AggregateError` if none does).

### waitForIt, and what it compiles to

`waitForIt` compiles to native `await`. A function that contains it is emitted as an `async function`, which means three things: it always returns a promise; `waitForIt p` inside it suspends the function until `p` settles and then yields `p`'s value or throws its reason; and the code after a `waitForIt` runs as a microtask, after the caller has continued. The caller is never blocked; only this one function pauses.

Because the function returns a promise, a caller that wants the value can use `waitForIt` or attach a handler with `then`, so the keyword tends to spread upward through the call chain until it reaches the top of the file. At the top level, a `waitForIt` wraps a CommonJS program in an immediately-called async function, and in an ES module becomes a genuine top-level `await`.

Precedence is that of a unary operator: `(waitForIt p).name` and `waitForIt a + b` do what they say. Comprehensions, `consider` and `attempt` used as values that contain a `waitForIt` become awaited async function calls. A `waitForIt` inside a `blueprint` constructor is a compile error, because a constructor cannot return a promise.

`waitForAll list` is `waitForIt Promise.all list`: a way to join promises for work you have already started. A loop that awaits each item in turn is the other choice, and the right one when the order matters or the items must not run at the same time:

```mamba
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

inOrder = (ids :: Number[]) ->
  seen = []
  forEvery id in ids
    seen.push waitForIt later id * 10, 10 - id
  seen

allAtOnce = (ids :: Number[]) -> waitForAll (later id * 10, 10 - id forEvery id in ids)

present waitForIt inOrder [1, 2, 3]
present waitForIt allAtOnce [1, 2, 3]
```
Prints `[ 10, 20, 30 ]` twice. `inOrder` takes about 24 ms; `allAtOnce` takes about 9, and `waitForAll` keeps the input order even though the third promise settled first.

### Where it breaks

**An error thrown later cannot be caught by the `attempt` that scheduled it.** By the time a timer or a promise handler runs, the `attempt` block around `setTimeout` has long since finished. Catch inside the callback, or return a promise and `waitForIt` it inside the `attempt`.

```mamba
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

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
later = (value, ms :: Number = 1) -> make Promise (resolve) -> setTimeout (-> resolve value), ms

results = []
forEvery n in [1, 2, 3]
  do (n) -> setTimeout (-> results.push n * 2), 1
waitForIt later nothing, 5
present results.sort()
```
Prints `[ 2, 4, 6 ]`.

**`then` with two handlers does not protect the first.** `p.then onOk, onError` catches rejections of `p`, not errors thrown inside `onOk`. Prefer `waitForIt` inside `attempt`, where the whole body is covered.

**Shared state and the last writer.** Two requests that both write `state.answer` finish in the order the network decides, not the order you started them. Collect results with `waitForAll` and assign once, or key them by request.

**Run-to-completion is a promise and a threat.** On one event loop, a long synchronous computation can delay timers, requests and clicks. Shared state can still change between two awaits. Chunk long work with `setTimeout … 0` between slices, or move it to a worker thread.

### Checkpoint: async-board

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=async-board
events = []
loadName = -> Promise.resolve 'Aria'
loadScore = -> Promise.resolve 12
summary = ->
  events.push 'start'
  pendingName = loadName()
  pendingScore = loadScore()
  [name, score] = waitForAll [pendingName, pendingScore]
  events.push 'joined'
  "#{name}: #{score}"
verify = ->
  result = waitForIt summary()
  panic 'wrong summary' unless result is 'Aria: 12'
  failure = attempt
    waitForIt Promise.reject make Error 'offline'
    'unexpected'
  onFail error
    error.message
  panic 'rejection missed' unless failure is 'offline'
  panic 'flow wrong' unless events.join(',') is 'start,joined'
  present 'ok: async-board'
verify().catch (error) -> panic error
```

## Where it breaks

An unawaited promise can reject after the surrounding synchronous block finishes. Waiting on a function reference does not call it. Sequentially awaiting independent work can delay the result unnecessarily, while starting dependent work early can use missing data. waitForAll rejects when a member rejects; it does not automatically cancel the other operations. Name the policy you need: all results required, independent per-item failures, or an explicit cancellation mechanism supplied by the operation.

## Your turn

Create three promise-returning functions using fixed fictional values and one deliberate rejection. First await them sequentially and record the flow, then start the independent successful operations together. Preserve input order in the displayed results. Catch the rejected operation inside an async function and return a tagged failure. At the outer boundary, handle the returned promise so your program cannot finish silently before reporting its outcome.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build an asynchronous arena summary from separate profile and score functions. The two reads are independent, so start them together and join them. A third function, awardBadge, depends on the returned score and must run afterward. Add one simulated rejection and decide whether the whole summary fails or whether a named partial result is allowed. Do not label a failed score read as zero points. Your evidence includes the event trace, the final value, the order of joined results, the rejection path and a successful retry started as a new operation. Use in-memory promises rather than a real service so another learner can reproduce your results without credentials or network access. Integrate the function into a copied game screen with loading, success and failure states; disable repeated submission while the same operation is pending, and restore the control when it settles.

## Side quests

Read [waitForIt](/docs/basics/waitforit/), [Asynchrony](/docs/hard-parts/asynchrony/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

Timer helpers leave their payload generic because these examples intentionally resolve strings, numbers and records, while annotating the millisecond parameter as `Number`. The unused Promise executor argument is named `unusedResolve`, never `_`. Promise executor callbacks use the actual `resolve`/`reject` API; `reject make Error message` supplies an error object to that API, whereas ordinary synchronous failures use `panic message`. `Promise.race`, `Promise.allSettled` and the microtask `.then` experiment remain because they teach operations distinct from `waitForAll`.

Explain what the async function returns before its awaited values are ready. Point to the caller that consumes that promise. State why all-settled behavior and cancellation are separate choices from waitForAll. Save the deterministic event trace; it will make a better debugging tool than arbitrary delays when your application begins using real APIs.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
