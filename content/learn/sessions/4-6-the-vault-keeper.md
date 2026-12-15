---
title: The Vault Keeper
subtitle: Mongoose and ODMs
hook: "Ada has finished her quest. Can she claim another one? Try it before you change the rule on the vault door."
read: 55
artifact: "A Mongoose quest model, five JSON routes and a record of which rules the app checks and which rule MongoDB enforces."
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/basics/waitforit/
say:
  - "The schema describes a quest. The model gives our server a way to save and find quests."
  - "A blank title fails validation. A second quest for Ada reaches MongoDB and hits the unique index."
  - "A bad address, an empty shelf and a broken connection deserve three different answers."
---

## The hook

Ada walks up to the guild counter with a bell in one hand and a receipt in the other. You find her quest, mark it done and thank her. She points at the next card on the board.

“Great. I’ll take the one about the missing key.”

Your server is about to turn her down.

Look back at the rule you wrote in `VAULT.md`. Does it say a hero can have one **open** quest? Or does it say a hero’s name can appear on only one card in the whole collection? Draw two cards for Ada. Give one the status `done` and the other `open`. Cover everything except her name. Can you tell which card she finished?

Today we’ll build the second rule. By the end you’ll have tried that conversation at a real server, stopped it, started it again and checked what the vault kept. Bring the two cards back out when you write up the result. The guild may want to change its policy.

## The idea

In [The Counter’s Three Laws](/learn/4-4-the-counter-s-three-laws/) you could ask for a quest by number. In [The Vault](/learn/4-5-the-vault/) you could keep one after the server stopped. Today a visitor gets both abilities at the same address.

Think about three questions you can ask before handing out a receipt.

| Question | Who can answer it? | Try this |
|---|---|---|
| Did the visitor give me text for the title? | The route, looking at the incoming JSON | Send a number |
| Is anything left after trimming the title? | Mongoose, checking the document in Node | Send three ordinary spaces |
| Has someone already saved a quest for Ada? | MongoDB, checking its unique index as it writes | Send a different title with the same hero |

A **document** is one stored record. A **collection** holds documents. The driver in your last program could send a new document directly to MongoDB. That little experiment left a record without a title. We’d like every writer in this app to have one place to look for the rules.

Mongoose is an **object-document mapper**, often shortened to **ODM**. It runs in the same Node process as Express. You work with objects in your handlers. Mongoose uses the MongoDB driver to read and write documents. The independent driver program you’ll use to inspect the results can still see them.

A **schema** is your description of the fields and rules. A **model** connects that description to a collection and supplies operations like `create` and `find`. A document you get back from the model can do things too. You can change its title and call `waitForIt quest.save()`.

![](diagram:session-4-6/fig1-model)

Imagine two clerks with the same empty board on their screens. Each checks for Ada and finds nobody. Each approves a different application. What’s left to prevent a double booking? Both writes have to go through the same database. That’s where we’ll put the rule that depends on the other cards.

### The schema you translate from the vault note

Start with two Bash terminals, A and B, in `~/projects/guild-door`. Use the CommonJS project from 4.4 with Express 5, the driver from 4.5 and a running local MongoDB. Stop the old Express server with Ctrl-C. Leave MongoDB running. Install Mongoose in A.

```bash
npm install mongoose
```

Make a clean separation between the two experiments. Keep `vault-step.mamba` pointing at `guild`. Its Ada record and the index you built there stay where they are. For this app use a **separate local practice database** named `guild_keeper`. If that name already belongs to unrelated work, choose a fresh name and keep it through 4.9. Use fictional data.

Check that `.env` has a line of its own in `.gitignore`. Keep any existing `PORT` in `.env`, and add or update this one entry in that file. The last part of the address picks the database.

```text
MONGODB_URI=mongodb://127.0.0.1:27017/guild_keeper
```

Run `unset MONGODB_URI` in **both** terminals. An old exported value would take precedence over the file. Check `git status --short`. Keep the settings file out of your commit. In A and B the first import of `dotenv/config` will read that file when you launch a program that uses it.

Read this as a change to the rule in the vault note. Quests can wait on the board without a hero. If a quest has a hero, that name belongs to this quest for as long as the card remains. Record the change in your notes.

Create `quest-model.mamba` next to `server.mamba`. Watch the singular **quest**. We’ll retire the old plural `quests-model.mamba` from the server by changing the router import. You can keep that earlier file beside `model-test.mamba` to run the array experiment again.

```mamba
grab mongoose from 'mongoose'

questSchema = make mongoose.Schema {
  title: {
    type: String
    trim: yes
    required: yes
  }
  status: {
    type: String
    required: yes
    enum: ['open', 'done', 'failed']
    default: 'open'
  }
  hero: {
    type: String
    trim: yes
    unique: yes
    sparse: yes
  }
}

share mongoose.model 'Quest', questSchema
```

Read each indented group as a set of instructions for one field. Mongoose calls that field a **path**. When an error names the path `title`, you know where to look.

- `trim` takes whitespace off the ends. Try it on `'  Ring the bell  '` and on `'   '` in your head. The second one becomes the empty string. `required` rejects an empty string on this path.
- `enum` gives the complete list of acceptable status values. The default fills in `open` when the incoming value is missing. An empty string is a supplied value. It gets checked against the list. A title is always required, and a quest with no supplied status gets a valid one before the required check.
- `unique` asks MongoDB for an index on `hero`. The [sparse index](https://www.mongodb.com/docs/manual/core/index-sparse/) skips documents that omit that field. A stored `null` or an empty string still occupies a place in the index. Our route will leave a blank name off the card. In this collection `Ada` and `ada` count as different names. We’ll trim spaces and keep the spelling.

The last line builds the `Quest` model. Under Mongoose’s usual naming rules it works with the collection `quests`. Both the server and the router will import that same model. Define it once. If you build a second schema under the same model name on the same connection, Mongoose can raise `OverwriteModelError`.

You’ve written a shape before with [structs and types](/docs/basics/structs-and-types/). A `struct` can help the compiler check a call in your source. A visitor can send a request tomorrow, long after compilation. The route and the schema get to check those actual values. The database sees the final write, including writes made by programs that never loaded our schema.

### Create, find, and the difference between null and a throw

Replace the contents of `quests-router.mamba` with this first block. You’ll append one more block in a moment. Find `fieldsFor` and `cardFor`. Draw one arrow going into the vault and one coming out. Which function belongs on which arrow?

```mamba
grab express from 'express'
grab Quest from './quest-model.mamba'

quests = express.Router()

fieldsFor = (body) ->
  fields = {}
  forEvery key in ['title', 'status', 'hero']
    value = body?[key]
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

create = (req, res) ->
  input = fieldsFor req.body
  unless input
    return res.status(400).json message: 'use text for quest fields'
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

Follow a visitor who sends `{"title":"  Ring the bell  ","hero":" Ada ","id":"1"}`. The loop looks only for the three names in its list. The visitor doesn’t get to pick the identifier. `body?[key]` safely reads the current field even when Express has no parsed body. A missing value lets the loop go on to the next name. A supplied number, object or `null` ends the whole function with `nothing`, and the route sends 400.

Blank hero names get a different treatment. The guard tests the trimmed name and skips a blank one. For a real name we pass the string on to the schema, where the trim rule stores `Ada`. The loop deliberately passes a blank **title** through too. This lets you see the schema reject it. If every field is missing, `fieldsFor` returns `{}`. That object counts as true in a condition. Can you predict which check will catch it?

`Quest.create` builds a document and saves it. Mongoose runs [validation](https://mongoosejs.com/docs/validation.html) before the save reaches the collection. A failed check rejects the promise with a `ValidationError`. A successful save gives us a document with an `_id`. We wait for that before setting the Location header and sending 201.

The arrow back out goes through `cardFor`. The old visitor understands an `id` string, so we keep that name. The stored `_id` is an ObjectId. `String quest._id` gives us its 24 hexadecimal characters. A visitor can use that string in a URL without knowing how it was stored. The response has only the fields on our list. When `hero` is missing, JSON leaves it out. The database can also have a version field called `__v` that never appears on the visitor’s card.

`req.baseUrl` gives the path where Express mounted the router, currently `/quests`. We use it so the Location header still points to this router if we move it later.

Now try a search for work that’s done. `req.query.status` comes from `?status=done`. If a visitor supplies two status values, the handler asks for one. With no status the filter is `{}` and every quest matches. `_.map` calls `cardFor` once per result. What does it produce when the search succeeds but finds no work?

| After the wait | What happened | Reply |
|---|---|---|
| `Quest.find` gives `[]` | Nothing matched the list filter | 200 and an empty array |
| `Quest.findById` gives a document | One card matched | 200 and that card |
| `Quest.findById` gives `nothing` | MongoDB looked for that id and found no card | 404 |
| The wait raises a `CastError` for `_id` | Mongoose couldn’t turn the address into an ObjectId | 400 |

The JavaScript value `null` is `nothing` in MambaScript. It can reach `sendOne`. A throw leaves the handler at the wait, so the next line never calls `sendOne`. Keep this distinction in mind when we wire the error handler. Delete shares the same helper because a successful deletion gives you the card it just removed. You can show that card once and still get a 404 on the next read.

### Updates that keep the fields and the rules

Ada wants to change one word, from `open` to `done`. Make a list of all the things she should be able to leave out of that request. Then append this block to the bottom of `quests-router.mamba`.

```mamba
edit = (req, res) ->
  update = fieldsFor req.body
  unless update and Object.keys(update).length
    return res.status(400).json message: 'send a title, status or hero as text'
  options =
    runValidators: yes
    returnDocument: 'after'
  quest = waitForIt Quest.findByIdAndUpdate req.params.id, update, options
  sendOne res, quest

quests.get '/', list
quests.post '/', create
quests.get '/:id', read
quests.patch '/:id', edit
quests.delete '/:id', remove

share quests
```

The first check rejects an invalid field type or an empty edit. A blank hero is ignored here too. On an existing quest that means **keep the current hero**. There’s no unassign operation in this little app. A blank title does reach the model, where the required check can reject it.

For these plain field names, Mongoose treats the edit like MongoDB’s `$set`. Only the supplied paths change. Two options decide what happens around that write.

1. `runValidators: yes` checks the values being set. Without it a query update can save `nope` even though a normal `save()` would refuse it. [Update validators](https://mongoosejs.com/docs/validation.html#update-validators) check the affected paths for supported operations. A status-only edit leaves a required title alone. It also won’t repair a title that some earlier program left out. Explicitly removing a required title with `$unset` would fail with validators enabled.
2. `returnDocument: 'after'` asks for the card after the change. By default you get the old card back. If you see `new: yes` in an older example, that’s the earlier spelling of this choice. The [Mongoose update guide](https://mongoosejs.com/docs/tutorials/findoneandupdate.html) uses `returnDocument`.

You could also fetch the document, assign a new status and call `waitForIt quest.save()`. That gives you the normal document save checks and two trips. This route sends one update. A third operation, `findOneAndReplace`, takes a replacement document. We’ll see what happens when a complete replacement gets only the contents of a small edit form.

### What a query is, when you forget waitForIt

Take the `list` handler apart on paper. Stop after imagining `pending = Quest.find filter`. Could you read `pending[0].title` yet?

Mongoose has built a **query**, an object describing the work. It has a `.then` method, so it’s called a **thenable**. [waitForIt](/docs/basics/waitforit/) can use that method to run the query and give you its result. With the driver you built a cursor and called `.toArray()`. With this model you can write `rows = waitForIt Quest.find filter` directly. If you hand the query to `res.json` too early, serialization can fail and you still haven’t read the board.

Use the result as many times as you want. To search again, build another query. Trying to execute the very same query twice can raise “Query was already executed”. Calling `.exec()` on a fresh query runs it and gives you a promise. `Quest.create` already gives you a promise. The [queries guide](https://mongoosejs.com/docs/queries.html) explains why the same wait works for both.

One more word for later is [populate](https://mongoosejs.com/docs/populate.html). Imagine a future `postedBy` field that stores an ObjectId with a `ref` naming a registered user model. You could add `.populate('postedBy')` to the query before waiting. A matching user would take the place of that id in the result. A missing user could give you `nothing` there. The stored reference would still be an id. Our `hero` is plain text, so keep today’s queries as written.

### Errors you should cause once, on purpose

Open `server.mamba` from 4.4. Replace its imports with the following group.

```mamba
grab 'dotenv/config'
grab express from 'express'
grab mongoose from 'mongoose'
grab Quest from './quest-model.mamba'
grab quests from './quests-router.mamba'
```

Keep everything from `app = express()` through the ordinary 404 handler. Check the order of the three middleware registrations in that part of the file. You should see `app.use logRequest`, then `app.use express.json()`, then `app.use '/quests', quests`. Keep the greeting, health check, ping and deliberate failure route.

Replace everything from `handleError =` through the end of the file with this block. Remove the old listener as part of that edit.

```mamba
handleError = (err, req, res, next) ->
  return next err if res.headersSent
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

main = ->
  uri = process.env.MONGODB_URI
  unless uri
    panic make Error 'MONGODB_URI is missing'
  waitForIt mongoose.connect uri
  waitForIt Quest.init()
  app.listen port, 'localhost', (error) ->
    panic error if error exists
    present "listening on #{port}"

attempt
  waitForIt main()
onFail err
  complain err.message
  waitForIt mongoose.disconnect()
  process.exitCode = 1
```

A wait makes the surrounding route function asynchronous. Express 5 forwards a rejected route promise to the four-argument error handler. Keep the four parameters even though this one never reads `req`. Once a response has started we pass the error along. Otherwise each early return answers one predictable problem.

Put your finger on `Object.keys(err.errors)`. If the title fails validation, Mongoose files the problem under `title`. We can send the visitor that field name without sending the original input or the stack trace. A duplicate key comes back from MongoDB with the numeric code `11000`. Our one user-supplied unique key is `hero`. If you add another, inspect which key failed before blaming the hero.

The remaining lines still recognize a parser error from malformed JSON. That failure can happen before the router gets a turn. Keep the 500 fallback for unexpected trouble.

Read `main` from the bottom up. Before anyone can connect to Express, we wait for [Quest.init()](https://mongoosejs.com/docs/api/model.html#Model.init()). With the default automatic index settings in this lab, this wait gives the index time to finish building. Without it, the first requests could arrive before the database can enforce the rule. Before that wait comes the connection, once per server start. If the URI is missing, the connection fails or the index build rejects, startup ends before the listener opens.

## The demonstration

Start in A. When you see the listening message, leave that terminal alone so you can see each arrival.

```bash
npx mamba --strict server.mamba
```

In B save this as `keeper-check.mamba`. It uses the driver from 4.5 and the same address as the server. Its only job is to look. It never imports the model. Why is that useful when you want to prove that a default was actually written?

```mamba
grab 'dotenv/config'
grab {MongoClient} from 'mongodb'

client = make MongoClient process.env.MONGODB_URI
attempt
  waitForIt client.connect()
  database = client.db()
  quests = database.collection 'quests'
  present database.databaseName
  present waitForIt quests.indexes()
  present waitForIt quests.find({}).toArray()
regardless
  waitForIt client.close()
```

Still in B, set two Bash variables to save some typing. If A printed another port, use it here. Keep B open for all the following requests.

```bash
board=http://localhost:3000/quests
json='Content-Type: application/json'
npx mamba --strict keeper-check.mamba
curl -i "$board"
```

Find `guild_keeper`, the `_id` index and an index on `hero` marked both `unique: true` and `sparse: true`. On the first run the driver prints an empty array and the HTTP list gives 200 with `[]`. Write down the starting count. On a repeat, leave existing records alone. If Ada already appears, pick an unused hero and substitute that same name in every request below.

### Send two applications

In B, send the incomplete one first. Read the response body and check the collection before going any further.

```bash
curl -i -H "$json" -d '{"hero":"Ada"}' "$board"
npx mamba --strict keeper-check.mamba
```

Expect 400, `"fields":["title"]` and the same number of stored quests. Now give Ada a real job. Which fields will the keeper supply?

```bash
curl -i -H "$json" -d '{"title":"  Ring the bell  ","hero":"Ada"}' "$board"
```

Find 201, the Location header and one card. The id below is an example. Copy **your** id, without the quotation marks, from the response.

```json
{"id":"507f1f77bcf86cd799439011","title":"Ring the bell","status":"open","hero":"Ada"}
```

Run the first command, paste the characters at the prompt and press Enter. Then run the next two lines. Compare the id on the card to the characters inside `ObjectId(...)` in the stored document. Look for `open` in both places.

```bash
read -r -p 'Card id: ' card
curl -i "$board/$card"
npx mamba --strict keeper-check.mamba
```

Now stop **only A’s server** with Ctrl-C. Run `npx mamba --strict server.mamba` there again. Wait for the listening message. Leave B’s variables alone.

```bash
curl -i "$board/$card"
curl -i "$board/nope"
curl -i "$board/000000000000000000000000"
curl -i "$board?status=done"
```

The original address still works. The next two attempts give 400 and 404, assuming the all-zero id is absent. A fresh board ends with 200 and `[]`. If there was already completed work, check that Ada’s new id is absent from that list. What could the array server from 4.4 have answered after a restart?

![](trace:keeperPatch)

### Let Ada finish

Change one word and read the entire reply. Then try an impossible status. Predict what the last read will show.

```bash
curl -i -X PATCH -H "$json" -d '{"status":"done"}' "$board/$card"
curl -i -X PATCH -H "$json" -d '{"status":"nope"}' "$board/$card"
curl -i "$board/$card"
curl -i "$board?status=done"
```

Expect 200 with the original title, then 400 naming `status`. The final two reads should agree. Ada’s quest is still done. Notice the two meanings of status here. HTTP 400 describes the attempt. The word `done` describes the work.

Time for Ada to take that next job. Read your prediction from the opening before you try this.

```bash
curl -i -H "$json" -d '{"title":"Find the key","hero":"Ada"}' "$board"
npx mamba --strict keeper-check.mamba
```

Expect 409 and exactly one Ada. Both titles are good. Both statuses are legal. The index is still looking at the one uncovered field on your two cards. Changing `status` never took Ada’s name out of it. If the guild wants to let people keep a history of finished jobs, we’ll need a different rule. Leave the index and Ada’s quest intact for the next session.

![](trace:keeperChecks)

### Return a practice card

Create a separate quest without a hero. Read its response before continuing.

```bash
curl -i -H "$json" -d '{"title":"Spare bell"}' "$board"
```

Use the **new** id for `spare`. Run the prompt separately. Check that the read returns `Spare bell` without a hero and that its id differs from `$card`.

```bash
read -r -p 'Spare bell id: ' spare
curl -i "$board/$spare"
```

Only after checking the title, remove that practice card and look again.

```bash
curl -i -X DELETE "$board/$spare"
curl -i "$board/$spare"
curl -i "$board/$card"
```

The delete gives you the removed card with 200. The same address now gives 404. Ada’s address still gives 200.

### Try the rules without a database

This checkpoint uses a tiny list of named heroes. It invents numbers padded to 24 characters and imitates a few outcomes. The list only grows in this exercise. It has no real index. Read the final four checks first. Which object can lose its title without affecting Ada’s card?

```mamba run=checkpoint-4-6
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

struct Card
  id :: String
  title :: String
  status :: String
  hero :: String

allowed = ['open', 'done', 'failed']
board = []

reply = (err) ->
  return 400 if err.name is 'CastError' or err.name is 'ValidationError'
  return 409 if err.code is 11000
  500

create = (title :: String, hero :: String, status = 'open') ->
  unless title.trim() and status in allowed
    return reply {name: 'ValidationError'}
  forEvery card in board
    return reply {code: 11000} if card.hero is hero
  number = String(board.length + 1).padStart 24, '0'
  board.push {id: number, title: title.trim(), status: status, hero: hero}
  201

read = (id :: String) ->
  unless /^[a-fA-F0-9]{24}$/.test id
    return reply {name: 'CastError'}
  forEvery card in board
    return 200 if card.id is id
  404

edit = (card :: Card, status :: String, runValidators :: Boolean) ->
  if runValidators and status not in allowed
    return reply {name: 'ValidationError'}
  card.status = status
  200

check create('   ', 'Ada') is 400 and board.length is 0, 'blank title refused'
check create(' Ring the bell ', 'Ada') is 201, 'Ada claims the bell'
quest = board[0]
check quest.status is 'open', 'omitted status defaults to open'
check create('Find the key', 'Ada') is 409 and board.length is 1, 'one card for Ada'
check read('nope') is 400, 'bad id'
check read('000000000000000000000000') is 404, 'valid id with no match'
check read(quest.id) is 200, 'Ada can still read her card'
check edit(quest, 'done', yes) is 200 and quest.title is 'Ring the bell', 'patch keeps title'
check edit(quest, 'nope', yes) is 400 and quest.status is 'done', 'bad patch leaves done intact'
copy = {quest...}
edit copy, 'nope', no
check copy.status is 'nope', 'unchecked patch skips the enum'
copy = {status: 'done'}
check copy.title is missing, 'replacement loses the title'
present quest.hero, quest.title, quest.status
present 'ok: checkpoint-4-6'
```

![](checkpoint:checkpoint-4-6)

Try changing just the `yes` in the rejected edit to `no`. Which check stops the program? Restore it. Change the 409 branch to 400. Why does a different check fail this time? The program lets you rehearse the decisions. The driver output and the requests are your evidence about the real keeper.

## Where it breaks

![](diagram:session-4-6/fig2-diagnosis)

### Cast error

A visitor shows you a receipt from the old counter, `/quests/1`. The parameter is a string, just like the new ones. It doesn’t have the 24 hexadecimal characters needed for this ObjectId lookup. Mongoose calls the conversion a **cast**. Look for `CastError` and the path `_id`. Check the 400 branch before you touch the database.

A 404 with `quest not found` is different. Compare the id in the URL to the one in the receipt and check the database name in the driver output. A 404 with `No such path` came from the fallback. Check the method and the router mount. If you get 500, try `/health` and inspect the server terminal. A running Express process can answer a health check even when a database operation fails.

### Duplicate key

If the second application produces 500, check that you compared `err.code` to the **number** `11000`. A search for `ValidationError` won’t catch a database conflict. If the first one produces 409, see who was already on the board. Restarting the server gives that hero no new rights.

What if both were accepted? Compare the actual stored names, including capitalization. Check the database name, then look for the unique index with the driver. Did you start the right server? Did it wait for initialization? If the index build itself fails because old documents share a name, leave them alone. Choose a fresh practice database and verify the index there before repeating the experiment.

One more clue is a collision between two apparently unassigned cards. Inspect the field itself. A sparse index skips an absent key. Two stored empty strings still compare equal. Find the line that skips blank heroes before the model sees them.

### Update strips fields

If a PATCH shows the old status but a fresh read shows the new one, check `returnDocument`. If the bad status survives a fresh read, check `runValidators`. If the title vanished, look for a replacement. Three symptoms, three places to look.

See the last two failures yourself without weakening the live route. In B, save this as a temporary `keeper-compare.mamba` in the same project. Confirm the database name with the read-only check first. This program creates its own unassigned practice document, uses only the id it receives and removes that document in `regardless`. It takes no id from you.

```mamba
grab 'dotenv/config'
grab mongoose from 'mongoose'
grab Quest from './quest-model.mamba'

compare = ->
  scratch = waitForIt Quest.create title: 'Practice copy'
  id = scratch._id
  attempt
    waitForIt Quest.findByIdAndUpdate id, {status: 'nope'}
    changed = waitForIt Quest.findById id
    present changed.title, changed.status
    waitForIt Quest.findOneAndReplace {_id: id}, {status: 'done'}
    replaced = waitForIt Quest.findById id
    present replaced.title, replaced.status
  regardless
    waitForIt Quest.findByIdAndDelete id

attempt
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForIt Quest.init()
  waitForIt compare()
regardless
  waitForIt mongoose.disconnect()
```

Run `npx mamba --strict keeper-compare.mamba`. Expect `Practice copy nope` on the first line and `undefined done` on the second. The unchecked update changed one field. The unchecked replacement kept the id and lost the title. With validation enabled, an incomplete replacement can fail instead. If you ever offer a true full replacement, build a complete document from approved fields, require the title and validate the replacement.

![](checkpoint:compare)

Run `npx mamba --strict keeper-check.mamba` one last time. Look for one more quest than the starting count, the same Ada id and no leftover practice copy. Leave the comparison program out of the commit.

## Your turn

1. Close the code and draw the trip from the JSON title to a stored document and back to a card. Mark where the stored `_id` becomes a public `id` and where the URL parameter goes back into a lookup. Open the files and check your drawing.
2. Send a title containing three spaces, then a number, then a good title with status `nope`. Predict all three 400 bodies. Which mistake did the route catch before the model? Verify the count.
3. Send a PATCH with only `{"id":"1"}` to your card. Then send `{"title":" Ring the bell ","id":"1"}`. Explain why the first edit fails and the second can succeed without changing the address.
4. Create two new practice cards with no hero at the same time on the board. Give one a blank hero string, leave the field out of the other and inspect both stored documents. Read each back before removing just those two by their issued ids.
5. Give a classmate your original two paper cards. Ask them to identify the one field the index sees and predict the result if the first job is marked `failed`. Leave the live card at `done`.

### Full-stack build, chapter 4: add a persistence boundary

Switch to the separate `~/projects/fullstack-lab` starter from 4.1. If you’re waiting for that starter, keep this exercise with your setup notes and continue to the guild quest.

Add a server-side model for fictional notes or quests. Start the models row of `FULLSTACK-BUILD.md` before writing it. For example, store a note’s text, calculate its character count when asked and leave the author reference out until you have authors. Which value would go stale if you stored it separately and somebody edited the text?

Give the model a way to create and find a record. Test a real sentence, a blank one and a lookup for an absent id. Record the results and the commands. Stop the process, start again and look for the successful id. If you chose an array, expect it to be gone. If you chose MongoDB, use a separate local practice database for this project and confirm the record survives. A memory test can’t tell you whether a database index exists.

Keep the model and its connection settings out of the browser code. Run the starter tests and visit the greeting again. Save the results beside your design, then return to `~/projects/guild-door`.

## The quest

![](diagram:session-4-6/fig3-evidence)

Write `KEEPER.md` beside the model. Paste your schema in a code block. Add a small table with a row for each question below. Give the request, the observed status, the response detail that settled it and what you found in storage.

- What stopped the application with no title? Include the before and after counts from the driver.
- Which stored `_id` became the public `id`? Include the default status and the read after restart.
- Which two addresses gave 400 and 404? Which one reached a lookup?
- What did each PATCH return? Give both update options and the result of a fresh read. Add a sentence about the missing title in the replacement experiment.
- Could Ada accept the second job? Include the HTTP status, MongoDB’s error code, the actual index and the count of her quests.
- Which address stopped working after you removed the spare card? Which address kept working?

End with a sentence for Ada in ordinary language. Then tell the guild which rule it would have to reconsider to let her take another job.

Commit `quest-model.mamba`, `quests-router.mamba`, `server.mamba`, the read-only check, package files, any ignore-file change and your notes. Keep `.env` private.

### What does the client know?

For this optional test, make sure the guild server is running in A. In the Kofu [Models and collections guide](https://kofu.codecomeup.com/docs/models/), follow **Ask for the saved status** in a separate Kofu project. The program creates a card without a hero. It edits the card using the same PATCH route you tested for Ada. Cover the last two lines of the result. What would you expect the local copy to say?

![](checkpoint:card)

Read the line that calls `sync`. It stores the response in `reply`. Look for the next line that actually asks Kofu to refresh the model. The exercise removes its own card at the end. Ada’s quest stays on the board.

## Side quests

Read MongoDB’s [introduction to indexes](https://www.mongodb.com/docs/manual/indexes/). Sketch the work of adding a named quest when the collection already has an index on `_id` and another on `hero`. Which entry can the database skip for a quest with no hero? Explain the extra write cost to someone who only sees the faster search.

Take a card from the HTTP list and find its document with `keeper-check.mamba`. Circle every difference in the two displays. Find the function responsible for choosing which fields a visitor sees. How could you change a label for visitors while leaving every stored record in place?

## Before next session

Stop the guild server with Ctrl-C. Keep MongoDB available and leave Ada’s record in `guild_keeper`. Next time the guild gets seven page routes, remembered as INDUCES. A browser will ask for an empty form at `GET /quests/new`. Imagine sending the word `new` to today’s `findById`. What status would you see?

Read the Express [routing guide](https://expressjs.com/en/guide/routing.html) and [method-override guide](https://expressjs.com/en/resources/middleware/method-override.html). Draw the order you’d try for `/quests/new` and `/quests/:id`. Then find where a string getter looks for an override and which parser would have to run first if you wanted to read it from a form body.
