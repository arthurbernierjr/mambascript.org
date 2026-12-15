---
title: Blood Oaths
subtitle: Many-to-many relationships with Express and Mongoose
hook: "Mara takes a healer’s oath with the River Company. By morning the Night Watch has lost its scout. Which record did the clerk change?"
read: 55
artifact: "A local API for party rosters and adventurer duties, with a test for two clerks recording the same oath"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/objects/
  - /docs/basics/waitforit/
say:
  - "Where can we write healer without changing Mara’s job in the Watch?"
  - "Which id should turn up on both lists, even if Mara changes her name?"
  - "Two clerks both saw an empty square. Who gets to decide whether the second oath sticks?"
---

## The hook

“Where’s my scout?”

The captain of the Night Watch has just read the morning roster. It lists Ivo as warden and Mara as healer.

Mara is already up on the wall, looking through a spyglass. “I heal people on the river. Who changed my job up here?”

Yesterday the River Company took her oath. The clerk found Mara’s record, crossed out *scout* and wrote *healer*. Both captains use the same book.

**Give the clerk a better place to write.** Try a single `role` on the Night Watch instead. Which job would Ivo wake up with?

## The idea

### Find the missing square

Draw this on paper. Put a finger on the Watch and read across. Then put a finger on Mara and read down.

| Party | Mara | Ivo |
|---|---|---|
| Night Watch | scout | warden |
| River Company | healer | |

You’ve just answered the two questions our API needs to handle. Who’s on duty with the Watch? Which parties can call on Mara? Circle the square you visited both times. How many records would you like to change if the Watch promotes her?

In the [spellbook](/learn/4-13-the-second-contract/), Sera could own several spells. Each spell pointed back to just one account through `owner`. That’s a **one-to-many** relationship. Here a party can have several adventurers and an adventurer can belong to several parties. That’s **many-to-many**. Even the blank square has a meaning. Ivo has yet to take an oath with the River Company.

Let each filled square become one document. We’ll call it a **membership**, or an oath. Give the parties short paper ids `p1` and `p2`, and give Mara and Ivo `a1` and `a2`. Cover the grid and reconstruct it from these records.

| Membership | `party` | `member` | `role` |
|---|---|---|---|
| `m1` | `p1` | `a1` | scout |
| `m2` | `p2` | `a1` | healer |
| `m3` | `p1` | `a2` | warden |

![](trace:oathPair)

This third collection **joins** two others. Each record has a reference to a party and a reference to an adventurer. The role describes the pair. If Mara gets promoted, change `m1.role`. If she changes her name, change `a1.name`. If she leaves the Watch, delete `m1`. Which membership would still put her on the river?

![](diagram:session-4-14/fig1-model)

### What if we keep a list on each side?

Try it with two scraps of paper. On the Watch’s roster, write Mara and scout. Put down the pen. The bell rings and your shift ends before you get to Mara’s list of duties. Does the Watch still appear on Mara’s list?

That’s **array drift**. A single request tried to make two writes, one to `party.members` and one to `adventurer.parties`. Only the first finished. Using `$addToSet` can prevent a repeated value in one array. It can’t finish an interrupted second write. Even when both writes finish, a promotion needs two edits if both lists carry the role.

You could keep **one** array of `{member, role}` [subdocuments](https://mongoosejs.com/docs/subdocs.html) on each party and query the member ids in that array. That’s a reasonable choice for small rosters you normally load together. We’ll give each oath its own document because we often look in both directions, want to remove one oath by id and want MongoDB to enforce one oath per square.

### What populate changes, and what it leaves on disk

Follow `m1` from storage to each reader. These are sketches with the paper ids. The database uses ObjectIds.

| Reader | `party` | `member` | `role` |
|---|---|---|---|
| Stored membership | `p1` | `a1` | scout |
| Watch roster | `p1` | `{_id: 'a1', name: 'Mara'}` | scout |
| Mara’s duties | `{_id: 'p1', name: 'Night Watch'}` | `a1` | scout |

Find the field that grew on each line. If the caller already knows the party, which name does the response need?

Mongoose calls this operation [population](https://mongoosejs.com/docs/populate.html). On the roster query, `populate 'member', 'name'` asks Mongoose to look up the adventurers in a separate query. The first argument names the field to fill. The second selects `name`. By default `_id` comes along too. Mongoose replaces the id in the result and leaves the stored membership alone.

Try **Is the member a name, an id or a record?** in [Objects](/docs/basics/objects/). You can trace the same change in shape with a lookup in memory. In the API, the schema’s `ref` tells Mongoose which **model** to query. The field `member` will point at a model named `Adventurer`.

### The routes around one oath

Sketch the routes before opening the editor. Put `/api` in front of each path. The first two actions make the row and column headings. The third fills a square.

| Request | Input | Success |
|---|---|---|
| `POST /parties` | Name and optional banner | 201 with the party |
| `POST /adventurers` | Name | 201 with the adventurer |
| `POST /memberships` | Party id, member id and role | 201 with the oath and the member’s name |
| `GET /parties/:partyId/members` | Party id | 200 with memberships showing member names |
| `GET /adventurers/:adventurerId/parties` | Adventurer id | 200 with memberships showing party names |
| `DELETE /memberships/:id` | Membership id | 204 with an empty body |

The two lists are searches of `memberships`. A well-formed id with no matching memberships gets `[]`. That alone can’t tell you whether the party exists. Creating an oath requires both targets to exist. A bad id or role gets 400, a missing target gets 404 and an occupied square gets 409. Deleting an oath that’s already gone gets 404.

## The demonstration

### Set up a separate practice book

Stop the spellbook’s client and server. Leave local MongoDB running. Use Node 24 and Bash as in the previous session. This exercise listens only on your machine and has no login. Use fictional names. In the guild hall, we’ll bring the account checks back before anyone can change a private record.

Start in your projects folder. Create a fresh directory and stop if it already exists.

```bash
mkdir oaths && cd oaths
```

Inside that new directory, install the same MambaScript release as the spellbook and give the project its own database. Clear inherited settings in **both** terminals so they can read the same local file.

```bash
git init
printf 'node_modules/\n.env\n' > .gitignore
npm init -y
npm install --save-exact mambascript@2.0.3
npm install express@5 dotenv@18 mongoose@9
unset MONGODB_URI PORT
printf 'MONGODB_URI=\n' > .env.example
printf 'MONGODB_URI=mongodb://127.0.0.1:27017/oaths\n' > .env
```

You’ll build `models.mamba`, `server.mamba` and `verify.mamba`. Try writing each part from the tables first. Use the code below to check your decisions.

### Which combinations are legal?

Before you write the indexes in `models.mamba`, try marking just `party` unique. Which of our three oaths would fail? Try just `member`. Now try a unique combination of all three fields. Could the Watch accidentally list Mara twice if one clerk put *scout* and the other put *leader*?

```mamba
grab mongoose from 'mongoose'

Adventurer = mongoose.model 'Adventurer', make mongoose.Schema {
  name: {type: String, required: yes, trim: yes}
}
Party = mongoose.model 'Party', make mongoose.Schema {
  name: {type: String, required: yes, trim: yes}
  banner: {type: String, default: ''}
}

roles = ['leader', 'scout', 'healer', 'warden']
schema = make mongoose.Schema {
  party: {type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: yes}
  member: {type: mongoose.Schema.Types.ObjectId, ref: 'Adventurer', required: yes}
  role: {type: String, enum: roles, required: yes}
}
schema.index {party: 1, member: 1}, {unique: yes}
schema.index {member: 1}
Membership = mongoose.model 'Membership', schema

share {Party, Adventurer, Membership, roles}
```

The first index is [compound](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/). The two `1` values specify ascending order. The separate `unique: yes` applies to the combination. With a unique party alone, Ivo couldn’t join the Watch. With a unique member alone, Mara couldn’t join the River Company. Including `role` in the unique key would let two clerks put different jobs in one square.

Order matters for searches. The first index starts with `party`, so it can help with the Watch’s roster as well as a particular pair. The second index starts with `member` for Mara’s list of duties. It allows repeats.

### Write the names first

Begin `server.mamba` with the two independent records. Watch where the request is trimmed. A name made entirely of spaces should fail before it gets to Mongoose.

```mamba
grab 'dotenv/config'
grab express from 'express'
grab mongoose from 'mongoose'
grab {Party, Adventurer, Membership, roles} from './models.mamba'

app = express()
app.use express.json()
validId = (id) -> typeof id is 'string' and /^[a-f0-9]{24}$/i.test id
readName = (body) ->
  return '' unless typeof body?.name is 'string'
  body.name.trim()

app.post '/api/parties', (req, res) ->
  name = readName req.body
  return res.status(400).json {error: 'Name required'} unless name
  banner = req.body.banner orElse ''
  unless typeof banner is 'string'
    return res.status(400).json {error: 'Check banner'}
  party = waitForIt Party.create {name, banner}
  res.status(201).json party

app.post '/api/adventurers', (req, res) ->
  name = readName req.body
  return res.status(400).json {error: 'Name required'} unless name
  person = waitForIt Adventurer.create {name}
  res.status(201).json person
```

### Swear once

Append the next block to `server.mamba`. Find the two independent lookups. Which line has to wait for **both** answers?

```mamba
app.post '/api/memberships', (req, res) ->
  {party, member, role} = req.body or {}
  unless validId(party) and validId(member) and roles.includes role
    return res.status(400).json {error: 'Check party, member and role'}
  [group, person] = waitForAll [Party.exists({_id: party}), Adventurer.exists({_id: member})]
  unless group and person
    return res.status(404).json {error: 'Party or adventurer missing'}
  attempt
    oath = waitForIt Membership.create {party, member, role}
  onFail err
    if err.code is 11000
      return res.status(409).json {error: 'Already sworn', code: err.code}
    panic err
  waitForIt oath.populate 'member', 'name'
  res.status(201).json oath
```

An id can be 24 hexadecimal digits and still point to nobody. `exists` gives us a document with an id when it finds a match and `nothing` otherwise. A `ref` tells Mongoose how to look something up. It doesn’t enforce the existence of that document. We don’t offer a way to delete a party or adventurer in this exercise. If you add one later, consider what could happen between the checks and the insert.

Why skip a third lookup asking whether the square is empty? Two clerks can both see it empty before either writes. The [unique index](https://www.mongodb.com/docs/manual/core/index-unique/) lets MongoDB decide at insertion. A duplicate write fails with code `11000`. Our handler returns that code alongside HTTP 409 so you can see both decisions.

The `create` already finished before we asked the new document to populate its member. If the connection breaks now, how could you check whether the oath was recorded before trying again?

### Read across, read down, erase one square

Append both searches and the leave route. Cover the second search and try writing it from the first. Swap the field you filter and the field you populate.

```mamba
app.get '/api/parties/:partyId/members', (req, res) ->
  party = req.params.partyId
  return res.status(400).json {error: 'Check party id'} unless validId party
  rows = waitForIt Membership.find({party}).populate 'member', 'name'
  res.json rows

app.get '/api/adventurers/:adventurerId/parties', (req, res) ->
  member = req.params.adventurerId
  return res.status(400).json {error: 'Check member id'} unless validId member
  rows = waitForIt Membership.find({member}).populate 'party', 'name'
  res.json rows

app.delete '/api/memberships/:id', (req, res) ->
  id = req.params.id
  return res.status(400).json {error: 'Check oath id'} unless validId id
  oath = waitForIt Membership.findByIdAndDelete id
  return res.status(404).json {error: 'Oath missing'} unless oath
  res.status(204).end()
```

A query such as `Membership.find({party})` still has room for instructions. Add `populate` to that query before `waitForIt` collects its rows. The earlier POST already had a document, so there we waited on `oath.populate` itself. For the difference between a query and the array you get back, revisit **Look up one order** in [waitForIt](/docs/basics/waitforit/).

Finish `server.mamba` with error handling and startup.

```mamba
app.use (req, res) -> res.status(404).json {error: 'Not found'}
app.use (err, req, res, next) ->
  return next err if res.headersSent
  if err.type is 'entity.parse.failed'
    return res.status(400).json {error: 'Invalid JSON'}
  res.status(500).json {error: 'Server error'}

start = ->
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForIt Membership.init()
  port = Number process.env.PORT or 3000
  app.listen port, '127.0.0.1', (err) ->
    panic err if err exists
    present "Oaths ready on #{port}"

start().catch ->
  complain 'Check MongoDB, MONGODB_URI and the membership indexes'
  process.exit 1
```

[Uniqueness is enforced by an index](https://mongoosejs.com/docs/validation.html#the-unique-option-is-not-a-validator). With automatic index creation enabled, [`Membership.init()`](https://mongoosejs.com/docs/api/model.html#Model.init()) lets us wait for that work before serving the first request. Start the API with `npx mamba --strict server.mamba`. Look for `Oaths ready on 3000`.

### Get the same oath back twice

Open the second terminal in `oaths` and run `unset MONGODB_URI PORT`. Build `verify.mamba` in four parts. Run the finished file once. Each run creates fresh ids for both parties and both adventurers, so you can repeat the exercise without clearing the database.

First, make a request helper that keeps the status. The second helper checks an expected status when we already know which reply a particular caller should get. Why skip `reply.json()` on 204?

```mamba
grab 'dotenv/config'
grab mongoose from 'mongoose'

port = Number process.env.PORT or 3000
base = "http://127.0.0.1:#{port}/api"
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

request = (method, path, data) ->
  headers = {}
  headers['Content-Type'] = 'application/json' if data
  body = JSON.stringify data
  reply = waitForIt fetch base + path, {method, headers, body}
  status = reply.status
  value = if status is 204 then nothing otherwise waitForIt reply.json()
  {status, value}

send = (method, path, expected, data) ->
  {status, value} = waitForIt request method, path, data
  check status is expected, "#{method} #{path} expected #{expected}, got #{status}"
  value
```

Append the three oaths. Predict what will happen to `scout` after the attempted promotion to `leader`. The last two calls both send an id with the right shape. What’s different about them?

```mamba
watch = waitForIt send 'POST', '/parties', 201, {name: 'Night Watch', banner: 'black'}
river = waitForIt send 'POST', '/parties', 201, {name: 'River Company', banner: 'blue'}
mara = waitForIt send 'POST', '/adventurers', 201, {name: 'Mara'}
ivo = waitForIt send 'POST', '/adventurers', 201, {name: 'Ivo'}
path = '/memberships'
pair = {party: watch._id, member: mara._id}
first = waitForIt send 'POST', path, 201, {pair..., role: 'scout'}
present 'First oath', JSON.stringify first
check first.member.name is 'Mara' and first.member._id is mara._id, '201 names Mara'
waitForIt send 'POST', path, 201, {party: river._id, member: mara._id, role: 'healer'}
waitForIt send 'POST', path, 201, {party: watch._id, member: ivo._id, role: 'warden'}
waitForIt send 'POST', path, 400, {pair..., role: 'cook'}
waitForIt send 'POST', path, 400, {pair..., member: 'Mara', role: 'healer'}
absent = String make mongoose.Types.ObjectId()
waitForIt send 'POST', path, 404, {pair..., member: absent, role: 'healer'}
conflict = waitForIt send 'POST', path, 409, {pair..., role: 'leader'}
check conflict.code is 11000, 'duplicate pair returned 11000'
```

Now append both searches. You can’t count on a particular order from either query. Look for the **membership id** they have in common.

```mamba
roster = waitForIt send 'GET', "/parties/#{watch._id}/members", 200
groups = waitForIt send 'GET', "/adventurers/#{mara._id}/parties", 200
members = ("#{row.member.name} #{row.role}" forEvery row in roster)
parties = ("#{row.party.name} #{row.role}" forEvery row in groups)
present 'Night Watch', members
present 'Mara', parties
check members.sort().join(', ') is 'Ivo warden, Mara scout', 'Watch roster'
check parties.sort().join(', ') is 'Night Watch scout, River Company healer', 'Mara’s duties'
hasFirst = (row) -> row._id is first._id and row.role is 'scout'
check roster.some(hasFirst) and groups.some(hasFirst), 'same oath in both lists'
```

### Check what actually got stored

For the last part, read the same oath directly through the MongoDB driver and then try the empty square. The HTTP response carried ids as strings. The driver needs an ObjectId for the lookup. Use `equals` to compare its value with the id from the response.

Two clerks have both received instructions to swear Ivo into the River Company as a scout. Neither waits for the other. Predict the two statuses in either order. Then follow the winner’s oath id into the two DELETE requests.

```mamba
waitForIt mongoose.connect process.env.MONGODB_URI
attempt
  collection = mongoose.connection.db.collection 'memberships'
  raw = waitForIt collection.findOne {_id: make mongoose.Types.ObjectId first._id}
  present 'Stored oath', raw
  check raw.member.equals(mara._id) and raw.party.equals(watch._id), 'both stored ids match'
  indexes = waitForIt collection.indexes()
  present 'Indexes', indexes
  compound = indexes.find (item) -> item.unique and item.name is 'party_1_member_1'
  check compound exists and Object.keys(compound.key).join(',') is 'party,member', 'unique index on the pair'
regardless
  waitForIt mongoose.disconnect()

last = {party: river._id, member: ivo._id, role: 'scout'}
race = waitForAll [request('POST', path, last), request('POST', path, last)]
statuses = (result.status forEvery result in race)
present 'Concurrent replies', statuses
check statuses.sort().join(', ') is '201, 409', 'only one insert won'
winner = race.find (result) -> result.status is 201
leave = "#{path}/#{winner.value._id}"
waitForIt send 'DELETE', leave, 204
waitForIt send 'DELETE', leave, 404
left = waitForIt send 'GET', "/parties/#{river._id}/members", 200
jobs = waitForIt send 'GET', "/adventurers/#{ivo._id}/parties", 200
check left.length is 1 and left[0].member._id is mara._id, 'River Company kept Mara'
check jobs.length is 1 and jobs[0].party._id is watch._id, 'Ivo kept the Watch'
```

Run `npx mamba --strict verify.mamba`. Read **First oath** and **Stored oath** side by side. Match their outer `_id` values before comparing `member`. On the Watch’s roster, look for *Mara scout* and *Ivo warden*. On Mara’s list, look for *Night Watch scout* and *River Company healer*. Which check would catch a route that silently replaced scout with leader?

![](checkpoint:lists)

![](checkpoint:index)

![](trace:oathRace)

**Concurrent replies** should show one 201 and one 409. Both requests got HTTP replies, so `waitForAll` can give you both results. See **Two clerks claim the last seat** in [waitForIt](/docs/basics/waitforit/) to try a connection failure instead. The two deletes should get 204 and then 404. Ivo still guards the Watch and Mara still heals on the river.

![](checkpoint:race)

Open `mongosh mongodb://127.0.0.1:27017/oaths` and run these two commands. If you use a different local database address, match the one in your file.

```text
db.memberships.getIndexes()
db.memberships.find({role: 'scout'}, {party: 1, member: 1, role: 1})
```

Find `party_1_member_1` and check its `key` and `unique` values. Find the scout oath with the same `_id` as **First oath**. If you’ve done several runs, use `it` to see more results as needed. If you don’t have the shell, the driver checks above print the indexes and the exact stored row for this run.

### Check your prediction here

This small version also works without a database. It uses the ids on your paper. First let the shift end between the two writes. Then try the single collection. Change the pair test inside `swear` to compare only the party. Which check should fail first? Restore the test and try comparing just the member.

```mamba run=checkpoint-4-14
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

watch = {id: 'p1', members: []}
mara = {id: 'a1', parties: []}
watch.members.push mara.id
# The process stops before it can update Mara.
check watch.members.includes(mara.id) and not mara.parties.includes(watch.id), 'two lists disagree'

oaths = []
swear = (party, member, role) ->
  taken = oaths.some (row) -> row.party is party and row.member is member
  return no if taken
  oaths.push {party, member, role}
  yes

check swear('p1', 'a1', 'scout'), 'Mara scouts for the Watch'
check swear('p2', 'a1', 'healer'), 'Mara heals for the River Company'
check swear('p1', 'a2', 'warden'), 'Ivo guards the Watch'
check not swear('p1', 'a1', 'leader'), 'another role would repeat the pair'

roster = oaths.filter (row) -> row.party is 'p1'
duties = oaths.filter (row) -> row.member is 'a1'
check roster.length is 2 and duties.length is 2, 'both lists have two entries'
check roster[0] is duties[0] and roster[0].role is 'scout', 'both contain the original oath'

people = {a1: {name: 'Mara'}, a2: {name: 'Ivo'}}
row = roster[0]
view = {row..., member: people[row.member]}
check view.member.name is 'Mara' and row.member is 'a1', 'a name in the view and an id in the oath'
present 'ok: checkpoint-4-14'
```

![](checkpoint:checkpoint-4-14)

In this model the test and the push happen in one synchronous function. The two filtered arrays contain references to the same objects. In the API, separate requests return separate copies. Compare ids there. Only the running database exercise tests concurrent inserts against a real index.

## Where it breaks

![](diagram:session-4-14/fig2-diagnosis)

### Array drift

The Watch lists Mara and her page shows no Watch. First compare ids. Every run can create another adventurer named Mara. Then read the same two endpoints again with no writes in between. Follow both filters into the database. Are both reading `memberships`? Does either screen still read a stored array?

If two old arrays disagree, decide which oaths actually happened before moving records. Combining the arrays blindly can bring back somebody who left. Once the membership records are correct, have both pages read them and stop updating the old arrays.

### Populate missed

Read the roster JSON before changing the page. A string in `member` means you have an id. Check for `.populate 'member', 'name'` on the query whose result you sent. An object with an id but no name calls for a look at the field selection. If you see `MissingSchemaError`, compare the `ref` spelling with the registered model name.

A literal `null` has a different story. For this single reference, population found no matching adventurer. The membership can survive the person it points to. Use `row.member?.name orElse 'Missing adventurer'` to keep the page readable. Then investigate the missing record. You still have the oath’s id.

### Duplicate oath

Did you get two 201s? Check the two **ids** of each pair and the database name. Inspect the indexes on `memberships`. An index named `party_1_member_1` still needs `unique: true`. If an extra field such as `role` joins the key, two different jobs can get through.

Did the server stop at startup? An existing duplicate can prevent a unique index from building. Inspect those pairs and decide which records to keep before attempting a repair. For a fresh practice run you can point both terminals at a new local database instead. Changing a schema doesn’t automatically remove old indexes from MongoDB.

## Your turn

Close the example and redraw the grid. Use it to check the work in your own project.

1. Build the three models, the unique index on the pair and the lookup index on `member`. Start the server only once the indexes are ready.
2. Create the parties and adventurers. Try one malformed member id and one well-formed id with no matching person. How do you know neither created an oath?
3. Record Mara’s two jobs and Ivo’s first job. Use both GETs. Match the Watch scout’s oath id across the two responses.
4. Attempt to swear Mara into the Watch again with a different role. Check both her original role and the response code. Read the index and the stored document in `mongosh` or through the driver.
5. Race two requests for the last square and erase the winning oath. Check both affected lists. Then **write one test of your own**. Can Ivo rejoin the River Company as a healer? Predict which id should be new and which two should stay the same.
6. Optionally, build a Kofu page with the two lists. Use the [primer](/learn/4-10-the-illusionist-s-primer/) for the client. In the API, install `cors@2`, add `grab cors from 'cors'` with the imports and put `app.use cors {origin: 'http://localhost:5173'}` before the routes. Match the origin to your own local client. Fetch from `http://127.0.0.1:3000/api`. Key each row by the membership `_id` and show `row.member.name` or `row.party.name` with `row.role`. Remove one `populate`, restart the server and inspect the JSON before restoring it.

## The quest

![](diagram:session-4-14/fig3-evidence)

Write `OATHS.md` beside the models. Give another clerk enough evidence to settle the captain’s complaint.

- **Pair** — Include the first 201 body. Identify the party id, the adventurer id and the oath id. Which document would you edit to promote Mara?
- **Both ways** — Record the names and jobs on both lists and underline the shared oath id. Name the collection both searches used.
- **Reject** — Give the duplicate HTTP status, MongoDB error code, index name and key. What happened when the clerks raced, and what remained after the deletion?
- **Disk versus result** — Compare `member` in the stored record with `member` in the roster JSON. Quote a short phrase from [Mongoose’s population guide](https://mongoosejs.com/docs/populate.html#population) about the separate query and explain where the name came from.
- **The interrupted shift** — In two sentences, describe the second write that never finished and the two places a promotion would have needed to change the role.

Commit the models, server, verification script and note with your package files and `.env.example`. Check that `.env` and `node_modules` are ignored. Stop the API when you finish.

### Promote Mara in memory

Try **Can Mara have two jobs?** in [Kofu models and collections](https://kofu.codecomeup.com/docs/models/). Compare the two lines before the edit with the two after it. Run the file again. Why does the Watch get its scout back?

![](checkpoint:duties)

## Side quests

Return to [The Vault](/learn/4-5-the-vault/) and read a query plan for each direction. Each index costs space and adds work on every insert. Which search would lose its most useful index if you left off `{member: 1}`? With only a few oaths, MongoDB may choose a collection scan even when the index exists.

Compare the document design with a SQL join table. Redraw the memberships as rows and columns. Underline the two columns you would make unique together. Would the role belong in that rule?

## Before next session

The guild hall has a delivery for Sera and a shelf of lamp oil. Bran sends her two letters on the same day. He also takes two flasks of oil. Should those events leave two letters and two holdings?

Draw the sender and recipient on a letter. Then draw a grid with people down one side and catalog items across the top. What number belongs in the square where Bran meets lamp oil? Bring both drawings to [The Guild Hall](/learn/4-15-the-guild-hall/). Be ready to say who may read Sera’s letters even if everyone knows their ids.
