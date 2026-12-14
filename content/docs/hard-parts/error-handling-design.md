---
title: Error-handling design
section: docs
tier: hard-parts
description: When to return a special value and when to panic, how attempt, onFail and regardless really flow, how to build errors worth catching, and the shapes that keep failures from hiding.
sessions: [4.2, 4.3, 7.1, 10.1]
go-deeper: ["MDN: Control flow and error handling — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling", "MDN: Error — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error", "Book: 05 Error Handling"]
---
# Error-handling design

A program meets two kinds of trouble. Some outcomes are *expected*: a search finds nothing, a file is not there, a user typed letters in the price box. Others are *exceptional*: the code asked for a property of `nothing`, a function was called with the wrong shape of data, a service that must exist did not answer. The first kind is part of a function's normal contract and belongs in its return value. The second kind should stop the current work and travel up to someone who can decide what to do; that is what `panic` and `attempt`/`onFail` are for. Most error-handling bugs come from mixing the two: panicking over an expected miss, or swallowing an exceptional failure and carrying on with garbage.

> **If you already know JavaScript:** `attempt`/`onFail e`/`regardless` are `try`/`catch (e)`/`finally`, and `panic x` is `throw x`, except that `panic 'text'` throws `new Error('text')`. With a variable, `panic text` throws its value unchanged. `attempt` is an expression whose value is the last expression of the branch that ran; `regardless` only runs. The `onFail` variable is function scoped. A blueprint `inheritsFrom Error` compiles to `Error.call(this, …)`, which sets nothing, so `message` and `name` are assigned by hand.

## Syntax

| Form | Meaning |
|---|---|
| `attempt` block | run the block; if anything inside panics, jump to `onFail` |
| `onFail e` block | handle the failure, with the thrown value as `e`; the name may be omitted |
| `onFail {code, message}` block | destructure the thrown value |
| `regardless` block | runs after either branch, even after a `return` inside them |
| `panic value` | throw `value` as given, wrapping string literals in an `Error` |
| `result = attempt … onFail …` | the value of the branch that ran |
| `blueprint MyError inheritsFrom Error` | a catchable kind of error |
| `e areYouA MyError` | which kind was caught |
| `make Error 'text', {cause: inner}` | wrap an error and keep the original |

## Examples

```mamba
# the expected miss is a return value, not a panic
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
Prints `bah`, `null` and `You parenthesized 'hello'.`. A missing bracket is a normal answer for this function, and `nothing` is the honest way to say so; the caller tests `found?` and moves on.

```mamba
# the exceptional case panics, and the caller decides what to do about it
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
Prints `15` and then `Something went wrong: Cannot take the last element of an empty list`. `lastPlusTen` knows nothing about errors; the panic passes straight through it to the `attempt` two calls up.

```mamba
# attempt is an expression: the value is the branch that ran
safeParse = (text) ->
  attempt
    JSON.parse text
  onFail
    nothing

present safeParse '{"ok": 1}'
present safeParse '{nope'
settings = safeParse('{bad') ? {theme: 'dark'}
present settings
```
Prints `{ ok: 1 }`, `null` and `{ theme: 'dark' }`. The `onFail` branch has no name because the error itself is not interesting here; `nothing` becomes the function's answer and the existential default fills it in.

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

```mamba
# a realistic one: an order service with its own error kinds, wrapped causes and a boundary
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
  order = orders[id]
  panic make NotFound id unless order?
  order

parseTotal = (text) ->
  attempt
    JSON.parse text
  onFail e
    panic make OrderError 'order payload was not valid JSON', {cause: e}

handle = (work) ->
  attempt
    work()
  onFail e
    status = e.status ? 500
    present "#{status} #{e.name}: #{e.message}" + (if e.cause? then " (because: #{e.cause.constructor.name})" otherwise '')

handle -> present "found #{loadOrder('o-1').total}"
handle -> loadOrder 'o-9'
handle -> parseTotal '{broken'
handle -> nothing.total
```
Prints `found 42`, `404 NotFound: order o-9 not found`, `500 OrderError: order payload was not valid JSON (because: SyntaxError)` and `500 TypeError: Cannot read properties of null (reading 'total')`. One boundary, `handle`, turns every kind of failure into a response; the error kinds carry the status and the cause carries the original.

## Return values or panic

Use a return value when the caller will almost always check it and the miss is part of the job: searches, lookups, parsers of user input, "is there a next page". `nothing` is the conventional "no answer" (and `x?` the test), an empty list is the conventional "no items", and a small result object (`{ok: yes, value}` / `{ok: no, error}`) is right when the caller needs to know *why*. Never return a special value that could also be a real answer: the book's `lastElement` cannot return `missing` for "empty", because a list may legitimately contain `missing`.

Use `panic` when continuing would be wrong: a precondition is broken, a value has an impossible shape, a dependency is missing. A panic unwinds every function between the point of failure and the nearest `onFail`, running each `regardless` on the way, and functions in between stay clean because they do not have to know. Code that panics for an expected miss forces every caller into an `attempt`; code that returns `nothing` for a broken invariant lets the damage spread silently.

The engine itself panics in a few standard shapes you will see constantly: `TypeError` (reading a property of `nothing`, calling a non-function), `ReferenceError` (a name nobody declared), `RangeError` (`make Array -1`, too deep a recursion), `SyntaxError` (`JSON.parse` of bad text). They are all `Error`s, and `areYouA` tells them apart.

## How the three blocks flow

`attempt` runs its block. If the block finishes, `regardless` (if present) runs, and the value of the whole expression is the attempt block's last expression. If something inside panics, execution jumps to `onFail` with the thrown value bound to the name you give; when `onFail` finishes, `regardless` runs, and the value is `onFail`'s last expression. A `return` inside either block still runs `regardless` first. A `return` inside `regardless` overrides everything, which is why it is a thing not to do. The last expression of `regardless` is never the value: it runs, it does not answer.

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

A bare `attempt` swallows the error. With `regardless` and no `onFail`, the error propagates after cleanup. That is occasionally right (a best-effort cleanup) and usually a bug: at least `complain e.message` so that the silence has a trace.

## Building errors worth catching

A thrown string carries no stack or error name, which is why `panic 'text'` upgrades it to an `Error`. An `Error` has `message`, `name`, `stack` and, if you give it one, `cause`. A custom kind is a `blueprint … inheritsFrom Error`, and the catching side checks it with `areYouA` or by reading `name` and any fields you added (`status`, `field`, `code`).

In MambaScript the compiled constructor call to `Error` does not fill in the new object, so set `@message` yourself (and `@name`, or the error prints as a plain `Error`). `Error.captureStackTrace this, MyError` trims the constructor from the stack. Follow the `OrderError` constructor above when callers supply the message. A subclass that inherits directly from `Error` without its own constructor can lose that message.

Wrap, do not replace. When a low-level failure (`SyntaxError` from `JSON.parse`) becomes a domain failure (`OrderError`), pass the original as `{cause: e}` so that logs can show both. Rethrow with `panic e` from an `onFail` when you only wanted to observe or clean up.

## Shapes that scale

**One boundary per layer.** A route handler, a job runner, a CLI's main function: each has one `attempt` around the whole unit of work that maps error kinds to outcomes (a 404, a retry, an exit code). Everything below it panics freely and stays readable.

**Fail fast at the edges, trust the inside.** Validate input where it enters (the request body, the file, the environment variable) and panic there with a precise message. Functions deeper in can assume the shape and need no checks of their own.

**Asynchronous errors are the same errors.** A rejected promise becomes an exception at the `waitForIt` that awaits it, so `attempt`/`onFail` around awaited code reads exactly like the synchronous version. Handle rejections with `waitForIt` or a rejection handler. An unhandled rejection can terminate a Node process. Result tuples are a readable alternative for the awaited case:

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
Prints `null 5` and `vault offline undefined`.

## Where it breaks

**`panic 'text'` throws an `Error`, never a string.** `onFail e` receives an object with `e.message`; code written to compare `e is 'text'` will not match. To throw a non-Error value on purpose, panic something that is not a string (`panic {code: 42}`), and destructure it in `onFail {code}`.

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

**Catching too much.** `onFail` with no test on `e` turns a typo (`ReferenceError`) into "order not found". Check the kind (`e areYouA NotFound`) and rethrow the rest with `panic e`.

**Swallowing with an empty handler.** `attempt … onFail` with a body of `nothing` hides every failure forever. If the error truly does not matter, say why in a comment and still `complain` it.

**An error needs a response format.** `JSON.stringify` usually turns a plain `Error` into `{}` because its message and stack are non-enumerable. Custom fields may still appear. Select a public error code and message explicitly, keeping internal details in the server log.

## In the course

- 4.2 The Waiting Room (Promises, await, and the three ways a request ends): a server that said no versus a server that never answered — /learn/4-2-the-waiting-room/
- 4.3 The Listening Door (Create a server with Express): an error handler that actually answers — the one boundary per layer — /learn/4-3-the-listening-door/
- 7.1 Sparring Grounds (Jest, Unit Testing, and the TDD Mindset): `expect(-> …).toThrow` and testing the failure paths first — /learn/7-1-sparring-grounds/
- 10.1 Barrier Magic (OWASP, Input Validation, and Secrets Management): validate at the edge, panic with a precise message, refuse to start without secrets — /learn/10-1-barrier-magic/

## Go deeper

- MDN: Control flow and error handling — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling
- MDN: Error (including `cause`) — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
- Smooth MambaScript, chapter 5, Error Handling (adapted here with attribution: `between`, `lastElement` and `processThing` follow its examples) — /book/05-error-handling/
- Reference: `attempt` / `onFail` / `regardless`, and `panic` → `throw` — /docs/reference/#attempt--onfail--regardless--try--catch--finally, /docs/reference/#panic--throw
- Related pages: /docs/basics/attempt-onfail/, /docs/hard-parts/asynchrony/, /docs/hard-parts/everything-is-an-expression/, /docs/hard-parts/testing-with-jest/
