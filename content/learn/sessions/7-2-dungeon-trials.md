---
title: Dungeon Trials
subtitle: Supertest, API Testing, and Integration Tests
hook: "Bran wrote the letter. Ivo never saw it. Why should the hall give them exactly the same answer?"
read: 90
artifact: "The add-tests branch of hall-api with an importable Express app, a disposable replica set, Supertest checks for letters and packs, and a TESTING.md report"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/error-handling-design/
  - /docs/hard-parts/testing-with-jest/
say:
  - "You got a 403. Would Sera get one too?"
  - "Before you clear a collection, show me who started that database."
  - "Bran still has three. Which request told you that?"
---

## The hook

Bran points at his screen and says, “I can’t read my own letter.”

“Show me where you clicked.”

He’s got the link to **Sera’s** copy.

You remember the rule. Bran can see what he sent in his outbox. Only Sera gets to open the letter in her inbox. So I ask Ivo to try the same link. Both men get `403 Forbidden`.

Have we proved the rule?

Suppose I replace the whole reader with one line that refuses everybody. I can pass both of your tests. Give me one more test that would catch me.

## The idea

### Let Sera try first

Look at your notes from [The Guild Hall](/learn/4-15-the-guild-hall/). Cover the right column and fill it in again. Each reader has a working login.

| Who asks for what? | What should come back? |
| --- | --- |
| Sera, her letter | 200 and the words Bran sent |
| Ivo, Sera’s letter | 403 and just the refusal |
| Bran, Sera’s letter | 403 and just the refusal |
| Sera, a valid ID with no matching letter | 404 and a different explanation |

Sera’s first request is the **control**. If it works, we know the hall can return this kind of letter. Change the reader. Keep the sender, recipient and words the same. Each test will make a fresh copy so you can run it alone.

In [Sparring Grounds](/learn/7-1-sparring-grounds/) you could call a function and compare its answer with a value. Today you need to know whether somebody actually put `requireUser` in front of the reader. An **integration test** exercises several parts together. We’ll send real HTTP through Express, let the account check inspect the header and let Mongoose look up the letter.

![](diagram:session-7-2/fig1-model)

Trace a request until you reach the first piece you wrote. Keep going. Where does the reader get an ID? Which part can return a 401 before the letter lookup runs?

![](trace:trialsReader)

### Give the test its own keys

I want to register Bran in six different tests with the same email. That means cleaning up. Where would you feel comfortable running `deleteMany {}`?

A name like `guildhall_test` won’t tell you who owns the data. Instead, **each test file starts its own MongoDB process**. We’ll get its address directly from the object that started it. We’ll also ask the database for the random replica set name we chose before we clear any records. When the file’s done, we’ll stop that set.

Why a replica set just to read a letter? Look ahead to your two packs. The hall transfers oil in a [transaction](https://mongoosejs.com/docs/transactions.html). We need to see what happens when the debit works but the credit fails. A standalone database would make the route stop at 503. One local member is enough to practice this exercise. It gives us no redundancy.

## The demonstration

### Choose your desk

**Rehearsal.** You can do the four predictions, trace the setup and run the checkpoint on this page. Write the two failures you’d expect to catch. Mark those predictions **modeled** and the real HTTP and database checks **unverified**.

**Local run.** Work on a private laptop in Bash, with Node 24, MambaScript 2.0.3 and a supported local `mongod` executable as in [The Vault](/learn/4-5-the-vault/). The practice database has no login. Use a machine you control. No SSH, deployment, running database or client required. The server from [Opening the World Gate](/learn/6-4-opening-the-world-gate/) stays as you left it.

If you kept your original implementation in 5.4, use `verify.mamba` wherever this session says `trial.mamba`. When you reach the stock check inside `spend`, your filter is called `filter` instead of `enough`. Both versions look for the same quantity condition.

Open your **laptop** copy of `hall-api`. Check for `server.mamba`, `accounts.mamba`, `item.mamba`, `trial.mamba` and `unread.mamba`. You need the combined hall with the unread and spend routes. Save any outstanding work separately. Start from your clean, reviewed version.

```bash
cd ~/projects/hall-api
git status --short --branch
git check-ignore .env
node --version
mongod --version
npm ls mambascript mongoose express
```

Expect `.env` to be ignored. Stop if Git tracks it. Use a shell without exported database settings, signing keys or Node preload scripts. Keep the real `.env` closed. You’ll generate a temporary signing key in memory.

```bash
git switch -c add-tests
npm pkg set overrides.glob=14.0.6 overrides.minimatch=11.0.13
npm install --save-dev --save-exact jest@30.5.2 supertest@7.3.2 mongodb-memory-server-core@12.0.0
mkdir -p tests
```

The hall has its own `package.json`, so it needs the same file matching tools as the dojo. The database helper starts a temporary MongoDB instance for the tests.

If you’ve already created the branch, switch back with `git switch add-tests`. Keep the lockfile. The install you did in the practice project belongs to that project.

### Split the file at the first connection

Find `start = ->` near the end of `server.mamba`. Look above it. There’s one line you must leave behind at the top, `grab 'dotenv/config'`. That line reads local settings.

Move everything **after** that line and **before** `start = ->` into a new `app.mamba`. Start with `grab express from 'express'` and finish with the existing error middleware. Keep all the imports, the transaction setting, both schemas, the route order and the exact public errors. Append this to `app.mamba`.

```mamba
ready = ->
  waitForIt prepare()
  waitForAll [Message.init(), Item.init(), Holding.init()]
  return

share {app, ready}
```

What moved into `ready`? The same preparation the server used to do after connecting. In `accounts.mamba`, `prepare` checks the signing key, waits for the user index and prepares a password hash for a missing account. Waiting for [model initialization](https://mongoosejs.com/docs/api/model.html#Model.init()) also means we can test duplicate registration on a brand new database.

Here’s the whole remaining `server.mamba`. Check the first line **before** you read the rest. The accounts module captures its signing key when you load it.

```mamba
grab 'dotenv/config'
grab mongoose from 'mongoose'
grab {app, ready} from './app.mamba'

start = ->
  panic 'JWT_SECRET is required' unless process.env.JWT_SECRET
  panic 'MONGODB_URI is required' unless process.env.MONGODB_URI
  panic 'PAGE_ORIGIN is required' unless process.env.PAGE_ORIGIN
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForIt ready()
  port = Number process.env.PORT or 4100
  app.listen port, '127.0.0.1', (err) ->
    panic err if err exists
    present "listening on #{port}"

start().catch (err) ->
  complain if err.message is 'JWT_SECRET is required' then err.message otherwise 'Check MongoDB and local settings'
  process.exit 1
```

The normal entry still reads its settings and listens on loopback. A test will import `app.mamba`. That import builds the routes and models without starting either connection. Don’t run `npm start` for this suite.

### Decide which files Jest can see

In `package.json` merge these entries into `scripts`. Keep your other commands. If `start` already runs this same entry with the MambaScript loader, leave it in place.

```json
{
  "scripts": {
    "test": "MAMBA_TYPECHECK=error MONGOMS_SYSTEM_BINARY=\"$(command -v mongod)\" MONGOMS_RUNTIME_DOWNLOAD=false jest --runInBand --no-cache --noStackTrace",
    "start": "node --require mambascript/register server.mamba"
  }
}
```

The test command runs one file at a time and recompiles the source in strict mode. The shell finds your installed [MongoDB binary](https://typegoose.github.io/mongodb-memory-server/docs/api/config-options/). The runner has runtime downloads turned off. If the package warns about a version difference, compare `mongod --version` with the system version it reports. Confirm you’re using the intended supported binary before you continue.

Create `jest.config.cjs`. This is Jest’s configuration. All your application and test sources stay in MambaScript.

```js
module.exports = {
  testEnvironment: 'node',
  moduleFileExtensions: ['mamba', 'js', 'json', 'node', 'cjs', 'mjs'],
  transform: { '\\.mamba$': 'mambascript/jest' },
  testMatch: ['<rootDir>/tests/**/*.test.mamba'],
  setupFiles: ['<rootDir>/tests/settings.mamba'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.mamba'],
  testTimeout: 30000
}
```

Look at the two [setup options](https://jestjs.io/docs/configuration#setupfilesafterenv-array). Jest runs `tests/settings.mamba` first for each test file. Write that now.

```mamba
grab {randomBytes} from 'node:crypto'

if process.env.MONGODB_URI or process.env.TEST_MONGODB_URI or process.env.JWT_SECRET
  panic 'Use a clean shell for the dungeon'

unless process.env.MONGOMS_SYSTEM_BINARY
  panic "Put mongod on PATH"

process.env.JWT_SECRET = randomBytes(32).toString 'hex'
process.env.PAGE_ORIGIN = 'http://localhost:5173'
```

It’s too late to pick the key in the first `it`. By then the app has already imported the accounts module.

The second setup file can use Jest’s hooks. Give it a server to manage first. Create `tests/http.mamba`.

```mamba
grab {createServer} from 'node:http'
grab request from 'supertest'
grab {app} from '../app.mamba'

server = createServer app
api = -> request server
share {server, api}
```

[Supertest](https://github.com/forwardemail/supertest#example) takes an Express app or an HTTP server. We give it a server so we can choose the host. Look for `listen` in the next file. [Port zero lets the operating system choose a free port](https://nodejs.org/api/net.html#serverlistenport-host-backlog-callback). The address keeps our API on loopback.

### Open, clear, close

Create `tests/setup.mamba`. Before you run anything, point to the only line that gets a database address. Trace that value back to the [temporary replica set](https://typegoose.github.io/mongodb-memory-server/docs/guides/quick-start-guide/).

```mamba
grab os from 'node:os'
grab {once} from 'node:events'
grab {randomBytes} from 'node:crypto'
grab {MongoMemoryReplSet} from 'mongodb-memory-server-core'
grab mongoose from 'mongoose'
grab {ready} from '../app.mamba'
grab {server} from './http.mamba'

name = 'trial' + randomBytes(8).toString 'hex'
set = make MongoMemoryReplSet {
  replSet: {name, count: 1, ip: '127.0.0.1', storageEngine: 'wiredTiger'}
}

beforeAll ->
  waitForIt set.start()
  uri = set.getUri 'guildhall_test'
  waitForIt mongoose.connect uri, {serverSelectionTimeoutMS: 5000, runtimeAdapters: {os}}
  waitForIt ready()
  server.listen 0, '127.0.0.1'
  waitForIt once server, 'listening'
  present 'Ready on the disposable replica set'

beforeEach ->
  db = mongoose.connection
  info = waitForIt db.db.admin().command {hello: 1}
  unless db.name is 'guildhall_test' and db.host is '127.0.0.1' and info.setName is name
    panic 'Wrong dungeon'
  forEvery model in ['User', 'Message', 'Item', 'Holding']
    waitForIt mongoose.model(model).deleteMany {}
  return

afterAll ->
  attempt
    if server.listening
      server.close()
      waitForIt once server, 'close'
  regardless
    attempt
      waitForIt mongoose.disconnect()
    regardless
      waitForIt set.stop()
  return
```

Read the [three hooks](https://jestjs.io/docs/setup-teardown) in order.

1. `beforeAll` starts one set for this file, connects, prepares the hall and waits for the listener. The library uses temporary disk space. It runs a real `mongod`.
2. `beforeEach` asks [`hello`](https://www.mongodb.com/docs/manual/reference/command/hello/) for the set name. With the right database, host and name it clears just the four models. The indexes survive. The bare `return` discards the loop’s result.
3. `afterAll` closes the listener, disconnects Mongoose and stops the set. Follow each `regardless` with your finger. What still runs if disconnecting fails?

That `os` option is for [a MongoDB driver issue under Jest](https://jira.mongodb.org/browse/NODE-7832). The hall’s Mongoose 9 setup can otherwise report missing driver metadata inside the test runner. Use the [Node environment and real timers](https://mongoosejs.com/docs/jest.html).

### Make one request before you make an account

Start `tests/auth.test.mamba` with just this.

```mamba
grab {api} from './http.mamba'

it 'refuses an anonymous reader with 401', ->
  response = waitForIt api().get '/api/inbox'
  expect(response.status).toBe 401
  expect(response.body).toEqual {error: 'Log in again'}
```

```bash
TEST_MONGODB_URI=refuse-me npm test -- --runTestsByPath tests/auth.test.mamba
```

You should see `Use a clean shell for the dungeon` and **zero tests**. That’s a deliberate refusal before an app or database starts. The throwaway word applies to this command alone. Now run `npm test`. Expect `Ready on the disposable replica set` and one passing test. No separate server terminal.

![](checkpoint:guard)

Which part gave you `Log in again`? Find the line in `accounts.mamba`. If somebody unmounts that router or moves the fallback above the inbox, an assertion for “some error” could miss a 404.

### Get a real login

Write `tests/helpers.mamba`. Read the two responses in `signUp`. Registration gives you an ID. Login gives you that same ID and a token. Only these invented accounts will use the temporary key.

```mamba
grab {randomBytes} from 'node:crypto'
grab {api} from './http.mamba'

account = (name :: String) ->
  email = "#{name.toLowerCase()}@example.test"
  password = randomBytes(20).toString 'hex'
  {name, email, password}

signUp = (name :: String) ->
  data = account name
  created = waitForIt api().post('/api/register').send(data).expect 201
  login = waitForIt api().post('/api/login').send(data).expect 200
  expect(login.body._id).toBe created.body._id
  expect(typeof login.body.token).toBe 'string'
  login.body

get = (user, path) ->
  api().get('/api/' + path).set 'Authorization', "Bearer #{user.token}"

post = (user, path, data) ->
  api().post('/api/' + path).set('Authorization', "Bearer #{user.token}").send data

share {account, signUp, get, post}
```

`.send` attaches a body. `.set` adds a header. `.expect 201` tells Supertest to fail if the setup request didn’t create anything. Our `get` and `post` helpers return the request so you can add an expectation before you wait for the answer.

> **If you already know JavaScript**, `reply = waitForIt get sera, path` becomes `reply = await get(sera, path)` inside an async function. Jest waits for the promise returned by the test. Leaving a request on a line by itself in the middle of the function can let the test pass without ever sending it.

Append the rest of `tests/auth.test.mamba`. Predict why a wrong password should be long enough to pass the length check.

```mamba
grab {account, signUp, get} from './helpers.mamba'

it 'registers with 201 and only public account fields', ->
  data = account 'Bran'
  reply = waitForIt api().post('/api/register').send(data).expect 201
  expect(Object.keys(reply.body).sort()).toEqual ['_id', 'email', 'name']
  expect(reply.body).toMatchObject {email: data.email, name: 'Bran'}

it 'refuses a short password with 400', ->
  data = account 'Bran'
  data.password = 'short'
  reply = waitForIt api().post('/api/register').send(data).expect 400
  expect(reply.body).toEqual {error: 'Check email and password length'}

it 'refuses the second registration with 409', ->
  data = account 'Bran'
  waitForIt api().post('/api/register').send(data).expect 201
  reply = waitForIt api().post('/api/register').send(data).expect 409
  expect(reply.body).toEqual {error: 'Duplicate entry'}

it 'accepts the login token at the inbox with 200', ->
  bran = waitForIt signUp 'Bran'
  reply = waitForIt get(bran, 'inbox').expect 200
  expect(reply.body).toEqual []

it 'rejects a wrong password of sufficient length with 401', ->
  data = account 'Bran'
  waitForIt api().post('/api/register').send(data).expect 201
  data.password = account('Ivo').password
  reply = waitForIt api().post('/api/login').send(data).expect 401
  expect(reply.body).toEqual {error: 'Check email and password'}
```

Run `npm test`. Six claims. The duplicate test registers the same person twice **inside one test**. If you moved that second request into its own test, which hook would change the answer?

### Give Bran his outbox and Sera her letter

Open `trial.mamba` and find the draft with somebody else’s sender ID. We’ll give the server a chance to make that same mistake. Then we’ll ask the database who actually sent the letter.

Write `tests/messages.test.mamba`. Cover the nested `beforeEach` and predict what it needs from the outer one. Trace the hooks for Ivo’s test, starting in `tests/setup.mamba`.

```mamba
grab mongoose from 'mongoose'
grab {signUp, get, post} from './helpers.mamba'

Message = mongoose.model 'Message'
absent = '507f1f77bcf86cd799439011'
body = 'The gate is shut.'
bran = missing
sera = missing

beforeEach ->
  bran = waitForIt signUp 'Bran'
  sera = waitForIt signUp 'Sera'
  return

it 'creates with 201 and stores the sender from the token', ->
  draft = {sender: sera._id, recipient: sera._id, body}
  reply = waitForIt post(bran, 'messages', draft).expect 201
  expect(reply.body).toMatchObject {sender: bran._id, recipient: sera._id, body}
  saved = waitForIt Message.findById reply.body._id
  expect(String saved.sender).toBe bran._id

it 'refuses blank text with 400 and stores nothing', ->
  waitForIt post(bran, 'messages', {recipient: sera._id, body: '   '}).expect 400
  expect(waitForIt Message.countDocuments()).toBe 0

it 'refuses a missing account with 404 and stores nothing', ->
  waitForIt post(bran, 'messages', {recipient: absent, body}).expect 404
  expect(waitForIt Message.countDocuments()).toBe 0

describe 'one letter from Bran to Sera', ->
  path = missing
  beforeEach ->
    sent = waitForIt post(bran, 'messages', {recipient: sera._id, body}).expect 201
    path = "messages/#{sent.body._id}"
    return

  it 'gives Sera the letter with 200', ->
    reply = waitForIt get sera, path
    expect(reply.status).toBe 200
    expect(reply.body.body).toBe body

  it 'refuses Ivo with 403', ->
    ivo = waitForIt signUp 'Ivo'
    reply = waitForIt get ivo, path
    expect(reply.status).toBe 403
    expect(reply.body).toEqual {error: 'Forbidden'}

  it 'refuses Bran with 403', ->
    reply = waitForIt get bran, path
    expect(reply.status).toBe 403
    expect(reply.body).toEqual {error: 'Forbidden'}

  it 'answers 404 for a valid ID without a letter', ->
    reply = waitForIt get(sera, "messages/#{absent}").expect 404
    expect(reply.body).toEqual {error: 'No such message'}

  it 'lists the letter only in the recipient inbox', ->
    inbox = waitForIt get(sera, 'inbox').expect 200
    other = waitForIt get(bran, "inbox?userId=#{sera._id}").expect 200
    expect(inbox.body).toHaveLength 1
    expect(inbox.body[0].sender).toEqual {_id: bran._id, name: 'Bran'}
    expect(other.body).toEqual []
```

Run `npm test -- --verbose`. You should have **14 passing tests**. Notice how much work is behind the two words `refuses Ivo`. We created two accounts, sent a letter, made a third account and asked for the exact ID returned by the create route.

Try the opposite of my first trick. In the laptop’s `app.mamba` find `readMessage`. Temporarily comment out **both** the `if String(message.recipient) isnt req.userId` line and its indented 403 return. Leave the missing-letter check alone. Keep this edit local and uncommitted.

```bash
npm test -- --runTestsByPath tests/messages.test.mamba
```

Both Ivo and Bran should go red with `Expected: 403` and `Received: 200`. Sera still passes. Save a cropped private capture as `leak-caught.png`. Restore both lines, check the edit and repeat the command. All eight should pass.

![](checkpoint:reader)

### Try the reader on this page

The checkpoint models the decisions. It opens no network connections. Which row would catch a reader who refuses everybody? Which one would catch a reply that sends the right status along with the private letter?

```mamba run=checkpoint-7-2
letter = {sender: 'Bran', recipient: 'Sera', body: 'The gate is shut.'}

read = (letter, reader) ->
  return {status: 401, error: 'Log in again'} unless reader
  return {status: 404, error: 'No such message'} unless letter
  if reader isnt letter.recipient
    return {status: 403, error: 'Forbidden'}
  {status: 200, body: letter.body}

check = (copy, reader, expected) ->
  answer = read copy, reader
  present reader, answer.status
  panic 'Wrong status' unless answer.status is expected
  if expected is 200
    panic 'Missing words' unless answer.body is copy.body
  otherwise
    panic 'Private words escaped' if answer.body?
    panic 'No explanation' unless answer.error

check letter, 'Sera', 200
check letter, 'Ivo', 403
check letter, 'Bran', 403
check nothing, 'Sera', 404
check letter, nothing, 401

present 'ok: checkpoint-7-2'
```

![](checkpoint:checkpoint-7-2)

Change the 403 branch to return `{status: 403, body: letter.body}`. Run it. Which check spoke up before the final line could print? Restore the refusal and run once more.

## Where it breaks

![](diagram:session-7-2/fig2-diagnosis)

### Everybody gets the same answer

Start with the first failed expectation, including any failure inside `signUp`. If creating the letter failed, the reader never got a fair trial.

| First surprise | What to check |
| --- | --- |
| Zero tests and a settings refusal | Start a clean terminal. Never change the guard to accept a database address. |
| No tests found | Check `tests/`, the `.test.mamba` ending and `npm test -- --listTests`. |
| A buffering timeout | Check the setup filename and `setupFilesAfterEnv` spelling. Look for the earliest connection or binary error. |
| All readers get 401 | Check the login response shape and the spelling of `Authorization` and `Bearer`. Don’t print the token. |
| A signed-in reader gets 400 | Look for an invalid ID such as `undefined`. Did setup check the create response? |
| Sera gets 404 | Compare `No such message` with the fallback `Not found`. Only one says the lookup finished. |
| Sera gets 403 | Compare the saved recipient with the account whose token you used. |
| Ivo gets 200 | Check the comparison in `readMessage` and the route that actually answered. |

### The tests finish and the terminal doesn’t

Try `npm test -- --detectOpenHandles --runTestsByPath tests/auth.test.mamba`. Check for a stray import of `server.mamba` and trace the cleanup after a failing test. Keep the listener, connection and replica set together in your checklist. For a private stack trace remove `--noStackTrace` from the script temporarily. The numbers may refer to compiled code. Find the test by name.

If you suspect a cleanup targeted a different database, stop immediately. Keep the evidence private and involve the database owner before attempting recovery. Don’t repeat the cleanup to see what happens.

### A mock gave you the answer you wanted

Imagine replacing `Message.findById` with a function that always hands you Sera’s letter. What would happen to the 404 test? Keep the real account router, model and database in this suite. There’s a cheaper place to check a rule such as “is this a whole number?” You used it last session.

## Your turn

### Ask Bran how much he has left

Bran has three flasks. He asks to spend fifty. A 409 is one observation. What’s the second request that proves he lost nothing?

Write `tests/pack.test.mamba`. Use a fresh Bran for each test and seed with `POST /api/items/seed`. Find Lamp oil by name. Try the four tests yourself before reading my version.

1. Read the three catalog kinds and check every row for an unwanted `qty`.
2. Give two, then one. Look for a single holding with three and a populated potion.
3. Give three. Try spending fifty. Compare the status **and the quantity from a new GET**.
4. Give zero. Check both the refusal and the empty pack.

```mamba
grab {signUp, get, post} from './helpers.mamba'

bran = missing
item = missing
beforeEach ->
  bran = waitForIt signUp 'Bran'
  seed = waitForIt post(bran, 'items/seed', {}).expect 201
  oil = seed.body.find (row) -> row.name is 'Lamp oil'
  item = oil._id
  return

it 'lists three kinds and no quantities in the catalog', ->
  result = waitForIt get(bran, 'items').expect 200
  kinds = result.body.map (row) -> row.kind
  expect(kinds.sort()).toEqual ['clothing', 'gear', 'potion']
  forEvery row in result.body
    expect(row).not.toHaveProperty 'qty'
  return

it 'combines two gifts in one holding', ->
  waitForIt post(bran, 'pack/give', {item, amount: 2}).expect 201
  waitForIt post(bran, 'pack/give', {item, amount: 1}).expect 201
  pack = waitForIt get(bran, 'pack').expect 200
  expect(pack.body).toHaveLength 1
  expect(pack.body[0]).toMatchObject {qty: 3, item: {_id: item, kind: 'potion'}}

it 'returns 409 and keeps three after a spend of fifty', ->
  waitForIt post(bran, 'pack/give', {item, amount: 3}).expect 201
  reply = waitForIt post bran, 'pack/spend', {item, amount: 50}
  pack = waitForIt get(bran, 'pack').expect 200
  expect([reply.status, pack.body[0].qty]).toEqual [409, 3]
  expect(reply.body).toEqual {error: 'not enough'}

it 'refuses zero with 400 and leaves an empty pack', ->
  waitForIt post(bran, 'pack/give', {item, amount: 0}).expect 400
  pack = waitForIt get(bran, 'pack').expect 200
  expect(pack.body).toEqual []
```

Run `npm test` for **18** passing tests. Now find `enough` inside `spend`. Temporarily remove just `, qty: {$gte: amount}` from the filter. Predict the two numbers you’ll see.

```bash
npm test -- --runTestsByPath tests/pack.test.mamba
```

The expected pair was `[409, 3]`. The faulty route gave us `[200, -47]`. We caught the stored balance before cleanup. Save the private crop as `negative-caught.png`. Restore the quantity condition immediately. Rerun the file and check all four tests pass.

![](checkpoint:pack)

![](trace:trialsPair)

### Tell four refusals apart

Write `tests/errors.test.mamba`. Use a working login for a malformed message ID and for a request with no body. Which error comes from the shared handler? Which comes from the route? For the two 401s, try a malformed token and then a well-formed token for a real practice account signed with a different random key. Keep its audience, expiration and algorithm valid. Check your version against mine.

```mamba
grab {randomBytes} from 'node:crypto'
grab jwt from 'jsonwebtoken'
grab {api} from './http.mamba'
grab {signUp, get} from './helpers.mamba'

it 'answers 400 for a malformed ID', ->
  sera = waitForIt signUp 'Sera'
  reply = waitForIt get(sera, 'messages/not-an-id').expect 400
  expect(reply.body).toEqual {error: 'Check the id or request body'}

it 'answers 400 for an absent request body', ->
  bran = waitForIt signUp 'Bran'
  req = api().post('/api/messages').set 'Authorization', "Bearer #{bran.token}"
  reply = waitForIt req.expect 400
  expect(reply.body).toEqual {error: 'Enter a message up to 2000 characters'}

it 'answers 401 for a malformed token', ->
  reply = waitForIt get({token: 'totally.fake.token'}, 'pack').expect 401
  expect(reply.body).toEqual {error: 'Log in again'}

it 'answers 401 for a token signed with another key', ->
  bran = waitForIt signUp 'Bran'
  waitForIt get(bran, 'pack').expect 200
  other = randomBytes(32).toString 'hex'
  options = {algorithm: 'HS256', audience: 'guild', expiresIn: '1h'}
  token = jwt.sign {sub: bran._id}, other, options
  reply = waitForIt get({token}, 'pack').expect 401
  expect(reply.body).toEqual {error: 'Log in again'}
```

Run `npm test`. You should have **22** passing tests. Why would a token missing its audience make the last test less convincing?

## The quest

![](diagram:session-7-2/fig3-evidence)

### Bring back the last three stories

Read `unread.mamba` and `trial.mamba` beside your new tests. You’ve carried the letters and the overspend forward. Give the following three stories a home in `tests/history.test.mamba`. Start with predictions. Then write one `it` per story. Use `signUp`, `get` and `post` from `./helpers.mamba`.

| Story | Arrange and act | Read the evidence |
| --- | --- | --- |
| Sera opens the letter twice | Read the count, send a letter and preview it with GET. Let Bran try `POST /api/messages/:id/read`, then let Sera open it twice. | `GET /api/inbox/unread` gives 0, 1, 1, 0, 0. Bran got 403. Sera’s `readAt` stays the same. Bran’s outbox has no `readAt`. |
| Two requests want the last oil | Give Bran one. Define `spend = -> post bran, 'pack/spend', {item, amount: 1}` and launch `[a, b] = waitForAll [spend(), spend()]`. | Compare the sorted statuses with `[200, 409]` and read the remaining zero. One run can’t tell you every possible order. Why must the filter still include the quantity? |
| Sera’s pack is full | Give Bran two. Send Sera one with `post(bran, 'pack/transfer', {item, amount: 1, to: sera._id})`. Check 200 and both ones. Give Sera 98 more. Try the transfer again. | Check 409 and `Pack limit is 99`. Fetch **both** packs. Bran still has one. Sera still has 99. |

The last two tests each need their own seed and oil ID, just as the pack tests did. A 503 on transfer means you haven’t tested a refused credit yet. Check that `MongoMemoryReplSet` started and that the app uses the same Mongoose connection as setup.

Run each parser on the whole suite.

```bash
MAMBA_PARSER=fast npm test
MAMBA_PARSER=peg npm test
```

For six account tests, eight letter tests, four pack tests, four error tests and three stories, look for these lines in **both** runs.

```text
Test Suites: 5 passed, 5 total
Tests:       25 passed, 25 total
```

Extra tests are welcome. Count the named claims, check for skipped cases and wait for the prompt to return.

![](checkpoint:suite)

### Leave a report somebody can repeat

Write `TESTING.md` on `add-tests`. Start with the prerequisites and the two commands. Include the clean-shell refusal, the readiness message, both totals and the three stories. For each temporary change record what you broke, the failed assertion and the result after repair. Say which **fresh request** proved the saved quantity. Compare the report with `HALL.md` and list any checks you still run by hand.

Keep screenshots, real settings, tokens and logs outside Git. Stage the source explicitly and read the diff, especially both repaired conditions.

```bash
git check-ignore .env
git status --short
git add -- app.mamba server.mamba package.json package-lock.json jest.config.cjs TESTING.md
git add -- tests/settings.mamba tests/setup.mamba tests/http.mamba tests/helpers.mamba
git add -- tests/auth.test.mamba tests/messages.test.mamba tests/pack.test.mamba
git add -- tests/errors.test.mamba tests/history.test.mamba
git diff --cached --check
git diff --cached
```

When the staged changes are safe to share, run `git commit -m "Test the hall against a disposable replica set"`. Verify `git status --short` and `git log --oneline -1`. If you’re using your own course remote, check the destination privately before `git push -u origin add-tests`. No deployment today.

### Change just the origin

Take the separate Kofu greeting starter to **Can a test see the refusal?** in [Server functions](https://kofu.codecomeup.com/docs/actions/). Keep the endpoint fixed. Predict the two status codes before you run the requests. Which reply shows the endpoint was working? Keep the token itself out of the report.

![](checkpoint:session)

## Side quests

In [Error-handling design](/docs/hard-parts/error-handling-design/), try **Can a 409 hide a successful debit?** Why does the *second* refusal change its explanation? In [Testing with Jest](/docs/hard-parts/testing-with-jest/), find an example where returning the last expression matters. What would our setup loop return without its final `return`?

## Before next session

Leave `hall-api` on `add-tests`. Finish with no test process running. Keep the matching laptop copy of `hall-client` alongside it. You won’t need to leave either app listening.

Supertest just read the sender’s name in JSON. Suppose the page renders the sender’s email instead. Which of your 25 tests would notice? In [The Gauntlet](/learn/7-3-the-gauntlet/) you’ll give that job to a browser. Keep browser tests outside `tests/`. A fresh machine running today’s suite will need the locked packages and `mongod` on its path. It won’t need your `.env`.
