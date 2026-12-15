---
title: The Courier
subtitle: A RESTful API that returns JSON
hook: "Cyra has already rung the bell. Can you correct the name of the tower without sending her back up the stairs?"
read: 60
artifact: "A JSON API for quests with GET, POST, PUT, PATCH and DELETE, plus a curl transcript covering successful writes, bad requests and missing cards"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/project-templates/
  - /docs/basics/modules/
say:
  - "Both creates sent a Location header. Which client had to make a second request to see the quest?"
  - "Cover the body. What can you tell from the status line? Now cover the status line. What does done mean?"
  - "The count stayed the same. How could an edit still have damaged the record?"
---

## The hook

Cyra’s halfway down the tower steps when the courier catches up with her.

“The clerk wrote *Ring the bell*. There are two bells.”

“West tower,” she says. “And I’ve already rung it.”

The clerk needs to correct the title. Cyra has a more pressing concern. When the courier takes the new wording back to the guild, will the board still say **done**?

You could open Beryl’s edit form from [The Paper Ledger](/learn/4-7-the-paper-ledger/), review the title, hero and status and submit the whole thing. This courier is a program. It knows the quest’s address and the corrected title. It doesn’t know who rang the bell or whether the job is finished.

Before you write a line of code, sketch what you think the courier should send. Then draw the reply that would convince Cyra she can go home.

## The idea

A program can ask for the same quest in two ways. Give it `/quests` and it gets a page full of headings, links and controls. Give it `/api/quests` and it gets an array of cards. Both routers ask the same model. In this session we’ll keep the page working and put the program’s side of the bargain in writing.

That bargain is an **API contract**. The caller promises to send a method, a path and, when needed, a body in a particular format. The server promises a status code, a response format and a meaning for the data it sends back. A caller can depend on those promises even if you rewrite every function behind the counter.

Imagine the clerk just issued the following card. The address contains the same string as the `id` field.

```text
HTTP/1.1 201 Created
Location: /api/quests/64b000000000000000000008
Content-Type: application/json; charset=utf-8

{"id":"64b000000000000000000008","title":"Ring the bell","status":"open","hero":"Cyra"}
```

Read the reply down to the blank line and stop. The first line tells you the server created something. `Location` tells you where to read it later. `Content-Type` tells you how to interpret the bytes below the blank line. Now read the body. Is the job finished?

There are two kinds of status here. The number `201` describes the **request**. The word `open` describes the **work**. It’s perfectly reasonable to send back `200 OK` and `"status":"failed"` when somebody asks to read a failed quest. The read succeeded.

Recall the 302 you caught with curl in the ledger. It carried a `Location` too. Beryl’s browser followed that address to fetch the page. Here the courier already has the card. It can display the title, remember the address or hand the answer to another program without a second trip. A `Location` on a 201 is useful even when the client stays put.

![](trace:courierFork)

### The handlers, one status each

Here’s the map we’ll test. Every path starts with `/api/quests`. Replace `:id` with one card’s public ID. Each successful reply in the table contains JSON.

| Request | What the client supplies | What comes back |
|---|---|---|
| `GET /api/quests` | Optional `?status=done` filter | 200 and an array, possibly `[]` |
| `POST /api/quests` | A title, optionally a status and hero | 201, a Location and the created card |
| `GET /api/quests/:id` | The card’s address | 200 and one card |
| `PUT /api/quests/:id` | A title and any other fields to set | 200 and the updated card |
| `PATCH /api/quests/:id` | At least one editable field | 200 and the updated card |
| `DELETE /api/quests/:id` | The card’s address | 200 and the removed card |

Read the two update rows twice. In [the resource map](/learn/4-4-the-counter-s-three-laws/) we drew a PUT that replaced all the editable fields. That’s the usual [meaning of PUT](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.4). The courier’s exercise has a narrower job. A PUT here must supply a title and keeps any status and hero it leaves out. We’ll spell out this local rule and test it. For a general client making a partial edit, PATCH already expresses that intention. A status change alone will work with PATCH and fail with our PUT.

The same PUT can arrive twice. Writing *Ring the west bell* over *Ring the west bell* leaves the same result. What would happen if the handler interpreted that request as “add the word west to the title” instead?

For errors, look for a JSON object with a `message`. Some validation errors also include a `fields` array. A malformed ID gets 400. A well-formed ID with no matching quest gets 404. If another quest already has the requested hero, the database’s unique index gives us a reason to answer 409. We’ll make all three happen.

![](diagram:session-4-8/fig1-model)

## The demonstration

Use two Bash terminals in `~/projects/guild-door` from 4.7. Keep the CommonJS project, Express 5, the running local MongoDB service and the ignored `.env` for the `guild_keeper` practice database. Leave the separate full-stack starter stopped. No new packages today.

Stop the previous server with Ctrl-C. If you exported a different `MONGODB_URI` in your shell, run `unset MONGODB_URI` in both terminals so the server and [the ledger’s counter](/learn/4-7-the-paper-ledger/#walk-a-quest-through-the-guild) read the same local file. In B, run `npx mamba --strict count.mamba`. Check the database name before making any writes and record the starting count as **N**.

You’ll edit just `quests-router.mamba` and `server.mamba`. Keep `quest-model.mamba`, `quest-views.mamba`, `quests-pages.mamba` and the stylesheet. We’ll use the HTML page as an independent check on the courier’s story.

### The parser, in front, and the handler behind it

Find this stretch of `server.mamba`. It should already be there. Read it with one finger on the address `/api/quests`. Which lines apply? Run your finger down the same list for `/quests`.

```mamba
app.use '/api/quests', express.json()
app.use '/quests', express.urlencoded {extended: no}
app.use '/quests', methodOverride '_method'
app.use logRequest
app.use express.static path.join __dirname, 'public'
app.use '/api/quests', quests
app.use '/quests', pages
```

An incoming request visits matching middleware in order. `express.json()` looks at the request’s content type. For our `application/json` requests it tries to parse the bytes into `req.body`. A form sent to the API skips that parser and never meets the form parser under `/quests`. This detail lets us make a controlled mistake with curl.

If the JSON is broken, the parser passes an error down the stack. Look where `logRequest` sits. Could the server answer a request that never appeared in that logger? Make a prediction before the first curl.

### Give the courier one card to carry

Use the following three blocks in order as the complete contents of `quests-router.mamba`. Compare them with your keeper router as you go. Start with the two directions data can travel.

```mamba
grab express from 'express'
grab Quest from './quest-model.mamba'

quests = express.Router()

fieldsFor = (body) ->
  return nothing unless body and typeof body is 'object' and not Array.isArray body
  fields = {}
  forEvery key in ['title', 'status', 'hero']
    value = body[key]
    keepGoing if value is missing
    return nothing unless typeof value is 'string'
    keepGoing if key is 'hero' and not value.trim()
    fields[key] = value
  fields

cardFor = (quest) ->
  id: String quest._id
  title: quest.title
  status: quest.status
  hero: quest.hero
```

`fieldsFor` takes the incoming value and copies only the fields the caller can edit. A JSON array is an object as far as `typeof` is concerned, so we check for it separately. An omitted key gives `missing` and we move along. A number in the title gives us `nothing` for the whole input. An empty object survives this step. Which handler should decide whether an empty object is a useful request?

In the other direction, `cardFor` decides what the outside world can see. The model uses `_id`. The courier sees `id` as text. A quest without a hero has no `hero` key in the JSON because that value was `missing` when the card was serialized. The client can still read the title.

Append the create and read handlers, the shared reply and the delete handler.

```mamba
create = (req, res) ->
  if req.body is missing
    return res.status(400).json message: 'json body required'
  input = fieldsFor req.body
  unless input
    return res.status(400).json message: 'send one quest object with text fields'
  unless input.title?.trim()
    return res.status(400).json message: 'title required'
  quest = waitForIt Quest.create input
  res.location "#{req.baseUrl}/#{quest._id}"
  res.status(201).json cardFor quest

list = (req, res) ->
  filter = {}
  status = req.query.status
  if status exists
    unless typeof status is 'string'
      return res.status(400).json message: 'use one status'
    filter.status = status
  rows = waitForIt Quest.find filter
  res.json _.map rows, cardFor

sendOne = (res, quest) ->
  unless quest
    return res.status(404).json message: 'quest not found'
  res.json cardFor quest

read = (req, res) ->
  quest = waitForIt Quest.findById req.params.id
  sendOne res, quest

remove = (req, res) ->
  quest = waitForIt Quest.findByIdAndDelete req.params.id
  sendOne res, quest
```

Trace `create` with `{"title":"  "}`. It passes the text check. Trimming the spaces gives an empty string. The `return` sends a 400 and leaves the function before `Quest.create` can run. With no title, `input.title?.trim()` safely skips the call. The same guard catches both cases.

Now try `{"title":"Ring the bell","status":"asleep"}` on paper. Every supplied field is text. The title has letters. This time we reach the model. The allowed statuses are `open`, `done` and `failed`. The save fails validation and Express 5 passes the rejected promise to the error handler. Later you’ll see how the client can tell which check stopped the write.

Look at `list` and `sendOne` side by side. A search that matches zero quests still has an answer, the empty array. A request for one particular card needs a way to report that there’s no such card. The 404 in `sendOne` handles that case for reads, edits and deletes.

Append the update handler and the route registrations. Follow each method from the bottom of the file to the function it names.

```mamba
edit = (req, res) ->
  update = fieldsFor req.body
  unless update
    return res.status(400).json message: 'send one quest object with text fields'
  if req.method is 'PUT' and not update.title?.trim()
    return res.status(400).json message: 'title required'
  unless Object.keys(update).length
    return res.status(400).json message: 'send a title, status or hero as text'
  options =
    runValidators: yes
    returnDocument: 'after'
  quest = waitForIt Quest.findByIdAndUpdate req.params.id, update, options
  sendOne res, quest

quests.get '/', list
quests.post '/', create
quests.get '/:id', read
quests.put '/:id', edit
quests.patch '/:id', edit
quests.delete '/:id', remove

share quests
```

Both update routes reach `edit`. The method decides whether the title is required. After that, the same two options from the keeper lesson apply. `runValidators` checks the changed fields against the schema. `returnDocument: 'after'` asks for the card as it stands after the update.

The important choice for Cyra is the object passed as `update`. If the only supplied field is `title`, Mongoose sets that one field. The original status and hero stay in place. A blank hero is skipped by `fieldsFor` too. In 4.7, clearing the hero box on the full form removed the assignment with `$unset`. A client using this API can leave the hero alone or supply another name. Clearing the assignment is still a job for the form.

### Errors as parcels, not pages

Return to `server.mamba`. Replace the existing `handleError` definition and its registration with this block. Keep the ordinary 404 fallback above it and the startup code below it. The new case is the parser failure near the top.

```mamba
handleError = (err, req, res, next) ->
  return next err if res.headersSent
  if err.type is 'entity.parse.failed'
    return res.status(400).json message: 'invalid json'
  if err.name is 'CastError' and err.path is '_id'
    return res.status(400).json message: 'bad id'
  if err.code is 11000
    return res.status(409).json message: 'that hero already has a quest'
  if err.name is 'ValidationError'
    return res.status(400).json {message: 'check quest fields', fields: Object.keys(err.errors)}
  code = err.status orElse err.statusCode
  status = if Number.isInteger(code) and 400 <= code <= 599 then code otherwise 500
  complain 'error', status
  message = if status >= 500 then 'Server error' otherwise 'Request error'
  res.status(status).json message: message

app.use handleError
```

Express recognizes error middleware by its four parameters. Even if you’re concentrating on `err` and `res`, keep `req` and `next` too. If a response has already started, the first line delegates the error. There’s no room for a second status line halfway through a body.

Read the next three checks as a timeline. The parser can reject a body before a handler sees it. A lookup can fail while Mongoose tries to turn the ID into the right type. A write can collide with the unique hero index. Each leaves a different clue for the caller. The last branch preserves a valid error status when available and uses a general message. Keep stack traces and connection details out of the reply.

### Make three different mistakes

Start the server in A with `npm start`. Wait for the listening message. In B, set these variables once, changing the port to match A if needed. Use the same terminal for the remaining commands.

```bash
base=http://localhost:3000
board="$base/api/quests"
json='Content-Type: application/json'
curl -i "$board"
curl -i "$base/quests"
```

Expect a 200 from each. Find the blank line after the headers of the first reply. Its first body character should be `[`. A program can immediately ask for the length of the result. Compare the second reply’s content type and the start of its body. Look for a familiar title in both.

Now send three attempts to post a title. Curl’s `-i` includes response headers. Its `-d` supplies data and selects POST here. Use `-H` to set a request header. Before you run the commands, cover the explanation below them and mark the first place each request should stop.

```bash
curl -i -d '{"title":"Ring the bell"}' "$board"
curl -i -H "$json" -d '{"title":' "$board"
curl -i -H "$json" -d '{"title":""}' "$board"
npx mamba --strict count.mamba
```

| Request | Where it stops | What to find in the 400 body |
|---|---|---|
| Good bytes, default curl header | `create` receives no parsed body | `json body required` |
| Correct header, unfinished JSON | Parser passes an error to `handleError` | `invalid json` |
| Correct header, empty title | `create` rejects the title | `title required` |

Check A. The middle POST should be absent from `logRequest`. Its error went straight past the ordinary middleware. The other two reached the handler. Check B for the count **N**. Three 400s give you a useful description of what the client saw. The count checks what happened to the collection.

### 201, and the client that guesses

Look through the list for Cyra. Substitute a fresh fictional hero throughout if she already has a quest. Send the good request **once**.

```bash
curl -i -H "$json" -d '{"title":"Ring the bell","hero":"Cyra"}' "$board"
npx mamba --strict count.mamba
```

Find `201 Created`, `Location`, the JSON content type and the single card. The count should be **N + 1**. Where did the value `open` come from? Go back to the POST body, then look for `default` in the schema.

Copy just the value of `id`, without quotation marks. Run the first command below and paste it at the prompt. Press Enter before running the remaining lines. Check that `card` ends with the ID of the quest you just made.

```bash
read -r -p 'New quest id: ' id
card="$board/$id"
echo "$card"
curl -i "$card"
curl -i "$base/quests/$id"
curl -i "$board/NOT_AN_ID"
```

The first read should agree with the create reply. Find Cyra’s name in the page too. The last read gives you 400 and `bad id`. Save that request. Once we’ve deleted this card you’ll have an address that’s perfectly valid and points to nothing.

### What you deliberately do not carry over from the ledger

No form is involved in these edits. Curl can name the method with `-X`. Leave `?_method=PUT` on the page form and pass `-X PUT` to the API. Send the same body twice, changing only the method.

```bash
curl -i -X PUT -H "$json" -d '{"status":"done"}' "$card"
curl -i "$card"
curl -i -X PATCH -H "$json" -d '{"status":"done"}' "$card"
```

Expect a 400 asking for a title, a 200 with the original open card, then a 200 with the completed one. Cyra has rung the bell. The courier now arrives with the corrected title.

```bash
curl -i -X PUT -H "$json" -d '{"title":"Ring the west bell"}' "$card"
curl -i -X PUT -H "$json" -d '{"title":"Ring the west bell"}' "$card"
curl -i -X PUT -H "$json" -d '{"title":"Oops","status":"nope"}' "$card"
curl -i "$card"
curl -i "$base/quests/$id"
```

Check the two successful responses for the same ID, the same new title and `done`. The third PUT ought to return 400 with `status` in `fields`. Did any part of that edit stick? Find the title in the fresh GET and in the page heading. A collection count would never tell you whether the word *Oops* slipped through.

![](checkpoint:trip)

Finish with only the temporary card you created. Compare the address printed below with the `Location` you recorded. If they disagree, stop and correct `id` and `card` first.

```bash
echo "$card"
curl -i -X DELETE "$card"
curl -i -X DELETE "$card"
curl -i "$card"
npx mamba --strict count.mamba
```

The first DELETE returns 200 and the removed card. The second DELETE and the GET both return 404 and `quest not found`. Compare that GET with `NOT_AN_ID`. Which one got far enough to ask the database? Check for **N** again before you close your notes.

### Read a reply as a client

Try this small client in the checkpoint. It works with saved examples of the status, content type and text of a response. Predict which checks will break if you change the create status to 200 or put the list inside an object. Run it once before making either change.

```mamba run=checkpoint-4-8
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS', message

readReply = (code, kind, text) ->
  unless kind.startsWith 'application/json'
    return {ok: no, message: 'expected JSON'}
  body = JSON.parse text
  unless 200 <= code < 300
    return {ok: no, message: body.message}
  ok: yes
  created: code is 201
  body: body

kind = 'application/json; charset=utf-8'
list = readReply 200, kind, '[]'
check list.ok and Array.isArray(list.body), 'the collection is an array'
check list.body.length is 0, 'an empty board can be read'

first = readReply 201, kind, '{"id":"7","title":"Ring the bell","status":"open","hero":"Cyra"}'
check first.ok and first.created, 'a new quest was created'
check first.body.id is '7' and first.body.status is 'open', 'keep the public id'

bad = readReply 400, kind, '{"message":"title required"}'
check not bad.ok and bad.message is 'title required', 'a refusal explains the problem'
absent = readReply 404, kind, '{"message":"quest not found"}'
check not absent.ok and absent.message is 'quest not found', 'the card is gone'
page = readReply 500, 'text/html', '<!DOCTYPE html>'
check page.message is 'expected JSON', 'stop before parsing HTML'

done = readReply 200, kind, '{"id":"7","title":"Ring the bell","status":"done","hero":"Cyra"}'
fixed = readReply 200, kind, '{"id":"7","title":"Ring the west bell","status":"done","hero":"Cyra"}'
check done.ok and not done.created, 'an edit comes back as 200'
check fixed.body.id is done.body.id, 'same quest'
check fixed.body.title isnt done.body.title, 'corrected title'
check fixed.body.hero is done.body.hero and fixed.body.status is 'done', 'Cyra can go home'
present 'ok: checkpoint-4-8'
```

![](checkpoint:checkpoint-4-8)

The checkpoint reads sample replies. It never touches Express or MongoDB. A passing check here tells you the client understood an example. To prove the real write, keep the fresh GET and the counts from the running project.

## Where it breaks

![](diagram:session-4-8/fig2-diagnosis)

### Undefined body

You can read the title in your terminal and `create` still says `json body required`. Add this line at the start of `create`, indented like the other statements inside the function.

```mamba
present req.get('Content-Type'), req.body is missing
```

Restart A. In B, send the empty-title example once with `-H "$json"` and once without it. Watch for `application/json false` and `application/x-www-form-urlencoded true`. Curl’s default for `-d` explains the second pair. Sending characters that look like JSON didn’t change how the client described them.

If you see `application/json true` for this example, find where the parser is mounted. Move the JSON parser line below the API router for a moment, restart and repeat the empty-title request with the header. Which message changed? Restore the parser above the router, remove the diagnostic and restart. The correct reply for the empty title is `title required`.

### HTML error

In your local practice copy, comment out only `app.use handleError`. Restart A. Repeat `curl -i "$board/NOT_AN_ID"`. Express’s default handler answers this unhandled cast failure with a 500 HTML page. Record the status and content type. Skip the stack trace, which can include local file paths.

Restore the line and restart. You should now get a 400 JSON reply with `bad id`. If you still see HTML, check the URL for the `/api` prefix and make sure the error handler is registered after the router with all four parameters. If you see the old reply even after saving, check which process has the port.

### 200 on create

A 200 is a successful HTTP response. It still breaks the promise that let our checkpoint set `created`. Find the last line of `create`. Calling `res.json` on its own leaves the default status at 200. Set `res.status(201)` before calling `.json`. Putting a numeric field named `status` in the body would overwrite information about Cyra’s work and leave the first line untouched.

If you received a success code you weren’t expecting, read the collection before retrying. A second POST can create a second card. A second POST using the same hero can also give you a 409 that hides the original problem.

## Your turn

1. Make a temporary quest titled `Bell & "banner"` without a hero. Use a backslash before each double quote inside the JSON title. Find the title in the raw JSON, the HTML source and the browser’s edit box. Explain how the same value can have three spellings.
2. Send a PATCH containing only `{"id":"7"}`. Then try a PATCH with a new title and that same extra key. Check your original URL after each attempt. Which keys can actually change a record?
3. Give the temporary quest an unused hero. Try making another quest with the same hero. Record the status, message and count. Clean up only the practice card you made and verify the original count.
4. Compare `GET /api/quests?status=asleep` with a POST that supplies that status and a valid title. Why can the list answer 200 while the create answers 400? Find the line responsible in the router and the rule responsible in the schema.


### Full-stack build, chapter 5 · Define your resource API

Stop the guild server. Switch to the separate `~/projects/fullstack-lab` starter from 4.1. If you’re waiting for that starter, keep the design with your setup notes and continue to the guild quest.

Find the model you made in chapter 4. For notes, agree on a POST to `/api/notes` with `{"text":"Check the west tower"}`. Ask for 201 with a public `id` and the saved text. Plan a GET at `/api/notes/:id`. If you chose quests, adapt the path and fields to match your model.

Start with this test inside the existing `describe` block of `tdd/api.spec.mamba`, indented two spaces to match its neighbors. Adjust it if you chose quests.

```mamba
it 'reads the note at the id returned by create', ->
  input = {text: 'Check the west tower'}
  created = waitForIt request(app).post('/api/notes').send input
  expect(created.status).toBe 201
  expect(typeof created.body.id).toBe 'string'
  saved = waitForIt request(app).get "/api/notes/#{created.body.id}"
  expect(saved.status).toBe 200
  expect(saved.body.text).toBe input.text
```

Run `npm test -- --runInBand`. Which assertion fails before you add the route? In `routes/api.mamba`, register the POST and GET above `share api`. The app already supplies the `/api` prefix. Have each controller read the request, call your model and choose the reply. Keep storage details inside the model. Add tests for a blank input and a well-formed ID that doesn’t exist. Decide which error key the client should read. The generated fallback for unknown API routes uses `error`.

Run the suite again. Keep the greeting, health and unknown-route tests passing. Record the controller and model responsibilities, one fictional request and reply, and the test results in the controllers/routes row of `FULLSTACK-BUILD.md`. Leave authentication for its own chapter. Return to `~/projects/guild-door`.

## The quest

![](diagram:session-4-8/fig3-evidence)

Write `COURIER.md` for the person building the next client. Give each request a row with its method, path, status and the piece of the reply that mattered. Include the following evidence from your run.

- Show that the collection starts with `[`. Include the content type of one success and one error.
- Pair the empty-title 400 with the count before and after. Give a separate clue for the missing header and the broken JSON.
- Copy the 201, `Location` and public `id`. Explain why the client can use the card immediately and where `express.json()` sits relative to the API router.
- Compare the status-only PUT and PATCH. Show the successful title correction and the fresh read after the failed edit. Give Cyra an answer in one sentence.
- Put the GET before deletion beside the GET after it. Include both DELETE statuses and the final count.

Review and commit the router, server and `COURIER.md`. Keep `.env`, connection strings and local error traces out of the commit.

### Try the same edit from Kofu

What would a client have to remember to send the second save to the right place?

![](trace:courierSave)

Start the guild server again. Find **Follow a second save** in [Models and collections](https://kofu.codecomeup.com/docs/models/). Watch which address the model uses after the first reply. Use a fresh practice card for this run. The example deletes it when it finishes.

![](checkpoint:reader)

## Side quests

In [Project templates](/docs/basics/project-templates/), find the starter that already has resource routes and the one where you added them yourself. Compare the paths of their first health checks. Which command would test a generated project over HTTP?

In [Modules](/docs/basics/modules/), follow a shared value across two files. Try renaming the local `quests` import in `server.mamba` to `courier` and change its mount to match. Predict whether the public URL changes. Check with a GET and restore the original name.

Read [MambaScript Cafe](/examples/mambascript-cafe/). A coffee costs three dollars when it lands in your cart. The menu changes to four dollars. You add a second cup. Sketch the JSON you’d want back so the screen can show the price you actually owe. Which field would tell you both cups belong to one line?

Sketch how you’d ask for a hero’s name and their quest title with a resource URL, a GraphQL query or a gRPC method. Then draw a second hero record with a home town. If the quest kept only a reference to the hero, what would you have to look up to show the town? Compare the two documents with two tables joined by a hero ID.

## Before next session

Cyra can go home, but who was allowed to mark her quest done? Look for a place where the courier proved its identity. In [Seals and Signets](/learn/4-9-seals-and-signets/) you’ll register a fictional user, log in and send a bearer token to a protected route. Before then, find the two jobs called `hash` and `compare` in the [bcryptjs examples](https://www.npmjs.com/package/bcryptjs) and `sign` and `verify` in [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken#usage). Stop your server with Ctrl-C and keep the project and practice database.
