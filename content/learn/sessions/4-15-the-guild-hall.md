---
title: The Guild Hall
subtitle: Messages, inventory, and a small social world
hook: "The unit's project. Accounts you already know how to seal, an inbox between them, and a pack of potions, weapons, and armor. Not every link is many-to-many. You have to say which is which."
read: 70
artifact: "A guild hall: JWT accounts, an inbox of messages, and an inventory of catalog items with quantities"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/project-templates/
  - /ecosystem/kofujs/
say:
  - "A message has one sender and one recipient. That is one-to-many from each user, not many-to-many."
  - "An item in the catalog is shared. A holding joins a user to an item with a quantity. That join is the many-to-many."
  - "The URL identifies the message. Only its recipient can read it through this route. Other signed-in users receive 403."
---

## The hook

The hall is the unit's project. Accounts you already know how to seal. An inbox between those accounts. A catalog of potions, weapons, and armor, and a pack that says how many of each an account carries. The work is not a new kind of program. It is the shapes you have, chosen on purpose, for links that do not all deserve the same schema.

A message has one sender and one recipient. That is one-to-many from each user, not many-to-many. Bran writes to Sera. The document points at Bran and at Sera. It does not point at a set of readers, and it does not need a membership row to exist. An item in the catalog is shared. Lamp oil is one definition, and every account may carry some. A holding joins a user to an item with a quantity. That join is the many-to-many. The quantity lives on the holding. It does not live on the catalog. If it did, Bran drinking a potion would change the definition Sera sees.

The URL identifies the message. Only its recipient can read it through this route. Other signed-in users receive 403. A pack update that would step past zero does not write a negative number. By the end, Bran can send Sera a letter, Sera can read it, Ivo cannot, and the lamp oil Bran carries is a number on his holding while the catalog still says what lamp oil is. None of this is a deploy. The process listens on your machine. When you stop it, the hall is down.

> *A letter has one name on the front. A pack is the crowd, and the crowd is counted on the strap, not on the recipe.*

## The idea

Three rooms, and the first one is already built in your hands. Accounts are register and login. The password is hashed. The login compares and signs a token whose `sub` is the user id. The middleware reads `Authorization: Bearer` and verifies, or it answers 401. [node-jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) is the same library. Set `audience: 'guild'` on sign and on verify so a token from the spellbook does not open the hall just because the secret was reused. You have seen that bug. The hall is where it would actually hurt, because the hall holds other people's letters. Give the user a display `name` as well as an email. The name is what an inbox shows for the sender. The email stays unique. The hash stays off every response. `populate('sender', 'name')` is how a message query asks for the name and not the hash. If you populate `sender` with no field list, the user document rides along, hash included, into the JSON. The second argument is a selection. Use it.

The user schema is the slate's with one more field, and the register body carries it:

```mamba
userSchema = make mongoose.Schema {
  name: {
    type: String
    required: yes
    trim: yes
  }
  email: {
    type: String
    required: yes
    unique: yes
    lowercase: yes
    trim: yes
  }
  passwordHash: {
    type: String
    required: yes
  }
}
User = mongoose.model "User", userSchema
```

`POST /api/register` takes `{ "name": "Bran", "email": "bran@example.com", "password": "..." }`, hashes the password, and answers 201 with the id, the name and the email. The id is the one you will paste into a transfer later, so keep it. `POST /api/login` is unchanged: email and password in, token out, and the same id, name and email beside it.

Here are the hall's authentication functions in full, so the account response and audience match the later test suite. The `bcryptjs` dependency implements the same asynchronous hash/compare calls used by the slate; use `grab bcrypt from 'bcryptjs'` in this project. These functions are declared before their route registrations below. The response exposes a public account shape, never the hash. The register response intentionally has no token: log in to receive one. The name is required here because the inbox renders it.

```mamba
# Authentication functions live in server.mamba after the User model.

register = (req, res) ->
  input = req.body or {}
  name = if typeof input.name is 'string' then input.name.trim() otherwise ''
  email = if typeof input.email is 'string' then input.email.trim().toLowerCase() otherwise ''
  password = if typeof input.password is 'string' then input.password otherwise ''
  if not name or not email or password.length < 8
    return res.status(400).json {error: 'name, email, and a password of at least 8 characters are required'}
  passwordHash = waitForIt bcrypt.hash password, 12
  attempt
    user = waitForIt User.create {name, email, passwordHash}
  onFail err
    return res.status(409).json {error: 'email already registered'} if err.code is 11000
    panic err
  res.status(201).json {_id: String(user._id), name: user.name, email: user.email}

login = (req, res) ->
  input = req.body or {}
  email = if typeof input.email is 'string' then input.email.trim().toLowerCase() otherwise ''
  password = if typeof input.password is 'string' then input.password otherwise ''
  user = waitForIt User.findOne {email}
  matched = if user then waitForIt bcrypt.compare password, user.passwordHash otherwise no
  return res.status(401).json {error: 'invalid credentials'} unless matched
  token = jwt.sign {sub: String user._id}, process.env.JWT_SECRET, {expiresIn: '2h', audience: 'guild'}
  res.json {token, _id: String(user._id), name: user.name, email: user.email}

requireUser = (req, res, next) ->
  parts = (req.get('authorization') or '').split ' '
  if parts.length isnt 2 or parts[0] isnt 'Bearer' or not parts[1]
    return res.status(401).json {error: 'missing token'}
  attempt
    payload = jwt.verify parts[1], process.env.JWT_SECRET, {audience: 'guild'}
    unless payload and typeof payload.sub is 'string' and /^[a-f0-9]{24}$/i.test(payload.sub)
      return res.status(401).json {error: 'invalid token'}
    req.userId = payload.sub
  onFail err
    return res.status(401).json {error: 'invalid token'}
  next()
```

The inbox is the room people will model wrong, because the last session's join is fresh and every link starts to look like a pair that needs a membership. Draw one message. It has a body, a sender id, and a recipient id. Bran has many messages he sent. That is one-to-many: the many side is the message, the ref is `sender`. Sera has many messages she received. That is another one-to-many, the ref is `recipient`. A given message is not a crowd of recipients. Many-to-many would be a message linked to a set of users, or a join collection of participants with a role on the pair. You do not have that feature. You have a letter. Store it as a letter.

```mamba
grab mongoose from "mongoose"
messageSchema = make mongoose.Schema {
  sender: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
    required: yes
    index: yes
  }
  recipient: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
    required: yes
    index: yes
  }
  body: {
    type: String
    required: yes
    trim: yes
    maxlength: 2000
  }
}, {
  timestamps: yes
}
Message = mongoose.model "Message", messageSchema
share {Message}
```

The indexes are on `recipient` and on `sender` because those are the fields the inbox and the outbox query every time. They are not a compound unique index. Bran may write Sera more than once. Uniqueness would be the wrong rule, carried over from memberships because the last file still had `schema.index` in your fingers. Two different indexes, one field each, are what this collection needs. [Schema types](https://mongoosejs.com/docs/schematypes.html) are the same ObjectId and `ref` you used for `owner`. The new decision is how many refs, and what a query is allowed to return.

`POST /api/messages` takes a recipient id and a body. The sender is `req.userId`. The client does not get to name the sender. Check that the recipient exists and is not the sender, unless you have a reason to allow a note to yourself. A missing recipient is 404. An empty body is 400. The created document is the letter.

`GET /api/inbox` is `Message.find({ recipient: req.userId })`, newest first, with the sender populated down to `name`. There is no `userId` query parameter. If you accept one, Bran can ask for Sera's inbox by putting her id in the URL, and the token did nothing but prove Bran is somebody. The recipient is the account identified by the verified token.

`GET /api/outbox` is `Message.find({ sender: req.userId })`, with the recipient's name populated. This is how the sender sees the letter they wrote. It is a different route from reading by id.

`GET /api/messages/:id` loads the document. If the id matches nothing, 404. If the document exists and `String(message.recipient)` is not `String(req.userId)`, 403. That includes the sender. Bran does not get this route for a letter he sent. His copy is the outbox list. Ivo, who is neither, gets 403 when the id exists. The comparison has to be on strings, or it has to use `equals`, because an ObjectId and the string in `req.userId` are not `is`. A strict comparison that is always false 403s Sera out of her own letter. Cast both sides to strings and then compare. The contract is 403 for the wrong reader, not a quiet 404. A 404 would hide whether the id exists. This hall says forbidden, out loud, so a wrong reader can see the door and still cannot see the body. Build the check before you write the JSON. A handler that `res.json(message)` as soon as `findById` returns is the mail leak. The id was enough. The token was decoration.

The pack is the other room, and it is the join. The catalog is a collection of items. Each item has a name and a kind. The kind is an enum: `potion`, `weapon`, or `armor`. Nothing else. No quantity. The catalog answers "what is this thing." It is shared. One Lamp oil. One Short sword. One Leather coat. Seeding three documents is enough to prove the enum. A fourth kind, `scroll`, is a validation error. [Subdocuments](https://mongoosejs.com/docs/subdocs.html) would be the wrong place to put the catalog, nested inside one user, because then Sera's lamp oil and Bran's lamp oil would be two definitions. The definition is one document in `items`.

```mamba
itemSchema = make mongoose.Schema {
  name: {
    type: String
    required: yes
    trim: yes
  }
  kind: {
    type: String
    required: yes
    enum: ["potion", "weapon", "armor"]
  }
}
Item = mongoose.model "Item", itemSchema
```

A holding is the membership shape with a number where the role was.

```mamba
holdingSchema = make mongoose.Schema {
  owner: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
    required: yes
  }
  item: {
    type: mongoose.Schema.Types.ObjectId
    ref: "Item"
    required: yes
  }
  qty: {
    type: Number
    required: yes
    min: 0
  }
}
holdingSchema.index {
  owner: 1
  item: 1
}, {
  unique: yes
}
Holding = mongoose.model "Holding", holdingSchema
```

One user, one item, one row. The quantity is that row's `qty`. Bran carrying three lamp oils is a holding with `qty: 3`, not three holdings and not a `qty` on the item. A second give of lamp oil to Bran increments the same holding. The compound unique index makes the second insert fail, which is how you notice you should have incremented. Two holdings of the same item for the same user cannot exist. Listing Bran's pack is `Holding.find({ owner: branId }).populate('item')`. Populate fills the query result. The holding on disk still stores an item id. The JSON can say `item.name` and `item.kind` because you populated. The catalog row's fields do not include a count, so the screen cannot accidentally show a global stock unless you add one.

Giving and spending are updates to `qty`, and spending is where the pack goes negative if you do the arithmetic in MambaScript. The wrong transfer reads the holding, subtracts, and saves. Two requests can both read `1`. Both write `0`. You gave away two potions and kept the number at zero. Or a request reads `0`, subtracts `1`, and saves `-1`. The UI shows a debt. `min: 0` on the schema does not save you on that path if the update never runs validators. `findOneAndUpdate` skips them unless you pass `runValidators: yes`, and a validator is still the wrong tool for a race, because the check and the write have to be the same operation. The filter is the check.

```mamba
spend = (ownerId :: String, itemId :: String, amount :: Number) ->
  unless typeof itemId is "string" and /^[a-f0-9]{24}$/i.test(itemId)
    error = make Error "item id required"
    error.status = 400
    panic error
  if (not Number.isInteger amount) or amount < 1
    error = make Error "amount must be a positive integer"
    error.status = 400
    panic error
  updated = waitForIt Holding.findOneAndUpdate {
    owner: ownerId
    item: itemId
    qty: {
      $gte: amount
    }
  }, {
    $inc: {
      qty: -amount
    }
  }, {
    new: yes
  }
  unless updated
    error = make Error "not enough"
    error.status = 409
    panic error
  updated
```

`qty: { $gte: amount }` means the document is updated only when it already holds enough. One of two concurrent spends of the last potion matches. The other matches nothing and gets `nothing`. You answer 409. You never write `-1`. A transfer to another account is this debit, and then a credit on the recipient's holding, and the credit runs only if the debit returned a document. If the debit fails, the recipient's pack does not grow. If the debit succeeds and the credit throws, the quantity has left Bran and not reached Sera. That window is real. Name it. The bug this session requires you to kill is the negative number, and the conditional debit kills it. A transaction around the two holdings is the later tool for the lost-item window. Do not skip the conditional update because a transaction "would also work." The negative pack is the update that was not conditional.

The credit side is an increment with an upsert, so Sera gains a holding if she had none.

```mamba
credit = (ownerId :: String, itemId :: String, amount :: Number) ->
  waitForIt Holding.findOneAndUpdate {
    owner: ownerId
    item: itemId
  }, {
    $inc: {
      qty: amount
    }
    $setOnInsert: {
      owner: ownerId
      item: itemId
    }
  }, {
    new: yes
    upsert: yes
  }
```

`$inc` on a missing quantity starts from zero inside MongoDB. `$setOnInsert` writes the pair only when the row is created. The unique index still forbids two rows. A race of two upserts for a brand-new pair can make one of them lose with code `11000`. Retry the increment without `upsert` when you see that code. The retry finds the row the winner inserted.

The screen is the same client habits, on a wider tree. Revisit [the Quest Slate](/learn/4-12-the-quest-slate/) for the Kofu account boundary. The parent holds the token. The inbox component loads its messages on mount when the token is present, with the bearer header, and it does not say the letter exists until the response is 2xx. A compose handler posts the body and the recipient id, and it keeps the draft if the status is not a 2xx. The inventory component loads holdings and reads `holding.item.name`, `holding.item.kind`, and `holding.qty`. The key on a holding row is the holding id. The key on a message row is the message id. A catalog list is a separate read, and it shows name and kind and no count. [The routing guide](https://expressjs.com/en/guide/routing.html) is how those paths are registered. None of them is a deploy script. `app.listen` on a local port is the hall being open.

A sketch of the whole hall, before the files: users with a hash and a name. Messages with one sender and one recipient, listed by the token, read by id only when the token is the recipient. Items with a kind enum and no quantity. Holdings with owner, item, and qty, unique on the pair, changed by a conditional decrement. Populate on the way out. The database stores ids.

![](diagram:session-4-15/fig1-model)

### The letter, and the door on it

```mamba
sendMessage = (req, res) ->
  body = if req.body and typeof req.body.body is "string" then req.body.body.trim() otherwise ""
  recipientId = req.body and req.body.recipient
  if body is "" or not recipientId
    return res.status(400).json {
      error: "recipient and body are required"
    }
  if String(recipientId) is String req.userId
    return res.status(400).json {
      error: "choose another account"
    }
  recipient = waitForIt User.findById(recipientId).select "name"
  unless recipient
    return res.status(404).json {
      error: "no such account"
    }
  message = waitForIt Message.create {
    sender: req.userId
    recipient: recipient._id
    body: body
  }
  res.status(201).json message

inbox = (req, res) ->
  rows = waitForIt Message.find({
    recipient: req.userId
  }).sort({
    createdAt: -1
  }).populate "sender", "name"
  res.json rows

outbox = (req, res) ->
  rows = waitForIt Message.find({
    sender: req.userId
  }).sort({
    createdAt: -1
  }).populate "recipient", "name"
  res.json rows

readMessage = (req, res) ->
  message = waitForIt Message.findById(req.params.id).populate "sender", "name"
  unless message
    return res.status(404).json {
      error: "not found"
    }
  if String(message.recipient) isnt String req.userId
    return res.status(403).json {
      error: "forbidden"
    }
  res.json message
```

Walk three accounts. Bran sends "The gate is shut." to Sera. The document's sender is Bran and its recipient is Sera. Bran's outbox request uses his token, the find filters `sender`, and the letter is in the array. Sera's inbox request uses her token, the find filters `recipient`, and the letter is in the array. Sera's `GET /api/messages/:id` compares her id to `recipient` and returns the document. Ivo's `GET` on that same id finds the document and then fails the comparison. 403. The body is not in Ivo's payload. Bran's `GET` on that id is also 403, because Bran is the sender, and this route is the recipient's door. Bran already saw the body in the outbox. If you widen the check to "sender or recipient," say so in the note and know you have changed the contract. This session's contract is the recipient.

The leak is a version of `readMessage` that returns the document whenever `findById` succeeds. Ivo, who can guess or harvest an id from a log, reads Sera's mail with his own valid token. The middleware did its job. It proved Ivo is Ivo. The route never asked whether Ivo was the recipient. Hiding the letter in Sera's Kofu tree does nothing for Ivo's `fetch`. The check is on the server, on this handler, every time.

`populate` on the inbox is the [populate](https://mongoosejs.com/docs/populate.html) you just used for oaths. It replaces `sender` in the result by a separate query. The message collection still stores an id. Select `name` so the separate query does not hand you `passwordHash`. A message is not a join collection, and populating its sender does not make it one. Populate works on any ref. The shape question was answered when you chose two fields on one document instead of a membership of readers.

### The catalog, the holding, and the number

Seed the catalog once, through `POST /api/items/seed`, a route behind `requireUser` that inserts the three items when the collection is empty and otherwise returns what is already there. Three items are enough: Lamp oil as `potion`, Short sword as `weapon`, Leather coat as `armor`. The route uses the model, so a typo in the kind fails validation instead of landing in the collection. After seeding, `GET /api/items` returns the three, and the JSON has no `qty`. If you add `qty` to the item "so the shop can show stock," drinking a potion updates that field and every account's picture of lamp oil changes. That is the diagnosis named Quantity as a catalog field. Stock, if you ever have a shop that can run out for everyone, is a different number from the number in a pack. This hall does not have a shared stock. It has personal holdings. Delete `qty` from the item schema if it appears.

The pack routes. `GET /api/pack` lists the token user's holdings. `POST /api/pack/give` with `{ "item": "...", "amount": 2 }` credits the token user. `POST /api/pack/spend` with the same body debits through `spend`. `POST /api/pack/transfer` adds a `to` and does both.

```mamba
pack = (req, res) ->
  rows = waitForIt Holding.find({
    owner: req.userId
  }).populate "item"
  res.json rows

give = (req, res) ->
  amount = req.body and req.body.amount
  itemId = req.body and req.body.item
  if (not Number.isInteger amount) or amount < 1
    return res.status(400).json {
      error: "amount must be a positive integer"
    }
  item = waitForIt Item.findById itemId
  unless item
    return res.status(404).json {
      error: "unknown item"
    }
  attempt
    holding = waitForIt credit req.userId, item._id, amount
    res.status(201).json holding
  onFail err
    if err.code isnt 11000
      panic err
    holding = waitForIt Holding.findOneAndUpdate {
      owner: req.userId
      item: item._id
    }, {
      $inc: {
        qty: amount
      }
    }, {
      new: yes
    }
    unless holding
      return res.status(409).json {
        error: "retry the give"
      }
    res.status(201).json holding
```

The `11000` branch does not call `credit` again. `credit` upserts, and a second upsert can collide again. The branch increments the row the winner already inserted, with no upsert. The index is there to keep one row. The increment is the behavior the person asked for. A give they have to retry themselves means the branch failed to find the row, which is rare and worth a 409 rather than a third guess.

`POST /api/pack/transfer` debits the token user with `spend`, and only then credits the account named in `to`. If `spend` throws 409, the JSON error handler you wrote for the slate answers 409 and the credit never runs.

```mamba
spendRoute = (req, res) ->
  holding = waitForIt spend req.userId, req.body and req.body.item, req.body and req.body.amount
  res.json holding

transfer = (req, res) ->
  amount = req.body and req.body.amount
  itemId = req.body and req.body.item
  recipient = waitForIt User.findById(req.body and req.body.to).select "name"
  unless recipient
    return res.status(404).json {
      error: "no such account"
    }
  if String(recipient._id) is String req.userId
    return res.status(400).json {
      error: "choose another account"
    }
  debited = waitForIt spend req.userId, itemId, amount
  credited = waitForIt credit recipient._id, itemId, amount
  res.json {
    yours: debited
    theirs: credited
  }

listItems = (req, res) ->
  res.json waitForIt Item.find().sort {
    name: 1
  }

seedItems = (req, res) ->
  count = waitForIt Item.countDocuments()
  if count > 0
    return res.json waitForIt Item.find().sort {
      name: 1
    }
  items = waitForIt Item.create [{
    name: "Lamp oil"
    kind: "potion"
  }, {
    name: "Short sword"
    kind: "weapon"
  }, {
    name: "Leather coat"
    kind: "armor"
  }]
  res.status(201).json items
app.post "/api/register", register
app.post "/api/login", login
app.post "/api/messages", requireUser, sendMessage
app.get "/api/inbox", requireUser, inbox
app.get "/api/outbox", requireUser, outbox
app.get "/api/messages/:id", requireUser, readMessage
app.post "/api/items/seed", requireUser, seedItems
app.get "/api/items", requireUser, listItems
app.get "/api/pack", requireUser, pack
app.post "/api/pack/give", requireUser, give
app.post "/api/pack/spend", requireUser, spendRoute
app.post "/api/pack/transfer", requireUser, transfer
```

Those twelve lines are the hall's whole surface. `register`, `login`, and `requireUser` are the slate's, written again with `name` on register and `audience: 'guild'` on sign and verify. The catalog document is not loaded for update. It is loaded, if at all, to confirm the item exists. Its fields after the transfer are the same fields as before. Bran's `qty` went from 2 to 1. Sera's `qty` went from 0 to 1, or her holding was created at 1. Lamp oil's kind is still `potion`.

On the client, the pack renders `holding.qty` next to `holding.item.name`. There is no subtraction in the component. If the component computes `catalog.qty - carried` you have invented a debt on the screen and a quantity on the catalog in the same expression. Display the holding's number. Disable or ignore a spend button when you want, and still expect the server to be the thing that refuses. A disabled button is not the conditional update.

## The demonstration

Stop the oaths server first, with Ctrl-C in its terminal. New projects, `~/projects/hall-api` (Express) and `~/projects/hall-client` (webpack), scaffolded the way the spellbook was: `npm init -y` and `npm install mambascript express dotenv mongoose bcryptjs jsonwebtoken cors` in the API, the [webpack setup from the primer](/learn/4-10-the-illusionist-s-primer/), naming the folder `hall-client` for the client. Do not rename the spellbook and start deleting spells. The hall has users, messages, items, and holdings. The spellbook's schema will not become those by a careful edit. Port `4100` keeps it off the spellbook and the slate. Use `guildhall` for this project. The earlier `guild_keeper` database has a unique index on usernames that would conflict with the hall’s account rules. The API's `.env` is `MONGODB_URI=mongodb://127.0.0.1:27017/guildhall`, `JWT_SECRET`, `PAGE_ORIGIN=http://localhost:5173`, and `PORT=4100`, started with `npx mamba server.mamba` (`unset MONGODB_URI` first if an older export is still in the shell). `audience: 'guild'` on sign and on verify; the audience is a claim inside the token, not the database name.

Assemble `server.mamba` in this order: imports and the application, User/Message/Item/Holding schemas, the authentication functions, spend/credit helpers, message and pack handlers, the twelve route registrations, then the final middleware and startup below. In the single-file assembly omit the second Mongoose import and the illustrative `share {Message}` line; if you split model files instead, import their exports explicitly. Install `bcryptjs` for this assembly. The setup is:

```mamba
grab 'dotenv/config'
grab express from 'express'
grab cors from 'cors'
grab mongoose from 'mongoose'
grab bcrypt from 'bcryptjs'
grab jwt from 'jsonwebtoken'
app = express()
app.use cors {origin: process.env.PAGE_ORIGIN or 'http://localhost:5173'}
app.use express.json()
```

After the routes, add the final error middleware and startup. Waiting for the model indexes makes the first uniqueness check deterministic on a fresh practice database. Generate a fresh random JWT key locally as in 4.9 and keep it in ignored `.env`; use a blank value with instructions in `.env.example`.

```mamba
# Place after all twelve route registrations.
app.use (req, res) -> res.status(404).json {error: 'not found'}
app.use (err, req, res, next) ->
  return next err if res.headersSent
  status = err.status or 500
  status = 400 if err.name in ['CastError', 'ValidationError']
  status = 409 if err.code is 11000
  res.status(status).json {error: if status is 500 then 'server error' otherwise err.message}

main = ->
  panic make Error 'JWT_SECRET is required' unless process.env.JWT_SECRET
  panic make Error 'MONGODB_URI is required' unless process.env.MONGODB_URI
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForAll [User.init(), Message.init(), Item.init(), Holding.init()]
  port = Number process.env.PORT or 4100
  app.listen port, -> present "listening on #{port}"
attempt
  waitForIt main()
onFail err
  complain err.message
  process.exitCode = 1
  mongoose.disconnect()
```

Register Bran, Sera and Ivo with `POST /api/register`, each with a name, an email and a password. Log each account in with `POST /api/login`. Keep each token in a separate terminal session. Then call `POST /api/items/seed` with any one token to seed the catalog.

Bran posts a message to Sera. `GET /api/outbox` with Bran's token includes it, and the populated recipient name is Sera. `GET /api/inbox` with Sera's token includes it, and the populated sender name is Bran. `GET /api/inbox` with Bran's token does not include it. He is not the recipient. `GET /api/messages/:id` with Sera's token returns 200 and the body. The same URL with Ivo's token returns 403. The same URL with Bran's token returns 403. An unused, well-formed ObjectId returns 404. A malformed id returns 400. Write those four statuses down. They are the inbox evidence.

Give Bran two lamp oils and one short sword with `POST /api/pack/give` and his token, `{ "item": "LAMP_OIL_ID", "amount": 2 }` and then the sword. `GET /api/pack` with his token shows two holdings, quantities 2 and 1, items populated with kinds `potion` and `weapon`. Give him lamp oil again. The pack still has one lamp-oil holding, and the quantity is 3. That is the count evidence. `GET /api/items` shows lamp oil once, with kind and name, and no quantity. Spend one lamp oil as Bran through `POST /api/pack/spend`. The holding quantity is 2. The item document is unchanged. Spend 50. The status is 409. The quantity is still 2. Transfer one to Sera through `POST /api/pack/transfer` with `{ "item": "LAMP_OIL_ID", "amount": 1, "to": "SERA_ID" }` (Sera's id is the one her register call answered with). Bran's holding is 1, and Sera's pack has a lamp-oil holding at 1 that did not exist before. Force the negative bug once, on a branch you throw away: update with `$inc` and no `$gte` filter, from a quantity of 0, and watch `-1` land. Put the filter back. The pack must not be able to store a debt.

The client is a hall, not a component museum. Login. A compose box whose draft survives a failed post. An inbox list and an outbox list. A catalog list with no counts. A pack list with counts, and a spend control that waits for a 2xx before it changes the number on screen. If the spend returns 409, the number stays. Keys are ids. The token is in the header and in `sessionStorage`, and it is absent from every URL, including the message URL. The message URL has an id. It does not have a token.

CORS is the same constraint as the slate. The page origin and the API origin differ. Mount `cors({ origin })` with `PAGE_ORIGIN`, which is `http://localhost:5173`, the origin webpack prints when no other dev server is running. If webpack reports port 5173 is already in use, stop the older practice client and run it again; this configuration does not choose a replacement port. If the browser reports a CORS error, inspect the `OPTIONS` preflight. The CORS middleware normally answers it before `readMessage` runs. A 403 means the request arrived and the recipient check ran. You want to see that 403 in the network panel with Ivo's token, so you know you are looking at the door and not at the browser's refusal to knock.

The checkpoint models the recipient door, the two shapes, the kind enum, the holding quantity, and the conditional spend. The running hall is the evidence. This page does not listen on a port.

```mamba run=checkpoint-4-15
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message

readMessage = (message, userId) ->
  if String(message.recipient) isnt String userId
    return {
      status: 403
      body: nothing
    }
  status: 200
  body: message.body
letter =
  id: "m1"
  sender: "bran"
  recipient: "sera"
  body: "The gate is shut."
check readMessage(letter, "sera").status is 200, "the recipient can read the message"
check readMessage(letter, "ivo").status is 403 and readMessage(letter, "ivo").body is nothing, "a third account is forbidden"
check readMessage(letter, "bran").status is 403, "the sender uses the outbox, not this read"

relation = (kind :: String) ->
  if kind is "message"
    return "one-to-many"
  if kind is "holding"
    return "many-to-many"
  panic "unknown relation"
check relation("message") is "one-to-many", "one sender and one recipient is one-to-many"
check relation("holding") is "many-to-many", "a holding joins an owner to a catalog item"
kinds = ["potion", "weapon", "armor"]

acceptKind = (kind :: String) ->
  kinds.indexOf(kind) isnt -1
allowedKinds = ["potion", "weapon", "armor"]
allAccepted = _.every allowedKinds, acceptKind
check allAccepted, "kind is potion, weapon, or armor"
check acceptKind("scroll") is no, "a kind outside the enum is rejected"

give = (holdings, owner :: String, item :: String, amount :: Number) ->
  key = owner + ":" + item
  unless holdings[key]
    holdings[key] = {
      owner: owner
      item: item
      qty: 0
    }
  holdings[key].qty += amount
  holdings[key]
pack = {}
give pack, "bran", "lamp-oil", 2
again = give pack, "bran", "lamp-oil", 1
check _.keys(pack).length is 1 and again.qty is 3, "two gives of one item share one holding"

spend = (holding, amount :: Number) ->
  if holding.qty < amount
    return {
      ok: no
      qty: holding.qty
    }
  ok: yes
  qty: holding.qty - amount
check spend({
  qty: 2
}, 1).qty is 1, "a spend that fits decreases the holding"
refused = spend {
  qty: 0
}, 1
check refused.ok is no and refused.qty is 0, "a spend past zero is refused and the quantity stays"

catalogUntouched = (item) ->
  item.kind is "potion" and item.qty is missing
check catalogUntouched({
  name: "Lamp oil"
  kind: "potion"
}) is yes, "quantity is not a catalog field"
present "ok: checkpoint-4-15"
```

## Where it breaks

![](diagram:session-4-15/fig2-diagnosis)

### Mail leak

`GET /api/messages/:id` returns the document whenever the id exists. The recipient was never compared to the token. Ivo is logged in, so the middleware is green, and the handler treats "a real id" as "you may read it." Sera's body shows up in Ivo's network panel. Your inbox screen still looks correct, because Sera's screen loads `GET /api/inbox`, which filters by her id. You tested the list. You did not test the door. The leak lives on the by-id route, which the list does not use.

Load the message, 404 when it is missing, and 403 when `String(message.recipient)` is not the token user. Do that before `res.json`. Then repeat the four calls: recipient, sender, stranger, unknown id. You want 200, 403, 403, 404. If the recipient gets 403, the comparison is rejecting a valid reader because the ObjectId and the string never match. Convert both ids to strings. If Ivo gets 200, the comparison is not in the handler you are hitting. Search for other `findById` calls on `Message`. A debug route you added and forgot is this bug with a second path. Delete it.

The inbox has a cousin of the same hole. `GET /api/inbox?userId=` that uses the query value instead of `req.userId` is a list-shaped leak. Ignore every user id in the query string and the body for this route. The token is the recipient. An outbox that trusts a sender id from the client has the same shape. The verified token identifies the sender.

### Quantity as a catalog field

Buying a potion changed the catalog, so every user lost one. Or the shop screen shows a count, you spend, and Sera's catalog view drops even though her pack was empty. `qty` is on the item. The update in the spend handler targets `Item`. The holding collection is empty, or it is missing, and the pack UI reads `item.qty` because that was the field that existed.

Remove `qty` from the item schema. Put it on the holding. Change give and spend to update holdings, filtered by `owner` and `item`. Read the catalog route's JSON and confirm the field is gone. Read the pack route's JSON and confirm the number is on the holding, beside a populated item that has `name` and `kind`. Seed data that included a quantity needs to be re-seeded without it. An old document in MongoDB can still have the field even after you remove it from the schema, because MongoDB does not drop a field when the schema stops mentioning it. Remove only the obsolete field from the affected practice documents, preserving their ids so existing holdings still refer to them. The enum still rejects `scroll`. That rejection is the kinds evidence, and it only means something if the documents were saved by the model and not hand-edited in the shell to sneak a fourth kind past validation.

A holding with a quantity, and a catalog without one, also keeps populate honest. You populate `item` to get the name and the kind. You read `qty` from the holding, which was never populated, because it was never a ref. If the screen reads `holding.item.qty`, it is looking for a number the catalog does not have, and it will render blank or zero and hide a real pack. The number is `holding.qty`.

### Negative pack

A transfer subtracted past zero because the update was not conditional. The holding went to `-1` and the UI showed a debt. The handler loaded the holding, did `qty - amount` in MambaScript, and saved. A second click raced the first. Or a single click on an empty pack wrote the negative because nothing in the update's filter required `qty` to be large enough. The schema's `min: 0` stayed quiet because the update path did not run validators, or because `$inc` never consulted it.

Put `qty: { $gte: amount }` in the same `findOneAndUpdate` as the `$inc` downward. If the call returns null, respond 409 and do not credit the other account. Refuse a non-integer and refuse an amount below 1, so a client cannot send `-3` and turn a decrement into an increment. After the fix, spend from zero and read the holding back. The quantity is still zero, or the holding is absent if you delete rows at zero. It is not negative. Reload the client. The number on the screen comes from that read, not from a local `qty - 1` you applied before the response. The saved-too-early habit would show the debt even when the server refused. Wait for the 2xx, then render the `qty` from the body.

The simplest choice is to keep zero-quantity holdings. If you remove them, include `qty: 0` in the delete filter alongside the holding id. A concurrent credit can otherwise refill the holding between the spend and the cleanup. Never delete on a 409.

## Your turn

Build the hall on your machine.

1. Users, with a name, a unique email, a password hash, register, login, and a bearer middleware. Audience `guild`. Secret from the environment.
2. Messages with `sender` and `recipient`. Inbox and outbox filter by the token. `GET /api/messages/:id` returns 403 when the token user is not the recipient, including when the token user is the sender. 404 when the id does not exist. 200 for the recipient, with the body.
3. Prove the inbox evidence with three accounts. Bran sends to Sera. Bran's outbox shows it. Sera's inbox shows it. Ivo's get-by-id is 403. Bran's get-by-id is 403.
4. Items with `kind` limited to `potion`, `weapon`, and `armor`. No quantity on that schema. Seed three items through `POST /api/items/seed`. A bad kind is rejected.
5. Holdings with `owner`, `item`, and `qty`, and a compound unique index on owner plus item. Give twice. One row, summed quantity. Populate `item` on the pack query.
6. `POST /api/pack/spend` and `POST /api/pack/transfer` go through the conditional update. A spend larger than `qty` is 409 and leaves the number unchanged. The catalog document is unchanged. The client shows the new quantity only after a 2xx.
7. Confirm a message URL does not contain the token, and a pack request does not either.

Keep the API and the client in folders you can run with two commands. Write down the ports: `4100` for the API and `5173` for the page. There is no third command that copies the process onto a machine in a data center. If a tutorial you are reading starts talking about a public IP, close it. That work is not this session.

## The quest

![](diagram:session-4-15/fig3-evidence)

Write `HALL.md` in the API project.

- Inbox. The three accounts, the body Bran sent, the outbox status, the inbox status, Ivo's status on the id, and Bran's status on the id. One sentence on why the sender is 403 on that route and still able to see the letter.
- Kinds. The three seeded items and their kinds, and the validation error from testing an invalid kind with `waitForIt Item.validate {name: 'Scroll', kind: 'scroll'}` in an isolated model test.
- Count. The holding after two gives of the same item: one row, one quantity. The catalog JSON for that item, showing the absence of a quantity. The status and the quantity after a spend that does not fit.
- Shapes. Which link is one-to-many, and which link is the join. Where `qty` lives. Where `role` lived last session, and why a message does not have a role or a quantity.
- Disk. One populated inbox payload, and what `mongosh` still shows for `sender` on that message. Populate filled the result.

Use the four recipient-read statuses and the pack invariants above as the comparison contract for your own hall. Keep its implementation and evidence in your learner repository. The [Cafe example](/examples/mambascript-cafe/) provides a second full-stack design to inspect, but it has its own domain and authentication contract; do not substitute its routes for the hall routes used in later lessons.

Commit the hall and the note. Leave secrets out of the commit. This is the last project of the unit. It is finished when the three evidence lines are true on your machine, with the process you started and the process you can stop.

## Side quests

Changing an id to read someone else's mail is the broken-access-control case, a pack of items is a composite if kits ever nest, and an index on the holding's owner is what keeps the pack from scanning every row, so read those three sheets with the hall in front of you.

## Before next session

The next unit is the cheat skill, prompting. You will aim a model at a hall like this one: a route, a schema, a screen. The model will write something that looks like `readMessage` and returns the document as soon as the id exists. You will only catch that if you can already say, without the model, that the recipient has to match the token. Prompting does not replace the checks you just built. It produces drafts of them, quickly, including the drafts that skip the check. The cloud, a VPS you rent and leave running, comes after that unit. This session does not put the hall on one. Nothing here copies the process off your machine, opens a public port, or keeps the API up after you stop it. For local-only access, pass `'127.0.0.1'` as the second argument to `app.listen` before the callback. Omitting a host may bind all interfaces. When a VPS shows up later, it will be a new problem, about a machine that stays on, and you will want the prompting unit between you and that machine so you can tell a generated config from a config you mean. Until then, shut the process down when you are done. The letters are in MongoDB. The server is a process. You already know the difference.
