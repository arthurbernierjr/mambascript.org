---
title: The Vault
subtitle: MongoDB and databases in general
hook: "A recruit brings yesterday’s receipt to the counter. After a restart the number still works, but it points to somebody else’s quest."
read: 50
artifact: "VAULT.md with a quest document, a restart test, a unique index and a comparison of query plans"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/waitforit/
  - /docs/basics/objects/
say:
  - "What happens to yesterday’s receipt when the counter starts again at one?"
  - "Read the same document from a second process using its stored identity."
  - "A filter names the matches. The query plan shows how MongoDB found them."
---

## The hook

Yesterday’s receipt says `/quests/1`. The recruit who filed **Ring the bell** comes back to see who took the job. The bell is still silent. The receipt leads to **Fetch the water**.

Can that happen on the server you built in [The Counter’s Three Laws](/learn/4-4-the-counter-s-three-laws/)? Try it before you install anything. Open two Bash terminals in `~/projects/guild-door`. Start `npm start` in A. In B, use the port A printed if yours differs from 3000.

```bash
base=http://localhost:3000
curl -i -H 'Content-Type: application/json' \
  -d '{"title":"Ring the bell"}' "$base/quests"
curl -i "$base/quests/1"
```

Look for `201 Created`, the location `/quests/1` and a successful read of the bell quest. Stop A with Ctrl-C and run `npm start` there again. Keep B open. Before sending the next three requests, predict the first and last HTTP statuses.

```bash
curl -i "$base/quests/1"
curl -i -H 'Content-Type: application/json' \
  -d '{"title":"Fetch the water"}' "$base/quests"
curl -i "$base/quests/1"
```

First you get a 404. Then the new quest gets number 1. The very same address now returns 200 and the water quest. Look at the first two lines of `quests-model.mamba`. Starting over at `quests = []` explains the 404. Starting over at `nextId = 1` explains the much more worrying 200.

![](trace:oldReceipt)

Stop A. Leave that server code alone today. We’ll give a second program just one clue, the identity of a saved quest. Can it get the right card back after the program that filed it has gone away?

## The idea

Picture two copies of the counter running at the same time. Each Node process has its own memory. The first copy can add three quests and the second can still see an empty board. Sharing the file that creates an array gives each process instructions for building a board of its own.

A **database** gives those two programs somewhere to keep a shared board. We’ll use MongoDB. Its server runs in a separate process and stores data on disk. A **driver** is a library our program uses to connect to that server, request a change or ask a question and read the answer.

Mark two boxes on paper. Put Node on the left and MongoDB on the right. Draw the connection. Where should the next quest live if the entire left box can disappear? Which program needs to stay available for a second reader?

![](diagram:session-4-5/fig1-model)

### Documents, in the shape a quest actually has

In MongoDB a named **database** groups collections. A **collection** holds documents. A **document** holds named fields. Give your right box a database named `guild`, a collection named `quests` and one card. The short name `guild.quests` tells a reader both where to go and which collection to open.

Sketch this card in MambaScript. You can run it alone to check the spelling. Which part would you give to a recruit who only asked for the job title?

```mamba
quest =
  title: 'Ring the bell'
  status: 'open'
  hero: 'Ada'

present quest.title
```

You’ll get `Ring the bell`. That’s an ordinary object. The driver can turn its fields into a [MongoDB document](https://www.mongodb.com/docs/manual/core/document/). MongoDB represents documents in **BSON**, a binary format with some extra types beyond JSON. One of those types, `ObjectId`, is about to matter to the person holding the receipt.

Add a small table to `VAULT.md` in `guild-door`. Make the last column your predictions for a collection with no rules of our own yet. Come back and correct it as the evidence comes in.

| Field | What the guild wants | Will a plain insert enforce it? |
|---|---|---|
| `_id` | A distinct identity for this document | Try leaving it out. |
| `title` | A string with some text after trimming | Try leaving it out too. |
| `status` | A string, `open`, `done` or `failed`, starting at `open` when omitted | Who supplies that default? |
| `hero` | An optional string, one stored quest per named hero | Try assigning Ada twice. |

An ordinary collection like this one has a unique index on `_id` from the start. When you omit that field, our [driver supplies an ObjectId](https://www.mongodb.com/docs/drivers/node/current/crud/insert/). The shell or driver can display its 12 bytes as 24 hexadecimal characters. A URL can carry those characters as text. To look up the document with this driver we’ll turn the text back into an ObjectId.

A title would make a poor receipt number. What if two villages both need a bell rung? A quest can also change its title and keep the same `_id`. The identity answers “which card?” even when the writing on that card changes.

A field can hold another document or an array. Suppose the clerk wants a checklist. A list of steps, each with its own label and completion flag, belongs naturally on the quest. Now suppose the clerk wants Ada’s current biography on every job she’s ever done. How many copies would need changing every time she updated it? For this experiment keep the card flat. We’ll store just the name.

### The shell, so you can see durability without Express

Use a **local practice server**. Follow the [MongoDB Community installation guide](https://www.mongodb.com/docs/manual/installation/) for your system, including its instructions to start the service. There are separate guides for [macOS](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-os-x/) and [Ubuntu](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/). Run Node and MongoDB in the same environment for the loopback address below.

The server program is `mongod`. The optional interactive MongoDB shell is `mongosh`. Our commands go into Bash and our database operations go into a MambaScript file. You can finish the lab without installing the interactive shell. If you have it, `mongosh --version` tells you which shell you installed. We’ll test the server itself with a ping.

In B, still in `guild-door`, install the official Node driver. Keep the existing compiler, server and project settings.

```bash
npm install mongodb
npm ls mongodb
```

Save this complete file as `vault-step.mamba`. Its local address ends in the name of our practice database. If you already use `guild` for anything, choose an unused local name such as `guild_bell_lab` now. Use that same name for every program in this experiment.

```mamba
grab {MongoClient, ObjectId} from 'mongodb'

uri = 'mongodb://127.0.0.1:27017/guild'
client = make MongoClient uri, {serverSelectionTimeoutMS: 4000}
attempt
  waitForIt client.connect()
  database = client.db()
  db = {quests: database.collection 'quests'}
  ping = waitForIt database.command {ping: 1}
  present database.databaseName, ping.ok

  # Operation
  present waitForIt database.listCollections({name: 'quests'}).toArray()
onFail error
  complain error.code, error.message
  process.exitCode = 1
regardless
  waitForIt client.close()
```

Run this command now and after each change to the file.

```bash
npx mamba --strict vault-step.mamba
```

Expect `guild 1` followed by `[]`. The first line gives the database name and the server’s answer to the ping. The second lists collections named `quests`. If anything appears in that list on your first run, choose a **new** local database name in the URI and run the check again. Even an empty old collection can still have indexes. Leave previous work intact. To replay the entire lab, start here with another unused name.

Trace the first wait and the last one. The program waits for a connection before asking the server anything. `regardless` closes the client on success and on failure. Each trip through this file ends with the terminal prompt coming back. Start it again and you have a new Node process, even if the code hasn’t changed.

**For each operation below**, replace everything between `# Operation` and `onFail error`. Indent the new lines two spaces to match the ping. Keep any extra indentation inside a block. Run the file once and read the result before moving on. Save the original runner somewhere in your editor so you can always recover the frame.

### Finds, scans, and what an index is buying

A **filter** describes the documents that qualify. The empty object `{}` matches every document. The object `{hero: 'Ada'}` selects the cards assigned to Ada. Neither tells MongoDB how to find them.

Imagine twenty cards spread across a table. You can read every title and set the bell quests aside. That’s a **collection scan**. You could also keep an alphabetical list of titles with directions to the matching cards. That’s the idea behind an **index**. Each new card means extra work to keep that list up to date. A **unique index** adds a rule. Once Ada has an entry, MongoDB will refuse to give a second card the same entry.

Try looking up a card by number in an alphabetical list of titles. How useful is that list now? We’ll ask MongoDB which route it chose for each search. Keep the question the same when you compare two routes.

### What the Node process still owns

On the left of your drawing, put `client`, the driver’s connection and the filter we’re about to send. The variable `db.quests` gives the driver a way to address the collection. Creating that handle doesn’t bring the cards into Node. A query can bring back a copy. Changing a field on that copy affects only the copy until you send a write.

Keep the local address in this isolated exercise free of passwords. When Express takes over, it will read `process.env.MONGODB_URI` from private configuration and connect before it starts listening. If the connection fails, the server can report that at startup. During a request the controller will still choose the HTTP reply, just as it did last session.

### Bad data, named in advance

Circle the entries in your table that **the guild** cares about. Which program, if any, checks each one? The old controller trimmed titles and the old model supplied `open`. Both are stopped. A new collection has no validator for our quest fields. The driver will send the fields you give it. Keep this prediction handy for a deliberately unfinished card.

## The demonstration

### File one card and keep only the receipt

Use the operation slot. Before running this write, decide which fields you expect to see if the driver supplies an identity.

```mamba
card = {title: 'Ring the bell', status: 'open', hero: 'Ada'}
result = waitForIt db.quests.insertOne card
present result.acknowledged, result.insertedId.toHexString()
```

Run once. Look for `true` and your own 24 characters. Save those characters in `VAULT.md`. The server acknowledged the write and the driver gave you the identity. The program that held `card` has already ended. Leave MongoDB running.

Replace the entire operation, **including the insert**, with this read. Replace `PASTE_BELL_ID` with your 24 characters, keeping the quotes.

```mamba
receipt = 'PASTE_BELL_ID'
present waitForIt db.quests.findOne {_id: receipt}
identity = make ObjectId receipt
saved = waitForIt db.quests.findOne {_id: identity}
present saved
```

The first search prints `null`. That’s `nothing` in MambaScript. The text looks right but has the wrong type. The second search brings back the document with an `_id` and all three fields, including Ada’s name. Compare the id with your receipt. Run the read again. Still the bell?

![](checkpoint:receipt)

You’ve demonstrated that the stored write survived the **client process** ending. This is one test of persistence. MongoDB stayed up the whole time. A test of recovery after the database machine loses power would ask a different question about durability.

### Can Ada take another job?

Run the next operation once. Predict whether the two documents will share an identity, a hero, both or neither.

```mamba
second = {title: 'Fetch the water', status: 'done', hero: 'Ada'}
result = waitForIt db.quests.insertOne second
present result.insertedId.toHexString()
matches = db.quests.find {hero: 'Ada'}
present waitForIt matches.toArray()
```

Save the water id separately. You should see both titles, two identities and one shared hero name. The driver’s [`find` method](https://www.mongodb.com/docs/drivers/node/current/crud/query/retrieve/) gives you a **cursor**, a way to read a sequence of results. `toArray()` collects them all. That’s convenient for this tiny collection. `findOne` gives you a promise for one document or `nothing`. If no cards match, what will `toArray()` give you?

Try declaring a rule about **all** stored cards, including completed ones.

```mamba
present waitForIt db.quests.createIndex {hero: 1}, {unique: yes}
```

Expect this run to fail. Look for `11000` and the duplicate value `Ada`. The `1` requests ascending key order. The `unique` option requires distinct entries. MongoDB has to build those entries for the cards already on the board. The two Adas make that impossible. Record **index build** next to this failure.

Keep both cards. For this practice board the clerk confirms that **Grace** completed the water job. Correct that one assignment using the water id. The other fields in the filter are a second check on your choice.

```mamba
waterId = make ObjectId 'PASTE_WATER_ID'
target = {_id: waterId, title: 'Fetch the water', hero: 'Ada'}
result = waitForIt db.quests.updateOne target, {$set: {hero: 'Grace'}}
present result.matchedCount, result.modifiedCount
present waitForIt db.quests.find({hero: 'Ada'}).toArray()
```

Expect `1 1` and just the bell quest. `$set` changes one field and leaves the others in place. If you got `0 0`, read both cards with `present waitForIt db.quests.find({}).toArray()`. Check the identity and current hero before you try again.

Repeat the **index build** operation. This time you should see `hero_1`. Try the next write only after the build succeeds.

```mamba
newCard = {title: 'Light the lamps', status: 'open', hero: 'Grace'}
present waitForIt db.quests.insertOne newCard
```

Look for `11000` again. Record **insert** beside this failure. Why Grace? Her other quest is already done. The index has only the name to go on. It has no way to tell an open assignment from a completed one. A rule about one *open* quest per hero would require a different design.

### Read the board after a failed write

```mamba
present waitForIt db.quests.find({hero: 'Grace'}).toArray()
present waitForIt db.quests.find({title: 'Light the lamps'}).toArray()
present waitForIt db.quests.indexes()
```

Expect one water quest, `[]` and index descriptions for `_id_` and `hero_1`. Find the unique flag on `hero_1`. The second read succeeded and found no lamps. The previous write failed. Which of those operations ran `onFail`?

Now test the guild’s title and status rules with one intentionally incomplete document. Use this once, in your fresh practice database only.

```mamba
result = waitForIt db.quests.insertOne {hero: 'Lin'}
present waitForIt db.quests.findOne {_id: result.insertedId}
```

Lin gets an `_id` and a hero field. There’s no title and no default status. Put a mark beside each missing check in your table. Leave the example here as evidence. Next session’s application will use a separate database.

### Ask how much work a search did

We have three documents and only one bell quest. Copy this operation somewhere you can reuse it. Run it once before adding a title index. Then change just the filter to `{_id: make ObjectId 'PASTE_BELL_ID'}` using your actual id and run it again.

```mamba
filter = {title: 'Ring the bell'}
report = waitForIt db.quests.find(filter).explain 'executionStats'
stats = report.executionStats
present JSON.stringify report.queryPlanner.winningPlan
present stats.nReturned, stats.totalDocsExamined, stats.totalKeysExamined
```

The long line is the winning plan. The short line counts results, documents examined and index keys examined, in that order. For the title, look for `COLLSCAN` and `1 3 0`. For the identity, look for the special id lookup (sometimes called `IDHACK`) or a scan of the `_id_` index. Stage names vary by server version. Use the [explain results guide](https://www.mongodb.com/docs/manual/reference/explain-results/) to interpret your output.

Now replace the operation with this one and run it.

```mamba
present waitForIt db.quests.createIndex {title: 1}
```

Expect `title_1`. Restore the **original title search** above, keeping the same spelling and case. Run it once more. Find `IXSCAN` inside the plan if MongoDB chose the index. The outer `FETCH` can mean that the server retrieved the actual document after locating an index entry.

| Search | Stage or index name | Returned | Documents examined | Keys examined |
|---|---|---|---|---|
| Title before | | | | |
| Bell id | | | | |
| Title after | | | | |

Copy this table into your notes. An indexed title search here might show `1 1 1`. If the planner picks a scan twice, record both scans. On three cards, reading the whole board can be a reasonable choice. Your evidence is the plan and the work it reports. It takes a different experiment to measure the speed of a busy service.

![](trace:titleIndex)

### A checkpoint you can break

Try this on the page. It models a desk keeping an extra list by hero. Both the array and the `Map` live in memory. The question here is whether we can keep them in agreement when a write fails. Look for the earliest line where the board could change.

```mamba run=checkpoint-4-5
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

cards = []
byHero = make Map

fileQuest = (card) ->
  return no if byHero.has card.hero
  cards.push card
  byHero.set card.hero, card
  yes

bell = {title: 'Ring the bell', hero: 'Ada'}
water = {title: 'Fetch the water', hero: 'Grace'}
lamps = {title: 'Light the lamps', hero: 'Grace'}
check fileQuest(bell), 'Ada gets the bell'
check fileQuest(water), 'Grace gets the water'
check fileQuest(lamps) is no, 'the second Grace assignment fails'
check cards.length is 2, 'the board still holds two cards'
check byHero.get('Grace').title is water.title, 'the first assignment survives'

scan = (hero :: String) ->
  seen = 0
  matches = []
  forEvery card in cards
    seen += 1
    matches.push card if card.hero is hero
  {seen, matches}

report = scan 'Grace'
check report.seen is 2, 'the scan visited both cards'
check report.matches.length is 1, 'only one matched'
check report.matches[0] is byHero.get('Grace'), 'both paths found the same card'
check scan('Lin').matches.length is 0, 'a successful search can be empty'
present 'ok: checkpoint-4-5'
```

![](checkpoint:checkpoint-4-5)

Move `cards.push card` just above `return no if byHero.has card.hero`. Predict which check will fail first. The clerk still says the duplicate failed. What will someone looking at the board see? Restore the order and run again. This model can test the sequence of decisions. Only the driver exercise tested the database.

## Where it breaks

![](diagram:session-4-5/fig2-diagnosis)

### Data in a variable

Your program says the hero changed. A fresh reader still sees Ada. Look at the line that made the change. Did it assign to `saved.hero`, or did it send `updateOne` and wait for the result? Test the difference without writing anything. Replace the operation and use your bell receipt.

```mamba
identity = make ObjectId 'PASTE_BELL_ID'
card = waitForIt db.quests.findOne {_id: identity}
card.hero = 'Jo'
reread = waitForIt db.quests.findOne {_id: identity}
present card.hero, reread.hero
```

Expect `Jo Ada`. A printed object tells you what’s in the local variable. A second lookup tells you what another reader can get from the collection. In the Express version, wait for the write to succeed before reporting a successful create. Keep the receipt and verify it through a new read.

If you get `null` even with the right type of id, first compare the printed database name with your notes. Then list these practice cards and check the exact 24 characters. If the ping line never appears, investigate the connection first. Confirm the local service is running and the URI uses the correct host and port. A failed connection can’t tell you whether any quests exist.

### No unique rule

Suppose two clerks both ask, “Does Grace have a card?” The board is empty. They both hear “no” before either writes. Each clerk can pass the same check and then assign Grace a quest. Draw the four actions in time order. Which step should the database refuse?

Inspect `present waitForIt db.quests.indexes()`. If there’s no unique index on `hero`, a second write with that name can succeed. If the build itself failed, check the existing assignments before trying again. Correct a practice record by identity only when you know which assignment is wrong. On a real board this decision belongs to the people responsible for those records.

If a duplicate is refused even though you see no repeated name, look at the key value in the error. Our [single-field unique index](https://www.mongodb.com/docs/manual/core/index-unique/) also keeps an entry for a missing hero. That entry uses the same key as `null`. Try the unassigned cards below to see why this matters.

### Scan

The clerk gets the right answer but examines every card. Read the winning plan for the filter the clerk actually used. An index on `hero` doesn’t put the titles in order. A search for a common title can also bring back enough of the collection that scanning it makes sense.

Check which documents you asked MongoDB to return. Fetching everything with `find({}).toArray()` and using `_.filter` afterward forces Node to receive every card before it can discard any. Put the condition into the database filter and compare the number returned with the number examined. Which cost did you remove even if MongoDB still scans the collection?

## Your turn

Use the same operation slot. Keep a note of your predictions and the actual results. Run each new insert once.

1. Give another village a quest with the same title. Use `result = waitForIt db.quests.insertOne {title: 'Ring the bell', hero: 'Kai', status: 'open'}` followed by `present result.insertedId.toHexString()`. Can the title index accept this? Can the hero index?
2. Run the title report again. Expect two matches. How many documents and index entries did your server examine? Look up the original bell receipt again. Which hero do you get? What could go wrong if a receipt supplied only a title?
3. Use `present waitForIt db.quests.insertOne {title: 'Find the key', status: 'open'}` to post a job nobody has taken. Then change just the title to `Find the map` and run again. Predict what MongoDB will print for the duplicate value.
4. Give the map quest an explicit `hero: nothing` and retry. Why does the same key still collide? Read the opening of [Sparse indexes](https://www.mongodb.com/docs/manual/core/index-sparse/). Which of those cards would a sparse index skip? Which would it include?
5. Finish the two boxes on your drawing. Add the index names to the correct side. Show what travels each way during a read. Cross out Node and tell another reader what they would need to retrieve Ada’s card.

You should see one successful unassigned post followed by two `11000` errors for the null key. A sparse index skips a document that omits the field. A field explicitly set to `nothing` is present and still gets an entry. Our plain index taught us something worth changing before we let the whole guild post unassigned work.

## The quest

![](diagram:session-4-5/fig3-evidence)

Finish `VAULT.md` for the next shift. A new clerk should be able to find the right bell quest even though the board now has two. Give them six short sections.

- **Where to look.** Name the practice database and collection. Include the two boxes showing who holds the connection and who keeps the documents.
- **What a card needs.** Include your field table and the actual bell document with its assigned `_id`. Mark which rules the database enforced and what happened to Lin’s title and status.
- **How to follow a receipt.** Compare the two visits to `/quests/1` with the later read by ObjectId. Explain what stopped, what kept running and why a text lookup returned `null`.
- **Which writes failed.** Show the index command. Give the error code and the conflicting value for the failed build and for the rejected insert after the repair.
- **How searches worked.** Include your three plan rows and the result after Kai joined. Use your own counts. Explain how you can get the same answer with different amounts of work.
- **What to change.** The guild wants to allow many unassigned quests. Write the rule for a named hero and the reason to leave `hero` out entirely on an unassigned card.

Stage `VAULT.md` and the dependency changes from installing the driver in `package.json` and `package-lock.json`. Check `git diff --cached` before committing. Leave private settings, database files and experimental runner copies out. Keep the local runner for your own next read.

### What if two tabs try to save?

Try **Give both tabs the same starting point** in Kofu’s [Database integration guide](https://kofu.codecomeup.com/docs/database/). This is a separate practice project. You’ll run both writes from one program. Imagine you check **Buy milk** on your phone just as an old tab on your laptop tries to clear it. Both have the right task ID. What other clue can the database check?

![](checkpoint:tabs)

The phone saved revision 5. The laptop still asked to change revision 4. Try the second write again with revision 5 and predict all three lines before you run it.

## Side quests

In [Objects](/docs/basics/objects/), try the field-presence example with an unassigned card. Predict which keys survive a trip through JSON. In [waitForIt](/docs/basics/waitforit/), compare a completed search with no result to a failed lookup. Which case would justify a 404 on an item route?

Compare a relational design with the document design. In SQL you might keep one row per quest and one row per checklist step, connected by the quest id. In MongoDB you might keep the steps in an array inside each quest. Draw both versions for one bell and three steps. Which arrangement makes it easiest to bring back one whole checklist? What would you search to list every unfinished step across the guild?

Price one more index. If readers almost always present a receipt and seldom ask for titles, which index is earning its upkeep? Explain why the guild might keep the hero index even if nobody searches by hero.

## Before next session

Bring `VAULT.md` to [The Vault Keeper](/learn/4-6-the-vault-keeper/). Leave the practice collection as it stands. We’ll start the application with a fresh database named `guild_keeper`. The application will check the title and supply a default status. The new hero index will be both unique and sparse.

Read the opening of the [Mongoose schema guide](https://mongoosejs.com/docs/guide.html), the section on [unique indexes and validation](https://mongoosejs.com/docs/validation.html#the-unique-option-is-not-a-validator) and the first example in [Queries](https://mongoosejs.com/docs/queries.html). Which layer should reject Lin’s unfinished card? Which layer refused the second Grace assignment?

Leave Express stopped. Keep the local MongoDB service available for the next exercise or start it again when you return.
