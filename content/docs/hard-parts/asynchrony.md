---
title: Asynchrony
section: docs
tier: hard-parts
description: Predict which job runs next, catch a fast reply and find out which work can still finish after a rejection or timeout.
sessions: [3.12, 4.2, 4.3, 4.12, 7.2, 7.3, 10.2, 10.3]
go-deeper: ["YDKJS: Async & Performance (1st ed.) ch1–ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/README.md", "MDN: Using promises — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", "Book: 10 Modularity"]
---
# Asynchrony

A player sees “Order timed out.” A moment later, the tea arrives. Did the program lie?

Two questions were in play. Did we get an answer before the deadline? Did the shop finish the order? A timer can settle the first question while the shop is still brewing. We’ll build that exact situation and hold back the tea until we’ve printed the timeout.

Imagine you’re collecting the drinks. The shop hands you a ticket right away. A **promise** is a ticket you can keep. It can stay pending, be fulfilled with a value or be rejected with a reason. You can pass it to somebody else while you get the cups ready. At the first step that needs the answer, use [waitForIt](/docs/basics/waitforit/).

Three questions will get you through the examples. **Which call starts the work? Who waits? Who can still finish?** If you came here with a browser test, try **Which login did we see?** first. You can do it without the hall.

> **If you already know JavaScript**, look for `await` where you wrote `waitForIt`. MambaScript infers `async` for an ordinary function that contains a wait. Try the compiler comparison below to see what a top-level wait does.

**Running the examples.** The deadline example reads the first result with `_.first`. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

| Form | What to watch |
|---|---|
| `ticket = order()` | The call starts the work. If `order` is asynchronous, the caller gets a promise. |
| `tea = waitForIt ticket` | This function pauses. When it resumes, it gets the value or raises the rejection reason. |
| `waitForAll [first, second]` | The two successes go into their original slots. A rejection can end the wait early. |
| `attempt`, `onFail error`, `regardless` | Handle errors from the enclosed waits and run cleanup on either path. |
| `make Promise (resolve, reject) -> …` | The new promise calls this function immediately. A callback can use either argument later. |
| `Promise.resolve value` | Get a promise that adopts the outcome of `value` if it’s a promise, or fulfills with an ordinary value. |
| `Promise.reject reason` | Get a rejected promise. Provide a handler for its failure. |
| `queueMicrotask fn` | Schedule `fn` after the current synchronous work. |
| `setTimeout fn, ms` | Schedule a callback that can run once its delay has elapsed and the event loop has time. |
| `forEvery waitForIt item from source` | Receive a stream of items one step at a time. |

## Examples

Use Node 24 and MambaScript 2.0.4. Save one example at a time as `orders.mamba` in a practice project and run `npx mamba --strict orders.mamba`. Write your prediction before you run it. All the replies come from this file.

### How far does the call get?

You call `prepare` before you put out the cups. Which comes first on the screen, `Serving mint` or `Putting out cups`? Trace the caller and the cook on separate lines.

```mamba
prepare = (drink :: String) ->
  present "Taking order for #{drink}"
  ready = waitForIt Promise.resolve drink
  present "Serving #{ready}"
  ready

ticket = prepare 'mint'
present ticket areYouA Promise
present 'Putting out cups'
present waitForIt ticket
```

Expect `Taking order for mint`, `true`, `Putting out cups`, `Serving mint` and `mint`. The function starts as soon as you call it. At its first wait, `prepare` gives control back to the caller. Even with a ready answer, the line that serves the tea runs later. Move `present 'Putting out cups'` below the final wait. Which job now has to finish before you can lay the table?

### What if you move the calls outside the loop?

The café has two kettles. Sera orders mint tea to go. Bran orders ginger tea to drink here. The cook wants to start both pots immediately and pack only the takeaway cups.

```mamba
brew = (order) ->
  present "Start #{order.drink}"
  cup = waitForIt Promise.resolve order
  present "Finish #{cup.drink}"
  cup

orders = [
  {drink: 'mint', takeaway: yes}
  {drink: 'ginger', takeaway: no}
]
jobs = (brew order forEvery order in orders)
cups = waitForAll jobs

pack = (cup) -> present "Pack #{cup.drink}"
pack cup forEvery cup in cups when cup.takeaway
```

Expect `Start mint`, `Start ginger`, `Finish mint`, `Finish ginger` and `Pack mint`. The comprehension starts both pots. Filtering at the packing step keeps Bran’s drink in the batch.

Replace the `cups =` line with `cups = (waitForIt job forEvery job in jobs)`. Predict the first two messages. The new loop waits for the promises one after another, but both jobs have already started. To use just one kettle you’d have to replace both the `jobs =` and `cups =` lines with `cups = (waitForIt brew order forEvery order in orders)`. Now the second call waits for the first cup to finish.

Stick with the join for the two-kettle case. If you wait on already started jobs one at a time, a later rejection could go without a handler while you’re waiting on the first job.

### Can one refusal stop the other order?

Bran has paid for tea and cake. The baker is out of cake. I’m going to hold his tea by saving the function that can deliver it. Find the only line where the tea can arrive. It’s **after** the wait. Will we ever get there?

```mamba
deliver = nothing
tea = make Promise (resolve) -> deliver = resolve
cake = Promise.reject make Error 'cake sold out'

attempt
  order = waitForAll [tea, cake]
  present order
onFail error
  present error.message

deliver 'mint'
present waitForIt tea
```

You get `cake sold out`, then `mint`. The rejection ends the wait on the pair. Control jumps past `present order` to the handler. The promise for tea is still pending. Its position at the front of the list didn’t force us to wait for it first.

Suppose we wrote `waitForIt Promise.allSettled [tea, cake]` instead. What would have to move above that wait? A pending promise alone won’t keep Node running. With the CommonJS wrapper below, you might get your prompt back with no output at all.

### Give each order a deadline

Sera’s order is ready. Bran’s shop has gone offline. We’ll keep Kestrel’s order pending by saving its `resolve` function under the name `release`. Only the last few lines can make that tea arrive.

Read `withDeadline` first. `Promise.race` creates a promise for the first outcome it observes. The timer gives the race a second possible ending. A successful reply or an early failure can finish the race before the timer runs. `regardless` clears the timer in either case.

```mamba
withDeadline = (job, ms :: Number) ->
  timer = nothing
  deadline = make Promise (unusedResolve, reject) ->
    timer = setTimeout (-> reject make Error 'timed out'), ms
  attempt
    waitForIt Promise.race [job, deadline]
  regardless
    clearTimeout timer

release = nothing
held = make Promise (resolve) -> release = resolve
jobs = [
  Promise.resolve ['tea', 'cake']
  Promise.reject make Error 'shop offline'
  held
]

players = ['Sera', 'Bran', 'Kestrel']
races = (withDeadline job, 20 forEvery job in jobs)
reports = waitForIt Promise.allSettled races
forEvery report, index in reports
  if report.status is 'fulfilled'
    present "#{players[index]}: #{report.value.length} orders"
  otherwise
    present "#{players[index]}: #{report.reason.message}"

release ['mint']
late = waitForIt held
present "Late delivery: #{_.first late}"
```

You should see these four lines in this order.

```text
Sera: 2 orders
Bran: shop offline
Kestrel: timed out
Late delivery: mint
```

What did `Promise.allSettled` wait for? Read its argument. We passed three **races**. As soon as each race has an outcome, we can print a report, even if Kestrel’s actual order is still pending. If we passed `jobs` instead, the program would be waiting for the tea before it could ever reach `release`.

Change `20` to `200` and predict which lines change. The wait may get longer, but we still hold the delivery until after the report. Clearing the timeout stops a timer. Cancelling an order would require an operation the shop supports. If you retry a purchase, check whether the first order went through before you charge the player again.

### Which login did we see?

Sera mistypes her password. The hall answers 401. She corrects it and gets 200. You write a test for the **first** attempt. The test reports 200. Before you change the password check, find the line that started listening.

In this tiny hall `watch()` makes a promise and leaves its `resolve` function at the door. Each answer goes to whoever is listening at that instant. There’s room for one listener. We’ll make the replies immediate so the order of the calls decides everything.

```mamba
trial = (early :: Boolean) ->
  listener = nothing
  watch = ->
    make Promise (resolve) -> listener = resolve

  answer = (status :: Number) ->
    return unless listener
    listener status
    listener = nothing

  ticket = watch() if early
  answer 401
  ticket = watch() unless early
  answer 200
  waitForIt ticket

present waitForIt trial yes
present waitForIt trial no
```

| Trial | Who heard the 401? | Who heard the 200? | Value at the wait |
| --- | --- | --- | --- |
| `yes` | The listener installed by the first `watch()` call | Nobody | 401 |
| `no` | Nobody | The listener installed after the first answer | 200 |

Both waits happen **after both replies**. An event can pass you by. Once the listener settles a promise, you can read that outcome later. That’s why [The Gauntlet](/learn/7-3-the-gauntlet/) starts [waiting for a response](https://playwright.dev/docs/api/class-page#page-wait-for-response) before the click and collects the answer after the click finishes. The browser has more ways to interleave work than this model does. A response can arrive while the click is still finishing.

Now change `answer 200` to `answer 401`. Both results agree. Which test still watched the wrong attempt? Give the second answer its 200 back. In a browser test, narrow the listener to the request method and URL, and make one attempt per test.

## The event loop and the two queues

On one JavaScript event loop, the current stretch of synchronous code runs to completion before another scheduled callback can take its turn. A function can call another function directly, and a worker on a different thread can run independently. Here we’re tracing one thread.

For this experiment, sort scheduled work into two groups. **Microtasks** include promise handlers, the continuation after a wait and functions passed to `queueMicrotask`. Once the current code yields, the runtime drains these jobs, including any new ones that join the queue. A **timer callback** can take its turn afterwards. Real hosts also schedule other work, including I/O, and have more than two queues.

Draw three columns labelled **Running**, **Microtasks** and **Timer**. Put each message where you expect it to start. The tricky one is `second link`.

```mamba
trace = ['start']
timer = make Promise (resolve) ->
  setTimeout (->
    trace.push 'timer'
    resolve()
  ), 0

chain = Promise.resolve().then(-> trace.push 'first link').then -> trace.push 'second link'
queueMicrotask -> trace.push 'queued'

serve = ->
  trace.push 'called'
  waitForIt nothing
  trace.push 'resumed'

order = serve()
trace.push 'end'
waitForAll [chain, order, timer]
present trace.join ' -> '
```

The trace reads `start -> called -> end -> first link -> queued -> resumed -> second link -> timer`.

1. `serve()` runs through `called` before it pauses. The caller adds `end`.
2. Three jobs are now ready in order. The first handler can run because its promise was already fulfilled. The explicit microtask and the continuation after `waitForIt nothing` are next.
3. Completing the first handler makes the second handler eligible. It joins the back of the queue, behind `queued` and `resumed`.
4. The timer finally runs. The join waits for the timer itself, so the example never has to guess how many milliseconds would be long enough to see its message.

Try moving `queueMicrotask` just above the `chain` assignment. Which pair trades places? What would happen to the timer if every microtask queued another one forever?

## Promises

A fulfilled or rejected promise is *settled*. Its outcome is fixed. Can a promise still be pending even after you’ve called `resolve`? Read the first argument we pass to `resolve` here. Then predict both lines.

```mamba
release = nothing
order = make Promise (resolve) -> release = resolve
ticket = make Promise (resolve) ->
  resolve order
  resolve 'coffee'

release 'tea'
present waitForIt ticket
present waitForIt ticket
```

Why do you see `tea` twice? The first `resolve` committed the ticket to following `order`, which was still pending. The second attempt couldn’t change that choice. This is why “resolved” and “already fulfilled” can mean different things. `Promise.resolve` and `waitForIt` can also follow an object with a callable `then` method, known as a *thenable*.

### Choose what counts as finished

| You want | Operation | If a job fails |
|---|---|---|
| Every value in input order | `waitForAll jobs` | The first rejection the join observes raises its reason at the wait. |
| Every outcome in input order | `waitForIt Promise.allSettled jobs` | Inspect `status` and either `value` or `reason` for each item. |
| The first outcome of either kind | `waitForIt Promise.race jobs` | A rejection can win. |
| The first success | `waitForIt Promise.any jobs` | It can still succeed until every job rejects. If none succeeds, it raises an `AggregateError`. |

For an empty list the first two choices give you an empty list. An empty race stays pending. An empty `Promise.any` rejects. None of these choices cancels unfinished jobs.

### Follow the new promise

Every `then` returns a new promise. A handler can return a value, return another promise to follow, or raise an error that rejects the new promise. A rejection passes through links without a rejection handler. A `catch` can recover by returning a value.

```mamba
serve = (count :: Number) ->
  panic 'empty shelf' if count is 0
  "Serve #{count}"

recover = (error) -> "Restock: #{error.message}"
stock = Promise.resolve 0
next = stock.then serve, recover
present waitForIt next.catch recover
```

Expect `Restock: empty shelf`. Which `recover` ran? The second argument to `then` handles a rejection of `stock`. The count came through fine. It was `serve` that failed, so the rejection belonged to `next`. Remove `, recover` from `stock.then` to check your prediction.

A `finally` handler runs for either outcome. Successful cleanup preserves the original result. Cleanup that throws or returns a rejected promise replaces it with a failure.

## waitForIt, and what it compiles to

Put the first example back into `orders.mamba`. Run `npx mamba --strict --cjs -p orders.mamba`. Find `async function`, `await Promise.resolve(drink)` and the wait on `ticket`. Compare with `npx mamba --strict --esm -p orders.mamba`. A top-level wait sits in an immediately called asynchronous wrapper in CommonJS output. In ES module output you’ll find `await` directly at the top level.

| MambaScript | JavaScript meaning |
|---|---|
| `waitForIt ticket` | `await ticket` |
| `waitForAll jobs` | `await Promise.all(jobs)` |
| `(waitForIt ticket).price` | `(await ticket).price` |
| `waitForIt ticket.price` | `await ticket.price` |

An ordinary function with either wait in its own body returns a promise on every path, even an early return before the wait. A caller can wait, attach a handler or pass the promise along. A wait in a nested callback makes that callback asynchronous. It doesn’t make the surrounding function wait for the callback.

A `blueprint` constructor cannot contain a wait. Give the instance a separate method that loads the data. If a function also uses `yield`, you’ve entered [async generator](/docs/hard-parts/iterators-and-generators/) territory. Its caller gets an iterator whose steps return promises.

### Could both requests spend the same allowance?

Draw two columns headed Bran’s first tab and Bran’s second tab. Both read 1,000 tokens available. Both want to hold 966. If each tab makes its own decision from the value it just read, both can say yes.

Now put the comparison and reservation into one conditional update on the same daily record. After the first reservation only 34 remain. The second request cannot reserve 966. In [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/), check that only one generation starts. The two requests can still finish in either order.

Read the same schedule with an order instead of a budget in [Sealed Gates](/learn/10-2-sealed-gates/). What condition must still be true at the instant you mark an order paid?

## Where it breaks

### A timer throws after its caller returns

A timer callback runs on a later turn. The `attempt` around the scheduling call has finished by then. Catch inside the callback, or have the callback reject a promise and catch at the wait. Try the second approach here.

```mamba
readLater = ->
  make Promise (unusedResolve, reject) ->
    setTimeout (-> reject make Error 'closed'), 0

attempt
  waitForIt readLater()
  present 'Open'
onFail error
  present error.message
regardless
  present 'Finished checking'
```

You’ll see `closed` and `Finished checking`. A `panic` directly inside that timer callback would escape this handler. The callback has to communicate its failure to the promise. If you only wait and let the error escape an asynchronous function, the caller now has another promise that can reject. Follow it to a handler. An unhandled rejection can stop a Node process.

### Every callback remembers the final name

```mamba
jobs = []
forEvery player in ['Sera', 'Bran', 'Kestrel']
  jobs.push Promise.resolve().then -> player
present (waitForAll jobs).join ', '

label = (name :: String) -> Promise.resolve().then -> name
fixed = (label player forEvery player in ['Sera', 'Bran', 'Kestrel'])
present (waitForAll fixed).join ', '
```

The first line repeats `Kestrel` three times. The handlers read one shared loop variable after the loop has finished. Each call to `label` gets a fresh parameter, so the second line prints `Sera, Bran, Kestrel`. See [scope and closures](/docs/hard-parts/scope-and-closures/) for the `do` form of the same repair.

### A slow reply overwrites a newer one

Sera refreshes twice. The first request saw one unread letter. By the second request she’s opened it. The second reply arrives first. Which count will stay on screen?

```mamba
latest = 0
show = (ticket) ->
  latest += 1
  mine = latest
  count = waitForIt ticket
  return unless mine is latest
  present "Unread: #{count}"

release = nothing
slow = make Promise (resolve) -> release = resolve
first = show slow
second = show Promise.resolve 0
waitForIt second
release 1
waitForIt first
```

You see `Unread: 0`. Comment out `return unless mine is latest` and run it again. Now the older result gets the last word. Restore the guard. Why does `mine` belong inside the function while `latest` belongs outside? For a screen with a single refresh button, disabling it while the request is pending may be enough. For a refresh you can interrupt, see [the cancellation example](/docs/basics/waitforit/).

### A timer never gets a turn

Long synchronous work on this thread delays other callbacks. A wait on a ready promise only yields to the microtask queue. For a long calculation, divide the work into chunks with opportunities for timers and clicks between them, or move the computation to a worker.

## In the course

- [3.12 waitForIt](/learn/3-12-waitforit/) traces an arena’s profile and score reads.
- [4.2 The Waiting Room](/learn/4-2-the-waiting-room/) follows a request through three possible endings.
- [4.3 The Listening Door](/learn/4-3-the-listening-door/) waits inside a server route.
- [4.12 The Quest Slate](/learn/4-12-the-quest-slate/) decides when a screen can say “saved.”
- [7.2 Dungeon Trials](/learn/7-2-dungeon-trials/) waits for two requests to spend the last oil.
- [7.3 The Gauntlet](/learn/7-3-the-gauntlet/) listens for a login reply before clicking the button.

## Go deeper

- [You Don’t Know JS, Async & Performance, first edition](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/README.md) by Kyle Simpson, CC BY-NC-ND 4.0. Chapters 1–3 cover ordering, callbacks and promises.
- [Using promises on MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) follows promise chains and error handling.
- [Smooth MambaScript, chapter 10 on modularity](/book/10-modularity/) uses promises in its WebSocket examples.
- Compare [waitForIt](/docs/reference/#waitforit--await) and [waitForAll](/docs/reference/#waitforall--await-promiseall) in the language reference.
- For practical error handling, read [attempt and onFail](/docs/basics/attempt-onfail/) and [Error handling design](/docs/hard-parts/error-handling-design/).
