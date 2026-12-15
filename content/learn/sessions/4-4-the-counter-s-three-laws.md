---
title: The Counter's Three Laws
subtitle: REST, MVC, and JSON
hook: "The clerk says 201 Created. The next recruit sees an empty board. Can you prove where the quest went?"
read: 50
artifact: "RESOURCE.md, a six-route quest map with real replies from a working list, create and item lookup"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/basics/objects/
say:
  - "The method tells us what to do with the resource at this address."
  - "The model keeps the quest. The controller chooses the outcome. The view prepares the reply."
  - "Follow the Location from a 201 response to check what the next visitor can read."
---

## The hook

A bell goes missing just before the guild meeting. You file a quest at the counter. The clerk hands you a receipt marked **201 Created**. A minute later a recruit asks what work is available. The board is empty.

Try it on the server you built in [The Listening Door](/learn/4-3-the-listening-door/). Open two Bash terminals in `~/projects/guild-door`. Start `npm start` in A. Use B for the two visitors. If you chose another port, substitute it for `3000` throughout the guild exercise.

```bash
curl -i -H 'Content-Type: application/json' \
  -d '{"title":"Ring the bell"}' http://localhost:3000/quests
curl -i http://localhost:3000/quests
```

Read both bodies. Which line of `server.mamba` would you have to point to if the recruit asked where the clerk put the quest?

Last session the POST handler checked the title and sent it straight back. The GET handler always sent `[]`. Both handlers did exactly what you asked of them. Today you’ll make them agree about what happened. Your test of a successful create will require a second visitor who knows only the address on the receipt.

## The idea

Give the clerk three rules. **Name the thing** so a visitor can find it again. **Report the outcome** so the visitor can choose the next move. **Send a readable copy** so a visitor’s program can use the answer, even if the title contains quotation marks.

### The map, before any new code

A **resource** is something you can address. The whole board is a resource at `/quests`. One card on that board is a resource too. Suppose its address is `/quests/1`. Which address do you have before the clerk assigns a number?

You have the board’s address. You can **GET** the board to see what’s there or **POST** a title to it to ask for a new card. After the clerk assigns the number, you can **GET** just that card. Express uses `/quests/:id` as a pattern to match many addresses. A client sends `/quests/1` and the handler reads `req.params.id` as the string `'1'`.

This is one idea from **REST**, or Representational State Transfer. We give resources addresses and use standard HTTP methods to work with them. Choosing plural nouns is our naming convention. HTTP gives the methods meaning. A tidy set of paths alone tells you little about the other constraints of REST.

Start `RESOURCE.md` in `guild-door`. Cover the last two columns with your hand. For each operation, decide whether the client already has a card number. Then choose the path and predict the reply.

| Operation | Method and path | Success | Work behind the counter |
|---|---|---|---|
| List | `GET /quests` | 200, array | The model copies the cards. The controller applies the requested filter. |
| Create | `POST /quests` | 201, new card | The controller checks the title. The model assigns an id and opens the quest. |
| Read one | `GET /quests/:id` | 200, one card | The model searches. The controller checks for a miss. |
| Replace | `PUT /quests/:id` | 200, revised card | The model replaces the complete set of editable fields. |
| Change | `PATCH /quests/:id` | 200, revised card | The model applies just the requested changes. |
| Remove | `DELETE /quests/:id` | 200, removed card | The model removes the card and returns a copy. |

Mark the first three rows **building today** and the rest **planned**. For each row, the controller picks the HTTP status and the view sends the result as JSON. A different API could answer a successful delete with `204` and an empty body. Writing down our choice lets someone build a client that knows whether to expect a card.

<span id="verbs-that-do-not-belong-in-the-path"></span>

### What if a request runs twice?

Imagine a tool that visits every link on the board to make a preview. It may issue a GET without a person clicking anything. What would happen if `GET /deleteQuest?id=1` removed a card? A preview could wipe out work. GET is **safe** in HTTP terms. The visitor requests a read. Your server can still log the visit.

Now imagine you delete a card but lose the reply. A second DELETE might get a 404. After either one or two requests, the card is gone. That property of the **intended effect** is called **idempotence**. The two status codes can differ. Replacing an existing card with the same complete set of fields twice has that property too.

Sending the same POST twice to our counter produces two cards. If the connection drops, a client cannot tell from the lost reply whether the first card exists. Keep that problem in mind when you test a repeated title. See [HTTP method properties](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2) for the distinction.

To mark a quest done while preserving its title, our map proposes a [PATCH](https://www.rfc-editor.org/rfc/rfc5789.html#section-2) carrying `{"status":"done"}`. A PUT on this map would require both the title and the status. The identity stays in the path.

![](diagram:session-4-4/fig1-model)

### What the controller is allowed to know

Trace the bell quest through **model, view and controller**, often shortened to **MVC**. Assign each of these three jobs to a place you can inspect.

1. The **controller** handles the visitor. It checks the title in `req.body`. If the title is blank, it can already choose 400 and stop. Otherwise it asks the model to create a quest.
2. The **model** keeps the board. Give it a clean title and it can assign a number, choose an initial status, save the quest and return a copy. It can do all of that while Express is stopped.
3. The **view** prepares the reply. Here a small `sendJson` function sends the controller’s chosen status and a JSON representation of the copy. Later a view might turn the same title into the heading on a page.

The word *status* appears twice. On a card, `status` is the state of the work, such as `open`. On an HTTP response, the status is the outcome of this one request. When a recruit reads the card tomorrow, its work can still be open while the HTTP status changes from 201 for creation to 200 for reading.

A [201 response to POST](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.3) can include a `Location` header identifying the new resource. Our controller will put `/quests/1` there. A client can follow that address even if it has no idea how we number cards.

<span id="representation-and-the-traps-inside-jsonstringify"></span>

### What happens to the quotation marks?

The clerk writes `Fetch the "banner"` on a card. A **representation** is one way of sending the contents of that card. JSON is a text format. It uses double quotes to mark the ends of a string. A quote inside the title needs a way to say “I belong to the title.”

Save this as `quotes.mamba`. Stop the old server with Ctrl-C and run `npx mamba --strict quotes.mamba`. Before you look at the output, guess whether the recruit will see any backslashes.

```mamba
title = 'Fetch the "banner"'
card = {title, note: missing, owner: nothing}
wire = JSON.stringify card
present wire
received = JSON.parse wire
present received.title
present received has 'note', received has 'owner'
```

```text
{"title":"Fetch the \"banner\"","owner":null}
Fetch the "banner"
false true
```

**Serialization** turns the object into text. Each `\"` protects a quote inside the string. **Parsing** reads that text back into a value. The backslashes have done their job by the time the recruit sees the title. The `note` field disappeared because [JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) omits object properties whose value is `missing`. The `owner` key survived with `null` because we used `nothing`.

Express’s [res.json](https://expressjs.com/en/5x/api/response/#res.json) handles serialization and supplies the `application/json` content type for these replies. Pass it the object. If you pass it the already serialized `wire`, the receiver gets a string after one parse and still has to parse again to get a card.

## The demonstration

<span id="mvc-when-there-is-still-no-database"></span>

### Put the board somewhere both visitors can reach

Save `quests-model.mamba` beside `server.mamba` in the same CommonJS project. Keep the array outside every function. Trace the first call to `createQuest` with your finger. At what point does `nextId` become 2? Which number does the card keep?

```mamba
quests = []
nextId = 1

copyQuest = (quest) ->
  id: quest.id
  title: quest.title
  status: quest.status

createQuest = (title :: String) ->
  quest =
    id: String nextId
    title: title
    status: 'open'
  nextId += 1
  quests.push quest
  copyQuest quest

listQuests = ->
  _.map quests, copyQuest

findQuest = (id :: String) ->
  matches = (quest) -> quest.id is id
  found = _.find quests, matches
  if found then copyQuest found otherwise nothing

share {createQuest, listQuests, findQuest}
```

The card keeps `'1'`. Converting the counter to a string lets the lookup compare it directly with the text from `req.params.id`. Each call to `listQuests` maps the stored cards to a fresh array of copies. The search returns a copy of one match or `nothing`. Only three functions leave this module through `share`.

Test that boundary before touching the router. Save `model-test.mamba` beside the model and run `npx mamba --strict model-test.mamba`. Predict what changing a returned title and popping a card off a returned list will do to the next lookup.

```mamba
grab {createQuest, listQuests, findQuest} from './quests-model.mamba'

ticket = createQuest 'Ring the bell'
ticket.title = 'Changed'
present ticket.title, findQuest('1').title
page = listQuests()
page.pop()
present page.length, listQuests().length
present findQuest('2') is nothing
```

Expect `Changed Ring the bell`, then `0 1`, then `true`. If both titles changed, the caller had a reference to the stored card. If both lengths fell to zero, the caller had the board itself. Copying just the array would solve only the second problem. Our three fields hold strings, so copying those fields is enough.

When that program finishes, the test board disappears. The server will load the same file in a new process and start at 1. This gives you a clean board without a special reset route.

### Give the counter three handlers

Save `quests-router.mamba`. Find the three registrations at the bottom first. Now follow the name `create` back to its definition. Look for the earliest line that can change the board.

```mamba
grab express from 'express'
grab * as model from './quests-model.mamba'

quests = express.Router()

sendJson = (res, code :: Number, value) ->
  res.status(code).json value

list = (req, res) ->
  rows = model.listQuests()
  status = req.query.status
  if status exists
    matches = (quest) -> quest.status is status
    rows = _.filter rows, matches
  sendJson res, 200, rows

create = (req, res) ->
  raw = req.body?.title
  title = if typeof raw is 'string' then raw.trim() otherwise ''
  unless title
    sendJson res, 400, {message: 'title required'}
    return
  quest = model.createQuest title
  res.location "/quests/#{quest.id}"
  sendJson res, 201, quest

read = (req, res) ->
  quest = model.findQuest req.params.id
  unless quest
    sendJson res, 404, {message: 'quest not found'}
    return
  sendJson res, 200, quest

quests.get '/', list
quests.post '/', create
quests.get '/:id', read

share quests
```

The write happens in `model.createQuest`. The controller reaches it only after checking the title. The `?.` in `req.body?.title` lets the property read yield `missing` when there’s no parsed body. The type check keeps a number away from `trim()`. The early return ends the blank-title case after the 400 reply. Only the trimmed title crosses into the model.

Read the list handler with `/quests?status=done` in mind. Express still matches `/` inside this router. The query supplies `req.query.status`, so `_.filter` keeps only cards whose work status matches. With no query, the handler sends the entire list. With no matches it sends an empty array. In neither case has a card been removed.

In `server.mamba`, add `grab quests from './quests-router.mamba'` just below the Express import. Delete the old block starting at `quests = express.Router()` through the last inline quest handler. **Keep** the existing `app.use '/quests', quests` line exactly once. It should still come after `app.use express.json()`. Leave the logger, your home page, `/health`, `/ping`, `/boom`, both final handlers and the listener in place.

The two imports have different shapes. The model offers several named functions. The router collects them under `model`. The router itself shares one main value, so the server can choose the local name `quests`. If two cards ever get number 1 in a single run, check whether you put the counter inside the create function.

### Follow the receipt

Start `npm start` in A. Run these commands one at a time in B. Bash keeps the backslashes inside the single quotes, so the server receives valid JSON.

```bash
base=http://localhost:3000
curl -i "$base/quests"
curl -i -H 'Content-Type: application/json' \
  -d '{"title":"  Fetch the \"banner\"  ","status":"done","id":"99"}' \
  "$base/quests"
```

On the first request, expect 200 and `[]`. Here are the lines to find in the second reply.

```text
HTTP/1.1 201 Created
Location: /quests/1
Content-Type: application/json; charset=utf-8

{"id":"1","title":"Fetch the \"banner\"","status":"open"}
```

![](trace:questLife)

The visitor tried to assign number 99 and declare the work done. Find the line in the controller that makes both suggestions ineffective. Now use the actual Location from your reply in the first command. Keep A running between requests.

```bash
curl -i "$base/quests/1"
curl -i "$base/quests?status=done"
curl -i "$base/quests?status=open"
curl -i "$base/quests"
```

Expect four 200 replies. The item is an object. The second response contains `[]`. The last two contain arrays with one open card each. If you had tested only the open filter, a handler that ignored the filter altogether would have passed. That empty result earns its place in your notes.

Open the item address in a browser. Look at the two quotation marks around `banner`. What had to travel with each one so a JSON reader could tell where the title ended?

![](checkpoint:quest)

### Try the contract without a server

Predict the four lines the loop prints. Each one describes an operation that can change the board. This small practice board supports only adding and reading, so it can number cards by length. The real model keeps its own counter so a future deletion won’t let it reuse the number of a surviving card.

```mamba run=checkpoint-4-4
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

struct Route
  method :: String
  path :: String
  status :: Number

routes :: Route[] = [
  {method: 'GET', path: '/quests', status: 200}
  {method: 'POST', path: '/quests', status: 201}
  {method: 'GET', path: '/quests/:id', status: 200}
  {method: 'PUT', path: '/quests/:id', status: 200}
  {method: 'PATCH', path: '/quests/:id', status: 200}
  {method: 'DELETE', path: '/quests/:id', status: 200}
]

printWrite = (route :: Route) ->
  present route.method, route.path, route.status

printWrite route forEvery route in routes when route.method isnt 'GET'

board = []
create = (raw) ->
  title = if typeof raw is 'string' then raw.trim() otherwise ''
  return {status: 400} unless title
  quest = {id: String(board.length + 1), title, status: 'open'}
  board.push quest
  status: routes[1].status
  location: "/quests/#{quest.id}"
  body: JSON.stringify quest

read = (path :: String) ->
  matches = (quest) -> "/quests/#{quest.id}" is path
  found = _.find board, matches
  return {status: 404} unless found
  {status: routes[2].status, body: JSON.stringify found}

check create('   ').status is 400 and board.length is 0, 'blank title leaves the board empty'
check read('/quests/1').status is 404, 'no first card yet'
receipt = create '  Fetch the "banner"  '
check receipt.status is 201, 'create announces a new card'
copy = read receipt.location
check copy.status is 200, 'a second visitor can read it'
quest = JSON.parse copy.body
check quest.title is 'Fetch the "banner"', 'the quote survives'
check quest.status is 'open', 'work remains open after a successful read'
again = create quest.title
check again.location isnt receipt.location, 'two submissions get distinct addresses'
present 'ok: checkpoint-4-4'
```

![](checkpoint:checkpoint-4-4)

Change the create row to 200. Which check fails first? Restore 201, then remove `board.push quest`. This time the receipt still looks good. The failure should sound like the recruit from the opening scene. Restore the line. These checks exercise the ideas in isolation. Keep your real responses for evidence about Express.

## Where it breaks

![](diagram:session-4-4/fig2-diagnosis)

### Verb in the path

A teammate sends `POST /getQuests` and receives 404. Someone else sends `GET /quests/2` before the second card exists and also receives 404. Did both requests reach the model?

```bash
curl -i -X POST "$base/getQuests"
curl -i "$base/quests/2"
```

Look at the messages. `No such path` comes from the final fallback in `server.mamba`. `quest not found` comes from `read` after a lookup. For the first visitor, check the method and path together against the map. For the second, check which id the server actually issued. Naming a path `/getQuests` is legal, but our board offers a list at `GET /quests`.

### Wrong status

A visitor claims to have created card 2. Run these with only the first card stored. Guess which request stops before the controller.

```bash
curl -i -H 'Content-Type: application/json' -d '{"title":"   "}' "$base/quests"
curl -i -H 'Content-Type: application/json' -d '{"title":}' "$base/quests"
curl -i "$base/quests"
```

Both attempts earn a 400. The first is valid JSON and reaches the title guard. The second is malformed JSON and reaches the shared error handler through `express.json()`. Expect `title required` and `Request error` respectively. The final list should contain exactly the original card.

If a valid create gives you a new card and `200 OK`, follow the number from the controller to `sendJson`. Express won’t infer 201 from a POST. If the request stalls, make sure you actually send the body. Setting `res.status(201)` and `res.location(...)` alone leaves the visitor waiting.

### JSON as a string

Try a failure that hides behind 200. Stop A. Insert this temporary route in `server.mamba` just before the quests mount. Restart A.

```mamba
broken = (req, res) ->
  title = 'Fetch the "banner"'
  res.send '{"title":"' + title + '"}'

app.get '/broken', broken
```

Save `inspect-reply.mamba` in `guild-door` and run `npx mamba --strict inspect-reply.mamba` in B. Keep `client.mamba` from the earlier lesson intact.

```mamba
inspectReply = ->
  response = waitForIt fetch 'http://localhost:3000/broken'
  body = waitForIt response.text()
  present response.status, response.headers.get 'content-type'
  present body
  attempt
    parsed = JSON.parse body
    present parsed.title
  onFail error
    present error.name

waitForIt inspectReply()
```

The program reads the body once as text so it can display the exact characters before trying to parse them. You’ll see `200`, a `text/html` content type and `{"title":"Fetch the "banner""}`. The quote before `banner` closes the string too soon. Expect `SyntaxError`.

Replace the entire `res.send` line with `res.json {title}` at the same indentation. Restart A and rerun the inspector. You should now see `application/json`, escaped quotes in the response text and ordinary quotes in the final title. Which two independent problems did that one edit solve? Remove the temporary handler and its registration, then restart A with a clean board.

## Your turn

Take the role of a second client. Keep the server running throughout this round. Record what you expect **before** each request and what would disprove it.

1. Create a quest of your own with a quoted word. Follow the Location header. Check both the HTTP status and the work status, and compare the title with what you typed.
2. Submit a numeric title. Show that the next GET of the list still has one entry. Then send the first valid request again, exactly as written. Which field now distinguishes the two cards?
3. Ask for completed work, then for all work. If both replies are identical, check the value you read from `req.query`. Explain why a successful search can show zero cards on a board that has two.
4. On paper, propose a change that closes just the second quest while keeping its title. Write the complete method, path and proposed body. Which fields would a full replacement require instead? Label these rows planned.
5. Stop and restart A. Read the first address again, then read the board. Save both responses. Stop A before you start the next project.

<span id="cookout-build-one-resource-contract-several-models"></span>

### Cookout build with two resources

Compare the guild with an API that serves both posts and categories. If npm reports `ETARGET` for the 2.0.3 starter, check [Project templates](/docs/basics/project-templates/) for availability. Finish the guild quest now and come back to this comparison when the starter is available. Use a separate folder beside `guild-door`. Start from `~/projects` in A with a fresh project name. Leave `MONGO_URI` unset so the generated starter uses its in-memory store.

```bash
cd ~/projects
npx @codecomeup/create-mamba-app@2.0.3 --template api --yes --resources posts,categories api-lab
cd api-lab
npm run check
npm test -- --runInBand
npm start
```

In B, open `~/projects/api-lab`. Find `/posts` in `controllers/router.mamba`. Follow `postRouter` into `controllers/postRouter.mamba` and then `resourceRouter` in `controllers/resources.mamba`. A **factory** is a function that builds something for a caller. Here the model and options tell the factory what kind of record to use. The next call supplies guards, functions that check who may proceed.

Find the list handler. Trace the page size, offset, sort and `populate` call that fills in the owner details. For create, find the bearer guard, the editable fields in `writable` and the callback that stamps the caller as owner. What changes if you follow `categoryRouter` instead? Look in the model files for the required field.

Save `visit.mamba` in `api-lab`. This local visitor registers a fictional account with a random password. The registration reply supplies a token, a value the starter accepts as proof of login. The visitor keeps it in memory and sends it on writes. It prints only the route, status and selected results. Predict which attempt will fail.

```mamba
base = 'http://localhost:3000'

post = (path :: String, data, token = '') ->
  headers = {'Content-Type': 'application/json'}
  if token
    headers.Authorization = "Bearer #{token}"
  response = waitForIt fetch base + path, {
    method: 'POST'
    headers: headers
    body: JSON.stringify data
  }
  present path, response.status
  waitForIt response.json()

read = (path :: String) ->
  response = waitForIt fetch base + path
  value = waitForIt response.json()
  present path, response.status, value.name orElse value.length

visit = ->
  user = waitForIt post '/register', {
    username: 'finch'
    email: 'finch@example.org'
    password: crypto.randomUUID()
  }
  category = waitForIt post '/categories/create', {name: 'News'}, user.token
  article = waitForIt post '/posts/create', {name: 'Bell found'}, user.token
  waitForIt read "/categories/read/#{category._id}"
  waitForIt read "/posts/read/#{article._id}"
  waitForIt read '/posts/list'
  waitForIt post '/posts/create', {title: 'Wrong field'}, user.token
  waitForIt read '/posts/list'

waitForIt visit()
```

Run `npx mamba --strict visit.mamba` once against a fresh starter on port 3000. Expect three 201s, then both names on successful reads. The post count should be one before and after the 400. The rejected request uses the guild’s `title` where this starter needs `name`. Restart the starter before repeating the whole visit so the temporary account disappears.

Make a two-column comparison in `COOKOUT-MAP.md` in `api-lab`. Pair the guild list with `GET /posts/list`, item read with `GET /posts/read/:id` and create with `POST /posts/create`. For each, include the required login, input and actual status. Add the category paths and the failed write. Compare the planned guild replacement with `PUT /posts/update/:id` in the generated source. Does that handler require a complete replacement? The method alone cannot prove the implementation honors your expectations.

Stop the starter. Keep its generated `.env` private. Return both terminals to `~/projects/guild-door` for the quest.

## The quest

![](diagram:session-4-4/fig3-evidence)

Finish `RESOURCE.md` so another recruit can test your work without reading the implementation. Put the six operations, paths, success codes and responsibilities in one table. Mark the three routes you actually exercised. Under it, include short excerpts from your own replies.

- Show the POST and GET on the same collection path. Include the 201, Location and the result of following that address.
- Put an empty filtered list beside a missing item. Explain why one visitor receives 200 and the other receives 404.
- Show the content type for a successful read and both kinds of 400. Include the list count after the failed writes.
- Point to the lines where storage, the HTTP decision and serialization happen. Which file could you test with Express stopped? Where would you expect a database schema to belong later?

Keep the restart observation for next time. Commit `RESOURCE.md`, `quests-model.mamba`, `quests-router.mamba` and the updated `server.mamba` with the temporary route removed. Keep `model-test.mamba` if you want a quick way to repeat the copy experiment.

### Read your quest from Kofu

Start the guild server again in A. In a separate Kofu project, use **Save a quest and read it back** in [Models and collections](https://kofu.codecomeup.com/docs/models/). Leave the Kofu web server off. This client runs in your terminal and visits the same Express routes as curl.

Stop at `quest.set`. You’re holding two versions of the title now. Which version will you see after `quest.fetch()`? Predict the last line before you run the file.

![](checkpoint:reload)

![](trace:questDraft)

Look in A for the POST and the GET. Did you see a request for the local edit? Stop the guild server when you finish.

## Side quests

Use [Modules](/docs/basics/modules/) to explain why the router grabs a group of functions while the server grabs a single value. Use [Objects](/docs/basics/objects/) to predict what happens if a quest gains a nested `reward` object and a caller changes `reward.coins` on a shallow copy.

Try the same “read one quest” request as a design question for GraphQL or gRPC. Where would a caller specify the desired operation and id? Back at the counter, draw arrows between the controller, model and view. The controller acts as a **mediator** here. Which two parts can work without calling each other directly?

## Before next session

Leave both servers stopped. Bring the result of reading the board after the restart to [The Vault](/learn/4-5-the-vault/). You proved one visitor can see another visitor’s quest while the server runs. How could the next shift find the same card after every process that saw it has ended?

Read the opening of the [MongoDB introduction](https://www.mongodb.com/docs/manual/introduction/), then skim [documents](https://www.mongodb.com/docs/manual/core/document/) and [databases and collections](https://www.mongodb.com/docs/manual/core/databases-and-collections/). Pick one card and its board. Decide which would correspond to a document and which to a collection.
