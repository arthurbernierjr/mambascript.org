---
title: The Waiting Room
subtitle: Promises, waitForIt, and the three ways a request ends
hook: "A request leaves your process and nothing comes back for a while. Today you learn what a promise is, how waitForIt waits on one, and how to tell a server that said no from a server that never answered."
read: 50
artifact: "A client.mamba in guild-door that calls the server with fetch and prints one answer, one refusal, and one silence, with the three transcripts kept in NOTES.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/waitforit/
  - /docs/basics/attempt-onfail/
say:
  - "A promise is pending until it settles, and it settles once: fulfilled or rejected."
  - "waitForIt means wait here for this promise, then continue with its value or throw its reason."
  - "A 404 is a response that said no. A rejected fetch is no response at all."
---

## The hook

[Last session](/learn/4-1-the-runtime-beyond-the-browser/) you started a process that listens on port 3000 and answers `GET /` with a sentence. You knocked on it with curl. Curl is a separate program, so the waiting happened outside your code. Today the knock comes from MambaScript. A second file in the same folder, `client.mamba`, asks the server for `/` with `fetch`, and between the asking and the answer there is a gap your program has to live through. The thing that fills that gap is a promise. The keyword that lets you wait on it without your whole program going blind is `waitForIt`.

By the end of the session you can watch one request end three different ways, in order, in your own terminal. The server answers 200 and you print the body. The server answers 404 and you print that it said no. The server is stopped and `fetch` throws, and you catch it and print that nothing came back. Those are not three bugs. They are the three endings every request you write for the rest of this unit can have, and one short pattern handles all three. The database calls in [the vault](/learn/4-5-the-vault/), the routes in [the listening door](/learn/4-3-the-listening-door/), and the form in [the quest slate](/learn/4-12-the-quest-slate/) all reuse it.

> *You hand the courier a letter and the courier leaves. You hold a ticket with nothing written on it yet. The ticket is the promise.*

## The idea

Node runs your compiled MambaScript on one thread. You met that sentence last session. A network request takes milliseconds, sometimes seconds, and your thread cannot stand still for it, so the request is handed to the operating system and your function keeps going. The question is what your function holds in its hand while the answer is in transit. The answer is a promise. [The Promise reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) calls it an object that represents the eventual completion or failure of an asynchronous operation and its resulting value. Read that as a receipt. The work is not done. The receipt is real now, and it will be stamped later.

A promise is in one of three states. It starts **pending**. Later it **settles**, and settling goes one of two ways: **fulfilled** with a value, or **rejected** with a reason. The reason is usually an `Error`. A promise settles once. It cannot be fulfilled and then rejected, and it cannot be fulfilled twice. Once it has settled, anyone who asks it later gets the same answer. This is the part people skip, and it is the part that makes the rest make sense. You are not polling. You are not re-running the request. You are holding one object that will change state exactly one time.

`fetch(url)` returns a promise immediately. The operation may already be underway; the response is not synchronously available when that line finishes. If you print the return value you see `Promise { <pending> }`, and that print is correct, not broken. The promise is fulfilled when the server's status line and headers have arrived. It is fulfilled with a `Response` object. It is rejected only when no response could be obtained at all: the connection was refused, the host name did not resolve, the network dropped. [Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) says this in one sentence that is worth copying by hand: the promise does not reject on HTTP errors. A 404 is an HTTP error. It is a complete, well-formed answer whose status happens to be 404. The promise is fulfilled. Whether the server said yes is a second question, and the `Response` answers it through [`response.ok`](https://developer.mozilla.org/en-US/docs/Web/API/Response/ok), which is `true` for any status from 200 through 299 and `false` otherwise.

### `waitForIt`, and the function it lives in

`waitForIt` is how you read the receipt without writing a callback. [The await reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) describes it as pausing the function until the promise settles. Say it the way you would say it to a friend: wait here, then continue. If the promise is fulfilled, `waitForIt` gives you the value, and the next line runs with it. If the promise is rejected, `waitForIt` throws the reason at that line, as if you had written `panic` yourself. That is why `attempt` and `onFail` work on an awaited promise. The `onFail` is catching a throw that `waitForIt` performed on your behalf.

The pause is local. While your function is paused at a `waitForIt`, the thread is free. Other callbacks run. A server keeps answering other clients. When the promise settles, your function is queued to continue from the line after the `waitForIt`, with the value in hand. The event loop from last session is doing the delivery. You did not write a callback, but a callback is what the runtime registered for you.

Write `waitForIt` inside an ordinary MambaScript function. The compiler marks that function async automatically; you do not write an `async` keyword. The compiled function always returns a promise. Returning `'saved'` resolves that promise with `'saved'`; a `panic` or an unhandled rejected wait rejects it. The caller can wait inside another function, attach `.then` and `.catch`, or deliberately pass the promise to a framework that handles it. Ignoring a rejected promise is the unhandled failure you will investigate below. The [asynchrony guide](/docs/hard-parts/asynchrony/) connects this source syntax to the JavaScript async function that Node executes.

`.then` is the older spelling of the same wait. `fetch(url).then((response) -> ...)` registers a function to run when the promise fulfills. `.catch((err) -> ...)` registers one for the rejection. You will see that spelling in the React session's effect, because an effect's body cannot be `async`. The meaning is identical. `waitForIt` is `.then` with the continuation written on the next line instead of inside a function. Pick `waitForIt` wherever you are allowed to, because the `attempt/onFail` reads like the rest of your code.

### Two failures that look the same from the chair

Here is the distinction the rest of the unit depends on, and it is the one most tutorials blur. When a request goes wrong, there are two completely different shapes.

The first shape: a response arrived, and it says no. The status is 404 because the path does not exist, or 400 because the body was wrong, or 500 because the server threw. The promise from `fetch` is **fulfilled**. `waitForIt fetch(url)` returns normally. Your `onFail` does not run, because nothing was thrown. The signal is `response.ok is false`. You check it with an `if`. The server is alive, reachable, and disagreeing with you. That is useful information, and it comes with a status code that tells you which kind of disagreement.

The second shape: no response at all. The server process is stopped, or you typed the port wrong, or the machine is off the network. There is no status, because there is no status line. The promise from `fetch` is **rejected**, with a `TypeError` whose message in Node is `fetch failed`. `waitForIt fetch(url)` throws. Your `onFail` runs. `response` is still `missing`, because the assignment on the right of `waitForIt` never completed. If you reach for `response.ok` here you get a second error on top of the first.

The two shapes need two different tools. `attempt/onFail` handles the second. An `if` on `response.ok` handles the first. An `attempt/onFail` around the whole thing does not make the `if` unnecessary, and the `if` does not make the `attempt` unnecessary. The handling that covers both looks like this, and you will write it by hand before the session ends.

```mamba
readDoor = (url :: String) ->
  response = missing
  attempt
    response = waitForIt fetch url
  onFail err
    # no response: the server is stopped or the address is wrong
    return "not saved (no response)"
  unless response.ok
    # a response arrived and said no
    return "not saved (" + response.status + ")"
  "saved"

attempt
  present waitForIt readDoor "http://localhost:3000/"
onFail error
  complain error.message
```

The `return` inside the `onFail` is not decoration. It is what keeps the `if` from reading `.ok` off `missing`. If you prefer not to return early, set `response` to a stand-in object inside the `onFail` instead. Either way, the line after the `onFail` must be safe to run whether or not the `onFail` ran.

What you should be able to draw on a napkin: `fetch` returns a promise at once, in the pending state. The promise settles once. Fulfilled means a `Response` arrived, and `response.ok` says whether it was a yes. Rejected means nothing arrived, and `waitForIt` throws it into your `onFail`. A function containing `waitForIt` becomes async automatically and hands its caller a promise of its own.

![](diagram:session-4-2/fig1-model)

### Why this comes before the router

Next session every route handler you write is `async`, and Express forwards a rejected handler to the error handler for you. That sentence is only useful if you can see the promise it is talking about. The session after that, `waitForIt client.connect()` is the first line that can hang your startup. Later, a React form waits for a 2xx before it tells the person the row is saved. All of those are the same pattern with different nouns: one `attempt`, one `if`, one `return`. Today the noun is a request to your own door, and the server is a thing you can stop with Ctrl-C so the third ending is one keystroke away. You will never again have a failure this easy to produce on purpose, so produce it on purpose now.

## The demonstration

One folder, the one from last session, `~/projects/guild-door`. `server.mamba` is unchanged. You add one file beside it. Node 24 ships `fetch` as a global, documented on the [Node globals page](https://nodejs.org/api/globals.html#fetch), so there is nothing to install.

Write `client.mamba`:

```mamba
url = process.argv[2] or "http://localhost:3000/"

load = (url :: String) ->
  present "pending: " + url
  response = missing
  attempt
    response = waitForIt fetch url
  onFail err
    present "no response: " + err.message
    return "no response"
  unless response.ok
    present "said no: " + response.status
    return "said no (" + response.status + ")"
  body = waitForIt response.text()
  present "answered: " + response.status + " " + body
  "ok"
attempt
  result = waitForIt load url
  present "result: #{result}"
onFail error
  complain "Could not read the response body: #{error.message}"
```

Read it top to bottom before you run it. `process.argv[2]` is the first word after the file name on the command line, so you can point the client at a different path without editing the file. `load` becomes async because its body contains `waitForIt`; no extra declaration is needed. The first `present` runs before this function asks `fetch` to start work. That line is your pending marker. The `attempt` wraps only the `waitForIt fetch`, because that is the only line that can throw for the no-response case. `response.text()` is a second promise, because the body can arrive after the headers, so it has its own `waitForIt`. The final `attempt` is the caller. `waitForIt load url` receives the result, and `onFail` reports a failure while reading the response body. Top-level `waitForIt` is valid MambaScript: the compiler supplies the asynchronous wrapper. The final `"ok"` is the successful return value; the explicit returns above it leave early after rejection or refusal.

Three runs. Write your prediction down before each one, in `NOTES.md` in the same folder, as one line. Then run, and put the real lines under the prediction.

**Run one: the server answers.** Prediction first. Which line prints first, `pending` or `answered`? What status do you expect, and what body? Start the server in one terminal:

```bash
cd ~/projects/guild-door
npx mamba server.mamba
```

It prints `listening on 3000`. In a second terminal:

```bash
cd ~/projects/guild-door
npx mamba client.mamba
```

You see three lines, in this order:

```text
pending: http://localhost:3000/
answered: 200 The door is open.
result: ok
```

`pending` printed first because it ran before the `waitForIt`. `answered` printed when the promise fulfilled and the body promise fulfilled after it. `result: ok` printed last, from the `.then`, after `load` returned. If your `GET /` sends your name and Node version from last session's quest, the body is that string instead of the sentence. Fine. The status is still 200.

**Run two: the server says no.** Prediction: the server is still running. You ask for a path it does not have. Does `onFail` run? What is `response.ok`? Which line prints, `said no` or `no response`? Leave the server running and, in the second terminal:

```bash
npx mamba client.mamba http://localhost:3000/nope
```

```text
pending: http://localhost:3000/nope
said no: 404
result: said no (404)
```

The promise was fulfilled. The `onFail` did not run. The `Response` has status 404 and `ok` is `false`, so the `if` took over. Look at the server's terminal. Express logged nothing, because last session's server has no logger yet, but it did answer: 404 is Express's built-in reply when no route matches. You can confirm with `curl -i http://localhost:3000/nope` and read the status line. The server is alive and disagreeing with you.

**Run three: no server.** Prediction: you stop the server. Does `pending` still print? Does `said no` print? What does `err.message` say? In the first terminal, press Ctrl-C. The prompt comes back. In the second terminal:

```bash
npx mamba client.mamba
```

```text
pending: http://localhost:3000/
no response: fetch failed
result: no response
```

`pending` still printed, because the request had not been attempted yet. Then `fetch` tried to connect, the operating system refused, and the promise rejected with a `TypeError` whose message is `fetch failed`. `waitForIt` threw it. The `onFail` ran. The `if` never ran, because the function returned from inside the `onFail`. There is no status. There was never a status line to read. If you want the underlying reason, `err.cause` carries it, and its `code` is `ECONNREFUSED`, which reads as connection refused. Compare it with the curl line you wrote down in 4.1 step 5. Curl spells the same refusal as `Failed to connect to localhost port 3000 ... Connection refused`, or `Couldn't connect to server` on newer curl. Same refusal, two spellings: curl never prints the token `ECONNREFUSED`, and Node never prints curl's sentence.

### The timeline, side by side

| Run | What you typed | First line | Second line | Third line | How the promise settled |
|---|---|---|---|---|---|
| One | `npx mamba client.mamba` with the server up | `pending: http://localhost:3000/` | `answered: 200 The door is open.` | `result: ok` | fulfilled, `ok` true |
| Two | `npx mamba client.mamba http://localhost:3000/nope` | `pending: http://localhost:3000/nope` | `said no: 404` | `result: said no (404)` | fulfilled, `ok` false |
| Three | `npx mamba client.mamba` after Ctrl-C on the server | `pending: http://localhost:3000/` | `no response: fetch failed` | `result: no response` | rejected, `onFail` ran |

Three things to notice across the rows. The first line is identical in shape every time, because the pending state does not know how the story ends. The second line is the only one that differs, and it comes from two different places: the `if` in rows one and two, the `onFail` in row three. The third line is always last, because `.then` cannot run until `load` has returned, and `load` cannot return until its `waitForIt` has settled. If you ever see `result:` above the second line, the function did not wait, and that is the first diagnosis below.

### A small model you can run here

The page cannot start your server or reach your port, so the checkpoint below replaces `fetch` with three fake versions: one that resolves to `{ ok: yes, status: 200 }`, one that resolves to `{ ok: no, status: 404 }`, and one that rejects with `TypeError('fetch failed')`. It runs the same handling against each, with the words the form in 4.12 will put on its notice, and it checks the order of a pending and settled log.

```mamba run=checkpoint-4-2
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message
log = []

load = (fetchLike) ->
  log.push "pending"
  response = missing
  attempt
    response = waitForIt fetchLike()
  onFail err
    log.push "settled: rejected " + err.message
    return "not saved (no response)"
  log.push "settled: fulfilled " + response.status
  unless response.ok
    return "not saved (" + response.status + ")"
  "saved"

answers = (status :: Number) ->
  ->
    Promise.resolve {
      ok: status >= 200 and status < 300
      status: status
    }

noServer = ->
  Promise.reject make TypeError "fetch failed"
yesResponse = waitForIt load answers 200
check yesResponse is "saved", "a 200 response is saved"
noResponse = waitForIt load answers 404
check noResponse is "not saved (404)", "a 404 arrived, said no, and was not a rejection"
silence = waitForIt load noServer
check silence is "not saved (no response)", "a rejected fetch is caught as no response"
check log.length is 6, "each call logged once pending and once settled"
check log[0] is "pending" and log[1] is "settled: fulfilled 200", "pending is logged before the promise settles"
check log[3] is "settled: fulfilled 404", "the 404 settled as fulfilled, not rejected"
check log[5] is "settled: rejected fetch failed", "the no-response case settled as rejected with the TypeError message"
held = load answers 200
check held areYouA Promise, "calling an async function without waitForIt hands you a promise"
check log.length is 7 and log[6] is "pending", "the pending line already ran, the settled line has not"
waitForIt held
check log.length is 8, "after waitForIt, the settled line has run"
present "ok: checkpoint-4-2"
```

What it proves: the shape of the handling. One `attempt` for the rejection, one `unless` for the refusal, one final expression for success, and the pending line always ahead of the settled line. It also proves that an async function called without `waitForIt` gives you a promise and not a result. What it does not prove: that your server is running, that port 3000 is the right port, or that `fetch` in your Node behaves the way the fake does. The three runs in your terminal are the demonstration. The model only checks that you can say what each run showed. One more thing to notice: the block uses `waitForIt` at the top level. MambaScript 2.0 wraps a top-level asynchronous program in an async function, so it can also run through `npx mamba`. Inside a function, `waitForIt` makes that function async automatically. There is no `async` declaration to add or remove in MambaScript. The checkpoint deliberately keeps one promise in `held` before awaiting it, so the distinction between a pending promise and its eventual value remains visible.

## Where it breaks

![](diagram:session-4-2/fig2-diagnosis)

### Forgot the `waitForIt`

The symptom is `Promise { <pending> }` printed where a status or a body should be, or `missing` read off a value that looks right in the editor. The cause is a line like `response = fetch(url)` with no `waitForIt`, so `response` is the receipt, not the `Response`. `response.ok` on a promise is `missing`, `not missing` is `yes`, and your code reports every request as a refusal while the server is answering 200. The second version of the same bug is calling `load(url)` from the bottom of a file and printing its return value, which is also a promise, because `load` is `async`.

Put `waitForIt` in front of the call that returns a promise, inside the function doing the asynchronous work. At the bottom of a script, use top-level `waitForIt` inside `attempt/onFail`, as `client.mamba` does. A named `main = ->` can organize a larger program, but its caller must still await it and handle rejection. A quick test: print the value and read the first word. If it says `Promise`, you are holding the receipt.

### An unhandled rejection

The symptom is a stack trace that begins `TypeError: fetch failed`, a `[cause]` block mentioning `ECONNREFUSED`, and then `Node.js v24` and your prompt. The process exited with code 1. The cause is a promise that rejected with nobody listening: a `waitForIt fetch` with no `attempt` around it inside a function nobody caught, or a `load(url)` called without `.catch` and without `waitForIt`. Node treats an unhandled rejection as fatal. It does not print a warning and carry on. It prints the error and exits.

Catch it where you can say what to do about it. In `client.mamba` that is the `attempt/onFail` around the `waitForIt fetch`, which turns a dead process into a `no response` line and a normal exit. Next session Express catches the rejection from an `async` route for you and hands it to your error handler. The rule does not change: somebody has to be holding the promise when it rejects. If you are testing this on purpose, delete the `attempt` and `onFail` lines from `client.mamba`, stop the server, run the client, and read the whole trace once. Then put them back.

### Asking the wrong parser to read the file

A `.mamba` file is compiler input. `node --check client.mamba` is the wrong diagnostic: Node's parser does not understand MambaScript indentation, `grab`, or `waitForIt`. Depending on the invocation it reports an unknown extension or a JavaScript syntax error. That does not tell you whether your MambaScript is valid.

Run `npx mamba --strict -c -p client.mamba` to compile and print without executing it. Inspect the output: the function containing `waitForIt` is emitted as an async function and the wait becomes JavaScript's await. Do not edit that output. Fix the source, then compile again. A missing closing parenthesis or a bad indentation level produces a compiler error before any fetch occurs. A refused socket after successful compilation is a runtime error. Keeping those two stages separate stops you reinstalling packages to fix a typo.

## Your turn

Make the three endings yours, in `~/projects/guild-door`. The server is last session's `server.mamba`, unchanged. Write every prediction before its run.

1. Create `client.mamba` with the file from the demonstration. Run `npx mamba --strict -c -p client.mamba`. It prints the generated JavaScript without executing the request. A syntax error here prints the third diagnosis with a caret; fix it before you start a server.
2. Start the server in terminal one with `npx mamba server.mamba` and confirm the line `listening on 3000`.
3. In terminal two, write your prediction for run one in `NOTES.md`, then run `npx mamba client.mamba`. The second line is `answered: 200` followed by your `GET /` body. The third line is `result: ok`.
4. Write your prediction for run two, then run `npx mamba client.mamba http://localhost:3000/nope`. The second line is `said no: 404`. The third line is `result: said no (404)`. Confirm with `curl -i http://localhost:3000/nope` that the status line is `HTTP/1.1 404 Not Found`.
5. Watch the same `if` take the other branch. 4.1 step 3 already added `GET /health` to `server.mamba`, so `npx mamba client.mamba http://localhost:3000/health` prints `answered: 200 ok` on the second line, where `/nope` printed `said no: 404`. Now turn a 404 into a 200 yourself. Run `npx mamba client.mamba http://localhost:3000/ping` and read `said no: 404`. Add `app.get '/ping', (req, res) -> res.send 'pong'` to `server.mamba`, restart the server with Ctrl-C and `npx mamba server.mamba`, run the same command again, and watch the second line change to `answered: 200 pong`. Same client, same `if`, different answer.
6. Write your prediction for run three. Press Ctrl-C in terminal one. In terminal two run `npx mamba client.mamba`. The second line is `no response: fetch failed`. The third line is `result: no response`.
7. Break it once on purpose. Delete the `attempt`, the `onFail` block, and dedent the lines formerly inside the `attempt`, so the line reads `response = waitForIt fetch(url);` on its own. With the server still stopped, run `npx mamba client.mamba`. The output is a stack trace beginning `TypeError: fetch failed` and ending `Node.js v24`, and `echo $?` prints `1`. Put the `attempt/onFail` back. Run again and confirm `result: no response` and `echo $?` printing `0`.
8. Break syntax on purpose: remove one closing parenthesis from the fetch call. Run `npx mamba --strict -c -p client.mamba`. Read the compiler location, restore the parenthesis, and compile again. Contrast this parse failure with the network rejection from step 7.
9. Break it a third way. Change `response = waitForIt fetch(url);` to `response = fetch(url);`, start the server, and run `npx mamba client.mamba`. The second line is `said no: undefined`, because `response.ok` on a promise is `missing`. Put the `waitForIt` back and stop the server.

If `npx mamba client.mamba` prints nothing at all and returns to the prompt, the `.then` at the bottom is missing or `load` is never called. If it prints `pending` and hangs for a long time, the address points at a machine that drops packets instead of refusing them; check the host and port in the URL.

## The quest

![](diagram:session-4-2/fig3-evidence)

The deliverable is `client.mamba` committed in `~/projects/guild-door` beside `server.mamba`, with `NOTES.md` in the same folder holding the evidence. `NOTES.md` is one page, in this order:

- The three transcripts, each one your prediction line followed by the three real lines, pasted exactly, headed `Run one: answered`, `Run two: said no`, `Run three: no response`.
- The pattern from The idea, the `attempt`, the `if`, and the `return`, written by hand from memory, not pasted. Write it out and then compare it with the fragment in The idea.
- Under the pattern, two sentences in your own words: which of the two failures the `attempt` is for, and which the `if` is for.
- One line naming the three outcomes a request can have and the state of the promise in each: fulfilled with `ok` true, fulfilled with `ok` false, rejected.
- The exact first line of the stack trace from step seven, and the exact `SyntaxError` line from step eight.

Commit `client.mamba` and `NOTES.md`. `node_modules` stays out, the same `.gitignore` as before. Push to the `guild-door` repository you created last session. If you kept `RUNTIME.md` from 4.1, leave it. `NOTES.md` is the ledger for this session and the next ones; 4.3 adds `STACK.md` beside it.

## Side quests

The promise sheet is the full set of combinators and traps behind today's one pattern, and the grit essay is for the evening you run the client a fourth time and it still says `fetch failed`, because the server you forgot to start is the most common bug in this unit and it is not a sign of anything.

## Before next session

[Next session](/learn/4-3-the-listening-door/) replaces `server.mamba` with a stack: a logger, `express.json()`, a router mounted at `/quests`, a 404 middleware, and a four-argument error handler. One of its routes is an `async` function that throws on purpose, and Express forwards that rejection to the error handler for you. You now know what that sentence means. The route returns a promise because it is `async`. The promise rejects because the function threw. Express is the one holding the promise, so Express is the one whose `onFail` runs. The route you write by hand with `Promise.reject` and no `return` is the unhandled rejection from today's second diagnosis, moved inside a server. Read the asynchronous section of [the Express error-handling guide](https://expressjs.com/en/guide/error-handling.html) once before you sit down, with today's three transcripts beside it.

Stop the server with Ctrl-C if it is still up. Nothing stays running between sessions. `~/projects/guild-door` now holds `server.mamba`, `client.mamba`, `NOTES.md`, the manifest, and the lockfile. 4.3 starts by replacing `server.mamba` in that same folder; `client.mamba` stays where it is and still works against the new stack, because `GET /` still answers and `/nope` is still a 404, and the third run is still one Ctrl-C away.
