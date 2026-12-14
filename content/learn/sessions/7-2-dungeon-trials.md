---
title: Dungeon Trials
subtitle: Supertest, a throwaway database, and the hall's real routes under test
hook: "You proved the inbox by hand in 4-15 and wrote four statuses in a note. Today those four lines become four tests that send real requests through the real router into a database that exists only to be wiped."
read: 60
artifact: "hall-api split into app.mamba and server.mamba, a guildhall_test database that refuses to be anything else, and a Supertest suite for accounts, letters, and the pack on the add-tests branch"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/error-handling-design/
  - /docs/hard-parts/testing-with-jest/
say:
  - "Supertest listens on a port of its own and sends real HTTP; what you skip is your own listen call, not the network."
  - "The test database is named in a second variable, ends in _test, and is wiped before every test."
  - "Register, then log in, then send the token; a 403 for Ivo is the test, a 200 for Sera is the control."
---

## The hook

In 4-15 you proved the inbox with three accounts and a list of statuses: 200 for Sera, 403 for Ivo, 403 for Bran, 404 for an id that matches nothing. You typed the curls, read the numbers, and wrote them into `HALL.md`. Unit 5 made you rerun those regression checks after the model changed the hall; Unit 6 moved the process onto a server. Those passes matter. They describe the revisions you checked, though, not every revision you will write. If a later change drops the recipient check, the old note will still say 403. Today the checks become a suite you can rerun with one command.

You split `server.mamba` in `~/projects/hall-api` into an `app.mamba` that builds the Express application and a `server.mamba` that connects and listens, so a test can import the app without binding port 4100. You point Jest at a database called `guildhall_test` that exists to be emptied. You install Supertest and send real HTTP requests, with real bearer tokens, through the real router. By the end, `npm test` in `hall-api` registers Bran, Sera, and Ivo, sends a letter, and checks those four statuses, on a branch called `add-tests`.

> *The dummy in the sparring ground never hit back. The dungeon has doors, and some of them are supposed to stay shut.*

## The idea

A unit test calls one function. An integration test sends a request through everything the function lives inside: the JSON parser, the CORS middleware, the bearer check, the route, the Mongoose model, the database, the JSON error handler, and back out as a status and a body. That whole path is where the hall's real bugs live. A route handler that works perfectly in isolation is still a mail leak if `requireUser` was never mounted in front of it, and no unit test can see that, because the mounting is not inside any function.

Supertest is the tool that sends those requests. You hand it the Express app object, and `request(app).get('/api/inbox')` starts the app on an ephemeral port that the operating system picks, sends a real HTTP request over loopback, and resolves with the response. What you skip is your own `app.listen(4100)`, not the network. The request is real HTTP, which means `express.json()` really parses, headers are really headers, and a 403 is a 403 the way curl would see it.

![](diagram:session-7-2/fig1-model)

### The split: app.mamba builds, server.mamba listens

Your `server.mamba` today does four things in one file: builds the app and mounts the routes, defines the models, connects to MongoDB, and listens. A test needs the first two and must not do the last two. If importing `server.mamba` called `app.listen`, every test file would try to take port 4100, and Jest would either fail with `EADDRINUSE` or sit forever after the tests finish because a server is still open. So the file splits along that line.

`app.mamba` is everything up to, but not including, the connection and the listen. It ends with `share app`. The models stay registered inside it, because the routes need them.

```mamba
# fragment: the end of app.mamba; everything above it is the hall you already wrote
app.use (err, req, res, next) ->
  if res.headersSent
    return next err
  status = err.status or 500
  status = 400 if err.name in ["CastError", "ValidationError"]
  status = 409 if err.code is 11000
  res.status(status).json {error: if status is 500 then "server error" otherwise err.message}
share app
```

`server.mamba` becomes short. It is the only file that reads `MONGODB_URI` and the only file that listens.

```mamba
# server.mamba
grab mongoose from "mongoose"

grab app from "./app"

main = ->
  unless process.env.JWT_SECRET
    panic "JWT_SECRET is required"
  unless process.env.MONGODB_URI
    panic "MONGODB_URI is required"
  waitForIt mongoose.connect process.env.MONGODB_URI
  forEvery modelName in mongoose.modelNames()
    waitForIt mongoose.model(modelName).init()
  port = Number process.env.PORT or 4100
  app.listen port, ->
    present "guild hall on #{port}"
main().catch (err) ->
  complain err
  process.exit 1
```

Start the local hall with `node --require mambascript/register --env-file=.env server.mamba`. Keep the deployment command from Unit 6. Request `/api/items` with a token to check that route after the split, then stop it with Ctrl-C. Tests never need it running.

### A database that can only be the test database

Tests delete rows. They delete every row, before every test, so that each test starts from nothing. That is correct behavior against `guildhall_test` and a catastrophe against `guildhall`. The protection is not care. It is a rule in code: the test setup reads a second variable, `TEST_MONGODB_URI`, never `MONGODB_URI`, and it refuses to connect unless the database name ends in `_test`. There is no fallback. If the variable is missing, the suite throws before any test runs, with a sentence that says what to set. The suffix alone cannot prove a database is disposable. The setup also requires the exact local URI and checks the connected host and database before syncing indexes. Use a separate local instance or credentials restricted to a throwaway database, and verify the target before any cleanup.

Use `127.0.0.1` rather than `localhost`, as you have since 4-6. On some machines `localhost` resolves to the IPv6 address first while `mongod` listens on the IPv4 one, and the resulting error, a connection refused after a long pause, has nothing to do with your tests.

The setup file wipes every collection in `beforeEach`, not `afterEach`. The reason is practical. A hook that cleans after a test also cleans after a failing test, so by the time you open `mongosh` to look at what the route actually wrote, the rows are gone. Cleaning before each test leaves the last test's rows in place for inspection and still guarantees every test begins empty. The connection closes in `afterAll` so the Jest process can exit.

Two settings matter later. `waitForIt mongoose.syncIndexes()` after connecting makes sure the unique index on `email` and the compound index on holdings exist before the first test runs; Mongoose builds indexes in the background after connect, and a duplicate-email test on a fresh database can race the index and pass a duplicate through. And `maxWorkers: 1` in the Jest config runs test files one after another. Jest normally runs files in parallel workers, and two files wiping one shared database at the same time produce failures that come and go: a 404 for a user the other file just deleted, an E11000 from a row the other file just inserted. Within one file, tests run in the order you wrote them. Across files, with workers, there is no order, and that is why the files must not share a live database at the same moment.

### Every request is a promise

Use `waitForIt` for every request inside each `->` test body. MambaScript emits the async function for you. If you neither return nor await a Supertest request, Jest can finish the test without executing the request or checking the response. This is the most dangerous bug in a test file because it does not look like a bug. The sabotage check from 7-1 is the defence: break the route, run, and make sure red appears.

```mamba
# fragment: the shape of every integration test in this unit
it "answers 401 without a token", ->
  res = waitForIt request(app).get "/api/inbox"
  expect(res.status).toBe 401
  expect(res.body).toHaveProperty "error"
```

`res.status` is the status code. `res.body` is the parsed JSON. `.send(obj)` attaches a JSON body and sets the content type. `.set('Authorization', 'Bearer ' + token)` attaches a header. `.expect(201)` is Supertest's own shortcut for asserting the status inline, useful inside helpers where a failure should stop the setup early.

### Reading a red run

A failing integration test prints more than a unit test does, and the extra lines are the ones that matter. The first block is Jest's: the `it` string, the matcher, `Expected` and `Received`. For a status assertion that is one line, `Expected: 403, Received: 200`, and it tells you which door is open. The second block is whatever your app logged during that test, because `present` and `complain` from inside a route are captured and printed under the test that triggered them. A 500 that you did not expect usually has its stack right there, three lines below the assertion, with the file and line in `app.mamba`. Read upward from the assertion, not downward from the top of the output.

Two failures look alike and are not. `Received: 401` on a test that expected 200 means the token was missing or wrong before the route ever ran: the helper got `undefined` from the wrong response, the secret in `.env.test` does not match the one the app signs with, or `Authorization` was spelled `Authorisation`. `Received: 403` on the same test means the route ran and the recipient comparison refused you, which is a different file and a different cause. The status is the first word of the diagnosis. Make the `it` string say the status you expect so the two lines of a failure read as a sentence: is 403 for a stranger, received 200.

### Authentication needs two identities

A test that checks "logged in gets 200, logged out gets 401" has not tested authorization. The hall's rule is about which logged-in person, so every letter test needs at least Bran and Sera, and the 403 cases need Ivo. The helper that creates an account does what a person does: it registers, then it logs in, because the hall's register route answers 201 with the name and the email and does not hand out a token. The token comes from `/api/login`. A helper that reads `res.body.token` from the register response gets `undefined`, sends `Bearer undefined`, and every protected test becomes a 401 that looks like a broken middleware.

Models are reachable by name once `app.mamba` has been imported. `mongoose.model('User')` returns the model registered under that name, wherever its file lives in your project. The helper uses that to look up the new account's `_id`, because a recipient id is what `POST /api/messages` takes. If your register route already returns the id, you can skip the lookup; the test should not care which way.

### Test the contract at the HTTP boundary

For a create route, assert the status, the shape of the body, and the persistence: the document exists afterwards, with the sender taken from the token and not from the body. For a validation failure, assert the 400 and that nothing was written. For a missing resource, distinguish a well-formed id that matches nothing, a 404, from a malformed id, which the hall's error handler turns into a 400 through the `CastError` branch. Do not assert on a stack trace or a Mongoose error string. Those are implementation details that will change when a library updates.

Keep the database real. The point of this layer is to exercise routing, middleware, and persistence together. A test that mocks the model proves only that the handler returns 201 when `create` is replaced by a function that always succeeds. You own the model and the database is on your machine; there is nothing to protect by mocking it. The edge to mock, when you reach one, is a paid third party, and the hall has none.

What you should be able to draw on a napkin: `app.mamba` exports, `server.mamba` listens. `TEST_MONGODB_URI` ends in `_test` or the suite refuses. Wipe before each test, close after all. Register, log in, send the token. Status, body, and what is on disk. Ivo's 403 is the test; Sera's 200 is the control that proves the door can open at all.

## The demonstration

Everything happens in `~/projects/hall-api`, on a branch, with `mongod` running on `127.0.0.1:27017` and no hall process running. Stop the hall with Ctrl-C if it is up.

```bash
cd ~/projects/hall-api
git switch -c add-tests
npm install --save-dev jest@30 supertest@7
```

That is Jest 30 and Supertest 7 as development dependencies of the hall itself. The dojo's install does not carry over; each project has its own `node_modules`. Add the scripts and the config.

```json
{
  "scripts": {
    "start": "node --require mambascript/register --env-file-if-exists=.env server.mamba",
    "test": "node --env-file=.env.test node_modules/jest/bin/jest.js"
  }
}
```

The test script uses Node's `--env-file` flag to load a separate test file before Jest starts. Existing shell variables take precedence over Node’s environment file. Check them before running the suite. `.env.test` is committed, because it contains nothing secret: a localhost database that ends in `_test`, a throwaway signing secret, and the page origin the CORS middleware expects. `.env` stays ignored. If your `.gitignore` says `.env*` rather than `.env`, add a line `!.env.test` under it, or the file never reaches GitHub and next session's CI run fails on the first line of `tests/setup.mamba`.

```dotenv
# .env.test (committed; nothing in here is a secret)
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/guildhall_test
JWT_SECRET=test-only-not-a-secret
PAGE_ORIGIN=http://localhost:5173
NODE_ENV=test
```

```js
// jest.config.cjs — runner configuration, source stays MambaScript
module.exports = {
  moduleFileExtensions: ['mamba', 'js', 'json', 'node'],
  transform: { '\\.mamba$': 'mambascript/jest' },
  testMatch: ['<rootDir>/tests/**/*.test.mamba'],
  testEnvironment: "node",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.mamba"],
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/e2e/"],
  maxWorkers: 1,
  testTimeout: 10000
}
```

The option is `setupFilesAfterEnv`, spelled exactly like that. Jest validates its config and prints a warning for an unknown key, then ignores it, so a typo here means the setup file never runs, Mongoose never connects, and every database test fails ten seconds later with `buffering timed out`. The `testMatch` pattern already limits this suite to `tests/**/*.test.mamba`. The `e2e/` ignore is an extra boundary if that glob changes later. Next session's Playwright fixtures use `*.spec.cjs` adapters to load compiled MambaScript, and run through their own `npm run test:e2e` script. They are not Jest tests.

```mamba
grab os from 'node:os'
# tests/setup.mamba
grab mongoose from "mongoose"
grab "../app"

# registers the models
uri = process.env.TEST_MONGODB_URI
unless uri
  panic make Error "TEST_MONGODB_URI is not set; refusing to run tests against an unknown database"

dbName = (make URL uri).pathname.slice 1
unless dbName.endsWith "_test"
  panic make Error "TEST_MONGODB_URI must name a database ending in _test, got " + dbName
unless uri is "mongodb://127.0.0.1:27017/guildhall_test"
  panic make Error "Only the dedicated local guildhall_test URI is allowed"
beforeAll ->
  waitForIt mongoose.connect uri, {serverSelectionTimeoutMS: 5000, runtimeAdapters: {os: os}}
  unless mongoose.connection.name is "guildhall_test" and mongoose.connection.host is "127.0.0.1"
    panic make Error "Unexpected test database connection"
  waitForIt mongoose.syncIndexes()
  present "tests connected to #{mongoose.connection.host}/#{mongoose.connection.name}"
beforeEach ->
  collections = mongoose.connection.collections
  forEvery name in _.keys collections
    waitForIt collections[name].deleteMany {}
  # Discard the loop result; cleanup has no value to return.
  return
afterAll ->
  waitForIt mongoose.connection.close()
```

The explicit `runtimeAdapters.os` connection option works around the MongoDB driver's documented Jest VM issue in driver 7.6 and later. Without it, connection selection can time out with a misleading missing-client-metadata error even while ordinary Node connects successfully. Supplying Node's OS module avoids that dynamic-import boundary; it does not mock the database or bypass authentication. The five-second selection limit makes an actual connection failure visible before Jest's ten-second hook timeout. See the [driver's tracked issue and workaround](https://jira.mongodb.org/browse/NODE-7832).

Now the helper every letter test uses, and the first two test files.

```mamba
# tests/helpers.mamba
grab request from "supertest"

grab mongoose from "mongoose"

grab app from "../app"

signUp = (name :: String) ->
  email = name.toLowerCase() + "@example.com"
  password = "correct-horse-battery"
  waitForIt request(app).post("/api/register").send({name, email, password}).expect 201
  login = waitForIt request(app).post("/api/login").send({email, password}).expect 200
  user = waitForIt mongoose.model("User").findOne {email}
  id: String(user._id)
  token: login.body.token
  name: name
  email: email
  password: password

struct BearerHeaders
  Authorization :: String

bearer = (token :: String) :: BearerHeaders ->
  Authorization: "Bearer " + token
share {signUp, bearer}
```

`helpers.mamba` is not picked up as a test because its name does not end in `.test.mamba`. The accounts file does not need the helper; it is the helper's own contract, written out.

```mamba
# tests/auth.test.mamba
grab request from "supertest"

grab app from "../app"
describe "accounts", ->
  bran =
    name: "Bran"
    email: "bran@example.com"
    password: "correct-horse-battery"
  it "registers an account and never returns the hash", ->
    res = waitForIt request(app).post("/api/register").send bran
    expect(res.status).toBe 201
    expect(res.body).toMatchObject {name: "Bran", email: "bran@example.com"}
    expect(JSON.stringify res.body).not.toMatch /passwordHash|\$2[aby]\$/
  it "rejects a short password with 400", ->
    res = waitForIt request(app).post("/api/register").send {bran..., password: "short"}
    expect(res.status).toBe 400
    expect(res.body).toHaveProperty "error"
  it "answers 409 for a second registration with the same email", ->
    waitForIt request(app).post("/api/register").send(bran).expect 201
    res = waitForIt request(app).post("/api/register").send bran
    expect(res.status).toBe 409
  it "logs in and returns a token", ->
    waitForIt request(app).post("/api/register").send(bran).expect 201
    res = waitForIt request(app).post("/api/login").send {email: bran.email, password: bran.password}
    expect(res.status).toBe 200
    expect(typeof res.body.token).toBe "string"
    expect(res.body.token.split ".").toHaveLength 3
  it "answers 401 for a wrong password", ->
    waitForIt request(app).post("/api/register").send(bran).expect 201
    res = waitForIt request(app).post("/api/login").send {email: bran.email, password: "wrong-wrong-wrong"}
    expect(res.status).toBe 401
  it "answers 401 on a protected route without a token", ->
    res = waitForIt request(app).get "/api/inbox"
    expect(res.status).toBe 401
    expect(res.body).toHaveProperty "error"
```

```mamba
# tests/messages.test.mamba
grab request from "supertest"

grab mongoose from "mongoose"

grab app from "../app"
grab {signUp, bearer} from "./helpers"
describe "letters", ->
  bran = missing
  sera = missing
  ivo = missing
  beforeEach ->
    bran = waitForIt signUp "Bran"
    sera = waitForIt signUp "Sera"
    ivo = waitForIt signUp "Ivo"
  it "creates a letter with 201 and takes the sender from the token", ->
    res = waitForIt request(app).post("/api/messages").set(bearer bran.token).send {recipient: sera.id, body: "The gate is shut."}
    expect(res.status).toBe 201
    expect(res.body).toMatchObject {sender: bran.id, recipient: sera.id, body: "The gate is shut."}
    saved = waitForIt mongoose.model("Message").findById res.body._id
    expect(String saved.sender).toBe bran.id
  it "answers 400 for an empty body and writes nothing", ->
    res = waitForIt request(app).post("/api/messages").set(bearer bran.token).send {recipient: sera.id, body: "   "}
    expect(res.status).toBe 400
    expect(waitForIt mongoose.model("Message").countDocuments()).toBe 0
  it "answers 404 for a recipient that does not exist", ->
    res = waitForIt request(app).post("/api/messages").set(bearer bran.token).send {recipient: "507f1f77bcf86cd799439011", body: "Anyone there?"}
    expect(res.status).toBe 404
  describe "reading one letter by id", ->
    letterId = missing
    beforeEach ->
      res = waitForIt request(app).post("/api/messages").set(bearer bran.token).send {recipient: sera.id, body: "The gate is shut."}
      letterId = res.body._id
    it "is 200 for the recipient", ->
      res = waitForIt request(app).get("/api/messages/" + letterId).set bearer sera.token
      expect(res.status).toBe 200
      expect(res.body.body).toBe "The gate is shut."
    it "is 403 for a stranger, and the body stays private", ->
      res = waitForIt request(app).get("/api/messages/" + letterId).set bearer ivo.token
      expect(res.status).toBe 403
      expect(res.body.body).toBeUndefined()
    it "is 403 for the sender", ->
      res = waitForIt request(app).get("/api/messages/" + letterId).set bearer bran.token
      expect(res.status).toBe 403
    it "is 404 for an id that matches nothing", ->
      res = waitForIt request(app).get("/api/messages/507f1f77bcf86cd799439011").set bearer sera.token
      expect(res.status).toBe 404
  it "lists the letter in the recipient inbox and not in the sender inbox", ->
    waitForIt request(app).post("/api/messages").set(bearer bran.token).send({recipient: sera.id, body: "The gate is shut."}).expect 201
    seraInbox = waitForIt request(app).get("/api/inbox").set bearer sera.token
    branInbox = waitForIt request(app).get("/api/inbox").set bearer bran.token
    expect(seraInbox.status).toBe 200
    expect(seraInbox.body).toHaveLength 1
    expect(seraInbox.body[0].sender).toMatchObject {name: "Bran"}
    expect(branInbox.body).toHaveLength 0
```

Run `npm test`.

```text
  console.log
    tests connected to 127.0.0.1/guildhall_test

PASS tests/auth.test.mamba
PASS tests/messages.test.mamba

Test Suites: 2 passed, 2 total
Tests:       14 passed, 14 total
Snapshots:   0 total
Time:        1.9 s
```

Fourteen is the example suite's count: six claims in `auth.test.mamba` and eight in `messages.test.mamba`. If you added claims of your own, yours is higher. The check is zero failed, which Jest shows by leaving `failed` off the line. The dojo from 7-1 is a separate repository and never counts here.

Read the four statuses inside `reading one letter by id`. They are the four lines from `HALL.md`, and now they run every time you type one command. The last test's `sender` assertion uses `toMatchObject` because the inbox populates the sender down to a name; if your inbox populates differently, the test is the place to notice, not the place to hide it.

Now the sabotage round, which is the whole reason the suite exists. Open `app.mamba`, find `readMessage`, and comment out the recipient comparison, the `if` that answers 403. Run `npm test`. Two tests go red, the stranger and the sender, with `Expected: 403, Received: 200`. That is the mail leak, caught by the suite. Put the comparison back. Green. Commit.

### A small model you can run here

The page cannot start MongoDB, so here is a small model you can run here: a function that plays the role of the whole request path for a letter, with the same four exits the suite checks, plus a simplified version of the suffix check from `tests/setup.mamba`. It proves that the denied exits leave the store unchanged and that a validation failure is a different status from a permission failure. It does not prove anything about your hall; `npm test` in `hall-api` is that proof.

```mamba run=checkpoint-7-2
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

# The request path for POST /api/messages, as one function: token, then validation, then the write.
sendLetter = (store, token, body) ->
  unless token
    return {status: 401, store}
  text = if typeof body.body is "string" then body.body.trim() otherwise ""
  if text is ""
    return {status: 400, store}
  unless store.users.includes body.recipient
    return {status: 404, store}
  letter =
    sender: token.sub
    recipient: body.recipient
    body: text
  status: 201
  store:
    users: store.users
    letters: store.letters.concat [letter]

empty =
  users: ["bran", "sera", "ivo"]
  letters: []

noToken = sendLetter empty, nothing, {recipient: "sera", body: "The gate is shut."}

check noToken.status is 401 and noToken.store is empty, "Denied request writes nothing"

blank = sendLetter empty, {sub: "bran"}, {recipient: "sera", body: "   "}

check blank.status is 400 and blank.store.letters.length is 0, "Validation is a distinct failure"

sent = sendLetter empty, {sub: "bran"}, {recipient: "sera", body: "The gate is shut."}

check sent.status is 201 and sent.store.letters[0].sender is "bran", "the sender comes from the token, not the body"

# The read door: recipient only.
readLetter = (letter, userId) ->
  if String(letter.recipient) isnt String userId
    return 403
  200

check readLetter(sent.store.letters[0], "sera") is 200 and readLetter(sent.store.letters[0], "ivo") is 403, "the recipient reads, the stranger is refused"

# The guard from tests/setup.mamba: only a database that ends in _test may be wiped.
allowedTestDb = (uri :: String) :: Boolean ->
  name = uri.slice uri.lastIndexOf("/") + 1
  name.endsWith "_test"

check allowedTestDb("mongodb://127.0.0.1:27017/guildhall_test") is yes, "guildhall_test is allowed"
check allowedTestDb("mongodb://127.0.0.1:27017/guildhall") is no, "the real database is refused"

present "ok: checkpoint-7-2"
```

In this browser model only, replace `name.endsWith "_test"` with `yes`. The final check fails because the model now accepts `guildhall`. Restore the condition. Keep the exact URI check in the real test setup.

## Where it breaks

![](diagram:session-7-2/fig2-diagnosis)

### Production database used

The test run deletes rows, and the rows were the real ones, because the setup file read `MONGODB_URI` from the environment, or fell back to it when the test variable was missing, and that variable pointed at the hall's database. A test suite needs an explicit disposable database, named in a second variable, refused if the name does not end in `_test`. Print the host and the database name at startup so the first line of every run says where the wipes are going. The mistake is quiet. The suite "works." It works on the data you cannot replace.

If a cleanup ran against the wrong target, stop the suite. Check the host and database actually used before assuming which records were affected. Recover important data from a verified backup. Rebuild disposable fixtures only after you have confirmed the correct database and tested the guard.

### Server never exits

Jest reports the tests and then sits there, or prints `Jest did not exit one second after the test run has completed`. The app called `listen` at import time, or the database connection was never closed, so the event loop never empties. If two files import a listening `server.mamba`, the second one fails with `EADDRINUSE` instead. Build the app in a module that does not listen, import that module in tests, and close the connection in `afterAll`. If it still hangs, run `npx jest --detectOpenHandles` and it names the handle. A suite that does not exit will hang the CI job in line behind it next session. Hanging is a failure even when every assertion passed.

### Mock hides bug

The route test mocks the model, the auth check, and the validator, and then asserts that the handler returned 200. All it proved is that the handler returns 200 when everything it calls is replaced. Keep one boundary real. If you are testing the route, let the validator run. If you are testing persistence, hit the disposable database. Mock the edge you do not own, such as a paid third party, and be suspicious of a test where every collaborator is a mock. That test can stay green through a broken query, a missing index, and a middleware that was never mounted.

## Your turn

In `~/projects/hall-api`, on `add-tests`, with `mongod` running and the hall stopped.

1. Split `server.mamba` into `app.mamba` and `server.mamba` as shown. Start the hall once with `npm start` and confirm the terminal prints `guild hall on 4100`. Request `/api/items` with a token to verify that this route still answers. The suite below checks the other routes. Stop it with Ctrl-C.
2. `npm install --save-dev jest@30 supertest@7`, then add the `test` script, `.env.test`, `jest.config.cjs`, and `tests/setup.mamba`. Run `npm test` with no test files yet; Jest prints `No tests found, exiting with code 1`, which is correct.
3. Test the refusal on a disposable local MongoDB instance with an empty database called `guard_probe`. Temporarily set `TEST_MONGODB_URI` to its local URI. With one test file in place, run `npm test` and look for `TEST_MONGODB_URI must name a database ending in _test, got guard_probe`. Restore the isolated `guildhall_test` URI. Never give a cleanup suite a database containing work you need.
4. Add `tests/helpers.mamba`, `tests/auth.test.mamba`, and `tests/messages.test.mamba`. `npm test` ends with `Tests: 14 passed, 14 total`, or a higher count with no `failed` if you wrote extra claims.
5. Comment out the recipient check in `readMessage`, run, and confirm exactly two tests fail with `Expected: 403` and `Received: 200`. Restore it. Screenshot that red run as `leak-caught.png`.
6. Write `tests/pack.test.mamba` from the count evidence in `HALL.md`. One `beforeEach` signs Bran up and seeds the catalog through `POST /api/items/seed` with his token. Then: `GET /api/items` returns three items and no item has a `qty` property; `POST /api/pack/give` twice for lamp oil, amounts 2 and 1, leaves one holding with `qty` 3 in `GET /api/pack`, with `item.kind` equal to `potion`; give Bran three lamp oils in a fresh test, then verify that `POST /api/pack/spend` with amount 50 answers 409 and leaves three in the holding; `POST /api/pack/give` with amount 0 answers 400. The suite should end at `Tests: 18 passed, 18 total`: the fourteen from step 4 plus these four. Higher is fine if you kept extra claims; the check is that no `failed` appears on the line.
7. Sabotage the spend: remove `qty: { $gte: amount }` from the filter in `spend`. Run. The 409 test goes red. Inspect the holding before the next cleanup to confirm its quantity fell below zero. Restore it.
8. Commit on `add-tests` and push: `git push -u origin add-tests`.

## The quest

![](diagram:session-7-2/fig3-evidence)

The deliverable is the `add-tests` branch of `hall-api` with a suite that proves the three evidence lines from 4-15 without a human reading a status: the inbox door, the kinds, and the count. Add one more file, `tests/errors.test.mamba`, for the failures the hall must answer on purpose: using a valid token for the first two requests, a malformed id on `GET /api/messages/not-an-id` is 400 through the `CastError` branch, a `POST /api/messages` with no body at all is 400, `GET /api/pack` with `Bearer totally.fake.token` is 401, and a token signed with a different secret is 401.

Evidence to keep:

- `npm test` output pasted into `TESTING.md` in the repo, with the `Tests:` line and the `tests connected to 127.0.0.1/guildhall_test` line.
- `leak-caught.png`, the red run from step 5, and `negative-caught.png` from step 7, both linked from `TESTING.md`.
- The guard refusal line from step 3, pasted in `TESTING.md` under a heading that says what you tried.
- `app.mamba` exporting the app and `server.mamba` listening, both committed, with the hall still startable by `npm start`.

Open `HALL.md` beside `TESTING.md`. Every status in the old note should now have a test whose `it` string says the same thing. Where it does not, write the test, not the sentence.

## Side quests

Read [Error handling](/docs/hard-parts/error-handling-design/) and turn each intentional failure into an API assertion. Use [Testing with Jest](/docs/hard-parts/testing-with-jest/) to check that every asynchronous assertion is awaited and every fixture is isolated.

## Before next session

Next session a real browser logs in as Sera and reads Bran's letter on the hall's own page, and GitHub runs the same suite on a machine you never see. Install Playwright now so the browser download happens before the session. In `~/projects/hall-api`, run `npm install --save-dev @playwright/test`, then `npx playwright install chromium`, and make an empty `e2e/` directory. You will author its specs in MambaScript and compile them before Playwright runs; no JavaScript scaffold is needed. Run `npm test` once more to confirm the API suite still passes. Commit the package and lockfile changes on `add-tests`.

Check `~/projects/hall-client` starts with `npm run dev` and prints `http://localhost:5173/`, then stop it. Nothing is left running after today: no hall, no client, no test process. The next session starts in `~/projects/hall-api` with `playwright.config.cjs` open.
