---
title: The Guild Hall
subtitle: Messages, inventory, and a small social world
hook: "Bran sends Sera two letters and picks up two bottles of lamp oil. Which action should give you two rows? Build both features, then try to spend the last bottle twice."
read: 70
artifact: "A local Kofu and Express guild hall with private messages, a shared catalog and transfers between accounts"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/project-templates/
  - /ecosystem/kofujs/
say:
  - "Bran sends Sera a second letter. Which index would accidentally block it?"
  - "Which document changes when Sera takes a bottle from her own pack?"
  - "Bran has one bottle left and Sera has no room. What should each pack show after a transfer?"
---

## The hook

Bran writes to Sera.

> The gate is shut.

A minute later he sends another letter.

> Meet me at the east bridge. Bring a lantern.

Sera needs both. Over at the counter, Bran picks up a bottle of lamp oil, remembers how far it is to the bridge and goes back for another. He checks his pack. He wants to see **Lamp oil 2** on one line.

You’re building the hall that keeps track of both errands. Start with four slips of paper. Write one action on each. Draw a box around the actions you’d combine into a single database record. Which two ids would you use to find that record again?

There’s a third account, Ivo. He has a perfectly good login. He also has the address of the first letter. Before you write a route, decide what he should get when he opens it. What should Bran get at that same address?

## The idea

### What can happen twice?

In [Blood Oaths](/learn/4-14-blood-oaths/) you put a unique index on a pair. Try that on `sender` and `recipient`. Both letters have exactly the same pair. MongoDB would refuse the directions to the bridge.

Each letter needs its own id. One account can send many messages and one account can receive many messages. Those are two **one-to-many** relationships. Each message stores one sender and one recipient. You can index each field to find the right letters and still allow the pair to repeat.

Now try last session’s index on `owner` and `item`. One owner can carry many items. Many owners can carry supplies from the same catalog entry. A **holding** joins an owner to a catalog entry. That’s the **many-to-many** relationship. The detail on this pair is `qty`, just as the detail on an oath was `role`.

| Record | What it remembers | What a second trip adds |
|---|---|---|
| Message | Bran → Sera, “The gate is shut.” | A new letter with its own text and id |
| Item | Lamp oil, kind `potion` | Nothing. Everyone uses this definition. |
| Holding | Bran + Lamp oil, quantity 1 | One more on the same holding |

![](diagram:session-4-15/fig1-model)

If Sera takes a bottle too, draw her holding. Which number should change when Bran spends one?

### Give each reader a prediction

The [spellbook](/learn/4-13-the-second-contract/) looked up a spell by id **and** owner and gave another owner a 404. Here you’ll distinguish a missing letter from an existing one that a reader may not open. That choice reveals whether the id exists. It still has to keep the contents private.

Write your answers for Ivo and Bran before checking this table. Assume each person is signed in, and use the same message id throughout.

| Request | Expected result |
|---|---|
| Bran asks for `GET /api/outbox` | 200, with his letter and Sera’s name |
| Sera asks for `GET /api/inbox` | 200, with the letter and Bran’s name |
| Sera opens `GET /api/messages/:id` | 200, with the letter |
| Ivo opens it | 403, an error with no letter |
| Bran opens it | 403 too. His copy is in the outbox. |

A missing or invalid bearer token gets 401. With a valid token, a malformed id gets 400 and a well-formed id that matches nothing gets 404. Every error here has an `error` string. In particular, a 403 with the letter tucked into another field would still be a leak.

![](trace:hallDoors)

### Count the writes

A spend changes one holding. A transfer changes two. Imagine Bran has one bottle left. Two requests arrive together and each asks to spend one. If both handlers read 1 and both save 0, how many success replies could the server send? A final balance of 0 alone won’t catch that mistake.

Now imagine that Bran sends the bottle to Sera. Each holding here has room for 99 of that item. Sera already has 99. If your handler subtracts first and discovers her full pack second, where did the bottle go?

You’ll build a **conditional update** for the first problem and a **transaction** for the second. Save those two situations as tests. They’ll tell you more than a successful trip to the counter.

## The demonstration

Try the models and the reader check from your drawing first. The sections below give you working files to compare with yours. Plan on two sittings if you like. Finish the API checks in the first and build the screen in the second.

### Start a separate hall database

Use Node 24, Bash, OpenSSL, a local MongoDB server (`mongod`) and the MongoDB shell (`mongosh`). Use the same MambaScript and Kofu 2.0.3 packages as in [the primer](/learn/4-10-the-illusionist-s-primer/). If a pinned package is unavailable, do the drawing and the runnable checkpoint while you wait. Stop the oaths API and any older webpack server.

MongoDB needs a replica set for this local transaction. A **replica set** usually has several servers. We’ll run a single member to practice transactions. It gives us no backup. This exercise uses only fictional accounts on a trusted local machine. Anyone with access to this unprotected local database could read the data.

Use `mongod --version` and `mongosh --version` to check that both commands are available. If you need the server, revisit [The Vault](/learn/4-5-the-vault/). If you skipped the optional shell there, [install mongosh](https://www.mongodb.com/docs/mongodb-shell/install/) for this exercise.

**Terminal 1** stays open for the database. Give it a new, empty data directory outside both repositories. Stop if the name or port is already in use by another project. Leave your usual MongoDB service and its data directory alone.

```bash
mkdir -m 700 "$HOME/guildhall-data"
mongod --bind_ip 127.0.0.1 --port 27018 --dbpath "$HOME/guildhall-data" --replSet hall --oplogSize 64
```

Wait for the server to report that it’s listening. In **terminal 2**, run `mongosh --host 127.0.0.1 --port 27018`. Check the port in the connection message. At the MongoDB prompt, [initialize this new set](https://www.mongodb.com/docs/manual/reference/method/rs.initiate/) **once**.

```text
rs.initiate({_id: "hall", members: [{_id: 0, host: "localhost:27018"}]})
```

After the reply includes `ok: 1`, run `db.hello().isWritablePrimary`. If it says `false`, give the election a few seconds and check again. The **primary** is the member that can accept writes. Once it says `true`, type `exit` to return to Bash.

On a later day, run just the `mongod` command with that same directory and wait for the primary. The set remembers its name and its data. In the connection string below, `hall` names the set, `guildhall` names the database and `directConnection=true` points this practice client at the one local member.

### Set up the API

In terminal 2, start a new repository beside `spellbook-api`. Stop if the folder already exists. Use [Project templates](/docs/basics/project-templates/#one-server-or-two) to trace which process will receive a request. You’ll build the routes here by hand.

```bash
cd ~/projects
mkdir hall-api && cd hall-api
```

Run the following inside the new folder. The key stays in your local file. In every new terminal you use for the API or its checks, clear any old exported settings with the same `unset` line.

```bash
git init -b main
printf 'node_modules/\n.env\n' > .gitignore
npm init -y
npm install --save-exact mambascript@2.0.3
npm install express@5 dotenv@18 mongoose@9 bcryptjs@3 jsonwebtoken@9 cors@2
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
printf 'MONGODB_URI=\nJWT_SECRET=\nPAGE_ORIGIN=\nPORT=\n' > .env.example
if git check-ignore -q .env && test ! -e .env
then
  (umask 077
   key=$(openssl rand -hex 32) &&
   printf 'MONGODB_URI=mongodb://127.0.0.1:27018/guildhall?replicaSet=hall&directConnection=true\nJWT_SECRET=%s\nPAGE_ORIGIN=http://localhost:5173\nPORT=4100\n' "$key" > .env)
fi
```

### Give a name to the account

Start with `accounts.mamba` from [4.13](/learn/4-13-the-second-contract/#keep-the-account-rules-intact). Keep its password checks and the one-hour expiry. Add a trimmed display name, return the account id and set the audience to `guild` in **two** places. How would a missing change in the verifier show up on the first inbox request?

Here’s the complete `accounts.mamba` for comparison. On registration the user gets an id to share with a sender. Only login returns a token. Even when login explicitly selects the hash to compare passwords, you choose which fields leave the API.

```mamba
grab {randomBytes} from 'node:crypto'
grab express from 'express'
grab jwt from 'jsonwebtoken'
grab mongoose from 'mongoose'
grab bcrypt from 'bcryptjs'

User = mongoose.model 'User', make mongoose.Schema {
  name: {type: String, required: yes, trim: yes}
  email: {type: String, required: yes, unique: yes}
  passwordHash: {type: String, required: yes, select: no}
}
accounts = express.Router()
secret = process.env.JWT_SECRET
cost = 12
dummy = missing

prepare = ->
  unless /^[a-f0-9]{64,}$/.test secret or ''
    panic 'Check JWT_SECRET'
  waitForIt User.init()
  dummy = waitForIt bcrypt.hash randomBytes(24).toString('hex'), cost

credentials = (body) ->
  return nothing unless typeof body?.email is 'string' and typeof body.password is 'string'
  email = body.email.trim().toLowerCase()
  password = body.password
  return nothing unless /^[^@\s]+@[^@\s]+$/.test email
  return nothing unless Array.from(password).length >= 15
  return nothing if bcrypt.truncates password
  {email, password}

accounts.post '/register', (req, res) ->
  data = credentials req.body
  unless data
    return res.status(400).json error: 'Check email and password length'
  name = req.body.name
  unless typeof name is 'string' and name.trim()
    return res.status(400).json error: 'Enter a display name'
  name = name.trim()
  email = data.email
  passwordHash = waitForIt bcrypt.hash data.password, cost
  user = waitForIt User.create {name, email, passwordHash}
  res.status(201).json {_id: user._id, name, email}

accounts.post '/login', (req, res) ->
  refuse = -> res.status(401).json error: 'Check email and password'
  data = credentials req.body
  return refuse() unless data
  user = waitForIt User.findOne({email: data.email}).select '+passwordHash'
  hash = if user then user.passwordHash otherwise dummy
  valid = waitForIt bcrypt.compare data.password, hash
  return refuse() unless user and valid
  options = {algorithm: 'HS256', audience: 'guild', expiresIn: '1h'}
  token = jwt.sign {sub: String(user._id)}, secret, options
  res.json {token, _id: user._id, name: user.name, email: user.email}

requireUser = (req, res, next) ->
  refuse = ->
    res.set 'WWW-Authenticate', 'Bearer'
    res.status(401).json error: 'Log in again'
  parts = /^Bearer +([^\s]+)$/i.exec req.get('Authorization') or ''
  return refuse() unless parts
  claims = missing
  attempt
    claims = jwt.verify parts[1], secret, {algorithms: ['HS256'], audience: 'guild'}
  onFail err
    return refuse() if err areYouA jwt.JsonWebTokenError
    panic err
  return refuse() unless Number.isInteger claims.exp
  return refuse() unless typeof claims.sub is 'string' and /^[a-f0-9]{24}$/.test claims.sub
  req.userId = claims.sub
  next()

share {User, accounts, prepare, requireUser}
```

### Give the catalog a rule you can test

Save `item.mamba`. A name identifies one catalog entry in this little shop. Can you spot the field we’ve deliberately left out?

```mamba
grab mongoose from 'mongoose'

itemSchema = make mongoose.Schema {
  name: {type: String, required: yes, trim: yes, unique: yes}
  kind: {type: String, required: yes, enum: ['potion', 'gear', 'clothing']}
}
Item = mongoose.model 'Item', itemSchema
share Item
```

In a second file, `kind.mamba`, test a fourth kind without writing anything. `npx mamba --strict kind.mamba` should report a `ValidationError` about `scroll` on the `kind` path. A connection failure or a missing package wouldn’t prove the rule.

```mamba
grab Item from './item.mamba'

attempt
  waitForIt Item.validate {name: 'Scroll', kind: 'scroll'}
  panic 'The enum accepted scroll'
onFail err
  panic err unless err.errors?.kind?.kind is 'enum'
  present err.name, err.errors.kind.message
```

### Write the two relationships

Start `server.mamba` here. **Append each server block in order**, through the startup code. The configuration import goes first because the accounts module reads the key when it loads.

```mamba
grab 'dotenv/config'
grab express from 'express'
grab cors from 'cors'
grab mongoose from 'mongoose'
grab {User, accounts, prepare, requireUser} from './accounts.mamba'
grab Item from './item.mamba'

mongoose.set 'transactionAsyncLocalStorage', yes
app = express()
app.use cors {origin: process.env.PAGE_ORIGIN}
app.use (req, res, next) ->
  res.set 'Cache-Control', 'no-store'
  next()
app.use express.json()
app.use '/api', accounts

id = mongoose.Schema.Types.ObjectId
messageSchema = make mongoose.Schema {
  sender: {type: id, ref: 'User', required: yes, index: yes}
  recipient: {type: id, ref: 'User', required: yes, index: yes}
  body: {type: String, required: yes, trim: yes, maxlength: 2000}
}, {timestamps: yes}
Message = mongoose.model 'Message', messageSchema

holdingSchema = make mongoose.Schema {
  owner: {type: id, ref: 'User', required: yes}
  item: {type: id, ref: 'Item', required: yes}
  qty: {type: Number, required: yes, min: 0, max: 99}
}
holdingSchema.index {owner: 1, item: 1}, {unique: yes}
Holding = mongoose.model 'Holding', holdingSchema
```

Try to say the rule for each index out loud. The message indexes let us look up either side. The compound holding index forbids the same pair twice. It still lets Sera carry the very same catalog item as Bran.

### Follow a letter to the reader

Append these helpers and handlers to `server.mamba`. First, see if you can write `readMessage` with just the table above. Where does the server learn who’s asking?

```mamba
refuse = (status, message) ->
  err = make Error message
  err.status = status
  err.publicMessage = message
  panic err

validId = (value) ->
  typeof value is 'string' and /^[a-f0-9]{24}$/i.test value

otherUser = (value, userId) ->
  unless validId(value) and value.toLowerCase() isnt userId
    refuse 400, 'Choose another account by id'
  unless waitForIt User.exists {_id: value}
    refuse 404, 'No such account'
  value

sendMessage = (req, res) ->
  body = req.body?.body
  unless typeof body is 'string' and body.trim() and body.trim().length <= 2000
    refuse 400, 'Enter a message up to 2000 characters'
  recipient = waitForIt otherUser req.body.recipient, req.userId
  letter = waitForIt Message.create {sender: req.userId, recipient, body}
  res.status(201).json letter

newest = {createdAt: -1, _id: -1}

inbox = (req, res) ->
  query = Message.find({recipient: req.userId}).sort newest
  rows = waitForIt query.populate 'sender', 'name'
  res.json rows

outbox = (req, res) ->
  query = Message.find({sender: req.userId}).sort newest
  rows = waitForIt query.populate 'recipient', 'name'
  res.json rows

readMessage = (req, res) ->
  message = waitForIt Message.findById(req.params.id).populate 'sender', 'name'
  unless message
    return res.status(404).json error: 'No such message'
  if String(message.recipient) isnt req.userId
    return res.status(403).json error: 'Forbidden'
  res.json message

app.post '/api/messages', requireUser, sendMessage
app.get '/api/inbox', requireUser, inbox
app.get '/api/outbox', requireUser, outbox
app.get '/api/messages/:id', requireUser, readMessage
```

Trace the two people in `sendMessage`. The caller chooses the **recipient**. The server takes the **sender** from the verified token, even if the caller supplies a different sender in the JSON. An id with uppercase hex digits still identifies the same account, so `otherUser` normalizes it before checking for mail to yourself.

In the inbox, [populate](https://mongoosejs.com/docs/populate.html) asks for the sender’s name. Mongoose includes the id by default. The recipient on the individual message stays an ObjectId. `String(message.recipient)` lets us compare it to the string that `requireUser` put on the request. The test has to come before sending the letter. An inbox filter can’t protect a separate request for a single message.

### Stock the shelves

Append this to `server.mamba`. `POST /api/items/seed` is a practice shortcut. Any signed-in learner can use it. Each upsert looks up a name and inserts its fields only when it’s new. The first seed in an empty hall gets 201. Running it again gets 200 with the same three items.

```mamba
catalog = [
  {name: 'Glow lantern', kind: 'gear'}
  {name: 'Lamp oil', kind: 'potion'}
  {name: 'Trail boots', kind: 'clothing'}
]
listItems = (req, res) ->
  rows = waitForIt Item.find().sort {name: 1}
  res.json rows

seedItems = (req, res) ->
  created = no
  forEvery item in catalog
    result = waitForIt Item.updateOne {name: item.name}, {$setOnInsert: item}, {upsert: yes, runValidators: yes}
    created = yes if result.upsertedCount
  res.status 201 if created
  listItems req, res

pack = (req, res) ->
  rows = waitForIt Holding.find({owner: req.userId}).populate 'item', 'name kind'
  res.json rows

app.post '/api/items/seed', requireUser, seedItems
app.get '/api/items', requireUser, listItems
app.get '/api/pack', requireUser, pack
```

A pack row comes back with `row.item.name`, `row.item.kind` and `row.qty`. Draw a line between the two fields that came from the catalog. Look for that same division when you build the screen.

### Spend the last bottle once

Append this to `server.mamba`. Read the filter as a question. “Does this owner have a holding for this item **with at least this much left**?”

```mamba
validateChange = (item, amount) ->
  refuse 400, 'Check item id' unless validId item
  unless Number.isSafeInteger(amount) and amount > 0
    refuse 400, 'Enter a positive whole number'

spend = (ownerId, itemId, amount) ->
  validateChange itemId, amount
  filter = {owner: ownerId, item: itemId, qty: {$gte: amount}}
  update = {$inc: {qty: -amount}}
  row = waitForIt Holding.findOneAndUpdate filter, update, {returnDocument: 'after'}
  refuse 409, 'not enough' unless row
  row

spendRoute = (req, res) ->
  row = waitForIt spend req.userId, req.body?.item, req.body?.amount
  res.json row
```

[MongoDB checks the filter when it updates a document](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/). The first spend finds 1 and decrements it to 0. For the next spend, `qty >= 1` is false. The query returns no document, `refuse` throws and Express 5 forwards the rejection to the error handler we’ll add below.

Two details matter. The amount must be a positive whole number because subtracting a negative amount would give the caller more. And `returnDocument: 'after'` asks for the quantity the browser should show after success.

![](trace:hallTransfer)

### Put the bottle in Sera’s pack

Append the remaining inventory code. The first operation in `credit` creates an empty holding if necessary. The compound index keeps each pair unique. The next operation increments only when the result will fit. For a credit of one, what’s the largest starting quantity that can match?

```mamba
credit = (owner, item, amount) ->
  pair = {owner, item}
  waitForIt Holding.updateOne pair, {$setOnInsert: {qty: 0}}, {upsert: yes}
  filter = {owner, item, qty: {$lte: 99 - amount}}
  update = {$inc: {qty: amount}}
  row = waitForIt Holding.findOneAndUpdate filter, update, {returnDocument: 'after'}
  refuse 409, 'Pack limit is 99' unless row
  row

give = (req, res) ->
  item = req.body?.item
  amount = req.body?.amount
  validateChange item, amount
  refuse 409, 'Pack limit is 99' if amount > 99
  refuse 404, 'No such item' unless waitForIt Item.exists {_id: item}
  row = waitForIt credit req.userId, item, amount
  res.status(201).json row

transfer = (req, res) ->
  item = req.body?.item
  amount = req.body?.amount
  to = waitForIt otherUser req.body?.to, req.userId
  info = waitForIt mongoose.connection.db.admin().command {hello: 1}
  refuse 503, 'Transfer needs a replica set' unless info.setName
  result = waitForIt mongoose.connection.transaction ->
    yours = waitForIt spend req.userId, item, amount
    theirs = waitForIt credit to, item, amount
    {yours, theirs}
  res.json result

app.post '/api/pack/give', requireUser, give
app.post '/api/pack/spend', requireUser, spendRoute
app.post '/api/pack/transfer', requireUser, transfer
```

Look at the two waits inside `transaction`. If the debit fails, the credit never runs. If the credit fails, the transaction rolls back the debit. The `transactionAsyncLocalStorage` setting above lets [Mongoose pass the transaction session](https://mongoosejs.com/docs/transactions.html#using-asynclocalstorage) to the queries inside both helpers. Without it, these helpers would need the session passed explicitly. Keep the operations in order and the HTTP response **outside** the transaction. The driver can retry the work.

`give` is another practice shortcut. It lets a signed-in user add supplies to their own pack without paying. We keep zero-count holdings, so an empty holding can safely sit there between the two operations. In a real shop you’d also need a rule about who can issue supplies.

### Start listening

Finish `server.mamba`. The API waits for the indexes before accepting requests. The errors below return messages we chose for a reader. Database errors can include private fields, so leave raw errors out of replies.

```mamba
app.use (req, res) -> res.status(404).json error: 'Not found'
app.use (err, req, res, next) ->
  return next err if res.headersSent
  if err.publicMessage
    return res.status(err.status).json error: err.publicMessage
  if err.code is 11000
    return res.status(409).json error: 'Duplicate entry'
  if err.name in ['CastError', 'ValidationError'] or err.status is 400
    return res.status(400).json error: 'Check the id or request body'
  if err.status is 413
    return res.status(413).json error: 'Request too large'
  res.status(500).json error: 'Server error'

start = ->
  panic 'JWT_SECRET is required' unless process.env.JWT_SECRET
  panic 'MONGODB_URI is required' unless process.env.MONGODB_URI
  panic 'PAGE_ORIGIN is required' unless process.env.PAGE_ORIGIN
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForIt prepare()
  waitForAll [Message.init(), Item.init(), Holding.init()]
  port = Number process.env.PORT or 4100
  app.listen port, '127.0.0.1', (err) ->
    panic err if err exists
    present "listening on #{port}"

start().catch (err) ->
  complain if err.message is 'JWT_SECRET is required' then err.message otherwise 'Check MongoDB and local settings'
  process.exit 1
```

In terminal 2, run `npx mamba --strict server.mamba`. Wait for `listening on 4100`. In **terminal 3**, enter `~/projects/hall-api`, clear old settings and check the first refusal.

```bash
cd ~/projects/hall-api
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
curl -i http://localhost:4100/api/inbox
```

Expect 401 and a JSON error. If you get a connection error, check the API terminal first. A server that hasn’t finished connecting to MongoDB can’t answer that request.

### Try three accounts on the same URL

Save `verify.mamba` in the API folder. The script makes fresh fictional accounts for each run. It keeps their random passwords and tokens in memory, so you’ll register separate accounts for the browser. Bran’s request falsely names Ivo as its sender. Predict which name Sera will see.

```mamba
grab {randomBytes} from 'node:crypto'

base = 'http://localhost:4100/api'
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

call = (user, path, data) ->
  method = if data then 'POST' otherwise 'GET'
  headers = {}
  headers.Authorization = "Bearer #{user.token}" if user
  headers['Content-Type'] = 'application/json' if data
  body = JSON.stringify data
  waitForIt fetch base + path, {method, headers, body}

ask = (user, path, status, data) ->
  response = waitForIt call user, path, data
  check response.status is status, "#{path} expected #{status}, got #{response.status}"
  result = waitForIt response.json()
  if status >= 400
    check typeof result.error is 'string' and result.body is missing, 'error without letter body'
  result

account = (name) ->
  email = "#{name}-#{randomBytes(6).toString 'hex'}@example.test"
  password = randomBytes(20).toString 'hex'
  created = waitForIt ask nothing, '/register', 201, {name, email, password}
  login = waitForIt ask nothing, '/login', 200, {email, password}
  check created._id is login._id and created.token is missing, 'same account'
  login

bran = waitForIt account 'Bran'
sera = waitForIt account 'Sera'
ivo = waitForIt account 'Ivo'
body = 'The gate is shut.'
draft = {sender: ivo._id, recipient: sera._id, body}
letter = waitForIt ask bran, '/messages', 201, draft
path = "/messages/#{letter._id}"
sent = waitForIt ask bran, '/outbox', 200
received = waitForIt ask sera, '/inbox', 200
empty = waitForIt ask bran, "/inbox?userId=#{sera._id}", 200
check sent[0].recipient.name is 'Sera' and empty.length is 0, 'Bran sees only his copy'
sender = received[0].sender
check sender._id is bran._id and sender.name is 'Bran', 'sender came from token'
check sender.email is missing and sender.passwordHash is missing, 'only public fields'
present 'Inbox', received[0]
waitForIt ask nothing, path, 401
mine = waitForIt ask sera, path, 200
check mine.body is body, 'Sera got the letter'
waitForIt ask ivo, path, 403
waitForIt ask bran, path, 403
waitForIt ask sera, "/messages/#{randomBytes(12).toString 'hex'}", 404
waitForIt ask sera, '/messages/bad', 400
```

Run `npx mamba --strict verify.mamba`. Read the line beginning with `Inbox`. Copy just the fictional message id. In `mongosh --host 127.0.0.1 --port 27018 guildhall`, substitute that id below.

```text
db.messages.findOne({_id: ObjectId("MESSAGE_ID")}, {sender: 1})
```

Compare the stored `sender` with the object the inbox returned. Which one has a name? Leave the shell with `exit`.

### Make the second write fail

Append this to `verify.mamba`. Before running it, write the two balances you expect after each transfer. Then predict the two statuses from the last-bottle race. Does their order matter?

```mamba
before = waitForIt ask bran, '/items', 200
expected = if before.length < 3 then 201 otherwise 200
items = waitForIt ask bran, '/items/seed', expected, {}
waitForIt ask bran, '/items/seed', 200, {}
oil = items.find (row) -> row.name is 'Lamp oil'
boots = items.find (row) -> row.name is 'Trail boots'
check items.length is 3 and oil.qty is missing, 'shared catalog'
present 'Catalog', items
one = {item: oil._id, amount: 1}
gift = {one..., to: sera._id}
balance = (user, expected) ->
  rows = waitForIt ask user, '/pack', 200
  matches = rows.filter (row) -> row.item._id is oil._id
  check matches.length is 1 and matches[0].qty is expected, "#{user.name} has #{expected}"
  matches[0]

waitForIt ask bran, '/pack/give', 201, {one..., amount: 2}
waitForIt ask bran, '/pack/give', 201, {item: boots._id, amount: 1}
waitForIt ask bran, '/pack/give', 201, one
present 'After two gives', waitForIt balance bran, 3
waitForIt ask bran, '/pack/spend', 200, one
waitForIt ask bran, '/pack/spend', 409, {one..., amount: 50}
waitForIt balance bran, 2
waitForIt ask bran, '/pack/transfer', 200, gift
waitForIt balance bran, 1
waitForIt balance sera, 1

waitForIt ask sera, '/pack/give', 201, {one..., amount: 98}
waitForIt ask bran, '/pack/transfer', 409, gift
waitForIt balance bran, 1
waitForIt balance sera, 99
race = -> call bran, '/pack/spend', one
answers = waitForAll [race(), race()]
codes = answers.map (response) -> response.status
check codes.sort().join(',') is '200,409', 'only one request spent the last oil'
waitForIt balance bran, 0
waitForIt ask bran, '/pack/transfer', 409, {one..., to: ivo._id}
emptyPack = waitForIt ask ivo, '/pack', 200
check emptyPack.length is 0, 'no credit after refusal'
after = waitForIt ask bran, '/items', 200
check JSON.stringify(items) is JSON.stringify(after), 'same catalog'
```

Run `npx mamba --strict verify.mamba` again. The same three **names** get new account ids. Check your predictions against the fresh reads.

| Point in this run | Bran’s oil | Sera’s oil |
|---|---|---|
| Two gives and a spend of one | 2 | No holding yet |
| Spend 50 refused | 2 | No holding yet |
| Transfer one succeeds | 1 | 1 |
| Sera adds 98 and Bran tries to send one more | 1 | 99 |
| Two requests each try to spend Bran’s last one | 0 | 99 |

On the fourth line, a 409 by itself proves too little. Read Bran’s holding **after** Sera’s full pack refuses the credit. On the fifth, expect one 200 and one 409. `waitForAll` starts the requests together, but you can’t assume which one reaches the server first. Run the test several times. The filter is the reason the count is safe. A few successful runs alone can’t prove that every possible timing is safe.

### Put the hall on screen

Leave MongoDB and the API running. In terminal 3, create `hall-client` beside `hall-api` using [Build the browser project](/learn/4-10-the-illusionist-s-primer/#build-the-browser-project). Substitute `hall-client` for `primer` in the folder commands. Follow through `src/main.mamba` and stop before the quest rows. Set the HTML title to `Guild Hall`. Add these rules to the existing style block.

```css
span { flex: 1 1 14rem; overflow-wrap: anywhere }
p, li { overflow-wrap: anywhere }
h2 { margin: 1rem 0 .25rem; color: #214f64 }
ul { margin: 0 }
```

The [Kofu](/ecosystem/kofujs/) parent owns the token and shows the registration id so someone can address a letter. Adapt the spellbook’s `src/App.mamba` or use this file. The separate storage key keeps the two exercises from overwriting each other. Scripts on this origin can read session storage, so use only trusted code and practice accounts.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, form, input, button, p, komponent} from '@codecomeup/kofu/view'
grab Hall from './Hall.mamba'

base = 'http://localhost:4100'
key = 'hallToken'

blueprint App inheritsFrom Komponent
  state: ->
    token: sessionStorage.getItem(key) or ''
    name: ''
    email: ''
    password: ''
    notice: ''
    busy: no

  logout: =>
    sessionStorage.removeItem key
    @setState {token: '', name: '', email: '', password: '', notice: ''}

  enter: (event) =>
    event.preventDefault()
    return if @state.busy
    action = event.submitter?.value or 'login'
    name = @state.name
    email = @state.email
    password = @state.password
    @setState {busy: yes, notice: ''}
    attempt
      response = waitForIt fetch "#{base}/api/#{action}", {
        method: 'POST'
        headers: {'Content-Type': 'application/json'}
        body: JSON.stringify {name, email, password}
      }
      data = waitForIt response.json()
      unless response.ok
        return @setState notice: data.error
      if action is 'register'
        return @setState notice: "Registered. Copy your id to share with a sender and log in. #{data._id}"
      sessionStorage.setItem key, data.token
      @setState {token: data.token, password: ''}
    onFail err
      @setState notice: 'Check the API connection'
    regardless
      @setState busy: no

  present: ->
    token = @state.token
    name = @state.name
    email = @state.email
    password = @state.password
    notice = @state.notice
    busy = @state.busy
    if token
      return komponent Hall, {token, apiBase: base, logout: @logout}
    display = (event) => @setState name: event.target.value
    address = (event) => @setState email: event.target.value
    secret = (event) => @setState password: event.target.value
    main =>
      h1 'Guild Hall'
      p 'For a new account, use at least 15 characters and at most 72 UTF-8 bytes.'
      form {onsubmit: @enter}, ->
        input {'aria-label': 'Name', placeholder: 'Name for registration', value: name, oninput: display, disabled: busy}
        input {type: 'email', 'aria-label': 'Email', placeholder: 'Email', value: email, oninput: address, disabled: busy}
        input {type: 'password', 'aria-label': 'Password', placeholder: 'Password', value: password, oninput: secret, disabled: busy}
        button {value: 'login', disabled: busy}, 'Log in'
        button {value: 'register', disabled: busy}, 'Register'
      p {role: 'status'}, notice

share App
```

In `src/Hall.mamba`, try drawing the four lists from memory first. Which ones need a second account’s name? Which one has quantities? Now follow one click on **Spend one** from the button to the request and back to the row.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, h2, form, input, button, p, ul, li, span} from '@codecomeup/kofu/view'

blueprint Hall inheritsFrom Komponent
  state: ->
    inbox: []
    outbox: []
    items: []
    pack: []
    recipient: ''
    draft: ''
    notice: ''
    busy: yes
    loaded: no

  komponentDidMount: ->
    @controller = make AbortController()
    @run 'load'

  komponentWillUnmount: -> @controller.abort()

  request: (path, data) =>
    {token, apiBase, logout} = @props
    {signal} = @controller
    method = if data then 'POST' otherwise 'GET'
    headers = {Authorization: "Bearer #{token}"}
    headers['Content-Type'] = 'application/json' if data
    body = JSON.stringify data
    response = waitForIt fetch "#{apiBase}/api/#{path}", {method, headers, body, signal}
    if response.status is 401 and not signal.aborted
      logout()
      panic 'Session ended'
    result = waitForIt response.json()
    unless response.ok
      err = make Error result.error
      err.notice = "#{response.status} · #{result.error}"
      panic err
    result

  run: (action, value) =>
    {signal} = @controller
    @setState {busy: yes, notice: ''}
    attempt
      if action is 'load'
        [inbox, outbox, items, pack] = waitForAll [
          @request 'inbox'
          @request 'outbox'
          @request 'items'
          @request 'pack'
        ]
        return if signal.aborted
        return @setState {inbox, outbox, items, pack, loaded: yes}
      if action is 'send'
        waitForIt @request 'messages', {recipient: @state.recipient.trim(), body: @state.draft}
        return if signal.aborted
        @setState {draft: '', notice: 'Sent'}
        outbox = waitForIt @request 'outbox'
        return @setState {outbox} unless signal.aborted
      if action is 'read'
        letter = waitForIt @request "messages/#{value}"
        return @setState {notice: letter.body} unless signal.aborted
      if action is 'take'
        waitForIt @request 'pack/give', {item: value, amount: 1}
        pack = waitForIt @request 'pack'
        return @setState {pack, notice: 'Added one'} unless signal.aborted
      if action is 'spend'
        row = waitForIt @request 'pack/spend', {item: value, amount: 1}
        return if signal.aborted
        pack = @state.pack.map (old) ->
          if old._id is row._id then { old..., qty: row.qty } otherwise old
        @setState {pack, notice: 'Spent one'}
    onFail err
      unless signal.aborted
        @setState notice: err.notice or 'Check the list before retrying.'
    regardless
      @setState {busy: no} unless signal.aborted

  compose: (event) =>
    event.preventDefault()
    @run 'send' unless @state.busy

  takeOne: (id) => => @run 'take', id
  spendOne: (id) => => @run 'spend', id
  readOne: (id) => => @run 'read', id

  present: ->
    locked = @state.busy or not @state.loaded
    address = (event) => @setState recipient: event.target.value
    write = (event) => @setState draft: event.target.value
    refresh = => @run 'load'
    main =>
      h1 'Guild Hall'
      button {onclick: @props.logout}, 'Log out'
      button {onclick: refresh, disabled: @state.busy}, 'Refresh'
      h2 'Compose'
      form {onsubmit: @compose}, =>
        input {'aria-label': 'Recipient id', placeholder: 'Recipient id', value: @state.recipient, oninput: address, disabled: locked}
        input {'aria-label': 'Message', placeholder: 'Message', value: @state.draft, oninput: write, disabled: locked}
        button {disabled: locked}, 'Send'
      p {role: 'status'}, @state.notice
      if @state.loaded
        h2 'Inbox'
        ul =>
          forEvery letter in @state.inbox
            li {key: letter._id}, =>
              span "#{letter.sender.name} · #{letter.body}"
              button {disabled: locked, onclick: @readOne(letter._id)}, 'Open'
        h2 'Outbox'
        ul =>
          forEvery sent in @state.outbox
            li {key: sent._id}, "#{sent.recipient.name} · #{sent.body}"
        h2 'Catalog'
        ul =>
          forEvery item in @state.items
            li {key: item._id}, =>
              span "#{item.name} · #{item.kind}"
              button {disabled: locked, onclick: @takeOne(item._id)}, 'Take one'
        h2 'Pack'
        ul =>
          forEvery row in @state.pack
            li {key: row._id}, =>
              span "#{row.item.name} #{row.qty} · #{row.item.kind}"
              button {disabled: locked, onclick: @spendOne(row.item._id)}, 'Spend one'

share Hall
```

Watch the two ids the button and the list use. The button sends the **item** id. The response names the **holding** that changed. The expression `{old..., qty: row.qty}` keeps the populated item already on screen and replaces only the quantity. Replacing the entire row with the spend reply would lose the item’s name.

An ordinary failure leaves the draft in the form. A 401 ends the session and clears the private screen, just as in the spellbook. If the send succeeds but the outbox refresh fails, check the outbox before trying to send again.

Run `npm run dev` and open `http://localhost:5173`. The script above has stocked the catalog. If it’s empty, run the complete API check first and choose **Refresh**.

### Predict the page check

What if Bran spends all three bottles while Sera still has one? This small model uses names as keys and runs entirely on the page. Try changing the key in both functions to just `item.name`. Which check fails first? Restore the owner before continuing.

```mamba run=checkpoint-4-15
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

letter = {sender: 'Bran', recipient: 'Sera', body: 'The gate is shut.'}
openLetter = (user) ->
  return {status: 403} unless letter.recipient is user
  {status: 200, body: letter.body}

check openLetter('Sera').body is letter.body, 'Sera opens the letter'
check openLetter('Bran').status is 403, 'Bran uses the outbox'
check openLetter('Ivo').body is missing, 'Ivo gets no text'

oil = {name: 'Lamp oil', kind: 'potion'}
kinds = ['potion', 'gear', 'clothing']
check kinds.includes(oil.kind) and not kinds.includes('scroll'), 'catalog kinds'

pack = {}
give = (owner, item, amount) ->
  key = "#{owner}:#{item.name}"
  pack[key] = (pack[key] or 0) + amount

spend = (owner, item, amount) ->
  key = "#{owner}:#{item.name}"
  unless Number.isSafeInteger(amount) and amount > 0
    return 400
  return 409 if (pack[key] or 0) < amount
  pack[key] -= amount
  200

give 'Bran', oil, 2
give 'Bran', oil, 1
give 'Sera', oil, 1
check Object.keys(pack).length is 2 and pack['Bran:Lamp oil'] is 3, 'one count per pair'
check spend('Bran', oil, 50) is 409 and pack['Bran:Lamp oil'] is 3, 'refusal keeps three'
check spend('Bran', oil, 3) is 200 and pack['Bran:Lamp oil'] is 0, 'Bran spends all three'
check pack['Sera:Lamp oil'] is 1 and oil.qty is missing, 'Sera keeps one and the catalog stays shared'
present 'ok: checkpoint-4-15'
```
![](checkpoint:checkpoint-4-15)

## Where it breaks

![](diagram:session-4-15/fig2-diagnosis)

### A correct inbox hides a mail leak

If the inbox looks right and Ivo gets the letter by id, trace the route for **Open**. Does a successful lookup send JSON before checking the recipient? If Sera gets 403 too, check whether you compared an ObjectId directly with a string. If the browser can’t read any status, look at the `OPTIONS` request and compare the page origin to `PAGE_ORIGIN`. A failed CORS check and a readable 403 need different fixes.

### Sera’s count moves when Bran spends

Compare `GET /api/items` and `GET /api/pack`. Find the id on the updated document. Is it a catalog item or a holding? A count belongs beside the populated `item`. If the server’s reply is right but the page is blank, look for `row.item.qty` in the view. If two rows appear for the same pair, inspect `db.holdings.getIndexes()` in the hall database. Look for one unique index containing both fields.

### Can a count really go below zero?

Prove it without changing a user’s pack. In the local API folder, save `probe.mamba`. Run it only with this exercise’s replica set and local settings. The script uses a separate practice collection, shows the result of an unchecked decrement and always asks MongoDB to abort the experiment.

```mamba
grab 'dotenv/config'
grab mongoose from 'mongoose'

attempt
  waitForIt mongoose.connect process.env.MONGODB_URI
  db = mongoose.connection.db
  rows = db.collection 'practice_counts'
  session = waitForIt mongoose.startSession()
  attempt
    session.startTransaction()
    test = waitForIt rows.insertOne {qty: 0}, {session}
    filter = {_id: test.insertedId}
    waitForIt rows.updateOne filter, {$inc: {qty: -1}}, {session}
    row = waitForIt rows.findOne filter, {session}
    present 'Unguarded', row.qty
  regardless
    waitForIt session.abortTransaction()
    waitForIt session.endSession()
regardless
  waitForIt mongoose.disconnect()
```

Run `npx mamba --strict probe.mamba`. Expect `Unguarded -1`. This raw update skips the model. Even on a Mongoose update, a schema minimum can’t replace the condition in the write. Copy the filter from `spend` onto paper and cross out the part missing in the probe.

If a transfer reports 503, the API reached a standalone database and stopped before debiting. Check the process in terminal 1, the `hall` replica set name, port 27018 and the API terminal’s exported settings. A wrong set name in the URI can also prevent startup entirely. Restart the API after fixing its settings. Keep the transaction in place.

## Your turn

1. Register Sera, Bran and Ivo in the browser using fictional addresses and separate practice passwords. Keep their ids and login details privately for later sessions. A duplicate address should get 409. A wrong password should get 401.
2. Log in as Bran. Enter an invalid recipient id, write the first letter and press **Send**. The draft should survive. Replace only the id with Sera’s and send both letters from the opening. Confirm there are two outbox rows. Log out.
3. Log in as Sera, open the first letter and inspect the message request in the Network panel. Check its status and URL. Repeat with a pack request. The token belongs in the authorization header. Keep headers and tokens out of your notes. Log in as Ivo and confirm his inbox is empty. Which test in `verify.mamba` goes further?
4. As Bran, take lamp oil twice. Spend one, reload and spend the last. Click **Spend one** again. Look for 409 and a count of 0. Slow the connection in the Network panel, take one more bottle and spend it. Does the quantity change while the server is still deciding? Restore the normal connection.
5. Add cases to `verify.mamba` for a negative amount, a fraction, a string and a missing item. Expect 400 and reread the balance. Make two simultaneous gives to a new account for the same item. Check that there’s one holding and both successful gives count.
6. Stop the webpack server with **Ctrl+C** and run `npm run build` in the client. Confirm you can start the API and client again with the saved database. The page check alone can’t exercise the database, server or browser.

### Look over Sera’s shoulder

Compare your result from step 3 with Sera’s screen after the first letter arrived. She chose **Open** beside Bran’s name. The words above Inbox came from a second request. Find it in the Network panel.

![](checkpoint:letter)

Sign back in as Sera. With an empty pack, choose **Take one** beside Lamp oil. Look below the catalog before you spend it.

![](checkpoint:stock)

Choose **Spend one** twice, waiting for the first reply. The first spend succeeds. What tells you why the next one failed?

![](checkpoint:spent)

These screens use fresh accounts. The verification script created its own players with the same names. Compare account IDs if your numbers differ.

## The quest

![](diagram:session-4-15/fig3-evidence)

Write `HALL.md` in `hall-api`. Give a future tester enough evidence to repeat your work.

- **Inbox.** Name the three characters and the fictional letter. Record the outbox and inbox statuses, then the four reads for Sera, Ivo, Bran and an unused valid id. Include the malformed id and missing token checks separately. Explain why Bran can see his copy.
- **Kinds.** List the three items and their kinds. Include the actual `scroll` validation failure.
- **Count.** Show one holding after both gives and the matching catalog entry. Record the oversized spend, both statuses in the race and the balances on both sides of each transfer.
- **Shapes.** Draw both one-to-many links and the many-to-many join. Place `qty` on the drawing. Where did `role` live last session? Why would making the message pair unique lose the bridge directions?
- **Disk.** Compare the sender in one fictional inbox result with the ObjectId you found on disk. Include your observation from the aborted negative-count experiment.

Record the startup commands and ports for the database, API and page. Keep each project in its own Git repository on `main`. Review the staged files in both, including the lockfiles. Check `git check-ignore .env` in the API and keep real settings, passwords, tokens, hashes and database files out of both commits. Commit the API with its note and the client with its source. Stop the two apps and then the local hall database with **Ctrl+C** in their terminals.

### Let two tabs compete for one potion

Try **Who gets the last potion?** in [Kofu database integration](https://kofu.codecomeup.com/docs/database/). This smaller exercise uses the MongoDB driver directly. Which part of the update plays the same role as the quantity check in `spend`?

![](checkpoint:potion)

## Side quests

Read the broken access control sheet with Ivo’s request in front of you. Which check would still be necessary if the page hid every message link? For the indexing sheet, try to explain why an index beginning with `owner` helps the pack query. For the composite pattern, sketch a travel kit that contains a lantern and another kit. Where would you count each part?

## Before next session

Keep your `readMessage` function and the four read results close together. In [5.1](/learn/5-1-awakening-the-cheat-skill/) you’ll compare two requests for that handler using a chat tool or the supplied examples. Imagine it produces a short, tidy function that finds the right letter and returns it. Which account would you try first to decide whether to keep the answer?
