---
title: Barrier Magic
subtitle: OWASP, Input Validation, and Secrets Management
hook: "Bran asked for a tutor account. He also asked to be Host. The welcome screen says Bran. How can you tell what the ledger saved?"
read: 60
artifact: "A local capstone with Kofu sign-in, a protected account route, repeatable boundary checks and docs/threat-model.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
  - /docs/hard-parts/types-in-depth/
  - /docs/basics/functions-and-defaults/
  - /docs/hard-parts/regular-expressions/
say:
  - "Can the reply tell me what the database kept?"
  - "Which input reached the lookup?"
  - "Whose request used up the last place?"
---

## The hook

The tutor has a ledger for Tuesday’s lessons. On the first page there’s a place for a name and an email address. Bran fills in both, draws a third box marked **Role** and writes **Host**.

Sera looks at his welcome slip. “It just says Bran. We’re fine.”

Would you sign off on that?

In [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) you made a letter come from the person who signed in. Open the hall’s `accounts.mamba`. Find `User.create`. Now put a finger on the line that answers 201. **Which line could you change without changing the welcome slip?**

Today you’ll open the capstone from [Grand Architecture](/learn/9-5-grand-architecture/) and give it its first account. We’ll use the tutor ledger from design v1.1. Keep your own project name. An account comes first for either project. Nobody can mark Tuesday Paid yet.

## The idea

### Ask for three lists

Suppose a reviewer promises that registration can’t make anybody Host. Ask them to name the fields in three places.

1. What did Bran send? He can put anything in the **request**, including a role.
2. What did the handler hand to the **database**? Look for a fresh record built from the approved fields and a password hash computed here.
3. What did we give back in the **reply**? Bran needs his account ID. He has no use for the hash.

![](diagram:session-10-1/fig1-model)

A **hash** lets the hall check a password later without keeping the original. The **allowlist** at the write says exactly what this operation accepts. The list for the reply serves a different reader. If tomorrow’s schema adds a role for tutors, the registration form still gets no say in assigning it.

![](trace:proposal)

An extra role can fall away while a valid name survives. An object in the email field is a different question. What string would we use to look up the account? Stop before building the query. The [OWASP input validation guide](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) separates the shape of a value from what it means. Even a perfect email address leaves a question open. Does Bran own it?

### Give the reviewer a place to look

The [OWASP Top 10 for 2025](https://top10.owasp.org/2025/) gives us questions for a design review. A **threat model** records what could go wrong in *our* program, what we’ve done and the evidence we have. Sketch this on paper for now so the checkout stays clean. Under **Assets** list the accounts, password hashes, signing keys and the lesson records the tutor plans to keep.

Start with three questions. Leave room for an observed result under each one.

| Risk | Ask the author | Where to look |
| --- | --- | --- |
| A01 · Broken access control | Could Bran choose Sera’s ID for the account screen? | Follow the verified subject into the lookup. |
| A05 · Injection | Could an object supply instructions to a database query? | Find the string check before the query. |
| A07 · Authentication failures | How much work do we accept from one address? | Count the requests the two forms share. |

Draw a line at each place the code has to decide what to believe. That’s the **boundary**. A fresh token the server issued can identify Bran. For the Paid operation in ADR-2, the ledger still needs to check the lesson belongs to him. Keep that line on your drawing.

## The demonstration

### Try the form with no database

**On this page**, follow just the display name. Predict which of the three drafts will produce a card. Run the example. Then give the second draft a name.

```mamba run=checkpoint-10-1
profile = (draft) ->
  return nothing unless typeof draft?.name is 'string'
  name = draft.name.trim()
  return nothing unless name and Array.from(name).length <= 60
  {name}

forEvery name in ['  Bran  ', '   ', ['Bran']]
  card = profile {name, role: 'Host'}
  if card
    present card.name, '· fields ·', _.keys(card).join ' '
  otherwise
    present 'Check the name'

card = profile {name: '  Bran  ', role: 'Host'}
panic 'Check the fields' unless _.isEqual card, {name: 'Bran'}
panic 'Check blank names' if profile({name: ' '})?
panic 'Check the type' if profile({name: ['Bran']})?
present 'ok: checkpoint-10-1'
```

![](checkpoint:checkpoint-10-1)

There’s no `role` on the card. Did this prove anything about MongoDB? Label this result **modeled**. You can finish the threat model on paper with predictions and **untested** beside each one.

### Bring the hall’s account code across

**On your laptop**, use a private machine with Bash, Node 24, Git, the reviewed [9.6 hall](/learn/9-6-the-runesmith-s-forge/) and the local `mongod` from [Dungeon Trials](/learn/7-2-dungeon-trials/). Use the installed 2.0.3 releases of MambaScript and Kofu from [the hall’s browser tests](/learn/7-3-the-gauntlet/). The practice database has no login. Stop your practice servers and start a clean shell without database settings, keys or Node preload scripts. Never use a real account here.

Start at the capstone repository root. I keep `hall-api` beside it. Change just the first line if yours lives elsewhere. Check you’re on the hall revision with `subjectId`. You should have your design docs and no existing app in this tree. Keep both trees clean before starting.

```bash
hall=../hall-api
git status --short --branch
git -C "$hall" status --short --branch
grep 'subjectId' "$hall/accounts.mamba"
node --version
command -v mongod
```

If any of that is missing, recover the setup first. Use a fresh branch. Add the ignore rules before creating any files that might be private.

```bash
git switch -c barrier
printf '\nnode_modules/\ndist/\n.env\n.env.*\n!.env.example\nlocal/\n' >> .gitignore
git check-ignore .env api/.env local/package.tgz
mkdir api app
cp "$hall/accounts.mamba" api/
```

Now that you’re on `barrier`, start `docs/threat-model.md` beside `docs/system-design.md` and copy in your **Assets** list.

Check all three ignored paths came back. Only the account module crosses over. No hall database, client build, secret or test account comes with it. Save this as `package.json`. The app and API share **one** package and lockfile.

```json
{
  "name": "tutor-ledger",
  "private": true,
  "type": "commonjs",
  "scripts": {
    "build": "kofu build",
    "start": "mamba --strict server.mamba"
  },
  "dependencies": {
    "@codecomeup/kofu": "2.0.3",
    "bcryptjs": "3.0.3",
    "express": "5.3.0",
    "express-rate-limit": "8.7.6",
    "helmet": "8.3.1",
    "jsonwebtoken": "9.0.3",
    "mambascript": "2.0.3",
    "mongoose": "9.13.5"
  },
  "devDependencies": {
    "mongodb-memory-server-core": "12.0.0",
    "supertest": "7.3.2"
  }
}
```

Try `npm install`. If you get `E404` or `ETARGET` for either course package, you can use your **trusted installed copies** from the hall. Confirm both package versions below are 2.0.3 before continuing. These commands pack local files into two private archives. They publish nothing.

```bash
compiler="$hall/node_modules/mambascript"
kofu="$hall/e2e/client/node_modules/@codecomeup/kofu"
grep '"version"' "$compiler/package.json" "$kofu/package.json"
mkdir -p local
npm pack "$compiler" --ignore-scripts --pack-destination local
npm pack "$kofu" --ignore-scripts --pack-destination local
npm pkg set 'dependencies.mambascript=file:local/mambascript-2.0.3.tgz'
npm pkg set 'dependencies.@codecomeup/kofu=file:local/codecomeup-kofu-2.0.3.tgz'
npm install
```

A lockfile pointing at local archives needs those same files on a fresh checkout. Record the source and how to restore the archives in `TESTING.md`. Keep them private. Switch back to registry versions and retest before distributing the app. If neither source is available, stay with the page exercise and leave the integration checks open.

### Change the audience on both sides

In `api/accounts.mamba` find both occurrences of `audience: 'guild'`. Change both to `audience: 'capstone'`. One goes on the token. The other tells the verifier which application the token is for. Keep the one-hour expiry, the pinned algorithm, `subjectId` and the line that sets `req.userId`. Keep the dummy hash comparison on a lookup miss.

Replace the hall’s `credentials` function with this version. Read the first line out loud before following either string method.

```mamba
credentials = (body) ->
  return nothing unless typeof body?.email is 'string' and typeof body.password is 'string'
  return nothing if body.email.length > 254
  email = body.email.trim().toLowerCase()
  password = body.password
  return nothing unless /^[^@\s]+@[^@\s]+$/.test email
  return nothing unless Array.from(password).length >= 15
  return nothing if bcrypt.truncates password
  {email, password}
```

The hall uses lowercase addresses as an account convention. This small pattern and length cap give the lookup a bounded string. Ownership verification goes on the gap list. The password never gets trimmed. The minimum counts Unicode code points. The bcrypt limit counts **UTF-8 bytes**. Twenty-five copies of `界` pass the first check and take 75 bytes. Keep `bcrypt.truncates` on both paths so the comparison never silently ignores a suffix. We’re maintaining the hall’s bcrypt accounts. For a new password store, read [OWASP’s Argon2id recommendation](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

In `accounts.post '/register'`, replace the guard between `name = req.body.name` and `name = name.trim()`. Indent it one level inside the handler.

```mamba
unless typeof name is 'string' and name.trim() and Array.from(name.trim()).length <= 60
  return res.status(400).json error: 'Enter a display name'
```

Check the next four lines after `name = name.trim()`. They should still read like this.

```mamba
email = data.email
passwordHash = waitForIt bcrypt.hash data.password, cost
user = waitForIt User.create {name, email, passwordHash}
res.status(201).json {_id: user._id, name, email}
```

Add the account screen’s read **after** the definition of `requireUser`, just before the existing `share {User, accounts, prepare, requireUser}`.

```mamba
accounts.get '/me', requireUser, (req, res) ->
  user = waitForIt User.findById(req.userId).select 'name email'
  unless user
    return res.status(401).json error: 'Log in again'
  res.json {_id: user._id, name: user.name, email: user.email}
```

Where could Bran put Sera’s ID? There’s no slot in this lookup for a second ID. If the account has disappeared since sign-in, ask for a new login. Leave database failures for the error handler.

### Stop before opening a socket

The hall’s `prepare` checks the key before initializing the unique email index and creating a dummy password hash. Prove the negative case in a separate process. Save `start.mamba` at the project root. This file tests one startup failure. It deliberately has no database connection.

```mamba
# file: start.mamba
grab {prepare} from './api/accounts.mamba'

unless process.env.JWT_SECRET is missing
  panic 'Run this check in a clean shell'

prepare().catch (err) ->
  panic err unless err.message is 'Check JWT_SECRET'
  complain 'Check JWT_SECRET'
  process.exitCode = 1
```

```bash
npx mamba --strict start.mamba
echo "$?"
```

![](checkpoint:start)

The second command should print **1**. A thrown error with a different message deserves investigation. If the first guard trips, open a clean shell. Don’t print the environment to diagnose it.

Now create `settings.mamba`. The lab gives each run a fresh 32-byte random signing key. A length check alone could accept the same digit repeated 64 times. Where does the unpredictability come from?

```mamba
# file: settings.mamba
grab {randomBytes} from 'node:crypto'

if process.env.MONGODB_URI or process.env.TEST_MONGODB_URI or process.env.JWT_SECRET
  panic 'Start in a clean shell'
unless process.env.MONGOMS_SYSTEM_BINARY and process.env.MONGOMS_RUNTIME_DOWNLOAD is 'false'
  panic 'Use the local mongod'
process.env.JWT_SECRET = randomBytes(32).toString 'hex'
```

Save `lab.mamba`. This is the plumbing for all three practices. Read the middle first. We start an empty private database, connect to its generated address and call `prepare`. Only then can a test use `connect` to start a local app. The operating system picks an unused port on the machine’s loopback interface. The last two helpers will be useful when we need two accounts and a browser.

```mamba
# file: lab.mamba
grab './settings.mamba'
grab os from 'node:os'
grab {once} from 'node:events'
grab {randomBytes} from 'node:crypto'
grab {MongoMemoryServer} from 'mongodb-memory-server-core'
grab mongoose from 'mongoose'
grab {prepare} from './api/accounts.mamba'

practice = (test) ->
  db = waitForIt MongoMemoryServer.create()
  servers = []
  connect = (app) ->
    server = app.listen 0, '127.0.0.1'
    waitForIt once server, 'listening'
    servers.push server
    server
  attempt
    waitForIt mongoose.connect db.getUri('ledger_test'), {runtimeAdapters: {os}}
    waitForIt prepare()
    waitForIt test connect
  regardless
    attempt
      forEvery server in servers
        server.close()
        waitForIt once server, 'close'
    regardless
      attempt
        waitForIt mongoose.disconnect()
      regardless
        waitForIt db.stop()

signup = (api, name) ->
  email = name.toLowerCase() + '@example.com'
  password = randomBytes(24).toString 'hex'
  waitForIt api.post('/api/register').send({name, email, password}).expect 201
  reply = waitForIt api.post('/api/login').send({email, password}).expect 200
  reply.body

origin = (server) ->
  {address, port} = server.address()
  "http://#{address}:#{port}"

share {practice, signup, origin}
```

Why does the order of the first and sixth imports matter? The hall reads `process.env.JWT_SECRET` **when the module loads**. Its local variable keeps that value. Run the missing-key check and the normal checks in separate processes. Follow the nested `regardless` blocks once as if an assertion failed. Who closes the database?

### Count both forms together

Write `api/app.mamba`. In the hall you could start a client and API separately. Here Kofu and Express share an **origin**. The browser requests paths like `/api/me` on the same scheme, host and port as the page. Leave cross-origin access closed. [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) controls when browser scripts can read cross-origin replies. Every protected route still checks its caller.

```mamba
# file: api/app.mamba
grab express from 'express'
grab helmet from 'helmet'
grab {rateLimit} from 'express-rate-limit'
grab {accounts, requireUser} from './accounts.mamba'

throttle = (limit) ->
  rateLimit {
    limit
    windowMs: 15 * 60 * 1000
    standardHeaders: 'draft-6'
    legacyHeaders: no
    message: {error: 'Try later'}
  }

makeApi = ->
  app = express()
  app.use '/api', helmet()
  app.use '/api', (req, res, next) ->
    res.set 'Cache-Control', 'no-store'
    next()
  app.use '/api', throttle 100
  app.use ['/api/register', '/api/login'], throttle 10
  app.use '/api', express.json {limit: '10kb'}
  app.use '/api', accounts
  app.use '/api', (req, res) ->
    res.status(404).json error: 'Unknown route'
  app.use '/api', (err, req, res, next) ->
    return next err if res.headersSent
    if err.code is 11000
      return res.status(409).json error: 'Account unavailable'
    if err.type is 'entity.too.large'
      return res.status(413).json error: 'Body too large'
    if err.type is 'entity.parse.failed'
      return res.status(400).json error: 'Check JSON'
    complain 'Unexpected API error'
    res.status(500).json error: 'Try later'
  app

share {makeApi}
```

Follow one registration from the top.

- [Helmet](https://helmet.js.org/) adds headers, including `X-Content-Type-Options: nosniff`, to API replies. We add `Cache-Control: no-store` before any refusal. Check HTML headers separately when reviewing the page.
- The general counter allows 100 requests in fifteen minutes. The second counter covers **both** account forms, ten requests together from one address. Each call to `makeApi()` makes a new pair. [The limiter settings](https://express-rate-limit.mintlify.app/reference/configuration) explain why we selected separate rate headers.
- Only then do we parse up to 10 KiB of JSON. Broken JSON gets 400. Too much gets 413. A duplicate email reaches the unique index and gets 409. That distinction can reveal an existing account. Add it to your risk review.
- The fallback and error handler cover `/api`. Leave the rest open for Kofu. If a reply already started, pass the error along. There’s no second response to write.

![](trace:window)

What would happen to the next person if ten classmates used a shared network? An IP counter can slow a burst and still be unfair. Restarts erase these counts. Multiple workers have separate counts. Record those limits with the policy.

### Watch a real write

Save `check.mamba`. Supertest will use only the servers created inside this practice. Look for the few lines that briefly wrap `User.create`. The wrapper copies **field names** before handing the same record to the real model. Why can’t we just read the saved record? Mongoose can discard unknown fields before writing. We need to know whether the route offered them in the first place.

```mamba
# file: check.mamba
grab {practice} from './lab.mamba'
grab assert from 'node:assert/strict'
grab {randomBytes} from 'node:crypto'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'
grab {User} from './api/accounts.mamba'

keys = (record) -> _.keys(record).sort().join ' '

checkAccount = (api) ->
  password = randomBytes(24).toString 'hex'
  email = 'bran@example.com'
  draft = {name: '  Bran  ', email: 'Bran@example.com', password, role: 'Host'}
  create = User.create
  fields = ''
  User.create = (record) ->
    fields = keys record
    create.call User, record
  attempt
    result = waitForIt api.post('/api/register').send(draft).expect 201
    assert.equal fields, 'email name passwordHash'
    assert.equal keys(result.body), '_id email name'
    assert.equal result.body.name, 'Bran'
    assert.equal result.body.email, email
    present '201 · create', fields
    present '201 · reply ', keys result.body
  regardless
    User.create = create
  saved = waitForIt User.collection.findOne {email}
  assert.equal keys(saved), '__v _id email name passwordHash'
  assert.ok saved.passwordHash and saved.passwordHash isnt password
  present 'Saved', keys saved

  register = (body) -> api.post('/api/register').send body
  waitForIt register(draft).expect 409
  waitForIt register(_.extend {}, draft, {email: {}}).expect 400
  waitForIt register(_.extend {}, draft, {password: '界'.repeat(25)}).expect 400
  assert.equal (waitForIt User.countDocuments()), 1
  waitForIt api.get('/api/me').expect 401
  login = waitForIt api.post('/api/login').send({email, password}).expect 200
  bearer = 'Bearer ' + login.body.token
  me = waitForIt api.get('/api/me').set('Authorization', bearer).expect 200
  assert.deepEqual me.body, result.body
  present '409 duplicate · 400 object · 400 bytes'
  present '401 without token · 200', me.body.name

checkLimit = (api) ->
  rejected = api.post('/api/register').send({email: []})
  first = waitForIt rejected.expect 400
  assert.equal first.headers['x-content-type-options'], 'nosniff'
  assert.equal first.headers['cache-control'], 'no-store'
  assert.equal first.headers['ratelimit-remaining'], '9'
  present '400 · nosniff · 9 left'
  forEvery n in [1..9]
    reply = waitForIt api.post('/api/login').send({}).expect 401
    assert.equal reply.headers['ratelimit-remaining'], String(9 - n)
  present '9 × 401 · 0 left'
  blocked = waitForIt api.post('/api/login').send({}).expect 429
  assert.ok Number(blocked.headers['retry-after']) > 0
  present '429 · Retry-After present'
  waitForIt api.get('/api/me').expect 401
  present '401 · /api/me still checks the token'

practice (connect) ->
  first = waitForIt connect makeApi()
  waitForIt checkAccount request first
  fresh = waitForIt connect makeApi()
  waitForIt checkLimit request fresh
```

Run from the project root. Keep the two environment settings for this shell. The memory server uses the installed executable and has runtime downloads disabled.

```bash
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
npx mamba --strict check.mamba
```

![](checkpoint:account)

`__v` is a version key Mongoose adds. `_id` is the database ID. The raw collection read lets us check even the normally hidden hash. Pause on the last line. The first request had no token. The second used the one from login. Why compare the entire `/me` body with the registration reply?

![](checkpoint:limit)

This second app has fresh counters. A rejected registration spends the first place. Nine empty login drafts spend the rest. Request eleven reaches the limiter before any lookup. The private account read still asks for a token. None of this run guesses a password.

## Where it breaks

![](diagram:session-10-1/fig2-diagnosis)

### I expected 400 and got 401

Read the route name. On registration the form can ask for a different email. On login the hall gives one refusal for malformed credentials, a missing account and a failed comparison. An empty JSON object is valid JSON. A syntax error in the JSON stops earlier. Which of those replies tells you a database query ran? You’ll need another observation.

### The reply looks fine, so I stopped checking

For one **local test only**, change the registration record to `{name, email, passwordHash, role: 'Learner'}`. Run the check. The assertion on `fields` should fail even though the reply code hasn’t changed. Read the failure without dumping the record. Restore the three-field record and rerun. What would happen to that fourth key if you later added a matching field to the schema?

### A key slipped into a commit

Treat it as exposed. [Revoke or rotate it immediately](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html), retire the old value on every verifier and check where else it was used. Existing tokens signed with the retired key should stop working. Follow your team’s incident process for history, logs, caches and copies. Deleting a file from the next commit leaves earlier copies. Never paste a key or bearer token into the review.

## Your turn

### Give the ledger a front desk

Use the [Kofu full-stack layout](https://kofu.codecomeup.com/docs/) with one small change. Build the page into a function called `mount`. Our practice server will call it on the same app after the API. That lets the API tests run without starting the page. Save each block under its file comment.

First, a small client helper. It only takes paths inside this API. It sends the bearer token in a header and refuses redirects. A connection failure gets its own local status, zero. Can a failed read tell us that a previous registration didn’t happen?

```mamba
# file: app/api.mamba
apiBase = ''
token = ''
getToken = -> token
setToken = (value) -> token = value
clearToken = -> token = ''

api = (path, options = {}) ->
  unless path.startsWith '/api/'
    panic 'Use an API path'
  headers = {}
  headers.Authorization = 'Bearer ' + token if token
  body = missing
  if options.body?
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify options.body
  method = options.method or 'GET'
  attempt
    reply = waitForIt fetch apiBase + path, {method, headers, body, redirect: 'error'}
    data = waitForIt reply.json()
    {ok: reply.ok, status: reply.status, data}
  onFail err
    {ok: no, status: 0, data: {error: 'Could not confirm. Try again.'}}

share {apiBase, api, getToken, setToken, clearToken}
```

The token lives in the browser module’s memory. Only event handlers touch it. Never set this variable during server rendering, where another request might share the module. [OWASP’s session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) explains why we keep credentials out of web storage. A reload drops this login. Sign out forgets this copy. A copied bearer token could still work until expiry. Leave session revocation and protection against scripts running on the page in your review.

```mamba
# file: app/Home.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, p, form, input, button, komponent} from '@codecomeup/kofu/view'
grab {api, setToken, clearToken} from './api'

blueprint Home inheritsFrom Komponent
  state: -> {me: nothing, busy: no, note: ''}

  logout: =>
    clearToken()
    @setState me: nothing, note: 'Signed out.'

  submit: (event) =>
    event.preventDefault()
    return if @state.busy
    fields = make FormData event.target
    name = fields.get 'name'
    email = fields.get 'email'
    password = fields.get 'password'
    registering = event.submitter?.value is 'register'
    path = if registering then '/api/register' otherwise '/api/login'
    body = if registering then {name, email, password} otherwise {email, password}
    event.target.elements.password.value = ''
    @setState busy: yes, note: ''
    attempt
      reply = waitForIt api path, {method: 'POST', body}
      return if @gone
      unless reply.ok
        return @setState note: reply.data.error
      if registering
        return @setState note: 'Registered. Log in.'
      setToken reply.data.token
      check = waitForIt api '/api/me'
      return if @gone
      unless check.ok
        clearToken()
        return @setState note: check.data.error
      @setState me: check.data
    regardless
      unless @gone
        @setState busy: no

  komponentWillUnmount: ->
    @gone = yes
    clearToken()

  present: ->
    me = @state.me
    busy = @state.busy
    note = @state.note
    main =>
      h1 'Tutor ledger'
      if me
        p "Signed in as #{me.name}"
        button {onclick: @logout}, 'Sign out'
      otherwise
        p 'Practice only. Use a fresh password of 15 or more characters, up to 72 bytes.'
        form {onsubmit: @submit}, ->
          input {name: 'name', 'aria-label': 'Name', placeholder: 'Name for registration', disabled: busy}
          input {name: 'email', type: 'email', 'aria-label': 'Email', placeholder: 'Email', disabled: busy}
          input {name: 'password', type: 'password', 'aria-label': 'Password', placeholder: 'Password', disabled: busy}
          button {value: 'login', disabled: busy}, 'Log in'
          button {value: 'register', disabled: busy}, 'Register'
        p {role: 'status'}, note

share {Home}
```

The first button logs in. Registration needs a name too. Follow the password from `FormData` until the field is cleared. When would another click cause trouble? Check the busy flag and then find the guard for a reply that arrives after the form is gone.

```mamba
# file: app/routes.mamba
grab {route} from '@codecomeup/kofu/router'
grab {Home} from './Home'
routes = [route '/', Home]
share {routes}
```

```mamba
# file: client.mamba
grab {hydrate} from '@codecomeup/kofu/core'
grab {routes} from './app/routes'
grab './app/style.css'

hydrate {routes}
```

```css
/* file: app/style.css */
:root { font: 18px/1.5 system-ui, sans-serif; color: #f7f1e4; background: #08080a; }
body { margin: 0; }
main { max-width: 32rem; margin: 15vh auto; padding: 1.5rem; }
span { font-weight: 800; color: #f8d477; letter-spacing: .12em; }
h1 { font-size: clamp(2.6rem, 8vw, 4.5rem); line-height: 1; margin: 1rem 0; letter-spacing: -.04em; }
button { padding: .8rem 1.2rem; background: #f8d477; color: #100d06; font: inherit; border: none; border-radius: .65rem; cursor: pointer; }
button:focus-visible { outline: .2rem solid #ffe6a4; outline-offset: .2rem; }
button:disabled { opacity: .6; }
button { margin: 0 .5rem .5rem 0; }
input { display: block; box-sizing: border-box; width: 100%; margin-bottom: .6rem; padding: .5rem; font: inherit; }
```

The server bundle needs a separate key for Kofu’s own session. A new one per mount is appropriate for this throwaway lab. The API still asks for the signed account token. A Kofu viewer alone cannot identify Bran.

```mamba
# file: main.mamba
grab {randomBytes} from 'node:crypto'
grab {serve} from '@codecomeup/kofu/server'
grab {routes} from './app/routes'

mount = (app, origin) ->
  process.env.KOFU_ORIGIN = origin
  process.env.KOFU_SESSION_KEY = randomBytes(32).toString 'hex'
  app.use serve {routes, context: -> {}}

share {mount}
```

```mamba
# file: server.mamba
grab {practice, origin} from './lab.mamba'
grab {once} from 'node:events'
grab {makeApi} from './api/app.mamba'
grab {mount} from './dist/main.js'

practice (connect) ->
  app = makeApi()
  server = waitForIt connect app
  mount app, origin(server)
  present 'Open', origin server
  present 'Press Enter here to end practice.'
  waitForIt once process.stdin, 'data'
  process.stdin.pause()
```

### Try the handoff twice

Run this from the root, with the same two MongoDB settings. The strict compile covers your source files. The two test runs use independent databases.

```bash
(
  set -e
  for parser in fast peg
  do
    export MAMBA_PARSER="$parser" MAMBA_TYPECHECK=error
    npx mamba --strict --parser "$parser" --cjs --print *.mamba api/*.mamba app/*.mamba > /dev/null
    npx mamba --strict --parser "$parser" check.mamba
  done
  npm run build
)
```

Record the commands, required tools and results in `TESTING.md`. On a clean run, use `npm start`. Open the printed address. Use a fictional account such as `bran@example.com` and a fresh practice-only password. Register, enter that password again and log in. Look for **Signed in as Bran**. In Network read just the paths and statuses. Keep headers, bodies and recordings private. I saw registration 201, login 200 and `/api/me` 200. Reload. The form should come back. Log in once more, then sign out. Which operation forgot the account? Which one merely forgot the token?

Press Enter in the terminal to stop. This is where the records go away. Start another run if you want to confirm the difference. Rebuild after editing any Kofu file.

### Leave a test for the next reader

Pick one. Write down the expected response **and** the evidence that would rule out a false pass.

- Does a name of exactly 60 code points pass? What about 61? Give each case its own address and check the record count.
- Where is the exact bcrypt boundary? Try 24 and 25 copies of `界` with distinct practice addresses. Expect 201 and 400.
- Send the account read a query parameter with a different fictional ID. Which saved ID should come back? Assert it.

Run your new case after the existing one-record assertion. Count the requests before assuming a 429 means your input failed. Keep tests that wrap model methods sequential and restore the original method even on failure.

## The quest

![](diagram:session-10-1/fig3-evidence)

Finish `docs/threat-model.md`. Date your observations. A reviewer should be able to repeat a check without knowing a password. Here’s my first row. Replace it with your evidence.

```markdown
# Tutor ledger · Threat model

## Assets
Accounts, password hashes, two signing keys and future lesson records.

## Boundaries
| Input | Ordinary use | What could go wrong? | Control | Evidence |
| --- | --- | --- | --- | --- |
| Registration | Join as Bran | Supply a role | Three explicit fields at User.create | checkAccount · 201 · email name passwordHash · add run date |

## Secrets
Where each key starts, who can read it, what changes on rotation.

## Known gaps
Risk, consequence, owner and next check.
```

Add the login body, bearer header, browser rendering and key setup. Include one counterexample per row. What would fail if you took out the control? Include the result of your own extra test. Give the remaining OWASP categories a pass while the app is small.

| Risk | What still deserves a check? |
| --- | --- |
| A02 · Configuration | Are the HTML response and JSON response each covered? |
| A03 · Supply chain | Which dependency versions did you actually install? |
| A04 · Cryptography | How would you retire one signing key without changing the other? |
| A06 · Design | Can a tutor change someone else’s lesson? No lesson route exists yet. |
| A08 · Integrity | Which evidence will the next session accept for a purchase? |
| A09 · Logging and alerts | Who would notice repeated refusals? What can you count without logging credentials? |
| A10 · Exceptional conditions | What should Bran see if a database read fails? |

Read the lockfile changes. If your project permits sending a dependency report to your configured registry, run `npm audit`. Review affected paths, test updates and rerun the checks after each change. Record what you couldn’t verify. Keep a clean tree with the reviewed app, manifest, lockfile, tests and both documents committed. Check `git diff --cached --name-only` and inspect the staged changes privately first.

## Side quests

- Read **Why did my test read yesterday’s settings?** in [Modules](/docs/basics/modules/). Point to the first import that must see a fresh key.
- Open **Who decides which fields leave the server?** in [Types in depth](/docs/hard-parts/types-in-depth/). Which assertion caught the extra field in your local experiment?
- Try **Why did the button stay active?** in [Functions and defaults](/docs/basics/functions-and-defaults/). What state change should happen if `/api/me` cannot answer?

### Can Sera book herself as Host?

Open [Who gets to choose the host?](https://kofu.codecomeup.com/docs/actions/#workshop-signup) in a spare Kofu fullstack starter. Leave your ledger where it is. Press **Spaces only**. What did the server have left after trimming?

![](checkpoint:blank)

Press **Send Sera**. Both requests asked for Host. Point to the exact expression that puts a different word beside her name.

![](checkpoint:sera)

Read [What can the pattern actually promise?](/docs/hard-parts/regular-expressions/). What would you still need to do before trusting an address for account recovery?

## Before next session

Bring the clean capstone, `TESTING.md` and the threat model to [Sealed Gates](/learn/10-2-sealed-gates/). Leave the practice server stopped. Find the line in `api/app.mamba` just above `express.json`. You’ll need a request’s original bytes there. Leave payment evidence and paid access in Known gaps for the guild’s summary service. You’ll work in a separate copy so Tuesday’s ledger stays out of that experiment. The next exercise uses local fixtures. Bring no provider credentials.

Sera turns Bran’s welcome slip over. On the back she writes the three fields that went to the database. “Now I can sign it.”
