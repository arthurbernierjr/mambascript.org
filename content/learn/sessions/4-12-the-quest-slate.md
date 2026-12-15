---
title: The Quest Slate
subtitle: A Kofu todo board with an authenticated MambaScript API
hook: "Bran knows the number of Sera’s quest. Can he rename it? Build the board, then try the request his screen never gives him a button for."
read: 65
artifact: "A two-account todo app and a record of what survived a reload, a failed save and an attempted edit by the wrong owner"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /ecosystem/kofujs/
  - /docs/basics/project-templates/
say:
  - "Bran has a valid token and the right todo ID. What else must match?"
  - "While the server is thinking, where is the only copy of the draft?"
  - "When the page reloads, which two places still remember something?"
---

## The hook

Sera writes *Oil the hinges* on her slate. The keeper gives her a receipt with a number on it. Bran picks it up.

“I know the number,” he says. “Can I change it to *Bran was here*?”

You sign Bran in. His slate is empty. There’s no **Rename** button anywhere. Sera relaxes.

Then Bran opens a terminal.

What would you want the server to check before it lets that edit through? Write down a prediction. By the end of this session you’ll send Bran’s request against your own practice board. You’ll also pull the plug on the API while Sera has a draft in her hands.

## The idea

In [The Second Circle](/learn/4-11-the-second-circle/) a file supplied the starting list. Two people who asked for it got the same quests. This time two people will ask **the same URL** for a list and get different answers.

Think back to [Seals and Signets](/learn/4-9-seals-and-signets/). Verifying a signed token tells the server which account a request represents. That’s **authentication**. Deciding whether that account may change a particular todo is **authorization**. Bran can pass the first check and still fail the second.

Draw one row with three boxes. Put a number in the first box, *Oil the hinges* in the second and *Sera* in the third. The database calls those fields `_id`, `title` and `owner`. Both IDs will be MongoDB identifiers. Add a little checkbox called `done`.

Now put your finger over the owner box. Could you find this row with the number on the receipt? Uncover the box. Could you find a row with **that number and Bran as owner**? That’s the entire trick behind the update and delete queries.

![](diagram:session-4-12/fig1-model)

### Agree on the six replies

Write the method and path down the left side of a page. Cover the last column and predict which reply has no body.

| Request | What the caller supplies | Success |
|---|---|---|
| `POST /api/register` | Email and password | 201 with the email |
| `POST /api/login` | Email and password | 200 with a token |
| `GET /api/todos` | Token | 200 with this owner’s array |
| `POST /api/todos` | Token and title | 201 with the new todo |
| `PATCH /api/todos/:id` | Token and a title, a boolean `done` or both | 200 with the updated todo |
| `DELETE /api/todos/:id` | Token | 204 with an empty body |

Replace `:id` with the todo’s `_id`. For the last four requests the client sends `Authorization: Bearer` followed by a space and the token. The server reads the verified account ID from the token’s `sub` claim. Where in that table did the caller get to choose an owner?

Two details change from the guild door. The sign-in field is `email` now. Errors carry an `error` field, as in `{"error":"not found"}`. A missing or rejected token on a protected route earns 401. A valid token with a well-formed todo ID that belongs to somebody else earns 404, the same reply you’d get for a missing todo.

![](trace:slateSave)

### What survives a refresh?

Take out the drawing you made for Ivo and Beryl. Draw a box for `App` and put a smaller `Board` inside it. Give `App` the login form and the token. Give `Board` the draft, the rows and the request in progress. When the token goes away, which box should disappear with it?

A refresh starts both components from scratch. We’ll let the tab remember a practice token in [sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage). That lets `App` mount the board again. The board must still ask MongoDB for the list through Express. An unsent title lives only in the board’s memory.

**Keep this exercise on localhost with fictional accounts and throwaway passwords.** Any script running on the page’s origin can read that storage. [OWASP’s session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) advises against storing real credentials there. Keep passwords, hashes, keys and tokens out of logs, URLs, screenshots and notes. Logging out here removes the local copy. A token already issued can still work until it expires.

## The demonstration

### Set up a clean pair of projects

Use Node.js 24, Bash and the local MongoDB you used in [The Vault](/learn/4-5-the-vault/). Start MongoDB. Stop the primer, the guild door and any earlier practice servers with Ctrl-C. Leave their files alone.

We’ll use MambaScript and Kofu 2.0.3. If either version reports `ETARGET`, work through the paper predictions and runnable checkpoint while you wait for the releases. Save the two-account tests for the working app.

In terminal A, create a new API project. Start with a separate practice database. The guild’s users have a unique index on `name`. Two slate users without a name could collide on that index even with different emails.

```bash
cd ~/projects
mkdir slate-api
cd slate-api
git init
printf 'node_modules/\n.env\n' > .gitignore
printf 'MONGODB_URI=\nJWT_SECRET=\nPAGE_ORIGIN=\n' > .env.example
npm init -y
npm install --save-exact mambascript@2.0.3
npm install express@5 dotenv@18 mongoose@9 bcryptjs@3 jsonwebtoken@9 cors@2
```

Run this once in that new folder. Clearing old exports matters because dotenv normally keeps a value the shell already supplied. Generate a fresh signing key and write it straight to the ignored file.

```bash
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
if git check-ignore -q .env && test ! -e .env
then
  (umask 077
   key=$(openssl rand -hex 32) &&
   printf 'MONGODB_URI=mongodb://127.0.0.1:27017/slate\nJWT_SECRET=%s\nPAGE_ORIGIN=http://localhost:5173\n' "$key" > .env)
fi
git status --short
```

Expect `.env.example` in the list and `.env` absent. If you already have a file, check its settings privately before continuing. Restarting the API later uses the same key.

### Give the clerk a new register

Create `accounts.mamba`. Follow the path you know from 4.9. Registration trims and lowercases the email. The little pattern checks the shape of a practice address. It can’t tell you who owns a mailbox. Leave the password exactly as typed. Keep the minimum of 15 Unicode code points and bcrypt’s limit of 72 UTF-8 bytes. For an easy trial, use 15 to 72 plain ASCII characters.

Find the line that asks for the hash on login. Which hash gets checked if the email is unfamiliar? Then find the audience on both sides of the signature. A pass for this project should say `slate`.

```mamba
# file: accounts.mamba
grab express from 'express'
grab bcrypt from 'bcryptjs'
grab jwt from 'jsonwebtoken'
grab {randomBytes} from 'node:crypto'
grab mongoose from 'mongoose'

userSchema = make mongoose.Schema {
  email: {type: String, required: yes, unique: yes}
  passwordHash: {type: String, required: yes, select: no}
}
User = mongoose.model 'User', userSchema
accounts = express.Router()
cost = 12
dummyHash = missing
secret = process.env.JWT_SECRET

prepareAccounts = ->
  unless /^[a-f0-9]{64}$/.test secret or ''
    panic 'Check JWT_SECRET'
  waitForIt User.init()
  dummyHash = waitForIt bcrypt.hash randomBytes(24).toString('hex'), cost

credentials = (body) ->
  return nothing unless typeof body?.email is 'string'
  email = body.email.trim().toLowerCase()
  password = body.password
  return nothing unless /^[^@\s]+@[^@\s]+$/.test email
  return nothing unless typeof password is 'string'
  return nothing if Array.from(password).length < 15 or bcrypt.truncates password
  {email, password}

accounts.post '/register', (req, res) ->
  input = credentials req.body
  unless input
    return res.status(400).json error: 'check email and password length'
  passwordHash = waitForIt bcrypt.hash input.password, cost
  waitForIt User.create {email: input.email, passwordHash}
  res.status(201).json email: input.email

accounts.post '/login', (req, res) ->
  input = credentials req.body
  denied = -> res.status(401).json error: 'invalid email or password'
  return denied() unless input
  user = waitForIt User.findOne({email: input.email}).select '+passwordHash'
  stored = if user then user.passwordHash otherwise dummyHash
  matched = waitForIt bcrypt.compare input.password, stored
  return denied() unless user and matched
  options = {algorithm: 'HS256', audience: 'slate', expiresIn: '1h'}
  token = jwt.sign {sub: String(user._id)}, secret, options
  res.set 'Cache-Control', 'no-store'
  res.json {token}

requireUser = (req, res, next) ->
  refuse = ->
    res.set 'WWW-Authenticate', 'Bearer'
    res.status(401).json error: 'sign in again'
  header = req.get('Authorization') or ''
  parts = /^Bearer +([^\s]+)$/i.exec header
  return refuse() unless parts
  options = {algorithms: ['HS256'], audience: 'slate'}
  payload = missing
  attempt
    payload = jwt.verify parts[1], secret, options
  onFail err
    panic err unless err areYouA jwt.JsonWebTokenError
    return refuse()
  unless Number.isInteger(payload.exp) and typeof payload.sub is 'string' and /^[a-f0-9]{24}$/.test payload.sub
    return refuse()
  req.userId = payload.sub
  next()

share {accounts, prepareAccounts, requireUser}
```

The library checks the signature, audience and expiry. Our guard also requires an expiry and a plausible account ID before setting `req.userId`. Keep the call to `next()` outside the verification block. A later database error deserves its own diagnosis.

### Ask two questions in one query

Create `todos.mamba`. Start at `owned`. Point to the value that came from the receipt and the one that came from the signed pass. Look for both in the **same database operation** on each write to an existing row.

```mamba
# file: todos.mamba
grab express from 'express'
grab mongoose from 'mongoose'

todoSchema = make mongoose.Schema {
  title: {type: String, required: yes, trim: yes}
  done: {type: Boolean, default: no}
  owner: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: yes, index: yes}
}, {timestamps: yes}
Todo = mongoose.model 'Todo', todoSchema
todos = express.Router()

readTitle = (body) ->
  if typeof body?.title is 'string' then body.title.trim() otherwise ''

todos.get '/', (req, res) ->
  rows = waitForIt Todo.find({owner: req.userId}).sort {createdAt: 1, _id: 1}
  res.json rows

todos.post '/', (req, res) ->
  title = readTitle req.body
  unless title
    return res.status(400).json error: 'title required'
  row = waitForIt Todo.create {title, owner: req.userId}
  res.status(201).json row

owned = (req) -> {_id: req.params.id, owner: req.userId}

todos.patch '/:id', (req, res) ->
  body = req.body or {}
  changes = {}
  if body.title isnt missing
    changes.title = readTitle body
    unless changes.title
      return res.status(400).json error: 'title required'
  if body.done isnt missing
    unless typeof body.done is 'boolean'
      return res.status(400).json error: 'done must be a boolean'
    changes.done = body.done
  unless Object.keys(changes).length
    return res.status(400).json error: 'nothing to update'
  options = {returnDocument: 'after', runValidators: yes}
  row = waitForIt Todo.findOneAndUpdate owned(req), changes, options
  unless row
    return res.status(404).json error: 'not found'
  res.json row

todos.delete '/:id', (req, res) ->
  row = waitForIt Todo.findOneAndDelete owned req
  unless row
    return res.status(404).json error: 'not found'
  res.status(204).end()

share {Todo, todos}
```

On create, the server picks two values itself. It takes `owner` from `req.userId` and lets the schema supply `done: no`. The list uses the same owner and sorts by creation time. The schema’s `timestamps` setting supplies `createdAt`.

An update has a subtle case. Imagine Sera choosing **Reopen**. The value of `done` is false. What would happen if the handler started with `if body.done`? Checking for `missing` lets a real false through. The string `"false"` still fails the boolean check. Only approved fields make it into `changes`. The option `returnDocument: 'after'` asks for the row the screen should show next.

![](trace:slateScope)

### Open the API

Create `server.mamba`. Look for the single mount that puts all four todo routes behind `requireUser`. Express 5 forwards a rejected asynchronous handler to the error middleware at the bottom.

```mamba
# file: server.mamba
grab 'dotenv/config'
grab express from 'express'
grab cors from 'cors'
grab mongoose from 'mongoose'
grab {accounts, prepareAccounts, requireUser} from './accounts.mamba'
grab {Todo, todos} from './todos.mamba'

app = express()
port = Number process.env.PORT or 3000
app.use cors {origin: process.env.PAGE_ORIGIN or 'http://localhost:5173'}
app.use express.json()
app.use (req, res, next) ->
  present req.method, req.path
  res.set 'Cache-Control', 'no-store'
  next()

app.use '/api', accounts
app.use '/api/todos', requireUser, todos
app.use (req, res) ->
  res.status(404).json error: 'unknown path'

app.use (err, req, res, next) ->
  return next err if res.headersSent
  if err.code is 11000
    return res.status(409).json error: 'email already registered'
  if err.name is 'CastError'
    return res.status(400).json error: 'bad id'
  if err.status >= 400 and err.status < 500
    return res.status(err.status).json error: 'check request'
  res.status(500).json error: 'server error'

main = ->
  uri = process.env.MONGODB_URI
  panic 'Check MONGODB_URI' unless uri
  waitForIt mongoose.connect uri
  waitForIt prepareAccounts()
  waitForIt Todo.init()
  app.listen port, 'localhost', (err) ->
    panic err if err exists
    present "listening on #{port}"

attempt
  waitForIt main()
onFail err
  complain err.message
  waitForIt mongoose.disconnect()
  process.exitCode = 1
```

Start it in terminal A.

```bash
npx mamba --strict server.mamba
```

Wait for `listening on 3000`. In terminal B, try the protected list before building a single button.

```bash
curl -i http://localhost:3000/api/todos
```

Expect 401, a `WWW-Authenticate: Bearer` header and `{"error":"sign in again"}`. Check A for `GET /api/todos`. If you get an empty array already, check the order of middleware on the todo mount.

### Reuse the primer’s browser setup

In B, start a fresh `slate-client` next to `slate-api`. We’ll borrow only the webpack setup, HTML shell and mount from your working `primer`. Its `package.json` and lockfile describe the dependencies. `npm ci` installs them in the new project.

```bash
cd ~/projects
mkdir slate-client
cd slate-client
git init
mkdir src tools public
cp ../primer/package.json ../primer/package-lock.json ../primer/webpack.config.mamba ../primer/index.html .
cp ../primer/tools/mamba-loader.mamba ../primer/tools/copy-public.mamba tools/
cp ../primer/src/main.mamba src/
printf 'node_modules/\n.build/\ndist/\n.env\n' > .gitignore
npm pkg set name=slate-client
npm install --package-lock-only
npm ci
```

Change the title in `index.html` to **Quest slate**. If you don’t have the primer, follow [Build the browser project](/learn/4-10-the-illusionist-s-primer/#build-the-browser-project) with the folder name `slate-client` through `src/main.mamba`, then return here. The [project templates guide](/docs/basics/project-templates/#one-server-or-two) shows why `fullstack-lab` has a different setup.

### Send a request from the right place

The page lives at `http://localhost:5173`. A relative path such as `/api/todos` would send the browser straight back to webpack. Supply the API’s address in `src/request.mamba`.

```mamba
# file: src/request.mamba
base = 'http://localhost:3000'

request = (path, method, expected, token, data, signal) ->
  headers = {}
  if token
    headers.Authorization = "Bearer #{token}"
  if data
    headers['Content-Type'] = 'application/json'
  body = JSON.stringify data
  response = waitForIt fetch base + path, {method, headers, body, signal}
  unless response.ok and response.status is expected
    error = make Error 'Unexpected response'
    error.status = response.status
    panic error
  return nothing if response.status is 204
  response.json()

share request
```

Read the arguments in order. Where are we going? Which verb? Which reply did the table promise? Does this call need a token, a body or a way to cancel it? When `data` is missing, `JSON.stringify` returns `undefined` and the request goes out without a body.

As in [The Waiting Room](/learn/4-2-the-waiting-room/), `fetch` can resolve with an HTTP error. We check `response.ok` and the specific status we expected. A refusal carries its status into `onFail`. A broken connection can reject before we get any status. On a successful delete, stop at 204. What would a JSON parser do with zero bytes?

The ports differ, so the browser applies [cross-origin resource sharing, or CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS). For JSON or an authorization header it can first send an `OPTIONS` request called a **preflight**. The API’s `cors` middleware answers with the allowed page origin. The browser can reuse a recent preflight result. The middleware knows nothing about Sera’s rows.

### Give the board one request at a time

Create `src/Board.mamba`. Read `save` first, then `run`. Put a finger on the first line allowed to clear a successful create. Everything above that line has to work while Sera can still see what she typed.

```mamba
# file: src/Board.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, button, form, input, p, ul, li, span} from '@codecomeup/kofu/view'
grab request from './request'

blueprint Board inheritsFrom Komponent
  state: -> {rows: [], draft: '', editing: '', ready: no, busy: no, notice: 'Loading…'}

  komponentDidMount: -> @run 'GET'
  komponentWillUnmount: -> @controller?.abort()

  run: (method, id = '', data) =>
    return if @state.busy
    @controller = make AbortController()
    {signal} = @controller
    path = if id then "/api/todos/#{id}" otherwise '/api/todos'
    expected = {GET: 200, POST: 201, PATCH: 200, DELETE: 204}
    notice = if method is 'GET' then 'Loading…' otherwise 'Waiting…'
    @setState {busy: yes, notice}
    attempt
      result = waitForIt request path, method, expected[method], @props.token, data, signal
      return if signal.aborted
      rows = @state.rows
      consider method
        when 'GET'
          @setState {rows: result, ready: yes, notice: ''}
        when 'POST'
          @setState {rows: rows.concat([result]), draft: '', notice: 'Saved'}
        when 'PATCH'
          replace = (row) -> if row._id is id then result otherwise row
          draft = if @state.editing then '' otherwise @state.draft
          @setState {rows: _.map(rows, replace), draft, editing: '', notice: 'Saved'}
        when 'DELETE'
          keep = (row) -> row._id isnt id
          @setState {rows: _.filter(rows, keep), notice: 'Deleted'}
    onFail error
      return if signal.aborted
      return @props.expired() if error.status is 401
      notice = if method is 'DELETE' then 'Delete unconfirmed' otherwise 'Save unconfirmed'
      if method is 'GET'
        notice = 'Load failed. Refresh to retry.'
      @setState {notice}
    regardless
      @setState {busy: no} unless signal.aborted

  edit: (event) => @setState {draft: event.target.value, notice: ''}
  cancel: => @setState {editing: '', draft: '', notice: ''}
  save: (event) =>
    event.preventDefault()
    title = @state.draft.trim()
    unless title
      return @setState notice: 'Enter a title'
    id = @state.editing
    method = if id then 'PATCH' otherwise 'POST'
    @run method, id, {title}

  row: (todo) =>
    id = todo._id
    locked = @state.busy or Boolean(@state.editing)
    occupied = locked or Boolean(@state.draft)
    rename = => @setState {editing: id, draft: todo.title, notice: ''}
    toggle = => @run 'PATCH', id, {done: not todo.done}
    remove = => @run 'DELETE', id
    li {key: id}, ->
      span todo.title
      button {onclick: rename, disabled: occupied}, 'Rename'
      button {onclick: toggle, disabled: locked}, if todo.done then 'Reopen' otherwise 'Done'
      button {onclick: remove, disabled: locked}, 'Delete'

  present: ->
    rows = @state.rows
    draft = @state.draft
    editing = @state.editing
    ready = @state.ready
    busy = @state.busy
    notice = @state.notice
    main =>
      h1 'Quest slate'
      button {onclick: @props.logout}, 'Log out'
      p {role: 'status'}, notice
      if ready
        form {onsubmit: @save}, =>
          input {
            'aria-label': 'Title'
            placeholder: 'New quest'
            value: draft
            disabled: busy
            oninput: @edit
          }
          button {type: 'submit', disabled: busy}, if editing then 'Save' otherwise 'Add'
          if editing
            button {type: 'button', onclick: @cancel, disabled: busy}, 'Cancel'
        if rows.length
          ul => _.each rows, @row
        otherwise
          p 'Your slate is empty.'

share Board
```

The empty array at startup can mean two things. The board might still be waiting, or the server might have confirmed an empty list. The `ready` flag lets us say **Your slate is empty.** only after the read succeeds. A failed read invites a refresh and keeps the composer closed.

While a write is pending, the title field and row actions wait. Otherwise a reply for *Oil the hinges* could erase a new draft Sera had already started. **Rename** borrows the same field and records the row ID in `editing`. It waits for an empty field so it won’t overwrite a draft. **Cancel** abandons that edit locally.

**Log out** stays available. When the board leaves, `komponentWillUnmount` aborts its pending request. The signal check also protects against a late result. Canceling a browser request can’t undo a write that the server has already made.

### Decide which screen belongs here

Create `src/App.mamba`. One form gives us two submit buttons. `event.submitter` tells us which button was used. Both actions send credentials, but only one reply should put a board on the page.

```mamba
# file: src/App.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, button, form, input, p, komponent} from '@codecomeup/kofu/view'
grab request from './request'
grab Board from './Board'

key = 'slateToken'

blueprint App inheritsFrom Komponent
  state: ->
    token: sessionStorage.getItem(key) or ''
    email: ''
    password: ''
    notice: ''
    busy: no

  logout: =>
    sessionStorage.removeItem key
    @setState {token: '', email: '', password: '', notice: ''}

  expired: =>
    @logout()
    @setState notice: 'Sign in again.'

  enter: (event) =>
    event.preventDefault()
    return if @state.busy
    email = @state.email
    password = @state.password
    action = event.submitter?.value or 'login'
    expected = if action is 'register' then 201 otherwise 200
    @setState {busy: yes, notice: 'Waiting…'}
    attempt
      reply = waitForIt request "/api/#{action}", 'POST', expected, '', {email, password}
      if action is 'register'
        @setState notice: 'Registered. Log in.'
      otherwise
        sessionStorage.setItem key, reply.token
        @setState {token: reply.token, password: '', notice: ''}
    onFail error
      notice = 'Could not reach the slate. Try again.'
      consider error.status
        when 400 then notice = 'Check email and password length.'
        when 401 then notice = 'Check email and password.'
        when 409 then notice = 'Email already registered.'
      @setState {notice}
    regardless
      @setState busy: no

  present: ->
    token = @state.token
    email = @state.email
    password = @state.password
    notice = @state.notice
    busy = @state.busy
    if token
      return komponent Board, {token, logout: @logout, expired: @expired}
    address = (event) => @setState {email: event.target.value, notice: ''}
    secret = (event) => @setState {password: event.target.value, notice: ''}
    main =>
      h1 'Quest slate'
      p 'Use a practice email and a throwaway password of 15 to 72 ASCII characters.'
      form {onsubmit: @enter}, ->
        input {
          type: 'email'
          'aria-label': 'Email'
          placeholder: 'Email'
          value: email
          disabled: busy
          oninput: address
        }
        input {
          type: 'password'
          'aria-label': 'Password'
          placeholder: 'Password'
          value: password
          disabled: busy
          oninput: secret
        }
        button {value: 'login', disabled: busy}, 'Log in'
        button {value: 'register', disabled: busy}, 'Register'
      p {role: 'status'}, notice

share App
```

On registration the form stays open for login. On login the token goes into the tab’s storage and the parent’s state. Look at `expired`. If the server rejects a pass, we remove the whole board, including any private draft. That’s a deliberate exception to keeping drafts through failed saves. The next person to sign in gets a fresh board.

In B, run the build and then the development server.

```bash
npm run build
npm run dev
```

Open `http://localhost:5173`. Open the browser’s Network panel and filter for `/api/`. Keep it private. Read methods, paths and statuses. Skip login bodies and avoid copying request headers.

### Put Sera’s receipt to the test

1. Use `sera@example.test` and a fresh throwaway password. Choose **Register**. Expect 201 and **Registered. Log in.** Choose **Log in**. Find two 200s in order, first login and then the list. Which response made the empty message appear?
2. Type *Oil the hinges*. If your Network panel offers throttling, choose a slow connection. Click **Add** once. Look for **Waiting…**, the draft still in place and no new row. After 201, expect **Saved**, one row and a clear field. Return the network to normal.
3. In the response to the **todo create**, copy just the row’s `_id`. Leave `owner` alone. Refresh the page. Expect a GET with the same row and no second POST. Check that the GET has an `Authorization` header and the URL contains no token.
4. In a separate private window or browser profile, register and sign in as `bran@example.test` with a different practice password. Use a new account with an empty list. Leave Sera signed in where she is. Bran’s GET should return 200 and `[]`.

![](checkpoint:empty)

We still haven’t answered Bran’s question. A missing button only tells us about the screen. Let’s send his request directly from a small MambaScript program using the very same request helper. In `slate-client`, beside `package.json`, create `check-owner.mamba`. It takes the email and todo ID as arguments and reads the practice password privately from standard input.

```mamba
# file: check-owner.mamba
grab {readFileSync} from 'node:fs'
grab request from './src/request.mamba'

checkOwner = ->
  [email, id] = process.argv.slice 2
  unless /^[a-f0-9]{24}$/.test id
    panic 'Copy the todo _id'
  password = readFileSync 0, 'utf8'
  {token} = waitForIt request '/api/login', 'POST', 200, '', {email, password}
  rows = waitForIt request '/api/todos', 'GET', 200, token
  present 'Visible rows', rows.length
  panic 'Use the new account with an empty list' if rows.length
  attempt
    waitForIt request "/api/todos/#{id}", 'PATCH', 200, token, {title: 'Bran was here'}
  onFail error
    panic error unless error.status is 404
    return present 'PATCH returned 404'
  panic 'The owner check failed'

attempt
  waitForIt checkOwner()
onFail error
  complain error.message, error.status or ''
  process.exitCode = 1
```

In terminal C, run this in Bash. Enter Sera’s todo ID at the first prompt and Bran’s password at the second. The pipe avoids putting a password in the command history. Use only your two practice accounts.

```bash
cd ~/projects/slate-client
read -r -p 'Sera todo ID: ' todo
IFS= read -r -s -p 'Bran practice password: ' practice
printf '\n'
printf '%s' "$practice" | npx mamba --strict check-owner.mamba bran@example.test "$todo"
unset practice todo
```

Expect `Visible rows 0` and `PATCH returned 404`. Refresh Sera’s tab again. It should still say *Oil the hinges*. A typo in the ID can also earn a 404. Check that your ID matches Sera’s receipt and use **Rename** on her board to change the same row to *Oil the west hinges*. Confirm her PATCH to that ID returns 200. Which part of the database filter could Bran never supply just by knowing the number?

### Lose the connection

On Sera’s board choose **Done**. Refresh. The action on that row should now say **Reopen**. In terminal A, stop only Express with Ctrl-C. Leave webpack and MongoDB running.

![](checkpoint:saved)

Type *Buy rope* and choose **Add**. Expect **Save unconfirmed**, the draft still visible and no new row. We know the API was down before that click. In general, a reply can get lost after a successful write. If you’re unsure, check the saved list in a separate signed-in window before retrying.

![](checkpoint:unconfirmed)

Restart A with `npx mamba --strict server.mamba`. Wait for the listening message, then choose **Add** once. Refresh. Which records survived the server restart? Which text survived only because you kept Sera’s tab open?

### What if the reply was the only thing you lost?

Here’s a separate run you can study without making any changes to your slate. Sera pressed **Add** once for *Pack chalk*. This time the API was up. We interrupted the reply as it came back to the browser.

![](checkpoint:lost)

Sera copied her draft and refreshed the page. She never pressed **Add** a second time.

![](checkpoint:reload)

The two slates showed the same warning for different reasons. With the server stopped, *Buy rope* never reached it. Here the API had already saved *Pack chalk*. What evidence would you want before sending another request?

### Check your predictions

This checkpoint uses a pretend token and two rows in memory. Predict which edit the owner filter admits and what happens to the draft at 500. The browser and terminal tests are where you verify the actual application.

```mamba run=checkpoint-4-12
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present 'PASS', message

save = (draft, status, row) ->
  unless status is 201 and row?._id
    return {draft, rows: [], notice: 'Save unconfirmed'}
  {draft: '', rows: [row], notice: 'Saved'}

title = 'Oil the hinges'
receipt = {_id: 't1', owner: 'sera', title}
failed = save title, 500, nothing
check failed.draft is title and failed.rows.length is 0, 'Keep the draft on failure'
created = save title, 201, receipt
check created.draft is '' and created.rows[0]._id is 't1', 'Keep the server ID'

token = 'practice-pass'
path = '/api/todos'
headers = {Authorization: "Bearer #{token}"}
check headers.Authorization is 'Bearer practice-pass' and not path.includes(token), 'Keep the pass in the header'

rows = [receipt, {_id: 't2', owner: 'bran', title: 'Buy rope'}]
visible = (user) -> _.filter rows, (row) -> row.owner is user
matches = (row, id, user) -> row._id is id and row.owner is user
check visible('bran').length is 1 and visible('bran')[0]._id is 't2', 'List only Bran’s rows'
check matches(receipt, 't1', 'sera'), 'Sera can edit this row'
check not matches(receipt, 't1', 'bran'), 'The receipt alone cannot authorize Bran'
present 'ok: checkpoint-4-12'
```

![](checkpoint:checkpoint-4-12)

## Where it breaks

![](diagram:session-4-12/fig2-diagnosis)

### Saved too early

Slow down the connection and look for the first moment the draft disappears. If that happens before the 201, follow `save` into `run`. Keep the draft until the request has returned the saved row. If deletion seems to fail even though the row disappears after a refresh, check for a successful 204 followed by an attempt to parse JSON.

### Missing header

A protected GET returns 401. Check the header **name** in the Network panel. Did the board pass its token to `request`? If the header is there, check whether the pass expired or the API restarted with another key. Log in again. A 401 on **login itself** calls for checking the practice email and password.

### CORS

The browser reports CORS and A never logs the expected POST. Look for an OPTIONS request. Compare the address bar’s origin with `PAGE_ORIGIN`, including the scheme, host and port. `localhost` and `127.0.0.1` differ. Restart Express after editing `.env`. If the request actually went to port 5173, check `base` first. If you’re unsure whether Express is running, repeat the unauthenticated curl check. Curl can show that the API answered. Only the browser tests its CORS policy here.

## Your turn

Repeat the proof without the step-by-step instructions. Use fresh fictional addresses if you want to start with two empty lists. Pass the second email to `check-owner.mamba` if you changed it.

1. From the sign-in form, try a short password at registration, a valid registration, a duplicate and an incorrect login. Record 400, 201, 409 and 401. Sign in correctly. Name the field that becomes the owner and the middleware protecting all four routes.
2. Create a row. Confirm the 201, the ID on the returned row and the next GET after refresh. Write down the allowed page origin and the header name. Explain why the token never appears in the URL.
3. Use the second account to test both the list and a direct change to the first account’s row. Confirm the first account can still edit it. Try **Rename**, **Cancel**, **Done** and **Reopen**. Delete a spare row and verify the 204 and its absence after refresh.
4. Stop the API before a save. Record the draft, message and row count, then restart and retry once.
5. Choose **Log out** and reload. Expect the form and no protected GET. Log in again. In the browser’s storage panel, under Session Storage for the page origin, replace `slateToken` with `invalid`. Reload. This time look for a GET with 401, the removal of the stored value and **Sign in again.** Why did the two routes back to the form produce different network activity?


### Full-stack build, chapter 9 · Prove your own end-to-end flow

Stop both slate processes. Switch to the separate `~/projects/fullstack-lab` from 4.1. If you’re waiting for that starter, keep the test plan in your notes and continue to the slate quest.

```bash
cd ~/projects/fullstack-lab
npm ci
npm run check
npm test -- --runInBand
npm run build
npm start
```

Open the printed address. Change the counter and request the greeting. Look for **Hello from MambaScript** unless you deliberately changed it. Walk one fictional record from your own form or HTTP request through the controller and model and back. Try invalid input and a failed network request. If you added sign-in, test a failed login and a second account’s access. If you added persistent storage, restart the server and read the record again.

Finish the end-to-end row of `FULLSTACK-BUILD.md`. For each feature give the owning module, a repeatable command or click sequence and the result you observed. Mark unfinished parts explicitly. Keep your additions distinct from the starter’s greeting and counter. Stop the lab and return to `~/projects/slate-client`.

## The quest

![](diagram:session-4-12/fig3-evidence)

Write `SLATE.md` in `slate-client`. Name `slate-api` and give Sera enough evidence to answer Bran.

- **Owner.** Record the fictional accounts, title, second account’s GET result and the two PATCH statuses for the same ID. Name both fields in the database filter.
- **Reload.** Give the create status and what came back on refresh. Explain separately where the token and the record survived. Include your 204 test.
- **Header.** Give the allowed page origin, the header name and the path you saw without a token in it.
- **Failure.** Record the notice, draft and row count with the API stopped, then the result after retrying.
- **401.** Compare clearing the token with supplying a rejected one. Which action caused a request? What did the person see?

Keep credentials and raw network captures out of the file. Review `git status` in both projects. Commit the source, dependency files and ignore rules in each, the blank `.env.example` in the API and your proof program and notes in the client. Keep `.env` local.

### Separate the caller from the card

In [Kofu server functions](https://kofu.codecomeup.com/docs/actions/), run **One card, three readers**. You’ll pass a practice viewer directly to a function. This lets you study the owner check without running the login screen.

![](checkpoint:readers)

Then try **Test the owner separately** in [Database integration](https://kofu.codecomeup.com/docs/database/). What if Sera had two tabs open and both started with yesterday’s copy? Compare the revision check with the owner check. Only the database exercise uses revisions.

## Side quests

Open [Security Basics · AuthN and AuthZ](https://codecomeup.com/side-quests/system-design/concepts/security-basics-authn-authz/). Give Bran a valid pass in your sketch. Write the name of the function that accepts his pass and the name of the function that builds the filter for his edit.

Now open [A01 · Broken Access Control](https://codecomeup.com/side-quests/security/owasp/a01-broken-access-control/). Cross out the **Delete** button. Which line of server code still protects Sera if Bran sends the request directly? Compare your answer with [OWASP’s authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

## Before next session

Close both projects. Draw one request from memory with its method, path, header, body, owner filter and success status. In [The Second Contract](/learn/4-13-the-second-contract/), the keeper hands you a spellbook. A spell has a name, a school and a level. Which parts of your drawing can you keep?
