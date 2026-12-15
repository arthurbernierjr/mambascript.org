---
title: The Listening Door
subtitle: Create a server with Express
hook: "Two messengers tried to post a quest. Both got a 400. Only one made it to your route. How can you tell which one?"
read: 55
artifact: "An Express server with a router, JSON parsing, a logging middleware, and a four-argument error handler"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/waitforit/
  - /docs/basics/functions-and-defaults/
say:
  - "Express checks the method and path against routes in registration order."
  - "Follow each branch until it sends a reply, continues with next or passes along an error."
  - "Express 5 can forward a rejection when the handler returns the promise."
---

## The hook

The night shift wants someone to ring the bell at dawn. Two messengers try to post the quest. Both come back with a `400 Bad Request`. You look at the server and see the same line twice.

```text
POST /quests
POST /quests
```

The first messenger sent `{}`. The second sent `{"title":` and stopped there. You add a print statement inside the route and send them both back. This time the statement prints **once**. Which messenger made it into the room?

Write down your guess. In [The Waiting Room](/learn/4-2-the-waiting-room/) you saw what the client could learn from a status. Today you get to stand on the other side of the door. You’ll build the part of the server that decides which function gets a request next, then test your guess with the two messages.

## The idea

### What `req`, `res` and `next` actually hold

When you wrote `app.get '/health', ...`, you gave Express a function to call later. The line runs once at startup. The function can run hundreds of times, once for each matching request that reaches it. It gets a fresh pair of objects each time.

Think of `req` as the incoming message. Read `req.method` for the verb and `req.originalUrl` for the path the client asked for, including any query string. Use `res` to prepare the answer. Calling `res.status(400)` picks a status and gives you back the response object. The client is still waiting. Calling `.json` on that object turns a value into JSON, labels the response accordingly and sends it.

Now suppose you want a record of every arrival. You could put a print statement inside each handler. Where would you put the one for a path nobody thought to register?

Express lets you run a function before any of your routes. A function that participates in handling a request this way is called **middleware**. Give the logger a third parameter, `next`. Express supplies a function there. When the logger has printed the line, it calls `next()` to pass the request on. The eventual route can read the same `req` and use the same `res`.

![](diagram:session-4-3/fig1-model)

<span id="mount-order-said-as-a-story"></span>

### Follow one title from the terminal to the route

Suppose a messenger sends `{"title":"Ring the bell"}`. It arrives as bytes. Before the route can read a field called `title`, somebody has to turn those bytes into a value. **Parsing** does that work. **Validation** asks a different question. Is this a value the guild accepts?

1. Register the logger with `app.use logRequest`. Giving Express the function by name saves it for later. Adding parentheses to `logRequest` here would run it during setup, before there’s a request to log.
2. Register the parser with `app.use express.json()`. Here the parentheses belong. Calling `express.json()` builds the middleware function you want to register. It comes with Express.
3. Register the quest routes. For this request the parser has already read the body, so the route can ask whether the title is a string with at least one character left after trimming spaces.

The list of registrations is the **stack**. Express searches it in order. A function can send the final response or call `next()` to continue. If it needs help with an error, it can call `next(err)`. Express then skips ordinary handlers and looks ahead for an error handler. A MambaScript `return` by itself leaves the function. It does none of those jobs.

The parser uses a request header called `Content-Type` to decide which bodies to read. For our examples use `application/json`. With a different type the parser can pass the request along without setting `req.body`. Even a parsed body can hold a number, a list or an object where you expected a title. Check the field before calling a string method on it.

<span id="routers-prefixes-and-the-404-that-is-not-an-error"></span>

### Which part of the path belongs to the router?

A **router** groups related routes. Make one with `express.Router()` and give it the name `quests`. Mounting it with `app.use '/quests', quests` gives the group a shared address. The router matches what remains after Express takes off that prefix for the visit.

![](trace:doorMount)

| The client asks for | The router checks | Who answers? |
|---|---|---|
| `GET /quests` | `GET /` | The list handler |
| `POST /quests` | `POST /` | The title handler if parsing succeeded |
| `GET /quests/bell?status=open` | `GET /bell` | The handler for `/:id` |
| `GET /quests/bell/extra` | `GET /bell/extra` | No match inside. The app’s fallback answers. |
| `GET /health` | The router is skipped | The app’s health handler |

For the third row, write `req.params.id` on one side of a card and `req.query.status` on the other. Which one holds `bell`? The colon in `/:id` names a path parameter, so the first side holds `bell`. The query string supplies `open` on the second side. Try covering the query string. You still have exactly the same route match.

The mount also respects path boundaries. A shop called `/questshop` would be outside this router. And if you repeat the prefix by registering `quests.get '/quests', ...`, the combined address becomes `/quests/quests`. Write the mount and the local path next to each other when you’re tracking down a surprising 404.

<span id="async-in-the-version-you-are-actually-running"></span>

### Who gets the rejected promise?

Imagine the bell breaks just as the route tries to ring it. In a synchronous handler, Express catches a thrown error. In a handler that uses `waitForIt`, MambaScript returns a promise. If the wait fails and the handler lets the error escape, that promise rejects. [Express 5 forwards the rejection](https://expressjs.com/en/guide/error-handling/) to the error handlers. We’ll use a deliberately rejected promise to try this without a database or a real bell.

A successful wait still leaves you responsible for sending a response or continuing. For instance, a handler that waits for a list of quests and returns the array has finished its own calculation. The client still needs `res.json` to receive that list.

### One error handler, mounted last

Make the last ordinary function send a 404. It catches requests that made it all the way through without an answer, including a completely unfamiliar URL. No exception is necessary.

After that, register a function with **four parameters** in order, `(err, req, res, next)`. Express recognizes the function by that count. Keep all four even if you never read `req`. A failure in the parser or a route skips the ordinary 404 and reaches this function. If the headers have already gone out, delegate with `next err` and leave. Trying to change the status at that point would add another failure.

The last spot matters because Express continues looking forward from the failure. Register the error handler before the route that rings the bell and it misses the very problem you wanted it to handle. Express has a built-in fallback, so you might still see a 500. Check the body to find out who answered.

## The demonstration

Use the same `~/projects/guild-door` folder in two terminals. Terminal A runs the server. Terminal B sends requests. Stop the earlier server with Ctrl-C in A. Check `npm ls express` for version 5. Keep `client.mamba`, `NOTES.md` and `RUNTIME.md` as they are. No new packages are needed.

Replace the contents of `server.mamba` with this complete file, keeping your own greeting from [4.1](/learn/4-1-the-runtime-beyond-the-browser/) in place of the Cloud Guild example. First find both `app.use` calls at the top. Then find the one that hands work to the router. Finally find the two places that can send a 400.

```mamba
grab 'dotenv/config'
grab express from 'express'

app = express()
port = Number process.env.PORT or 3000
unless Number.isInteger(port) and 1 <= port <= 65535
  panic make Error 'Choose a PORT from 1 to 65535'

logRequest = (req, res, next) ->
  present req.method, req.originalUrl
  next()

app.use logRequest
app.use express.json()

quests = express.Router()

quests.get '/', (req, res) ->
  res.json []

quests.post '/', (req, res) ->
  raw = req.body?.title
  title = if typeof raw is 'string' then raw.trim() otherwise ''
  unless title
    res.status(400).json message: 'title required'
    return
  res.status(201).json title: title

quests.get '/:id', (req, res) ->
  res.json id: req.params.id

app.use '/quests', quests

app.get '/', (req, res) ->
  res.type 'text'
  res.send "Cloud Guild #{process.version}"

app.get '/health', (req, res) ->
  res.type 'text'
  res.send 'ok'

app.get '/ping', (req, res) ->
  res.type 'text'
  res.send 'pong'

app.get '/boom', (req, res) ->
  waitForIt Promise.reject make Error 'bell cracked'

app.use (req, res) ->
  res.status(404).json message: 'No such path'

handleError = (err, req, res, next) ->
  return next err if res.headersSent
  code = err.status orElse err.statusCode
  status = if Number.isInteger(code) and 400 <= code <= 599 then code otherwise 500
  complain 'error', status
  message = if status >= 500 then 'Server error' otherwise 'Request error'
  res.status(status).json message: message

app.use handleError

app.listen port, 'localhost', (error) ->
  panic error if error exists
  present "listening on #{port}"
```

### Check the old door first

In A, run `npm start`. In B, run these commands after the listening message. Use the port printed in A throughout the lesson if yours differs. Curl’s `-i` shows the response headers. The three-second limit gives you back your prompt if a handler stalls.

```bash
curl -i --max-time 3 http://localhost:3000/
curl -i --max-time 3 http://localhost:3000/health
curl -i --max-time 3 http://localhost:3000/ping
curl -i --max-time 3 http://localhost:3000/nope
```

Find your guild name and Node version, then `ok`, then `pong`. The last request gets a 404 with `{"message":"No such path"}`. Run `npx mamba client.mamba http://localhost:3000/nope`. Which part of that reply does the client report? Check A too. A client can be turned away and still leave a line in the log.

Use only fictional data here. The local logger includes the entire query string so you can see what was sent. Private values in a URL could end up in log files. Keep them out of these requests and leave query strings out of shared logs.

### Send a complete message

In B, send the following request. The header after `-H` describes what **you’re sending**. The `Content-Type` in the reply describes what **you received**. The `-d` option supplies data and makes curl use POST here. The outer single quotes protect the double quotes that belong to JSON.

```bash
curl -i --max-time 3 -H 'Content-Type: application/json' -d '{"title":"  Ring the bell  "}' http://localhost:3000/quests
```

Look for `201 Created` and `{"title":"Ring the bell"}`. Trace the two spaces on either side of the title. Where did they disappear? The expression `req.body?.title` safely reads the field when a body exists. The next line checks the type and trims the string. A missing or nonstring title becomes an empty string. That gives the guard one value to reject.

We’re rehearsing the reply for a creation route. These three handlers are **stubs**, small stand-ins that let you test routing before there’s anywhere to store a quest. A real API must [create a resource before claiming 201](https://www.rfc-editor.org/rfc/rfc9110.html#name-201-created). Otherwise a player could walk away believing a quest was on the board when nobody else could find it. Check the limits of this rehearsal now.

```bash
curl -i --max-time 3 http://localhost:3000/quests
curl -i --max-time 3 'http://localhost:3000/quests/bell?status=open'
curl -i --max-time 3 http://localhost:3000/quests/bell/extra
```

The list still says `[]`. The second reply echoes `{"id":"bell"}` for the supplied segment. Try inventing another id. This route can tell you which address you used, but it can’t tell you whether a quest exists. The extra path segment reaches the 404. You’ll replace the stubs next session.

### Solve the two messengers’ puzzle

Return to your guess. At the top of the `quests.post` body, just above `raw = req.body?.title`, add `present 'inside POST'` with the same indentation. Save, stop A and restart it with `npm start`. Run the commands one at a time in B. Read both terminals after each request.

```bash
curl -i --max-time 3 -H 'Content-Type: application/json' -d '{}' http://localhost:3000/quests
curl -i --max-time 3 -H 'Content-Type: application/json' -d '{"title":' http://localhost:3000/quests
curl -i --max-time 3 -d '{"title":"Ring the bell"}' http://localhost:3000/quests
```

| Body and header | After `POST /quests` in A | Message in B |
|---|---|---|
| Empty object, JSON | `inside POST` | `title required` |
| Unfinished object, JSON | `error 400` | `Request error` |
| Complete title, curl’s default type | `inside POST` | `title required` |

All three give a 400. The **first messenger** got through. An empty object is valid JSON. The second message fails during parsing. The [parser reports a 400](https://expressjs.com/en/resources/middleware/body-parser/) and the error handler preserves it. It accepts whole error statuses from 400 through 599 and uses 500 when it has no usable status. The terminal gets a diagnostic and the client gets a short message.

What happened on the third attempt? Without the explicit header, curl sends the data as form content. The JSON parser steps aside. Your route runs with no parsed title. Repair only the header and predict both the status and the line after the log entry. Check your prediction. Remove the temporary print and restart A.

![](trace:doorTwoErrors)

### Test the bell

```bash
curl -i --max-time 3 http://localhost:3000/boom
curl -i --max-time 3 http://localhost:3000/health
```

Look for `error 500` in A and `{"message":"Server error"}` in B. The next response is `200` with `ok`. You didn’t restart between those requests. That second result is how you know the server survived.

Put five replies side by side in your notes. Start with the valid title, then the empty object and the unfinished JSON. Finish with `/boom` and `/health`. This transcript uses curl’s `-w '\nHTTP %{http_code}'` in place of `-i` to put each status below its body.

![](checkpoint:stack)

### Rehearse the two 400s here

This checkpoint takes JSON text directly. It uses an array to record which functions run and a small `send` function to record each attempted status. It opens no socket and assumes the JSON header is already correct. Predict the last two traces before pressing Run.

```mamba run=checkpoint-4-3
check = (observed :: String, expected :: String) ->
  panic make Error "Expected #{expected}, got #{observed}" if observed isnt expected
  present 'PASS', observed

trace = (body :: String) :: String ->
  steps = ['log']
  send = (status :: Number) -> steps.push status
  post = (input) ->
    steps.push 'route'
    raw = input?.title
    title = if typeof raw is 'string' then raw.trim() otherwise ''
    unless title
      send 400
      return
    send 201
  attempt
    steps.push 'parse'
    data = JSON.parse body
  onFail error
    steps.push 'error'
    send 400
    return steps.join ' '
  post data
  steps.join ' '

check trace('{"title":"Ring the bell"}'), 'log parse route 201'
check trace('{}'), 'log parse route 400'
check trace('{"title":'), 'log parse error 400'
present 'ok: checkpoint-4-3'
```

![](checkpoint:checkpoint-4-3)

Try replacing the first title with spaces. Which check fails? Read the actual trace. Did the parser or the route reject the message? Restore the title before moving on.

## Where it breaks

![](diagram:session-4-3/fig2-diagnosis)

Use the empty-object request for the first two experiments. Make one edit at a time. After **each** change, including a repair, save the file, stop A with Ctrl-C and run `npm start` again. Keep B for the requests. Copying the last working POST command into your notes makes it easy to repeat exactly the same test.

### Hanging request

Delete only the `res.status(400).json` line under `unless title`. Leave its `return`. Send the empty object. A logs the arrival. B should time out after three seconds with curl error 28. Now request `/health`. How can it answer when your previous request got nothing?

The branch reached a plain `return`. It sent no response and gave nothing to the next function. The 404 handler never got a turn. Other requests still get their own turns. Restore the line and show that the same empty object now gets the 400 promptly.

### Headers sent

Keep the 400 line and delete only the `return` below it. Send the empty object again. B may show the exact 400 you wanted. Look in A for `ERR_HTTP_HEADERS_SENT`. The route tried the 201 line too. Sending JSON finished the response, but execution continued down the function.

Restore the early return. This time check both the presence of a response in B and the absence of a new exception in A. The `res.headersSent` check protects your error handler from trying yet another reply. The repair belongs in the route that tried to answer twice.

### Async crash

Suppose you replace the wait inside `/boom` with a call to `Promise.reject`, followed by a bare `return`. Read those two steps carefully. The promise has been discarded. Under Node’s default settings an unhandled rejection can end the process. The client may see an empty reply instead of your JSON.

You can investigate without crashing the server. Run `npx mamba --strict -c -p server.mamba` in B. Find `bell cracked`. Look for the asynchronous function and its wait. Save a copy as `scratch.mamba`, remove **just** `waitForIt` there and run `npx mamba --strict -c -p scratch.mamba`. The rejected promise is still the last expression, so MambaScript returns it implicitly. Express can still receive it. Now put a bare `return` on the next indented line and compile the copy again. Which value reaches Express this time?

Keep the original wait in the working file. If you use an older library that delivers an error later through a callback, the callback can pass it to `next err`. Express can only follow a failure it receives.

## Your turn

Can you make a route disappear from the log while the client keeps getting the correct result? Use the working server. Before moving anything, sketch the stack on paper and mark where the two requests `GET /quests` and `GET /health` leave it.

1. Move just `app.use logRequest` to immediately after `app.use '/quests', quests`. Leave the function definition where it is. Restart. Request both paths in order. Which log line disappeared? Why does the health line still print?
2. Restore the logger. Move `app.use express.json()` below the router instead. Restart. Send the complete title with the correct header. Use what you saw in the form content test to predict the reply. Restore the parser and demonstrate the 201 again.
3. With both lines restored, try a number for the title, then a string made entirely of spaces. Choose a new valid title and send that too. For each case, record the line that decided the result.
4. Draw a route for `GET /quests/sunrise` using the mount, local pattern and parameter value. Check the response. Repeat for `/questshop`. Explain why neither request can be answered by the list handler.

If the effects seem reversed, check that A actually restarted. A second copy that reports `EADDRINUSE` leaves the old one answering. Stop the server after the final check.

<span id="full-stack-build-chapter-2-follow-one-request-through-the-backend"></span>

### Full-stack build, chapter 2 · Test a new route

Switch to `~/projects/fullstack-lab`, the separate starter from 4.1. If you’re waiting for the starter release, keep this chapter with your setup notes and continue to the guild-door quest.

Follow `GET /api/hello` through `server.mamba`, `app-server.mamba` and `routes/api.mamba`. Which file starts the listener? Which one adds the prefix? Which one chooses the greeting? In the application, find the JSON parser, API router, unknown-API reply and static file middleware in order. Explain why `/api/missing` gets a JSON error before a search for a file.

Run `npm test -- --runInBand`. Find the existing unknown-route assertion in `tdd/api.spec.mamba`. Inside the same `describe` block add this test, indenting the entire example by two spaces to line up with the other tests.

```mamba
it 'answers the health check', ->
  response = waitForIt request(app).get '/api/health'
  expect(response.status).toBe 200
  expect(response.body).toEqual {ok: yes}
```

Run the suite again. Look for a 404 where the test expected 200. You’ve proved the test can detect a missing route. In `routes/api.mamba`, add this handler just before `share api`.

```mamba
api.get '/health', (req, res) ->
  res.json ok: yes
```

Run `npm run check` and the same test command. Expect four passing tests, including the original greeting. The test imports `app-server.mamba`, which builds and shares the application. Only `server.mamba` starts the regular listener. Supertest can use a temporary port for a request without starting that long-running server.

Fill the backend foundation row of `FULLSTACK-BUILD.md` with the order you traced, the two files you changed, the commands and both test results. Return to `~/projects/guild-door` for the quest.

## The quest

![](diagram:session-4-3/fig3-evidence)

Write one page called `STACK.md` beside `server.mamba`. Give the next shift enough evidence to solve the original puzzle without opening the source.

- Draw the stack in registration order. For each function, mark when it continues, answers or forwards an error. Label the two traces “empty” and “unfinished”. Include both message bodies.
- Give the two requests that proved the logger had moved. Name one path answered by the router and one that never entered it.
- Pair the `/boom` and `/health` results. Where is the error handler relative to the bell? What would you look for in the response if the handler were mounted too early?
- Show the two edits that broke the empty-object branch. Name the line that answered the client and the line that prevented a second answer.

Check that the logger and parser are back at the top and the temporary print is gone. Stage only `server.mamba` and `STACK.md`. Review `git diff --cached` and commit them. Leave `.env`, dependencies and experimental copies out of the commit.

### Which requests reach Kofu?

Try the three registrations in the [Kofu API reference](https://kofu.codecomeup.com/api/). Visit `/api/board` on the Kofu starter. Express has already sent the answer by the time the request would reach the page router.

![](checkpoint:board)

Open `/` and then `/nowhere`. Find the response with a counter in it. Find the one with a 404. Switch the order as the guide suggests and see whether the counter still gets a turn. Restore it before you move on.

## Side quests

Open **Functions and defaults** and compare passing a function with calling it. Explain why `app.use logRequest` and `app.use express.json()` both give Express a function. This is the chain of responsibility pattern in action. The app gives you a small surface for arranging the chain, the facade you met in 4.1.

In **waitForIt**, find a caller that handles a rejection. Compare it with `/boom`. Who handles the failure in each case, and what would have to change for the caller to miss it?

## Before next session

Leave the server stopped. Read the opening of the [Express routing guide](https://expressjs.com/en/guide/routing/) and find `res.json` in the [Express 5 API](https://expressjs.com/en/5x/api/). Bring your successful POST and the empty list that followed it. What would a player expect to find on the board after posting a quest?

In [The Counter’s Three Laws](/learn/4-4-the-counter-s-three-laws/) you’ll give the board a memory. Keep the router mount exactly once. You’ll replace the three inline handlers and move their work into separate files.
