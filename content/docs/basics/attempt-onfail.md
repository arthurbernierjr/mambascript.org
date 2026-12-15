---
title: attempt, onFail, regardless and panic
section: docs
tier: basics
description: Handle bad input, report errors to a caller and run cleanup whether a step succeeds or fails.
sessions: [4.2, 4.3, 4.9, 10.3, 12.3]
---
# attempt, onFail, regardless and panic

The café serves tea. The morning delivery brings cake and a new menu file with one extra comma. When the import fails, will the board still show tea?

Use `attempt` around the step that can fail. In `onFail`, decide what to do if that step raises an error. Here the café can keep selling yesterday’s drinks.

Save each example separately as `cafe.mamba` in a project with MambaScript installed. Run it with `npx mamba --strict cafe.mamba`.

```mamba
menu = ['tea']
attempt
  menu = JSON.parse '["tea",]'
onFail err
  present 'Kept the old menu.', err.name
present menu
```

You’ll see `Kept the old menu. SyntaxError` and `[ 'tea' ]`. Read the assignment from right to left. First the parser tries to turn the text into a list. The extra comma makes it raise an error. Execution jumps to `onFail` before the new value can replace `menu`. The last `present` is outside the block, so it still runs.

Try `'["tea","cake"]'` instead. This time only `[ 'tea', 'cake' ]` prints. Now try `'[]'`. That’s a successful import too. The empty list replaces the old menu. If your café needs at least one drink on the board, where would you check that rule?

## Syntax

| Form | What it does |
|---|---|
| `attempt` | Starts a block of work that might raise an error. |
| `onFail err` | Handles a failure from that block. The name `err` holds the thrown value. |
| `onFail` | Handles a failure when you can recover without inspecting it. |
| `onFail {message, code}` | Picks fields out of an error whose shape you know. |
| `regardless` | Runs cleanup as you leave the block, including after an error. |
| `panic 'message'` | Raises a new `Error` with that message. |
| `panic make RangeError message` | Raises a particular kind of error using a computed message. |
| `panic err` | Raises the caught value again so another handler can deal with it. |

Keep the block small. If you wrap reading the file, parsing it and replacing the menu in one `attempt`, a single message like “Bad JSON” could also mean the file never arrived.

An `Error` normally has a `name` describing its kind and a `message` explaining the problem. In Node, `stack` often shows where it began. Code can also throw values without those fields.

### How much of the error do you need?

Both calls below give the JSON parser the same unfinished list. Predict which handler can tell you what kind of error occurred.

```mamba
attempt
  JSON.parse '['
onFail {name}
  present 'Import failed.', name

attempt
  JSON.parse '['
onFail
  present 'Keeping yesterday’s menu.'
```

Expect `Import failed. SyntaxError`, then `Keeping yesterday’s menu.` In the first handler the braces pull out a property named `name`. In the second we’ve already decided what to do for any failure of that one call. Use `onFail err` when you might need to pass the original error along. The full object carries more information than its name.

## Reject a result that would be misleading

Dividing a positive number by zero gives `Infinity` in ordinary number arithmetic. The café sells whole servings. Check the count before calculating the price of one serving. Which of the two messages at the end will you see?

```mamba
pricePerServing = (total :: Number, servings :: Number) ->
  unless Number.isInteger(servings) and servings >= 1
    panic 'Need a positive whole number of servings'
  total / servings

attempt
  present pricePerServing 12, 3
  present pricePerServing 12, 0
  present 'Prices ready'
onFail err
  present err.message
present 'Finished checking'
```

Expect `4`, `Need a positive whole number of servings` and `Finished checking`. The second call raises an error, so execution skips `Prices ready`. The nearest enclosing `onFail` gets a turn even though the error began inside another function. Change zero to two. You should see `6` and `Prices ready` between the first and last lines.

## Return a value and clean up

The last expression of `attempt` supplies a result on success. The last expression of `onFail` can supply a replacement after a failure. Here we also want to clear a busy indicator on either path.

```mamba
importMenu = (text :: String, previous) ->
  busy = yes
  result = attempt
    JSON.parse text
  onFail err
    panic err unless err areYouA SyntaxError
    previous
  regardless
    busy = no
  present 'Busy?', busy
  result

present importMenu '["coffee"]', ['tea']
present importMenu 'bad JSON', ['tea']
```

The first call prints `Busy? false` and `[ 'coffee' ]`. The second prints `Busy? false` and `[ 'tea' ]`. The cleanup assignment leaves the result alone. An explicit `return` or `panic` in cleanup can override a result or an error on its way out. Keep cleanup focused on work such as closing a file or clearing a busy indicator.

Try importing `'42'`. You’ll get a number back. Parsing checks the spelling of JSON. An app that needs a list of drinks should also check the kind of value it received before replacing the old menu.

## Handle the errors you expect

Order 8 is missing. Order 9 exists, but somebody left out the total. A customer who asks about order 9 should never hear that the order disappeared. Give the expected failure its own [blueprint](/docs/basics/inheritsfrom-and-super/) so you can recognize it.

```mamba
blueprint NotFound inheritsFrom Error
  constructor: (id :: Number) ->
    @name = 'NotFound'
    @message = "Order #{id} not found"

orders = {7: {total: 12.5}, 9: {}}

receipt = (id :: Number) ->
  attempt
    order = orders[id]
    panic make NotFound id unless order exists
    "$#{order.total.toFixed 2}"
  onFail err
    panic err unless err areYouA NotFound
    err.message

forEvery id in [7, 8, 9]
  attempt
    present receipt id
  onFail problem
    present 'Check the order data.', problem.name
```

You’ll see `$12.50`, `Order 8 not found` and `Check the order data. TypeError`. In `receipt` the missing order gets a friendly reply. Calling `toFixed` on an absent total raises a different error. Read `areYouA` as a question about the error’s type. The guard passes that unexpected error up to the caller with `panic err`. The outer handler can report a problem with the order data without telling a customer the order went missing.

Try giving order 9 a total of zero. Expect `$0.00`. Zero is a real total, just as an empty list was a real menu in the first example.

### A return still runs cleanup

The café takes a ticket from a printer. Some days the roll is empty. If the routine returns as soon as it finds that out, who shuts the cover?

```mamba
takeTicket = (paper :: Boolean) ->
  present 'Open cover'
  attempt
    return 'Refill' unless paper
    'Ticket ready'
  regardless
    present 'Close cover'

present takeTicket no
present takeTicket yes
```

Read the output in groups of three. Both begin with `Open cover` and `Close cover`. The first ends with `Refill`, the second with `Ticket ready`. The caller sees the result only after the cover closes.

### Did the summary finish or just stop?

A reader can receive a few words before the connection closes. In this little replay the last event tells us whether to keep the draft. Predict which text appears even after a refusal.

```mamba
display = (lastEvent :: String) ->
  attempt
    panic 'No final event' unless lastEvent is 'done'
    present 'Ready to read'
  onFail err
    present 'Try again'
  regardless
    present 'Stop the spinner'

display 'closed'
display 'done'
```

Both calls stop the spinner. Only the second announces a complete result. In [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/), use cleanup for work that belongs on both paths. A partial response doesn’t earn a success message.

### Did cleanup prove the restore worked?

A disposable rehearsal has to end even if the copy is wrong. Trace the two runs below. Which line appears on both paths?

```mamba
checkCopy = (status :: String) ->
  attempt
    panic 'Check Tuesday' unless status is 'Paid'
    present 'Tuesday matches'
    yes
  onFail error
    present error.message
    no
  regardless
    present 'End rehearsal'

present checkCopy 'Paid'
present checkCopy 'Needs checking'
```

The first run prints `Tuesday matches`, `End rehearsal` and `true`. The second prints `Check Tuesday`, `End rehearsal` and `false`. Cleanup ran before the caller printed each result.

Replace the second input with `'Paid'` and predict which lines change. This example prints a reminder where real cleanup would go. In [Sprint 3](/learn/12-3-sprint-3-harden/), finishing the cleanup and passing the data checks are separate obligations.

## Where it breaks

**A text literal and a variable take different paths.** With `panic 'closed'` the compiler builds an `Error`. With `panic reason` it throws the value already in `reason`. Compare the three values below.

```mamba
reason = 'closed'
attempt
  panic 'closed'
onFail first
  present first.name, first.message

attempt
  panic reason
onFail second
  present typeof second, second

attempt
  panic make Error reason
onFail third
  present third.name, third.message
```

Expect `Error closed`, `string closed` and `Error closed`. To wrap text you computed, use `panic make Error reason`. To preserve an existing error, use `panic err`.

**Omitting a handler changes where failures go.** A bare `attempt` silently catches errors. Adding only `regardless` runs cleanup and lets the error continue to an outer handler.

```mamba
attempt
  panic 'ignored'
present 'still here'

attempt
  attempt
    panic 'out of milk'
  regardless
    present 'closed the fridge'
onFail err
  present err.message
```

Expect `still here`, `closed the fridge` and `out of milk`. If the caller needs to know what happened, use an explicit handler or let the failure reach the caller.

**The job failed after my block finished.** When a call returns a promise, put [`waitForIt`](/docs/basics/waitforit/) inside the block that should handle rejection. Compare a successful read of an empty menu with a failed read.

```mamba
readMenu = (online :: Boolean) ->
  return Promise.resolve [] if online
  Promise.reject make Error 'Offline'

forEvery online in [yes, no]
  menu = ['tea']
  attempt
    menu = waitForIt readMenu online
  onFail err
    present err.message
  present menu
```

Expect `[]`, `Offline` and `[ 'tea' ]`. The first read successfully replaces the old menu. On the second, the wait raises the error before the assignment can finish. Compare that with the parse error at the top of this page.

In [The Waiting Room](/learn/4-2-the-waiting-room/), the job is `fetch`. A 404 fulfills its promise with a response, so use `unless response.ok` to handle that status. Use `onFail` for a rejected wait. In [The Listening Door](/learn/4-3-the-listening-door/), Express 5 passes a rejection from the promise a route returns to its error handler.

In [Seals and Signets](/learn/4-9-seals-and-signets/), a token can expire while the database is working perfectly. A database can also go offline while a token is still valid. Find the single call inside the middleware’s `attempt`. Which failure should ask the visitor to log in again? Which should reach the server’s error handler? The inspection script in the same lesson uses `regardless` to close a connection after either a successful count or a failed one.

## If you already know JavaScript

`attempt`, `onFail` and `regardless` correspond to `try`, `catch` and `finally`. In MambaScript a catch name such as `err` can be reused in the surrounding function. Another handler using `err` can replace the earlier value. Pick distinct names when you need both.

## Go deeper

- [Error handling design](/docs/hard-parts/error-handling-design/) and the [error reference](/docs/reference/#errors)
- [Smooth MambaScript, chapter 5](/book/05-error-handling/)
- [You Don't Know JS, Types & Grammar, chapter 5](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md) by Kyle Simpson, CC BY-NC-ND 4.0
- MDN on [try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch), [throw](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw) and [Error](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)
