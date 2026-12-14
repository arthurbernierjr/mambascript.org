---
title: attempt, onFail, regardless and panic
section: docs
tier: basics
description: What to do when something goes wrong: try a risky step, catch the failure, always clean up, and raise a failure of your own with panic.
sessions: [4.2, 4.3]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: try...catch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch", "Book: 05 Error handling"]
---
# attempt, onFail, regardless and panic

Some steps can fail: reading a file that is not there, parsing text that is not valid, rejecting a zero divisor with an explicit guard. `attempt` marks such a step; when it fails, the program jumps to the `onFail` block instead of stopping, with the error in a name you choose; `regardless` holds the lines that must run either way, such as closing what was opened. `panic` is how your own code reports a failure: `panic "no port given"` stops the current work with that message, and the nearest `onFail` up the call chain catches it.

> **If you already know JavaScript:** `attempt`/`onFail`/`regardless` are `try`/`catch`/`finally` (the JavaScript words still work); `panic "text"` is `throw new Error("text")`, `panic value` throws the value as is; an `attempt` used as a value becomes an immediately-invoked function; the `onFail` variable is function scoped.

## Syntax

| Form | Meaning |
|---|---|
| `attempt` + body | run the body; stop at the first failure |
| `onFail err` + body | runs only when the attempt failed; `err` is the error |
| `onFail` + body | the same, without naming the error |
| `onFail {message, code}` + body | take the error apart on the way in |
| `regardless` + body | runs after both, whether or not there was a failure |
| `panic "message"` | fail now with a new `Error` carrying that message |
| `panic err` | fail with an existing error (re-raise it from `onFail`) |
| `panic make SomeError args` | fail with an error of a specific kind |
| `result = attempt … onFail …` | the value of whichever branch ran |

An `Error` has a `.name` and a `.message`. In Node, its `.stack` usually shows where it came from. Code can also throw other values that lack these properties. Build your own kinds with `blueprint NotFound inheritsFrom Error` ([inheritsFrom and super](/docs/basics/inheritsfrom-and-super/)).

## Examples

```mamba
attempt
  JSON.parse "{bad json"
onFail err
  present "could not parse:", err.name
present "the program goes on"
```
Prints `could not parse: SyntaxError` and `the program goes on`. Without the `attempt`, the bad text would have stopped the program at that line.

```mamba
divide = (a, b) ->
  panic "cannot divide #{a} by zero" if b is 0
  a / b

attempt
  present divide 10, 2
  present divide 1, 0
  present "never printed"
onFail err
  present err.message
```
Prints `5` and `cannot divide 1 by zero`. `panic` stops the attempt body at the failing line; the rest of the body is skipped and `onFail` runs.

```mamba
parse = (text) ->
  attempt
    JSON.parse text
  onFail
    nothing

present parse '{"a": 1}'
present parse "nope"
value = attempt
  JSON.parse "12"
onFail
  0
present value
```
Prints `{ a: 1 }`, `null`, `12`. An `attempt` is a value: the result of its body, or of `onFail` when the body failed. `onFail` need not name the error when it does not use it.

```mamba
log = []
withCleanup = ->
  attempt
    log.push "opened"
    panic "boom"
    log.push "never"
  onFail e
    log.push "caught #{e.message}"
  regardless
    log.push "closed"
  "returned"

present withCleanup()
present log
```
Prints `returned` and `[ 'opened', 'caught boom', 'closed' ]`. `regardless` runs after the failure was handled; it is the place for closing files and connections, and its own last expression is never the function's result.

```mamba
blueprint NotFound inheritsFrom Error
  constructor: (what) ->
    @message = "#{what} not found"
    @name = "NotFound"

orders = {7: {id: 7, total: 12.5}}

findOrder = (id) ->
  order = orders[id]
  panic make NotFound "order #{id}" unless order exists
  order

handle = (id) ->
  attempt
    order = findOrder id
    present "order #{order.id}: $#{order.total.toFixed 2}"
  onFail err
    if err areYouA NotFound
      present "404: #{err.message}"
    otherwise
      complain "unexpected: #{err.message}"
      panic err

handle 7
handle 8
attempt
  handle "not a number either way"
onFail err
  present "handled: #{err.name}"
```
Prints `order 7: $12.50`, `404: order 8 not found`, `404: order not a number either way not found`. The pattern of a real request handler: one kind of error is expected and answered politely; anything else is logged and re-raised with `panic err` so the caller knows something is really wrong.

## Where it breaks

**`panic "text"` raises an `Error`, not a bare string.** The message is in `.message`, and `.name` is `Error`. That is the useful behaviour, but code that expects to catch a string will not find one:

```mamba
attempt
  panic "something broke"
onFail err
  present typeof err, err areYouA Error, err.message
attempt
  panic {code: 42}
onFail err
  present typeof err, err.code
```
Prints `object true something broke` and `object 42`. Only a string operand is wrapped; any other value is thrown as it is.

**An `attempt` without `onFail` swallows the failure.** Nothing is printed, nothing is handled; the program simply continues:

```mamba
attempt
  panic "lost"
present "nobody heard that"
```
Prints `nobody heard that`. Write an `onFail`, even if all it does is `complain err.message`, so failures leave a trace.

**`regardless` does not return a value; a `return` inside it does, and wins.** The result of the attempt is the body's or `onFail`'s last expression; whatever `regardless` computes is dropped. A `return` inside `regardless` overrides the result of the whole function, which is almost never wanted.

**Catching too much hides bugs.** `onFail` catches exceptions raised in the associated `attempt` body, including typos (a `ReferenceError` from a misspelt name) and `TypeError`s from `nothing.name`. Keep the body small, check `err.name` or `err areYouA Kind`, and re-raise with `panic err` what you did not expect:

```mamba
attempt
  undefinedFunction()
onFail err
  present err.name, err.message
```
Prints `ReferenceError undefinedFunction is not defined`.

**Failures inside a slow (asynchronous) step need `waitForIt` to be caught.** Calling `fetchData()` inside `attempt` can catch a synchronous throw. To catch a rejection, use `waitForIt fetchData()`; see [waitForIt](/docs/basics/waitforit/).

**The `onFail` variable belongs to the surrounding function.** `err` is still visible after the `attempt`, holding the last error, and two `attempt`s in one function that both name `err` share it. Pick distinct names when two errors must be told apart.

**A subclass of `Error` must set its own `message`.** `super "text"` into `Error` leaves `message` empty; assign `@message` in the constructor, as `NotFound` above does. Details in [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/).

## In the course

- 4.2 The Waiting Room: Promises, await, and the three ways a request ends (/learn/4-2-the-waiting-room/)
- 4.3 The Listening Door: Create a server with Express, with an error handler that actually answers (/learn/4-3-the-listening-door/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 5 "Grammar" (error handling) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: try...catch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch; throw — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/throw; Error — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
- Smooth MambaScript: 05 Error handling (/book/05-error-handling/)
- The Hard Parts: Error handling design (/docs/hard-parts/error-handling-design/)
- Reference: Errors (/docs/reference/#errors)
