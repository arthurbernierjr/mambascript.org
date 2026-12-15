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

A recruit sends you a message. “I tried the guild door twice. Both times I got an error. Did the night shift go home?”

Open the two results you saved at the end of [The Runtime Beyond the Browser](/learn/4-1-the-runtime-beyond-the-browser/). One has a number after `HTTP/1.1`. The other says curl couldn’t connect. Which result would convince you that somebody was still on duty?

Now imagine a button on the recruit’s screen that says **Try again**. Pressing it a dozen times won’t add a missing path to your server. Fixing the spelling of a path won’t start a stopped server. The recruit needs to know which problem to solve. You already know how to read the difference in curl. Today you’ll teach a program to read it.

Keep the personalized greeting from last session. It’s about to do a second job for you. When two different projects can answer on port 3000, how will you know which one picked up?

## The idea

In [Session 3.12](/learn/3-12-waitforit/) you waited for scores. This time you’ll start a real request and have to make two decisions about the answer. First, did your client get a response it can inspect? If so, does the response say the request succeeded?

A **promise** gives you something to work with while the first question is still open. Call `fetch url` and you get a promise right away. The call starts the work. You can give that promise a name, pass it to another function or wait for it.

A promise starts **pending**. It might stay pending. Once it **settles**, it has one of two outcomes. It’s **fulfilled** with a value or **rejected** with a reason. It can settle only once. Waiting on the same promise twice gives you the same outcome. To try the request again you have to call `fetch` again. Keep [MDN’s Promise reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) handy for those three state names.

### `waitForIt`, and the function it lives in

Try this in a scratch file called `timing.mamba`. You can leave both servers stopped. We’ll supply a status ourselves with `Promise.resolve 404`. That gives us a promise that’s already fulfilled with the number 404. Before running `npx mamba timing.mamba`, decide where you expect to see `Back in the caller`.

```mamba
report = (pending) ->
  present 'Inside report'
  status = waitForIt pending
  present "Read #{status}"
  status

ticket = Promise.resolve 404
result = report ticket
present 'Back in the caller'
present result areYouA Promise
present waitForIt result
```

You should see `Inside report`, `Back in the caller`, `true`, `Read 404` and finally `404`. Which line lets the caller have a turn?

The first `present` inside `report` runs right away. At `waitForIt pending`, the function pauses. Even with a value ready, it will resume later. Meanwhile its caller receives a promise for the result of `report` and gets to print two lines. When the caller reaches its own wait, `report` can resume, print the status and return the number. Only then can the last `present` print that number.

![](trace:waitTurns)

Notice the two promises. The one named `ticket` came from `Promise.resolve`. The one named `result` came from calling `report`. MambaScript sees a wait inside an ordinary function and makes that function asynchronous. You don’t have to add a keyword to the arrow. In the compiled JavaScript, look for `async` on the function and [`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) where you wrote `waitForIt`.

While a function is waiting, the runtime can run other work, including another visitor’s handler. The [asynchrony guide](/docs/hard-parts/asynchrony/) traces the order of those turns. You can also register a function to run on fulfillment with `.then` and handle rejection with `.catch`. Each call gives you a new promise. Today we’ll keep the work in one function so you can trace it with a finger.

### Two failures that look the same from the chair

Take the curl output for `/nope`. Cover everything below the first blank line. You can still see the status and the headers. That’s enough for [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) to fulfill its promise with a `Response` object. The body can still be on its way.

Look up the number in `response.status`. Now ask [`response.ok`](https://developer.mozilla.org/en-US/docs/Web/API/Response/ok) whether that number falls between 200 and 299, inclusive. For a 404 the answer is false. A 500 works the same way. Both give your program a real response to inspect. An `unless response.ok` guard lets you report the status and leave early.

Now pick up the curl result from after you stopped the server. Try to point to the status. There isn’t one. In this experiment the connection failed, so the promise from `fetch` rejects. At the wait, MambaScript raises the reason. Put the wait inside `attempt` and `onFail err` gives you that reason as `err`. Return from there before trying to read any fields on `response`. The assignment never finished.

![](diagram:session-4-2/fig1-model)

![](trace:waitStatus)

Draw two branches for the promise. Split only the fulfilled branch into two according to `ok`. You’ve just drawn three paths through a program with only two ways for its promise to settle.

Keep a little room under the successful path. If you want the greeting, [`response.text()`](https://developer.mozilla.org/en-US/docs/Web/API/Response/text) gives you a second job to wait for. Reading a body can fail even after you’ve seen a 200. In that case you’d want to keep the evidence that a server replied.

### Why this comes before the router

Imagine a recruit trying to save a quest. A 400 can tell the form to ask for a title. If the connection disappears, the recruit may need to check whether the quest was saved before trying again. A missing reply alone can’t tell us what happened on the server. Today we’ll use GET requests that only read data. In [The Quest Slate](/learn/4-12-the-quest-slate/) the difference will affect what you tell someone about their work.

## The demonstration

Open two terminals, A for the server and B for the client. Run `cd ~/projects/guild-door` in each. Leave `fullstack-lab` stopped. In this folder you should have the `server.mamba` that sends your greeting on `/` and `ok` on `/health`. Leave `/nope` unregistered. [Node 24 supplies `fetch`](https://nodejs.org/api/globals.html#fetch), so you already have what you need.

Create `NOTES.md`. Make space for three runs. For each one write a prediction, then paste the three lines your client actually prints. Keep the prediction even if you change your mind. Later it can show you exactly which step surprised you.

Save the following as `client.mamba` beside the server. If your server uses another port, replace 3000 in the default address and in each command you try.

```mamba
url = process.argv[2] or 'http://localhost:3000/'

load = (url :: String) ->
  present "pending: #{url}"
  attempt
    response = waitForIt fetch url
  onFail err
    present "no response: #{err.message}"
    return 'no response'

  unless response.ok
    present "said no: #{response.status}"
    return "said no (#{response.status})"

  body = waitForIt response.text()
  present "answered: #{response.status} #{body}"
  'ok'

attempt
  result = waitForIt load url
  present "result: #{result}"
onFail error
  complain "Could not finish: #{error.message}"
```

Start reading at the bottom. The caller asks `load` to visit one URL and waits for its result. You can give it an address as the first argument after the filename. That’s the value in `process.argv[2]`. With no argument it visits the home page.

Now trace `load`. The word `pending` is a label we print just before starting the request. It will print even if the address is wrong. Follow the two early returns. Each prints a detail for the person at the terminal and gives the caller a string it can use. On success, `'ok'` is the function’s last expression, so MambaScript returns it for you.

Why two `attempt` blocks? The inner one handles a failure to get a response. The outer one lets the caller report a failure that escaped from `load`, including a failed body read. That way a problem reading text won’t send the recruit looking for a stopped server.

In B, run `npx mamba --strict -c -p client.mamba`. Find the three waits in the generated JavaScript. Can you name the value each one needs? The compiler wraps this script so it can wait at the top level. Printing that output sends no request.

**Run one.** Start A with `npm start`. Wait for `listening on 3000`. In your notes, predict the first word of each line and the greeting you expect. Then run this in B.

```bash
npx mamba client.mamba
```

```text
pending: http://localhost:3000/
answered: 200 Cloud Guild v24.13.0
result: ok
```

Your guild name and Node version belong on the middle line. Compare the version with `node -v`. If the body is a page of HTML, look at the folder in A. A different project may be answering. A 200 by itself doesn’t tell you whose door you reached.

**Run two.** Leave A running. Change only the path. Predict whether the inner `onFail` will run and which number you’ll see if it doesn’t.

```bash
npx mamba client.mamba http://localhost:3000/nope
```

```text
pending: http://localhost:3000/nope
said no: 404
result: said no (404)
```

Check with `curl -i --max-time 3 http://localhost:3000/nope`. Find `HTTP/1.1 404 Not Found`. Can you find a body too? Express supplies one when it can’t find a matching route. Our client chooses to report the status and return early. The absence of text from our transcript tells you what we chose to print.

**Run three.** Change the URL back to the home page. Predict what the caller will print if `fetch` rejects. Stop A with Ctrl-C and wait for the shell prompt. Run this in B.

```bash
npx mamba client.mamba
```

```text
pending: http://localhost:3000/
no response: fetch failed
result: no response
```

Compare the middle line with last session’s curl error. Node’s wording can vary. In this run we know why the connection failed because we stopped A ourselves. The same message could appear if you chose the wrong port. When you don’t have that history, check the address before deciding who went home.

![](checkpoint:three-visits)

### The timeline, side by side

| Visit | Promise from `fetch` | `response.ok` | Promise from `load` |
|---|---|---|---|
| Home | Fulfilled with a 200 response | True | Fulfilled with `ok` |
| Unknown path | Fulfilled with a 404 response | False | Fulfilled with `said no (404)` |
| Door stopped | Rejected | No response to check | Fulfilled with `no response` |

Cover the last column and reconstruct it. The surprise is in the last cell. `onFail` handled the rejection and returned a string. To its caller, `load` finished normally. This is why the last line says `result` even when there’s no reply.

### A small model you can run here

The Run button can test your decisions without making a request to your machine. In this model we supply a promise in place of calling `fetch`. Follow `held` first. Which of the two messages inside `describe` can run before the caller checks the length of `log`?

```mamba run=checkpoint-4-2
log = []
describe = (request) ->
  log.push 'pending'
  attempt
    response = waitForIt request
  onFail err
    log.push 'rejected'
    return 'no response'
  log.push 'fulfilled'
  return "said no (#{response.status})" unless response.ok
  'ok'

reply = (status :: Number) ->
  Promise.resolve {status, ok: 200 <= status < 300}

check = (actual, expected) ->
  panic make Error "Expected #{expected}, got #{actual}" if actual isnt expected
  present 'PASS', actual

held = describe reply 200
check held areYouA Promise, yes
check log.length, 1
check waitForIt held, 'ok'
check log[1], 'fulfilled'

refusal = waitForIt describe reply 404
check refusal, 'said no (404)'
check log[3], 'fulfilled'

failure = Promise.reject make TypeError 'fetch failed'
check waitForIt describe(failure), 'no response'
check log[5], 'rejected'
present 'ok: checkpoint-4-2'
```

![](checkpoint:checkpoint-4-2)

Try predicting what would happen for 201, then 500. To check, copy the block to your scratch file and replace 200 in the call to `reply` with 201. Change 404 to 500 in both the call and its expected string. Keep the range in `reply` unchanged. Why do both calls still put `fulfilled` in the log?

The model uses ordinary records with two fields. It can check the order in which the code runs and which path you chose. You still need the real client to check the address, the server and the greeting.

## Where it breaks

![](diagram:session-4-2/fig2-diagnosis)

### Forgot the `waitForIt`

Suppose the client prints `said no: undefined`. Check that middle word against your three runs. Which real HTTP reply has a status of `undefined`?

Before changing the server, try `present response areYouA Promise` just above the guard. If you see `true`, you’re trying to read the status from the promise. Its missing `ok` field counts as false in the guard, so even a perfectly good greeting can take the refusal path. Wait for the response before checking its fields.

The same mistake can happen one step later. If the status is correct but you see `[object Promise]` where the greeting belongs, inspect the value from `response.text()`. Try to name the missing wait from the part of the output that still works.

### An unhandled rejection

Read the last row of the table again. Imagine removing the inner handler. Now the rejection escapes from `load` and reaches the caller’s wait. The outer handler still has a chance to print `Could not finish`. Remove that handler too and leave the promise from `load` unattended. Where can the error go?

Under [Node’s default settings](https://nodejs.org/api/cli.html#--unhandled-rejectionsmode), an unhandled rejection in this script ends the process with an error. Look for `TypeError: fetch failed` and a cause such as `ECONNREFUSED`. A filename or a line of runtime code can appear above the message. Find the first line that mentions your file. It points back to a place where you can act.

If you see only `pending` and the program keeps running, you may still be waiting. Think back to the home route that logged a visit but never sent a reply. Try the same address with curl’s three-second limit. Stop a stuck client with Ctrl-C in B. There’s no three-second limit in our client.

### Asking the wrong parser to read the file

`node --check client.mamba` asks a JavaScript parser to read MambaScript. It might complain about the extension or the source. Use `npx mamba --strict -c -p client.mamba` to check the code you wrote. If that fails, there’s no need to restart a server yet. A compiler can check the whole client with the door stopped.

## Your turn

You’ve run the client three times. Now change one piece of the experiment at a time. Keep your working client open for comparison. Write the next middle line you expect in your notes before each run.

1. **Try a familiar path.** Restart A with `npm start`. In B, run `npx mamba client.mamba http://localhost:3000/health`. Find `answered: 200 ok`. Where did the first `ok` come from? Where did the one in `result: ok` come from?
2. **Make a path appear.** Try `npx mamba client.mamba http://localhost:3000/ping`. After the 404, copy the health route above `app.listen`, change the new path to `/ping` and change its text to `pong`. Save `server.mamba` and repeat the command before restarting. Then stop A, start it again and repeat once more. Which visit finally prints `answered: 200 pong`? Keep this new route.
3. **Read too soon.** In B, run `cp client.mamba broken.mamba` to make a practice copy. In the copy replace `response = waitForIt fetch url` with `response = fetch url`. Run `npx mamba broken.mamba`. Explain `said no: undefined`, then put back the wait and run again.
4. **Read twice.** In the copy insert `waitForIt response.text()` immediately above `body = waitForIt response.text()` at the same indentation. Run the copy against the home page. The first read uses up the body. The second fails. Look for `Could not finish` and the absence of a `result` line. If two people need the text, what variable could you share? Undo the extra read.
5. **Let the failure travel.** Stop A. In the copy replace the entire inner `attempt` through `return 'no response'` with the single line `response = waitForIt fetch url`. Indent it two spaces inside `load`. Leave the caller alone for one run. Confirm you see `Could not finish`.
6. **Let the failure escape.** Replace the final `attempt` through the end of the copy with `load url` at the left margin. Run `npx mamba broken.mamba`, then immediately run `echo $?` in the same shell. Record the error message and the exit code. Run `npx mamba client.mamba` and check `echo $?` again. Expect 1 from the copy and 0 from the original. Both tried a stopped server. Only one took responsibility for reporting the failure.
7. **Break the spelling.** In the copy remove the closing parenthesis from `response.text()`. Run `npx mamba --strict -c -p broken.mamba`. Save the diagnostic. If the caret points to `load url`, follow the indentation back into the block that just ended. Look for an opening bracket that never got its partner. Restore the parenthesis and compile again. Why can the same file now compile and still fail when you run it?

The first `ok` in step one was sent by the health handler. The second came from the last expression in `load`. Check that distinction against your new `/ping` transcript. Only one of those words changed.

## The quest

![](diagram:session-4-2/fig3-evidence)

Answer the recruit’s question in `NOTES.md`. Keep the page short enough for the next person on duty to read beside a terminal.

- Head the three visits `Run one: answered`, `Run two: said no` and `Run three: no response`. Under each prediction keep the three lines your working client produced. Label each visit with the state of the `fetch` promise and the value of `ok` if you had a response.
- Close the client. From memory write the part of `load` from the first `attempt` through the second early return. Reopen the file and compare. Explain why the first return has to come before the guard.
- Write two sentences to the recruit. Which result proves a server answered? What would you check first for the other one?
- Include the error line and exit codes from step six and the compiler diagnostic from step seven. Mark which failure happened before a request could start.

Keep `RUNTIME.md`. Stage `server.mamba`, `client.mamba` and `NOTES.md` with `git add server.mamba client.mamba NOTES.md`. Review `git diff --cached`. Check that the new route is there and that the scratch files, dependencies and local settings are out. Commit the three files and push to the `guild-door` repository you set up last session.

### Why does a Kofu button catch a 400?

Follow [Server functions](https://kofu.codecomeup.com/docs/actions/) through **Send spaces**. Look for the request with a 400 in the Network panel. The browser got a response. So how did the message reach `onFail`?

![](checkpoint:refusal)

The generated Kofu client reads the JSON, sees the unsuccessful status and raises an error. Your function is waiting on that client. Now take the browser offline and try **Send Ari**.

![](checkpoint:offline)

There’s no 400 to read this time. Go back online and check that the next greeting arrives. A greeting is safe to repeat. If the button placed an order, a lost reply would leave a harder question. Did the shop receive it?

## Side quests

Open [waitForIt](/docs/basics/waitforit/) and try the two-kettle example. If you were checking both `/health` and `/ping`, which request could start before the other finished? Sketch a way to report both outcomes even if one check fails.

In [attempt, onFail, regardless and panic](/docs/basics/attempt-onfail/), try the menu import. Compare a failed assignment there with the missing `response` here. What makes it possible to keep serving the old menu? What would go wrong if you showed yesterday’s 200 as the result of today’s failed check?

## Before next session

Leave the door stopped. In [The Listening Door](/learn/4-3-the-listening-door/) you’ll put a logger and a router behind it. Keep `client.mamba` handy. You’ll still be able to check the home page and `/nope`, and you’ll have a route that fails on purpose.

Read the section on promises in the [Express error-handling guide](https://expressjs.com/en/guide/error-handling.html). Express 5 can forward a rejection from a promise a handler returns. Remember that MambaScript returns a function’s last expression for you. A promise left as that expression can reach Express. Starting the work and then leaving with a bare `return` can hide it.

When you get to [The Vault](/learn/4-5-the-vault/), the work you wait for will include a database connection. Bring one question from today’s table. If that job fails, who has its promise and what can they tell the person waiting?
