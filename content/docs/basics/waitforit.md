---
title: waitForIt
section: docs
tier: basics
description: Pausing until a slow job finishes, so code that reads a file or talks to a server reads like code that does arithmetic.
sessions: [3.12, 4.2, 4.5, 4.6, 4.11, 4.14, 10.3, 12.1]
go-deeper: ["YDKJS: Async & Performance ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch3.md", "MDN: await — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await", "Book: 10 Modularity"]
---
# waitForIt

At the café you can set the table while the tea brews. You need the tea before you can serve it. Put `waitForIt` at the point where you need the result.

Starting a job can give you a **promise**. While it’s pending, the job has no result to read. If it fulfills, the wait gives you the value. If it rejects, the wait raises the reason there. A wait pauses the function that contains it. Other work can run in the meantime.

## Syntax

| What you want to do | What to write |
|---|---|
| Start a job and keep its promise | `pending = readMenu()` |
| Get the result later | `menu = waitForIt pending` |
| Start and wait in one line | `menu = waitForIt readMenu()` |
| Finish saving before continuing | `waitForIt save order` |
| Read a field from the result | `(waitForIt pending).price` |
| Collect two independent results | `[tea, cake] = waitForAll [first, second]` |
| Handle a rejection here | Put the wait inside [`attempt`](/docs/basics/attempt-onfail/) and the recovery under `onFail`. |

An ordinary function with either wait in its own body becomes asynchronous automatically. Calling it gives you a promise. You can wait at the top of a file too. Keep waits out of `blueprint` constructors. Make the object first and call a method that waits, as the order book does below.

> **Coming from JavaScript?** The compiler emits `await` for `waitForIt` and `await Promise.all(…)` for `waitForAll`. The enclosing ordinary function becomes `async`. A top-level wait goes inside an asynchronous wrapper in CommonJS output and stays at the top level in ES module output.

## Examples

In a project with MambaScript installed, save one block at a time in `cafe.mamba` and run `npx mamba --strict cafe.mamba`.

### Ask for a price

The tea costs three dollars. The cookie adds two. Why does a five-dollar bill need two waits?

```mamba
priceOfTea = -> Promise.resolve 3
withCookie = ->
  tea = waitForIt priceOfTea()
  tea + 2

bill = withCookie()
present bill areYouA Promise
present waitForIt bill
```

You’ll see `true` and `5`. The first wait gets the tea price out of a promise so we can add two. That wait makes `withCookie` asynchronous. The second wait gets the total out of the promise from `withCookie`. Change the price to zero and check that the cookie still costs two.

### Turn a timer into a promise

This time the result will take a little while. Which line can you move above `cup = brew 'mint', 10` without changing the output? Would it still run while the tea was brewing?

```mamba
brew = (tea :: String, ms :: Number) ->
  make Promise (resolve) ->
    setTimeout (-> resolve tea), ms

cup = brew 'mint', 10
present 'Setting the table'
present waitForIt cup
```

`make Promise` calls the indented function immediately. That function sets a timer. Once the timer gets a turn, `resolve tea` makes the tea name available. You’ll see `Setting the table` before `mint`. Moving the first `present` above the call to `brew` would print the same words but delay starting the timer.

The delay is in milliseconds. A busy machine can take longer. If a library already gives you a promise, wait on it directly.

### Decide which jobs can overlap

One kettle means waiting until the first pot is ready before you start the second. With two kettles you can start both. Predict the second line of each round.

```mamba
brew = (tea :: String) ->
  present "Start #{tea}"
  cup = waitForIt Promise.resolve tea
  present "Serve #{cup}"
  cup

teas = ['mint', 'ginger']
forEvery tea in teas
  waitForIt brew tea

cups = (brew tea forEvery tea in teas)
ready = waitForAll cups
present ready.join ', '
```

| Round | First | Second | Third | Fourth |
|---|---|---|---|---|
| One kettle | Start mint | Serve mint | Start ginger | Serve ginger |
| Two kettles | Start mint | Start ginger | Serve mint | Serve ginger |

The loop waits inside each turn. The comprehension builds a list of promises by calling `brew` twice. Both calls reach their wait before either one resumes, even though `Promise.resolve` has a value ready. Then `waitForAll` collects the results. It keeps the order of the input list, so `mint, ginger` would still print last if ginger finished first.

### A newer order arrives during the wait

The guest changes their mind. A mint ticket is already on its way when they ask for ginger. Can a promise that has already fulfilled still be too late to use? Try this in Node 24.

```mamba
serve = (ticket, signal) ->
  tea = waitForIt ticket
  return if signal.aborted
  present "Serve #{tea}"

first = make AbortController()
pending = serve Promise.resolve('mint'), first.signal
first.abort()
second = make AbortController()
waitForIt serve Promise.resolve('ginger'), second.signal
waitForIt pending
```

Only `Serve ginger` prints. The first call reaches its wait and gives control back to the caller. The caller cancels the first order before `serve` resumes. Mint is still the value of the first ticket. The signal tells us to leave it off the table. Move `first.abort()` after `waitForIt pending` and predict both lines.

A promise by itself has no cancel button. With `fetch`, pass the signal to the operation too, as in `response = waitForIt fetch path, {signal}`. Calling `abort()` can interrupt a pending request or a body read such as `waitForIt response.json()`. Check the signal that belongs to **that call** before displaying a result and again on the failure path. A canceled read can reject even after the next one starts.

### Tell an empty shelf from a failed count

A count of zero means somebody checked. If the shelf is offline we don’t know how much is left. Put cake first so you can see whether a failed count prevents the next check.

```mamba
readStock = (item :: String) ->
  return Promise.reject make Error 'Shelf offline' if item is 'cake'
  Promise.resolve 0

forEvery item in ['cake', 'tea']
  attempt
    count = waitForIt readStock item
    present "#{item}: #{count} left"
  onFail error
    present "#{item}: #{error.message}"
```

You’ll get `cake: Shelf offline` and `tea: 0 left`. The function simply returns a promise on either path. The caller decides where to wait. Because each turn has its own handler, we can still check tea. Try putting the entire loop under one `attempt` instead. The first rejection takes us out of the loop, so only the cake line prints.

### Look up one order

A guest presents a receipt. The café can find the order, finish looking and find nothing, or fail to reach the order book. Which two results can you get without running `onFail`?

```mamba
lookup = (number :: Number) ->
  return Promise.reject make Error 'Book offline' if number is 3
  return Promise.resolve {item: 'mint tea'} if number is 1
  Promise.resolve nothing

forEvery number in [1, 2, 3]
  attempt
    order = waitForIt lookup number
    if order exists
      present number, order.item
    otherwise
      present number, 'No order'
  onFail error
    present number, error.message
```

Expect `1 mint tea`, `2 No order` and `3 Book offline`. This small stand-in gives the second customer a definite answer. Only the third lookup rejects. Try replacing the whole `if` and `otherwise` with `present number, order.item`. Look at the new error for receipt 2. Did the lookup fail, or did you try to read a field after it succeeded?

In [the MongoDB driver](https://www.mongodb.com/docs/drivers/node/current/crud/query/retrieve/), `waitForIt collection.findOne filter` can also give you `nothing`. For several matches, `collection.find filter` gives you a cursor. To read a small result into an array, use `waitForIt cursor.toArray()`. Waiting on the cursor itself won’t collect the documents.

In [Mongoose](https://mongoosejs.com/docs/queries.html), `waitForIt Quest.find filter` gives you the array directly. That library returns a **thenable** query, an object with a `then` method the wait can use. Waiting runs the query. Save the resulting array if you want to read it twice. For a fresh search, make another query.

### Two clerks claim the last seat

A café sends two requests. One gets the last seat. The other gets a reply saying the seat is taken. Will the second reply cause `waitForAll` to fail? Use these pretend HTTP replies to predict when you’ll see both statuses.

```mamba
claim = (desk) ->
  return Promise.resolve {status: 201} if desk is 'window'
  Promise.resolve {status: 409}

attempt
  replies = waitForAll [claim('window'), claim('door')]
  forEvery reply in replies
    present reply.status
onFail error
  present error.message
```

Expect `201` and `409`. Both promises fulfilled. With [fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#checking_response_status), even a conflict is an HTTP reply you can read. You still need to check the status.

Replace the last line of `claim` with `Promise.reject make Error 'Connection lost'`. This time the handler prints `Connection lost`. The other request can still succeed. If you were about to try again, what could you read first to check whether you already had a seat?

This example assigns the winner in advance. With two real requests, either can win. `waitForAll` collects the outcomes in input order when both fulfill. The server needs a rule of its own to keep two clerks from taking the same seat.

### Save two orders and read them back

Run this one in **Node**. It creates a new temporary folder, uses it for the order book and removes it afterward. The browser runner can’t read files on your computer. Prices are in cents.

```mamba
grab {readFile, writeFile, mkdtemp, rm} from 'node:fs/promises'
grab {tmpdir} from 'node:os'
grab {join} from 'node:path'

addPrice = (sum :: Number, order) -> sum + order.cents

blueprint OrderBook
  constructor: (@file) ->
    @orders = []

  load: ->
    attempt
      text = waitForIt readFile @file, 'utf8'
    onFail error
      panic error if error.code isnt 'ENOENT'
      text = '[]'
    @orders = JSON.parse text
    @

  add: (order) ->
    updated = @orders.concat [order]
    waitForIt writeFile @file, JSON.stringify updated
    @orders = updated
    @

  total: -> _.reduce @orders, addPrice, 0

folder = waitForIt mkdtemp join(tmpdir(), 'cafe-')
attempt
  file = join folder, 'orders.json'
  book = make OrderBook file
  waitForIt book.load()
  waitForIt book.add {item: 'tea', cents: 300}
  waitForIt book.add {item: 'cookie', cents: 200}

  copy = make OrderBook file
  waitForIt copy.load()
  present copy.orders.length, copy.total()
regardless
  waitForIt rm folder, {recursive: yes, force: yes}
```

Expect `2 500`. Trace the two calls to `load`. On the first, the new folder has no orders file. The handler recognizes `ENOENT` and supplies an empty JSON list. On the second, `'utf8'` asks for the saved file as text. The second book starts empty, so its total tells us we read our writes back. Other read errors and broken JSON reach the caller.

Each `add` builds a new list, writes it and then updates the book in memory. If both calls started together, they could each build from the same empty list. One write could overwrite the other. Waiting between calls preserves the sequence in this program. Separate programs writing the same file would need their own coordination.

Try adding another cookie to `book` just before `copy.load()`. Expect `3 700`. Move the same order just after that load. Why does the output go back to `2 500`? Call `copy.load()` again, waiting for it before printing, to check your answer.

### What finished when you waited?

A request for a summary can finish in stages. Try a small stand-in for the two promises. Can you put the three messages in order before running it?

```mamba
openSummary = ->
  present 'Requested'
  Promise.resolve {body: -> Promise.resolve 'Meet at noon.'}

readNotice = ->
  response = waitForIt openSummary()
  present 'Headers received'
  text = waitForIt response.body()
  present text

readNotice()
```

The caller prints `Requested`, then `Headers received`, then the notice. We invented `body()` for this exercise. With a real Fetch response you might call `response.text()` for a whole document. For a stream, read chunks from `response.body` and let the application’s final event tell you when the summary is complete. Follow that path in [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/).

### Which reply still belongs on screen?

A reader opens the register and closes it while a request is pending. We can reproduce that ordering with a resolved promise. Even a result that’s ready now hands control back to the caller at `waitForIt`.

```mamba
panel = open: yes
readRegister = ->
  entry = waitForIt Promise.resolve 'Finch'
  if panel.open then present entry otherwise present 'Panel closed'

task = readRegister()
panel.open = no
present 'Left the register'
waitForIt task
```

Look for `Left the register` before `Panel closed`. Delete the assignment to `panel.open` and run it again. This time the second line reads `Finch`.

The flag is enough for this single open and close. If you reopen before a reply arrives, a shared flag could be true again. Give each request its own identity or discard the old component’s work. [Sprint 1](/learn/12-1-sprint-1-foundation/) applies that distinction to loading a tutor’s records.

## Where it breaks

### I got a promise or a missing field

```mamba
load = -> Promise.resolve {price: 3}
pending = load()
present (waitForIt load) is load
present waitForIt pending.price
present (waitForIt pending).price
```

Expect `true`, `undefined` and `3`. Waiting on a function leaves you holding that function. Use `load()` to call it. The second output line looks for a price on the promise before the wait. The parentheses in the last line make the wait happen first.

### The error escaped my handler

Calling `readStock 'cake'` can finish the `attempt` block with a promise still in hand. Write `count = waitForIt readStock 'cake'` inside the block to raise a rejection where you can handle it. If a caller has a better way to recover, return the promise and have that caller handle it.

### I need the whole report even when an item fails

`waitForAll` raises the first rejection it observes. Other jobs can keep running. Use [`Promise.allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled) to get an outcome for each item.

```mamba
tea = Promise.resolve 0
cake = Promise.reject make Error 'Shelf offline'
results = waitForIt Promise.allSettled [tea, cake]
forEvery result in results
  if result.status is 'fulfilled'
    present result.value
  otherwise
    present result.reason.message
```

Expect `0` and `Shelf offline`. We rejected with an `Error`, so the reason has a `message`. Check what your library can reject with before reading fields from a reason. For HTTP requests remember that a fulfilled `fetch` can still carry a 404. Check `result.value.ok` on the fulfilled path.

## In the course

- [3.12 waitForIt](/learn/3-12-waitforit/) puts the two kinds of wait to work on an arena scoreboard.
- [4.2 The Waiting Room](/learn/4-2-the-waiting-room/) follows a request through three possible endings.
- Compare a cursor in [4.5 The Vault](/learn/4-5-the-vault/) with a Mongoose query in [4.6 The Vault Keeper](/learn/4-6-the-vault-keeper/).
- [4.11 The Second Circle](/learn/4-11-the-second-circle/) lets you replace a slow request while it’s still running.
- Send two requests for one membership in [4.14 Blood Oaths](/learn/4-14-blood-oaths/).

## Go deeper

- [You Don’t Know JS, Async & Performance, chapter 3 on promises](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/async%20%26%20performance/ch3.md) by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN explains [await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) and [Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all).
- [Smooth MambaScript, chapter 10 on modularity](/book/10-modularity/) shows how to work across files.
- [Asynchrony](/docs/hard-parts/asynchrony/) traces what runs first. [Iterators and generators](/docs/hard-parts/iterators-and-generators/) covers sources that deliver a series of values.
- For a short lookup, see [Async in the language reference](/docs/reference/#async).
