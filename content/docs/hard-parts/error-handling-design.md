---
title: Error-handling design
section: docs
tier: hard-parts
description: Decide when to return a value, when to panic and which caller can recover. Trace a failed lookup to the browser and check both balances after a refused transfer.
sessions: [4.2, 4.3, 5.1, 6.2, 6.4, 7.1, 7.2, 9.5, 9.6, 10.1, 10.2, 10.3, 10.4, 12.1, 12.2]
go-deeper: ["MDN: Control flow and error handling — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling", "MDN: Error — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error", "Book: 05 Error Handling"]
---
# Error-handling design

Sera has a copy of a letter’s ID. She asks the hall for the letter. The hall says “No such message.” She checks the ID and tries again.

What if the database never answered? You just sent Sera looking for a typo in a perfectly good ID.

Give the lookup a precise promise. **Return** a letter if you find it. Return `nothing` if you finish the search and find no match. If you can’t finish, **let the failure reach a caller** who can do something about it. An explicit `panic`, a runtime exception or a rejected promise at `waitForIt` can all interrupt the search.

> **If you already know JavaScript**, read `attempt`, `onFail` and `regardless` as `try`, `catch` and `finally`. MambaScript also lets you assign the result of an `attempt`. Watch what happens when the thing you `panic` with is a string literal.

**Running the examples.** The register check uses `_.isArray` to tell an empty list from a malformed reply. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

| Form | Decision |
| --- | --- |
| `return nothing` | Tell the caller the operation completed with no value. |
| `panic value` | Interrupt the operation. A string literal becomes an Error. A variable carries its value through. |
| `attempt` | Put the operation that might fail inside this block. |
| `onFail err` | Handle the thrown value here. Omit the name if you don’t need it. |
| `onFail {code, message}` | Extract fields when you know the shape of the thrown value. |
| `regardless` | Release a resource after success or failure, even during an early return. |
| `result = attempt … onFail …` | Keep the value of the branch that finished. |
| `blueprint MyError inheritsFrom Error` | Give a failure its own type. |
| `err areYouA MyError` | Check whether this handler knows how to recover. |
| `make Error 'text', {cause: inner}` | Explain what failed while retaining the original error. |

## Examples

Use a MambaScript 2.0.4 project with Node 24. Save **one complete example at a time** as `example.mamba` and run `npx mamba --strict example.mamba`. All the data is local. You won’t need a database or a server.

### Who decides whether Sera gets her letter?

`lookup` knows the search result. `read` knows who can open a letter. `report` is a stand-in for the part of a web app that replies to the user. Cover the final four calls and write one for each possible outcome.

```mamba
lookup = (id) ->
  return Promise.reject(make Error 'unavailable') if id is 'offline'
  return Promise.resolve nothing if id is 'absent'
  Promise.resolve {recipient: 'sera', body: 'The gate is shut.'}

read = (id, reader) ->
  letter = waitForIt lookup id
  return {status: 404, error: 'not found'} unless letter
  return {status: 403, error: 'forbidden'} unless letter.recipient is reader
  {status: 200, body: letter.body}

report = (id, reader) ->
  reply = attempt
    waitForIt read id, reader
  onFail err
    {status: 500, error: 'server error'}
  present id, reader, reply.status

waitForIt report 'known', 'sera'
waitForIt report 'known', 'bran'
waitForIt report 'absent', 'sera'
waitForIt report 'offline', 'sera'
```

```text
known sera 200
known bran 403
absent sera 404
offline sera 500
```

The third request gets all the way to `unless letter`. The fourth never reaches that line. At `waitForIt` the rejected promise interrupts `read`. Its caller handles the failure. Change the first line inside `lookup` to `return Promise.resolve nothing if id is 'offline'` and rerun. Only the fourth status changes. Which fact did we lose? Restore the rejection.

In the actual hall, [Express 5 passes a rejected route promise to error middleware](https://expressjs.com/en/guide/error-handling/). The middleware can handle a malformed ID differently from a database failure. A catch inside `lookup` that returns `nothing` for every error takes that choice away.

### Which layer could have answered?

Use this table when somebody says “the hall is down.” The codes describe this course app’s choices. Read the request and the response together.

| Observation | What happened | Check next |
| --- | --- | --- |
| The app never printed its listening message | Settings, connection or model preparation may have failed before it tried to listen. The bind itself can also fail. | Inspect startup output and the actual listening address. |
| Nginx returns [502](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/502) and logs a refused connection | The proxy couldn’t connect at the configured address. | From the server, try the same path directly. Check the process and listener. |
| `GET /api/inbox` returns 401 without credentials | The hall’s account check refused the request. | Use the normal login flow over HTTPS. |
| A signed-in reader gets 400 for a malformed message ID | The shared handler recognized an ID error. | Check the ID format. |
| A valid ID returns 404 with `No such message` | The query finished with no match. | Verify which saved message you requested. |
| Bran gets 403 for Sera’s copy | The handler found the letter and refused this reader. | Use Bran’s outbox. |
| The recipient gets 200 | This read succeeded. | A GET alone leaves the unread count unchanged. |
| A query fails unexpectedly and the API returns 500 | The request reached the app. Its error handler sent a generic answer. | Investigate privately. Keep internal errors out of the response. |

In [The Gatekeeper](/learn/6-2-the-gatekeeper/) you have a practice app with `/api/ping`. The real hall has different routes. After you switch apps, a 404 on the retired practice route can be entirely correct.

What if only one action fails? The inbox works. A valid transfer gets 503 with `Transfer needs a replica set`. The hall checks the database’s `hello` reply for `setName` before starting the transfer. It can refuse this one operation while continuing to serve letters. The transfer changes two holdings together in a transaction. [Standalone MongoDB doesn’t support that transaction](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/). This hall specifically expects a replica set. Restarting Nginx won’t change the database topology.

### Can a 409 hide a successful debit?

Bran has one flask of oil. Sera has 99, the most her pack can hold. Bran tries to send her his last flask. The hall says `409`. He tries again. It still says `409`. What went wrong the second time?

Before you run the example, predict the **reason for each refusal** and **both balances**. This little clerk makes a mistake on purpose.

```mamba
refuse = (message :: String) ->
  err = make Error message
  err.publicMessage = message
  panic err

move = (packs) ->
  refuse 'not enough' unless packs.bran >= 1
  packs.bran -= 1
  refuse 'Pack limit is 99' if packs.sera >= 99
  packs.sera += 1
  return

send = (packs) ->
  attempt
    move packs
    {status: 200}
  onFail err
    panic err unless err.publicMessage?
    {status: 409, error: err.publicMessage}

packs = {bran: 1, sera: 99}
forEvery turn in [1, 2]
  reply = send packs
  present turn, reply.status, reply.error, packs.bran, packs.sera
```

```text
1 409 Pack limit is 99 0 99
2 409 not enough 0 99
```

The first refusal came **after** the subtraction. The second came before it. Catching the error gave the caller a reply. The subtraction still happened.

Try this repair for these two numbers. In `send`, replace `move packs` with three lines, all at the same indentation. First write `draft = {packs...}`, then `move draft`, then `Object.assign packs, draft`. You’re working on a private copy until both checks succeed.

Now you should see `409 Pack limit is 99 1 99` on both turns. Change Sera’s starting balance to 98. The first reply should be 200 and the second should say `not enough`. The success reply has no `error` field, so you’ll see `undefined` there.

A shallow copy works for this synchronous example with two numeric fields. It won’t protect two database documents from concurrent writers. The hall puts both changes inside [a Mongoose transaction](https://mongoosejs.com/docs/transactions.html). The rejection must leave the transaction callback so the transaction can abort. A handler that catches the credit failure **inside** that callback and returns a normal reply can let the debit commit.

In [Dungeon Trials](/learn/7-2-dungeon-trials/) try this against the disposable replica set. Give Bran two, send one successfully and fill Sera’s pack to 99. Send one more. Check the reason for the 409, then fetch each pack again. The successful transfer proves the route can move oil. The two fresh reads tell you whether the refusal cost anybody a flask.

### Keep the HTTP status when the body surprises you

A browser can receive a perfectly readable HTTP status and still fail to read the body. [`fetch` resolves on HTTP error responses](https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch). If a gateway returns HTML, [`response.json()` can reject](https://developer.mozilla.org/en-US/docs/Web/API/Response/json) when it tries to parse that HTML.

Try three replies with Node’s `Response`. No request leaves your computer. Predict how many times `onFail` will run.

```mamba
inspectReply = (response) ->
  status = response.status
  data = nothing
  attempt
    data = waitForIt response.json()
  onFail err
    panic err unless err areYouA SyntaxError
    return present status, 'expected JSON'
  unless response.ok
    return present status, 'request refused'
  present status, data.count

waitForIt inspectReply Response.json {count: 0}
waitForIt inspectReply Response.json({error: 'Forbidden'}, {status: 403})
waitForIt inspectReply make Response '<h1>Bad Gateway</h1>', {status: 502}
```

Expect `200 0`, `403 request refused` and `502 expected JSON`. Only the final parse failed. The status survived because we read it first. This example assumes a successful reply contains a count. Validate that shape in a real client.

The hall’s Kofu client handles a 401 before parsing the body. On other responses it tries to parse JSON. An HTML error page can therefore lead to a generic notice. Inspect the original status and content type in the browser’s Network panel. Keep credentials, full headers and personal data private.

What if the request changed something? Opening a letter and fetching its new unread count are **two requests**. The second can fail after the first succeeded. The client clears the uncertain badge and releases its busy state. An unknown count and a known zero deserve different displays. Check the saved state before repeating an action such as spending an item.

### Let an ordinary search finish

```mamba
between = (text, start, finish) ->
  startAt = text.indexOf start
  return nothing if startAt is -1
  startAt += start.length
  endAt = text.indexOf finish, startAt
  return nothing if endAt is -1
  text[startAt...endAt]

present between 'bu ] boo [ bah ] gzz', '[ ', ' ]'
present between 'bu [ boo bah gzz', '[ ', ' ]'
found = between 'say (hello) now', '(', ')'
present "You parenthesized '#{found}'." if found?
```

Prints `bah`, `null` and `You parenthesized 'hello'` followed by a period. A missing bracket is a normal answer for this function, and `nothing` is a useful signal here. The caller tests `found?` and moves on. Try `between '()', '(', ')'`. It returns the empty string, which is a successful find. A truthiness check would lose that distinction.

### Stop a calculation that cannot produce its promised answer

```mamba
lastElement = (list) ->
  panic 'Cannot take the last element of an empty list' if list.length is 0
  list[list.length - 1]

lastPlusTen = (list) -> lastElement(list) + 10

present lastPlusTen [1, 2, 5]
attempt
  present lastPlusTen []
onFail error
  present "Something went wrong: #{error.message}"
```

Prints `15` and then `Something went wrong: Cannot take the last element of an empty list`. The panic passes through `lastPlusTen` to the `attempt` around the call. The addition never happens.

### Preserve a valid empty answer

A JSON parser can legitimately return `nothing` when the input is `null`. Returning the same value for malformed JSON would leave the caller guessing. Use a result with a second field that says whether parsing succeeded.

```mamba
safeParse = (text :: String) ->
  attempt
    {ok: yes, value: JSON.parse text}
  onFail err
    panic err unless err areYouA SyntaxError
    {ok: no, error: 'invalid JSON'}

forEvery input in ['{"count":0}', 'null', '{bad']
  result = safeParse input
  if result.ok
    present 'parsed', result.value
  otherwise
    present 'rejected', result.error
```

Expect `parsed { count: 0 }`, `parsed null` and `rejected invalid JSON`. Only the last input failed. Each branch of `attempt` provides a value. An unrelated error continues to the caller. A successful parse still needs a separate shape check if the program expects a particular field.

### Release the resource even when processing fails

```mamba
# regardless releases what attempt acquired, whichever way the block ends
currentThing = nothing
processed = []
processThing = (thing) ->
  panic 'already processing a thing' if currentThing isnt nothing
  currentThing = thing
  attempt
    panic "#{thing} is cursed" if thing is 'cursed idol'
    processed.push thing
  regardless
    currentThing = nothing

processThing 'the thing'
attempt
  processThing 'cursed idol'
onFail e
  present e.message
present currentThing
processThing 'another thing'
present processed
```

Prints `cursed idol is cursed`, `null` and `[ 'the thing', 'another thing' ]`. Without `regardless`, the panic would have left `currentThing` set and every later call would fail with "already processing".

### Give the caller enough information to act

An order service promises to return an order or raise a named error. The caller at the edge of this example decides what to show. Predict what happens if an id is also a property name inherited by ordinary objects, such as `toString`.

```mamba
blueprint OrderError inheritsFrom Error
  constructor: (message, options) ->
    super message
    @message = message
    @cause = options.cause if options?
    @name = 'OrderError'

blueprint NotFound inheritsFrom OrderError
  constructor: (@id) ->
    super "order #{@id} not found"
    @name = 'NotFound'
    @status = 404

orders = {'o-1': {id: 'o-1', total: 42}}

loadOrder = (id) ->
  panic make NotFound id unless Object.hasOwn orders, id
  orders[id]

parseOrder = (text) ->
  attempt
    JSON.parse text
  onFail e
    panic e unless e areYouA SyntaxError
    panic make OrderError 'order payload was not valid JSON', {cause: e}

handle = (work) ->
  attempt
    work()
  onFail e
    if e areYouA NotFound
      return present e.status, 'order not found'
    if e areYouA OrderError
      present 'cause for this exercise', e.cause.name if e.cause?
    present '500 server error'

handle -> present "found #{loadOrder('o-1').total}"
handle -> loadOrder 'toString'
handle -> parseOrder '{broken'
handle -> nothing.total
```

```text
found 42
404 order not found
cause for this exercise SyntaxError
500 server error
500 server error
```

`Object.hasOwn` restricts the lookup to stored orders. The wrapped error retains the underlying syntax error. Only the local demonstration prints its kind. The last call produces an unexpected TypeError. Keep the public 500 message generic and use a restricted diagnostic channel for details you have checked are safe to record.

## Return values or panic

Use a return value when the caller expects to check for an ordinary miss. A search might offer `nothing` for no match, a list might return `[]` for no items, and a parser might use `{ok: no, error}` when callers need a reason. Choose a value that couldn’t also be a successful answer. For example, the book’s `lastElement` can’t return `missing` to mean “empty” because a list may contain `missing`.

Use `panic` when the function can’t keep its promise. A lookup can offer `nothing` for a missing order while a function that promises an order raises `NotFound` for the same result. State that choice in the contract. A panic unwinds the calls back to an enclosing `onFail`, running cleanup on the way.

You may also see errors from the runtime. Reading a property of `nothing` raises a TypeError. Using an undeclared name can raise a ReferenceError. An impossible array length raises a RangeError. Invalid JSON raises a SyntaxError. Use `areYouA` when you have a particular recovery in mind.

## How the three blocks flow

1. If `attempt` finishes normally, its last expression supplies the result.
2. If it panics, `onFail` receives the thrown value. If the handler recovers, its last expression supplies the result.
3. If present, `regardless` runs before control leaves, even on an early return. Its ordinary final expression doesn’t replace the result. An explicit `return` or a new panic there **can** override a pending return or failure.

Predict when `finally` appears in the list and which number the loop skips.

```mamba
order = []
f = ->
  attempt
    order.push 'try'
    return 'from try'
  regardless
    order.push 'finally'
present f()
present order

value = attempt
  'body'
regardless
  'cleanup'
present value

out = []
forEvery n in [1, 2, 3]
  attempt
    panic 'skip' if n is 2
    out.push n
  onFail
    keepGoing
present out
```

Prints `from try`, `[ 'try', 'finally' ]`, `body` and `[ 1, 3 ]`. `keepGoing` inside `onFail` works because the handler is ordinary code inside the loop.

A bare `attempt` with neither handler nor cleanup swallows the error. With `regardless` and no `onFail`, the error propagates after cleanup. Use the second form when this layer can release a resource but the caller should choose the response.

**A subtle return.** Look again at `inspectReply`. It uses `attempt` as a statement so the early `return` in `onFail` leaves the function. Try replacing the two lines `data = nothing` and `attempt` with `data = attempt`, then remove `data = ` from the line with `waitForIt`. Run the example. Why does 502 print twice? Inspect `npx mamba --strict -c -p example.mamba`. MambaScript 2.0.4 evaluates that expression in a small function of its own. The early return exits the small function and the outer function continues. Restore the original before moving on.

## Building errors worth catching

A thrown string carries no stack or error name. For a literal, `panic 'text'` upgrades it to an `Error`. An `Error` has `message`, `name`, `stack` and, if you give it one, `cause`. A custom kind is a `blueprint … inheritsFrom Error`, and the catching side checks it with `areYouA` or by reading `name` and any fields you added (`status`, `field`, `code`).

In MambaScript the compiled constructor call to `Error` does not fill in the new object, so set `@message` yourself (and `@name`, or the error prints as a plain `Error`). `Error.captureStackTrace this, MyError` trims the constructor from the stack. Follow the `OrderError` constructor above when callers supply the message. A subclass that inherits directly from `Error` without its own constructor can lose that message.

When a low-level failure (`SyntaxError` from `JSON.parse`) becomes a domain failure (`OrderError`), pass the original as `{cause: e}` so a trusted caller can inspect both. Rethrow with `panic e` from an `onFail` when you only wanted to observe or clean up.

## Handling a rejected promise

A rejected promise becomes an exception at the `waitForIt` that awaits it. If this layer needs to examine a failure alongside a value, it can convert a promise into a pair.

```mamba
toResult = (promise) ->
  attempt
    [nothing, waitForIt promise]
  onFail e
    [e, missing]

[err, value] = waitForIt toResult Promise.resolve 5
present err, value
[err, value] = waitForIt toResult Promise.reject make Error 'vault offline'
present err.message, value
```

Prints `null 5` and `vault offline undefined`. This convention assumes the operation rejects with an error object. If it can reject with `nothing`, use a separate success flag as in `safeParse`.

### What can a tutor do after a timeout?

Imagine that you click **Mark paid**. Tuesday’s lesson still says **Needs checking** when the connection drops. Could the database already say **Paid**? A timeout alone gives you no way to tell.

Keep the last confirmed label in view. Say “Couldn’t confirm. Check again.” Make that button read Tuesday’s lesson for the signed-in tutor. If the read fails, keep the uncertainty visible. In [Grand Architecture](/learn/9-5-grand-architecture/), draw both possible paths through this request.

Now compare a definite refusal in [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/). The player puts the text `"2"` in a numeric field. The guard can give a 400 response before a write. A valid amount that would put the pack over its limit gets a 409. Try both and look at the holding afterward. The response explains the rule. The saved quantity tells you whether the server kept its promise.

### Does a 200 mean the reader has access?

In [Sealed Gates](/learn/10-2-sealed-gates/), a delivery can arrive before a payment clears. The webhook can acknowledge the delivery with 200 while the order stays pending. Read the stored order when deciding whether to allow the summary.

In [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/), the first response headers can reach the browser before the last word. An interrupted reply might still start with 200. Wait for the application’s final event before marking the summary complete.

Suppose you close the tab after the first line arrives. What would you need to look up when you return? In the payment case, ask for the current order. In the summary case, you need a complete result or a way to try again.

### Who can act on a 503?

Bran sees his sign-in page. A second request to the readiness route says the service is temporarily unavailable. Asking Bran to change his password won’t reconnect a database. Give the person running the service a separate check.

```mamba
nextStep = (status :: Int) :: String ->
  consider status
    when 200 then 'Try signing in'
    when 503 then 'Pause and check the service'
    otherwise 'Check the probe itself'

showStep = (code :: Int) -> present code, nextStep code
showStep code forEvery code in [200, 503, 404]
```

Read each answer as a decision about **the readiness route**. A 404 here might mean you sent the check to the wrong path. A 404 at a deliberately absent payment route could be exactly what you expected. Keep the path and the expected reply beside each result.

In [Warding the Kingdom](/learn/10-4-warding-the-kingdom/), try the page after the database disconnects. Why would checking only the first request give the wrong answer?

### Can you trust an empty register?

Sera signs in and sees no lessons. Did the server confirm an empty list, or did the request fail? Keep those outcomes distinct so a tutor can decide whether to add a first lesson or retry.

```mamba
describe = (reply) ->
  consider reply.status
    when 200
      unless _.isArray reply.rows
        panic make Error 'Expected lesson rows'
      if reply.rows.length then 'Show lessons' otherwise 'No lessons yet'
    when 401 then 'Sign in again'
    otherwise 'Try again'

present describe {status: 200, rows: []}
present describe {status: 401}
present describe {status: 503}
```

Expect `No lessons yet`, `Sign in again` and `Try again`. Now remove `rows` from the first call. The response broke the agreement between the caller and the server. The error stops the example before the other two calls.

This exercise checks the container. A real caller also needs the expected fields on each row. Keep the original error available for diagnosis and give the tutor a retry action. In [Sprint 1](/learn/12-1-sprint-1-foundation/), sign in as a second tutor before you conclude that the first tutor’s records are private.

### Can I press the same button again?

You send a request to mark Tuesday paid. The reply never reaches you. One person suggests changing the label back to “Mark paid.” Another wants to show “Paid.” What evidence do you have for either choice?

```mamba
nextAction = (reply, expectedId) ->
  unless reply.ok and reply.data?._id is expectedId
    return 'Check again'
  consider reply.data.status
    when 'Paid' then 'Show in history'
    when 'Needs checking' then 'Leave open'
    otherwise 'Check again'

present nextAction {ok: no}, 'tue'
row = {_id: 'tue', status: 'Paid'}
present nextAction {ok: yes, data: row}, 'thu'
present nextAction {ok: yes, data: row}, 'tue'
```

The first two answers are `Check again`. One reply has no data. The other is perfectly good evidence about Tuesday, but you asked about Thursday. Only the last call gives `Show in history`.

Change the saved status to `Needs checking` and repeat the read. The last line becomes `Leave open`. In [Sprint 2](/learn/12-2-sprint-2-build/) the server checks the signed-in owner. Matching an ID here stops a reply from updating the wrong row on screen.

## Where it breaks

**`panic 'text'` throws an `Error`, never a string.** `onFail e` receives an object with `e.message`. Comparing `e is 'text'` fails. You can also throw a record with `panic {code: 42}` and destructure it in `onFail {code}`.

```mamba
r = attempt
  panic 'plain'
onFail e
  [e areYouA Error, e.message, e.name]
present r
r2 = attempt
  panic {code: 42, message: 'm'}
onFail {code}
  code
present r2
```

Prints `[ true, 'plain', 'Error' ]` and `42`.

**`inheritsFrom Error` without setting `@message` gives a blank message.** `blueprint E inheritsFrom Error` with `constructor: (message) -> super message` produces an error whose `message` is `''` and whose `name` is `'Error'`. Assign both, as `OrderError` does.

**The `onFail` name is a variable of the enclosing function.** Two handlers in one function that both use `e` share it, and `e` is readable after the handler. Use distinct names when a later handler must not clobber an earlier value.

**A `return` inside `regardless` wins over the body's return.** It silently discards a value or, worse, a rethrown error. Keep `regardless` to releasing resources.

**An `attempt` cannot catch what happens later.** A timer callback or a promise handler runs after the `attempt` block has finished. Catch inside the callback, or `waitForIt` the promise inside the block. See [Asynchrony](/docs/hard-parts/asynchrony/).

**Catching too much.** An `onFail` that reports “order not found” for every failure can hide a typo (ReferenceError). Check the kind (`e areYouA NotFound`) and rethrow the rest with `panic e`.

**Swallowing a failure.** An `onFail` that always returns `nothing` can turn every outage into a missing letter. If a particular failure is safe to ignore, identify that case explicitly, explain why and propagate other failures.

**Choose the public response.** `JSON.stringify` usually turns a plain `Error` into `{}` because its message and stack are non-enumerable. Custom fields may still appear. Select a public error code and message explicitly. Record only the diagnostic details you need in a restricted log. Leave out credentials and private data.

## In the course

- Distinguish a refusal from a request that never finished in [4.2 The Waiting Room](/learn/4-2-the-waiting-room/).
- Put error middleware after the routes in [4.3 The Listening Door](/learn/4-3-the-listening-door/).
- Test a rejected lookup alongside the permission checks in [5.1 Awakening the Cheat Skill](/learn/5-1-awakening-the-cheat-skill/).
- Compare a failed upstream connection with a refused read in [6.2 The Gatekeeper](/learn/6-2-the-gatekeeper/).
- Trace a startup failure and a transfer refusal in [6.4 Opening the World Gate](/learn/6-4-opening-the-world-gate/).
- Check failure paths in [7.1 Sparring Grounds](/learn/7-1-sparring-grounds/).
- Test the message and both balances after a refused transfer in [7.2 Dungeon Trials](/learn/7-2-dungeon-trials/).
- Validate input before using it in [10.1 Barrier Magic](/learn/10-1-barrier-magic/).

## Go deeper

- MDN covers [control flow and error handling](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling) and [Error objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error).
- The `between`, `lastElement` and `processThing` examples follow *Smooth MambaScript*, [chapter 5, Error Handling](/book/05-error-handling/).
- Review [attempt and onFail](/docs/basics/attempt-onfail/), [Asynchrony](/docs/hard-parts/asynchrony/) and [Testing with Jest](/docs/hard-parts/testing-with-jest/).
