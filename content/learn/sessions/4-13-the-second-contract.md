---
title: The Second Contract
subtitle: Build an authenticated Kofu spellbook from a blank project
hook: "Sera enters a zero and loses her spell. Bran leaves the level blank and gets one for free. How can both forms be wrong?"
read: 75
artifact: "A spellbook with its own API, signed login, editable spells and tests for two accounts"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /ecosystem/kofujs/
say:
  - "Which three values can Sera choose? Who supplies the fourth?"
  - "Try a blank level, a zero and a quoted zero. Where should each one stop?"
  - "If two tokens have different keys and different audiences, what did the 401 prove?"
---

## The hook

Sera wants to light the west stair. She writes **Light** in her spellbook, chooses **evocation**, enters **0** and presses **Inscribe**.

*Level required.*

Bran tries the other desk. He leaves the level blank while he looks it up. His hand brushes Enter.

*Saved. Level 0.*

Sera has a perfectly good spell. The guild calls a level zero spell a *cantrip*. Bran hasn’t made a decision yet. Can you think of two short lines of code that could have made these two different mistakes?

Today you’ll build the spellbook with the quest slate closed. You’ve already made a private list with a login. The interesting part of a second project is deciding which of your earlier decisions still make sense. A form with one text box never made you distinguish an empty string from the number zero.

## The idea

### Take five minutes with a blank page

Stop both slate processes and close the project. Leave MongoDB running. Write a first draft of `CONTRACT.md` on paper or in a new file. It’s a promise between two people. One can build the page while the other builds the API, then they can put the pieces together.

Give the API port 4000. A spell has a name, a school, a level from 0 through 9 and one owner. Sera wants to register, log in, list her spells, add Light, correct its name and eventually delete it. Bran knows the id of Light. He shouldn’t be able to change it.

Write a method, path and success status beside each of those six actions. Draw one example request for Light, including the header names and a pretend token. Circle every value the browser gets to choose. Underneath, write the database filter you’d use when Bran tries to delete Light.

**Pause here.** Leave question marks where you’re unsure. You’ll use those marks to decide which parts of the demonstration to read. Keep the slate files closed even if you need the [modules guide](/docs/basics/modules/) or the [Kofu guide](/ecosystem/kofujs/).

### Compare the two sides of a save

Here’s the request I’d expect to see in the browser after Sera signs in. The angle brackets stand in for a credential. Keep the real value out of your notes.

```text
POST /api/spells
Authorization: Bearer <token>
Content-Type: application/json

{"name":"Light","school":"evocation","level":0}
```

Where’s the owner? The API takes Sera’s id from `sub` in the verified token. It writes that id as `owner` on the new document. The document comes back with its own `_id` as well. Point to the id that identifies a person and the id that identifies a spell. Which one do you need to keep a margin note beside Light when the list changes order?

![](diagram:session-4-13/fig1-model)

![](trace:contractZero)

Look at `0` in that request. A text input gives you the string `'0'`. The client should first ask whether the text is a single digit. Then it can convert it. If you start with `Number('')`, you’ve already lost the difference between Bran and Sera. If the server asks `unless level` after the conversion, it throws away Sera’s zero. Test the type and range of the number instead.

Now compare your six lines. Put `http://localhost:4000` before each path. For a request with JSON, send the content type shown above. The four spell operations also require the bearer header.

| Request | What the caller sends | Success |
|---|---|---|
| `POST /api/register` | Email and password | 201 with `{email}` |
| `POST /api/login` | Email and password | 200 with `{token}` |
| `GET /api/spells` | No body | 200 with this account’s array |
| `POST /api/spells` | All three spell fields | 201 with the stored spell |
| `PATCH /api/spells/:id` | One or more spell fields | 200 with the updated spell |
| `DELETE /api/spells/:id` | No body | 204 with no body |

Agree on the details before you split up. Call the fields `name`, `school` and `level`. Trim the name and require at least one character. The guild recognizes eight schools, written in lowercase. They are abjuration, conjuration, divination, enchantment, evocation, illusion, necromancy and transmutation. Require a whole number for the level. Ignore extra fields such as a proposed owner, and reject a correction with no recognized fields.

Errors carry an `error` string. A duplicate email gets 409. Bad credentials or a missing or rejected token get 401. A bad spell or malformed id gets 400. A well-formed id that doesn’t match a spell **for this owner** gets 404. A request for `/api/todos` also gets 404. There’s no todo list here.

Return to your filter. If the id is Sera’s and the token is Bran’s, the query needs to ask for both facts at once. Can a single document satisfy both? Don’t let the screen’s lack of a **Delete** button answer that question for the API.

### Who was the token meant for?

Imagine that the two desks accidentally started up with the same signing key. The slate hands Sera a signed token. It hasn’t expired. What else could the spellbook check before trusting the user id?

The JWT **audience** claim, `aud`, identifies the intended recipient. Set `audience: 'spellbook'` when signing and require it again when verifying. Keep the slate’s audience as `'slate'`. [The jsonwebtoken options](https://github.com/auth0/node-jsonwebtoken#jwtverifytoken-secretorpublickey-options-callback) let the verifier check that claim along with the signature and expiration.

Give each app a fresh key too. Someone who holds a signing key can choose what audience to write. And even a genuine spellbook token still leaves one question open. Does its owner get to edit *this particular spell*? You’ll test those two decisions separately.

## The demonstration

### Work from your page first

Use Node 24, Bash, a local MongoDB and the MambaScript and Kofu 2.0.3 releases from [the primer](/learn/4-10-the-illusionist-s-primer/). If a pinned release is unavailable, you can still finish the contract and run the checkpoint below. Save the local tests for when the packages are available.

Make two new projects under your usual projects folder, beginning with the API. Put your contract in the new API folder before you write a route. Run these commands once from a fresh Bash terminal. The setup generates one local key without showing it. Stop if the directory already exists. Exported shell settings can take precedence over a file, so clear the old settings in each API terminal.

```bash
cd ~/projects
mkdir spellbook-api && cd spellbook-api
```

Inside the new `spellbook-api` folder, run the rest of the setup.

```bash
git init
printf 'node_modules/\n.env\n' > .gitignore
npm init -y
npm install --save-exact mambascript@2.0.3
npm install express@5 dotenv@18 mongoose@9 bcryptjs@3 jsonwebtoken@9 cors@2
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
printf 'MONGODB_URI=\nJWT_SECRET=\nPAGE_ORIGIN=\n' > .env.example
if git check-ignore -q .env && test ! -e .env
then
  (umask 077
   key=$(openssl rand -hex 32) &&
   printf 'MONGODB_URI=mongodb://127.0.0.1:27017/spellbook\nJWT_SECRET=%s\nPAGE_ORIGIN=http://localhost:5173\n' "$key" > .env)
fi
```

Here’s a way to divide the work. If your contract is enough to get started, **build these four files yourself, then skip to “Put two accounts through the API.”** The code in between is for checking one decision at a time. A different division into files is fine.

- `accounts.mamba` handles registration, login and verification. Rebuild the slate’s account rules with a fresh audience. Normalize the email, hash with bcrypt at cost 12 and sign an HS256 token with a one-hour expiry.
- `spell.mamba` holds the model and a function that picks out valid fields. Use it for both creation and editing.
- `spells.mamba` protects a router with `requireUser` and handles the four operations.
- `server.mamba` loads the environment before the other files read it, connects to MongoDB and mounts the routers.

### Keep the account rules intact

How could a password that looks long enough still be a problem? The slate counts at least 15 Unicode code points with `Array.from`. There’s a second limit measured in bytes. [bcryptjs](https://www.npmjs.com/package/bcryptjs) can truncate after 72 UTF-8 bytes. Use `bcrypt.truncates` to reject that input on both paths.

In `accounts.mamba`, look for the two different jobs of `prepare`. The email index needs to be ready for a duplicate registration. The dummy hash gives login something to compare against when the email is unknown. A wrong password and an unknown account both get the same reply. Use fictional accounts for this local exercise.

```mamba
grab {randomBytes} from 'node:crypto'
grab express from 'express'
grab jwt from 'jsonwebtoken'
grab mongoose from 'mongoose'
grab bcrypt from 'bcryptjs'

User = mongoose.model 'User', make mongoose.Schema {
  email: {type: String, required: yes, unique: yes}
  passwordHash: {type: String, required: yes, select: no}
}
accounts = express.Router()
secret = process.env.JWT_SECRET
cost = 12
dummy = missing

prepare = ->
  unless /^[a-f0-9]{64}$/.test secret or ''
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
  email = data.email
  passwordHash = waitForIt bcrypt.hash data.password, cost
  waitForIt User.create {email, passwordHash}
  res.status(201).json {email}

accounts.post '/login', (req, res) ->
  refuse = -> res.status(401).json error: 'Check email and password'
  data = credentials req.body
  return refuse() unless data
  user = waitForIt User.findOne({email: data.email}).select '+passwordHash'
  hash = if user then user.passwordHash otherwise dummy
  valid = waitForIt bcrypt.compare data.password, hash
  return refuse() unless user and valid
  options = {algorithm: 'HS256', audience: 'spellbook', expiresIn: '1h'}
  token = jwt.sign {sub: String(user._id)}, secret, options
  res.json {token}

requireUser = (req, res, next) ->
  refuse = ->
    res.set 'WWW-Authenticate', 'Bearer'
    res.status(401).json error: 'Log in again'
  parts = /^Bearer +([^\s]+)$/i.exec req.get('Authorization') or ''
  return refuse() unless parts
  claims = missing
  attempt
    claims = jwt.verify parts[1], secret, {algorithms: ['HS256'], audience: 'spellbook'}
  onFail err
    return refuse() if err areYouA jwt.JsonWebTokenError
    panic err
  return refuse() unless Number.isInteger claims.exp
  return refuse() unless typeof claims.sub is 'string' and /^[a-f0-9]{24}$/.test claims.sub
  req.userId = claims.sub
  next()

share {accounts, prepare, requireUser}
```

Follow the two returns just after `verify`. Verification checks expiry when the claim is present. Our contract also requires that an expiry be there. We want a user id we can use in an ObjectId query. Only after both checks can the middleware pass control along.

### Read a complete spell and a correction

Suppose Sera typed *Ligth*. She sends just `{"name":"Light"}` to correct it. Should a missing school fail here? What about `{"school":""}`?

On creation you need all three fields. On a correction, an omitted field means “leave this alone.” A field that’s present needs to pass its usual test. `Object.hasOwn` checks for the key even when its value is zero. Build a fresh object from the fields you recognize. That also keeps `owner` out of the set that can change.

Here’s `spell.mamba`. Trace the first call with `partial` set to `no` and the second with `yes`. The [Mongoose validation guide](https://mongoosejs.com/docs/validation.html) explains why the schema and the request have different jobs. Mongoose can cast a string to a number before validating it. Our request contract requires a JSON number from the start.

```mamba
grab mongoose from 'mongoose'
schools = [
  'abjuration', 'conjuration', 'divination', 'enchantment'
  'evocation', 'illusion', 'necromancy', 'transmutation'
]
schema = make mongoose.Schema {
  name: {type: String, required: yes, trim: yes}
  school: {type: String, required: yes, enum: schools}
  level: {type: Number, required: yes, min: 0, max: 9, validate: Number.isInteger}
  owner: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: yes, index: yes}
}
Spell = mongoose.model 'Spell', schema

readFields = (body, partial) ->
  return nothing unless body and typeof body is 'object' and not Array.isArray body
  values = {}
  if not partial or Object.hasOwn body, 'name'
    return nothing unless typeof body.name is 'string' and body.name.trim()
    values.name = body.name.trim()
  if not partial or Object.hasOwn body, 'school'
    return nothing unless schools.includes body.school
    values.school = body.school
  if not partial or Object.hasOwn body, 'level'
    level = body.level
    return nothing unless Number.isInteger(level) and 0 <= level <= 9
    values.level = level
  return nothing unless Object.keys(values).length
  values

share {Spell, readFields}
```

Try reading a body with just an `owner` key. Where does the function stop? Now add a valid `level` to the same body. Only the level should come out. If you allow a field through by accident here, both the create and edit paths could inherit the mistake.

### Give the spell id a partner

In `spells.mamba`, cover every route with the middleware before adding any handlers. Put the pair of ids in one function. Use that function in both places that can change an existing record.

```mamba
grab express from 'express'
grab {requireUser} from './accounts.mamba'
grab {Spell, readFields} from './spell.mamba'

spells = express.Router()
spells.use requireUser

spells.get '/', (req, res) ->
  rows = waitForIt Spell.find {owner: req.userId}
  res.json rows

spells.post '/', (req, res) ->
  values = readFields req.body, no
  unless values
    return res.status(400).json error: 'Check spell fields'
  values.owner = req.userId
  row = waitForIt Spell.create values
  res.status(201).json row

spells.param 'id', (req, res, next, id) ->
  unless /^[a-f0-9]{24}$/i.test id
    return res.status(400).json error: 'Check spell id'
  next()

owned = (req) -> {_id: req.params.id, owner: req.userId}

spells.patch '/:id', (req, res) ->
  values = readFields req.body, yes
  unless values
    return res.status(400).json error: 'Check spell fields'
  options = {runValidators: yes, returnDocument: 'after'}
  row = waitForIt Spell.findOneAndUpdate owned(req), {$set: values}, options
  unless row
    return res.status(404).json error: 'Not found'
  res.json row

spells.delete '/:id', (req, res) ->
  row = waitForIt Spell.findOneAndDelete owned req
  unless row
    return res.status(404).json error: 'Not found'
  res.status(204).end()

share spells
```

Circle `returnDocument: 'after'`. If the database changed the name but the screen still says *Ligth* until a refresh, inspect the document in the response. The client can display exactly what the API returned and still look wrong. `runValidators` asks Mongoose to check the updated fields too.

In `server.mamba`, read the two mounts aloud. A path on the router is only the part left after its mount point. Put the JSON 404 after both routers. Keep the error handler’s four parameters so Express recognizes it.

```mamba
grab 'dotenv/config'
grab cors from 'cors'
grab express from 'express'
grab mongoose from 'mongoose'
grab {accounts, prepare} from './accounts.mamba'
grab spells from './spells.mamba'

app = express()
app.use cors {origin: process.env.PAGE_ORIGIN}
app.use (req, res, next) ->
  res.set 'Cache-Control', 'no-store'
  next()
app.use express.json()
app.use '/api', accounts
app.use '/api/spells', spells
app.use (req, res) -> res.status(404).json error: 'Not found'
app.use (err, req, res, next) ->
  return next err if res.headersSent
  if err.type is 'entity.parse.failed'
    return res.status(400).json error: 'Invalid JSON'
  if err.code is 11000
    return res.status(409).json error: 'Email already registered'
  res.status(500).json error: 'Server error'

start = ->
  unless process.env.PAGE_ORIGIN and process.env.MONGODB_URI
    panic 'Check database and page settings'
  waitForIt mongoose.connect process.env.MONGODB_URI
  waitForIt prepare()
  port = Number process.env.PORT or 4000
  app.listen port, 'localhost', (err) ->
    panic err if err exists
    present "Spellbook ready on #{port}"

start().catch ->
  complain 'Check configuration and MongoDB'
  process.exit 1
```

### Put two accounts through the API

Start the API with `npx mamba --strict server.mamba`. Leave it running. In another terminal, go to `~/projects/spellbook-api` and run `unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT` there too.

Which would be stronger evidence for an audience check, rejecting a real slate token or rejecting a token signed with **this** key for the wrong audience? With a real slate token, a different signing key could explain the rejection all by itself.

Save `verify.mamba` **in the local API project**. It needs access to that project’s test key. Keep it out of the browser bundle. Every run makes two new fictional accounts with random passwords in your practice database. The script prints results and paths. It keeps the tokens and passwords in memory.

Before running it, find the three trips around the audience loop. They keep the signing key and Sera’s id fixed. Predict the statuses for `spellbook`, `slate` and the missing audience. Then find the two requests where Bran knows exactly which spell to ask for.

```mamba
grab 'dotenv/config'
grab {randomBytes} from 'node:crypto'
grab jwt from 'jsonwebtoken'

base = 'http://localhost:4000/api'
secret = process.env.JWT_SECRET
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

send = (method, path, expected, token = '', data) ->
  headers = {}
  headers.Authorization = "Bearer #{token}" if token
  headers['Content-Type'] = 'application/json' if data
  body = JSON.stringify data
  response = waitForIt fetch base + path, {method, headers, body}
  check response.status is expected, "#{method} #{path} expected #{expected}, got #{response.status}"
  return nothing if expected is 204
  waitForIt response.json()

account = (name) ->
  email = "#{name}-#{randomBytes(6).toString 'hex'}@example.test"
  password = randomBytes(20).toString 'hex'
  waitForIt send 'POST', '/register', 201, '', {email, password}
  login = waitForIt send 'POST', '/login', 200, '', {email, password}
  login.token

sera = waitForIt account 'sera'
bran = waitForIt account 'bran'
options = {algorithms: ['HS256'], audience: 'spellbook'}
owner = jwt.verify(sera, secret, options).sub
other = jwt.verify(bran, secret, options).sub
path = '/spells'
waitForIt send 'GET', path, 401
waitForIt send 'GET', '/todos', 404, sera

forEvery audience in ['spellbook', 'slate', '']
  signing = {algorithm: 'HS256', expiresIn: '1h'}
  signing.audience = audience if audience
  testToken = jwt.sign {sub: owner}, secret, signing
  expected = if audience is 'spellbook' then 200 otherwise 401
  present 'Audience', audience or 'absent'
  waitForIt send 'GET', path, expected, testToken

waitForIt send 'POST', path, 400, sera, {name: 'Light', level: 0}
waitForIt send 'POST', path, 400, sera, {title: 'Oil the hinges', done: no}
empty = waitForIt send 'GET', path, 200, sera
check empty.length is 0, 'rejected writes left the book empty'

draft = {name: 'Light', school: 'evocation', level: 0, owner: other}
row = waitForIt send 'POST', path, 201, sera, draft
check row.owner is owner and row.level is 0, 'owner came from the token and zero survived'
item = "#{path}/#{row._id}"
theirs = waitForIt send 'GET', path, 200, bran
check theirs.length is 0, 'Bran saw no spells'
waitForIt send 'PATCH', item, 404, bran, {level: 2}
waitForIt send 'DELETE', item, 404, bran
waitForIt send 'PATCH', item, 400, sera, {level: '0'}
mine = waitForIt send 'GET', path, 200, sera
check mine.length is 1 and mine[0]._id is row._id and mine[0].level is 0, 'Light survived unchanged'
changed = waitForIt send 'PATCH', item, 200, sera, {name: 'Lantern', owner: other}
check changed.name is 'Lantern' and changed.owner is owner, 'rename kept the owner'
waitForIt send 'DELETE', item, 204, sera
after = waitForIt send 'GET', path, 200, sera
check after.length is 0, 'Sera removed her own spell'
```

Run `npx mamba --strict verify.mamba`. The audience sequence should be **200, 401, 401**. Bran’s two writes should both get **404**. Sera must still be able to fetch the original record, change it and remove it. If all three audience requests fail, check the key and the positive case before celebrating the two refusals. If you have the slate available, repeat the cross-app check with a real slate login from a separate local test. Keep each server’s own key in place.

### Return to the browser

Create `spellbook-client` beside the API using **Build the browser project** in [the primer](/learn/4-10-the-illusionist-s-primer/). Substitute `spellbook-client` for `primer` in its setup commands. Work through `src/main.mamba` and stop before the quest rows. Change the HTML title to `Spellbook`. In the primer styles, give the spell text a little more room with `span { flex: 1 1 14rem }`.

Draw three boxes. In `App`, put login and logout. In `Spellbook`, put the spells, the three draft strings, an optional id for the spell being edited and the order of the list. Inside `SpellRow`, put a temporary margin note. When Sera logs out, which two boxes should disappear entirely?

Try writing the two source files from that drawing. You can run `npm run dev` in the client and test the page at `http://localhost:5173` while the API runs separately. If the page uses a different origin, change `PAGE_ORIGIN` in the API’s local file and restart the API. Keep the API address in the browser code at `http://localhost:4000`.

In `src/App.mamba`, keep the token in this tab under `spellbookToken` so a refresh can reload the book. Another script running on the same origin could read it. Keep the practice origin for trusted code and use test accounts only. A distinct storage key keeps two exercises from overwriting each other. It cannot keep a script on that origin from reading both.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, form, input, button, p, komponent} from '@codecomeup/kofu/view'
grab Spellbook from './Spellbook.mamba'

base = 'http://localhost:4000'
key = 'spellbookToken'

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

  enter: (event) =>
    event.preventDefault()
    return if @state.busy
    action = event.submitter?.value or 'login'
    email = @state.email
    password = @state.password
    @setState {busy: yes, notice: ''}
    attempt
      response = waitForIt fetch "#{base}/api/#{action}", {
        method: 'POST'
        headers: {'Content-Type': 'application/json'}
        body: JSON.stringify {email, password}
      }
      data = waitForIt response.json()
      unless response.ok
        return @setState notice: data.error
      if action is 'register'
        return @setState notice: 'Registered. Log in now.'
      sessionStorage.setItem key, data.token
      @setState {token: data.token, password: ''}
    onFail err
      @setState notice: 'Check the API connection'
    regardless
      @setState busy: no

  present: ->
    token = @state.token
    email = @state.email
    password = @state.password
    notice = @state.notice
    busy = @state.busy
    if token
      return komponent Spellbook, {token, apiBase: base, logout: @logout}
    address = (event) => @setState email: event.target.value
    secret = (event) => @setState password: event.target.value
    main =>
      h1 'Spellbook'
      p 'For a new account, use at least 15 characters and at most 72 UTF-8 bytes.'
      form {onsubmit: @enter}, ->
        input {type: 'email', 'aria-label': 'Email', placeholder: 'Email', value: email, oninput: address, disabled: busy}
        input {type: 'password', 'aria-label': 'Password', placeholder: 'Password', value: password, oninput: secret, disabled: busy}
        button {value: 'login', disabled: busy}, 'Log in'
        button {value: 'register', disabled: busy}, 'Register'
      p {role: 'status'}, notice

share App
```

After registration the same form is ready for **Log in**. Follow the signed-in branch down to `Spellbook`. When that branch disappears, its pending requests should stop updating the screen. In `src/Spellbook.mamba`, find the abort check after each wait. A response may arrive just as the book closes.

Now find the places where a successful edit differs from a successful deletion. An edit gives you a document to replace in the array. A deletion gives you an empty response. Which branch would break if you moved `response.json()` up by a few lines?

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, form, input, button, p, ul, li, span, komponent} from '@codecomeup/kofu/view'

blueprint SpellRow inheritsFrom Komponent
  state: -> {note: ''}
  edit: (event) => @setState note: event.target.value
  present: ->
    {spell, change, remove, locked} = @props
    {name, school, level} = spell
    li =>
      span "#{name} · #{school} · level #{level}"
      input {'aria-label': "Note for #{name}", placeholder: 'Temporary note', value: @state.note, oninput: @edit}
      button {disabled: locked, onclick: -> change spell}, 'Edit'
      button {disabled: locked, onclick: -> remove spell._id}, 'Delete'

blueprint Spellbook inheritsFrom Komponent
  state: ->
    spells: []
    name: ''
    school: ''
    level: ''
    editing: ''
    notice: ''
    busy: yes
    loaded: no
    reverse: no

  komponentDidMount: ->
    @controller = make AbortController()
    @send 'GET'

  komponentWillUnmount: -> @controller.abort()

  send: (method, id = '', data) =>
    {signal} = @controller
    {token, apiBase, logout} = @props
    suffix = if id then "/#{id}" otherwise ''
    headers = {Authorization: "Bearer #{token}"}
    headers['Content-Type'] = 'application/json' if data
    body = JSON.stringify data
    expected = {GET: 200, POST: 201, PATCH: 200, DELETE: 204}
    @setState {busy: yes, notice: ''}
    attempt
      response = waitForIt fetch "#{apiBase}/api/spells#{suffix}", {method, headers, body, signal}
      return if signal.aborted
      return logout() if response.status is 401
      unless response.ok and response.status is expected[method]
        if response.status is 400
          return @setState notice: 'Check name, school and level. Spell rejected.'
        panic 'Request failed'
      if method is 'DELETE'
        remaining = @state.spells.filter (row) -> row._id isnt id
        return @setState {spells: remaining, notice: 'Deleted'}
      result = waitForIt response.json()
      return if signal.aborted
      if method is 'GET'
        return @setState {spells: result, loaded: yes}
      rows = @state.spells
      if method is 'POST'
        rows = rows.concat [result]
      otherwise
        rows = rows.map (row) -> if row._id is id then result otherwise row
      @setState {spells: rows, editing: '', name: '', school: '', level: '', notice: 'Saved'}
    onFail err
      unless signal.aborted
        message = if method is 'GET' then 'Reload to try again' otherwise 'Could not confirm. Check the list before retrying.'
        @setState notice: message
    regardless
      unless signal.aborted
        @setState busy: no

  save: (event) =>
    event.preventDefault()
    return if @state.busy or not @state.loaded
    name = @state.name.trim()
    school = @state.school.trim()
    level = @state.level
    editing = @state.editing
    unless name and school and /^[0-9]$/.test level
      return @setState notice: 'Enter a name, school and level from 0 to 9'
    method = if editing then 'PATCH' otherwise 'POST'
    @send method, editing, {name, school, level: Number(level)}

  change: (spell) =>
    {name, school, level, _id} = spell
    @setState {name, school, level: String(level), editing: _id, notice: ''}

  cancel: => @setState {editing: '', name: '', school: '', level: '', notice: ''}
  remove: (id) => @send 'DELETE', id
  sort: => @setState reverse: not @state.reverse

  field: (key, title, disabled) =>
    change = (event) => @setState {[key]: event.target.value}
    input {'aria-label': title, placeholder: title, value: @state[key], oninput: change, disabled}

  present: ->
    spells = @state.spells
    editing = @state.editing
    busy = @state.busy
    loaded = @state.loaded
    rows = spells.slice().sort (a, b) -> a.name.localeCompare b.name
    rows.reverse() if @state.reverse
    disabled = busy or not loaded
    locked = disabled or Boolean editing
    action = if editing then 'Save changes' otherwise 'Inscribe'
    main =>
      h1 'Spellbook'
      button {onclick: @props.logout}, 'Log out'
      button {onclick: @sort}, 'Reverse order'
      form {onsubmit: @save}, =>
        @field 'name', 'Spell name', disabled
        @field 'school', 'School', disabled
        @field 'level', 'Level', disabled
        button {disabled}, action
        if editing
          button {type: 'button', onclick: @cancel, disabled}, 'Cancel'
      p {role: 'status'}, @state.notice
      if loaded and not rows.length
        p 'No spells yet.'
      ul =>
        forEvery spell in rows
          komponent SpellRow, {key: spell._id, spell, locked, change: @change, remove: @remove}

share Spellbook
```

Start with the blank level. Then type `0` and send Light. Keep an eye on **Inscribe**. While the request is pending, disabling the form keeps a late success from clearing the start of a new spell. Wait for **Saved**, then reload the page. You should see Light again. A note you wrote in the margin should be gone. Where was each one stored?

### Can you spot the change?

Here’s a separate practice book with just two spells in it. Light comes first. Write down which note belongs to which spell before you look at the second picture.

![](checkpoint:first)

Choose **Reverse order** once. Find Light again by name, then read the note beside it.

![](checkpoint:reverse)

![](trace:contractMemory)

Now try a school the guild doesn’t offer. Watch which fields the form keeps and count the saved rows again.

![](checkpoint:refusal)

### Check your predictions here

This small model runs without a server. Predict which values the two desks pass along. Change the first test inside `fromField` to a conversion alone and see which check catches the mistake. Restore it before you continue.

```mamba run=checkpoint-4-13
check = (ok, label) ->
  panic make Error label unless ok
  present 'PASS', label

fromField = (text) ->
  return nothing unless /^[0-9]$/.test text
  Number text

validLevel = (level) -> Number.isInteger(level) and 0 <= level <= 9
check fromField('') is nothing, 'a blank stays undecided'
check fromField('0') is 0, 'Light has a numeric level zero'
check validLevel(0), 'the API accepts a cantrip'
check not validLevel('0'), 'quoted zero fails the API check'
check not validLevel(0.5), 'a fraction fails the API check'

canChange = (spell, id, account) ->
  spell._id is id and spell.owner is account

light = {_id: 's1', owner: 'sera'}
check canChange(light, 's1', 'sera'), 'Sera has the right record'
check not canChange(light, 's1', 'bran'), 'the id alone is insufficient'
check not canChange(light, 's2', 'sera'), 'the owner alone is insufficient'
present 'ok: checkpoint-4-13'
```

![](checkpoint:checkpoint-4-13)

You’ve tested a conversion and a decision about two ids. The little records here use strings in place of database ids. Only the running API can show you whether the actual routes apply the filter, and only the browser can show you what happens to the draft.

## Where it breaks

![](diagram:session-4-13/fig2-diagnosis)

### Light disappears or a blank becomes zero

Open the browser’s Network panel. Clear it, leave the level empty and submit. There should be **no POST**. If you see a request with level zero, check when you called `Number`. If a real zero gets a 400, read the JSON body. Quotation marks around the digit point to the form. A number without quotes points you toward the server check. Try sending a body with only `title` and `done`. If it succeeds, check the port, path and model before changing validation.

### The wrong desk opens the book

A 200 with an empty list still means the request passed the door. Compare `audience` on both `sign` and `verify`. Make sure your separate projects haven’t inherited one exported `JWT_SECRET`. Rerun the three audience cases with the same local key. Then try Bran’s genuine spellbook login. His list should load, but his request to edit Sera’s Light should fail. If it succeeds, follow the two ids into the update filter.

### The page says Saved before it knows

First send a real spell with the invented school `weather`. The API can tell you that it rejected this one. Leave the fields filled, correct the school, stop the API and try again. This time the browser can’t confirm the outcome. A broken connection in the middle of a request could even hide a successful write. Restore the API and check the stored list before retrying a write you’re unsure about.

In both cases the three drafts should remain, and no new row should appear. A 401 is a separate case. It ends the session and clears the private screen so another account can’t inherit the drafts. If the error is about destructuring `@state` under strict checking, try reading one property at a time as in `level = @state.level`. Kofu initializes state from a method with that same name.

## Your turn

Close the demonstration. Take a fresh pass through your app with the paper contract as your only checklist.

1. Register Sera and Bran with fictional addresses and separate practice passwords. Use a password that meets the length and byte limits. Confirm that a duplicate registration gets 409 and a wrong password gets 401.
2. As Sera, inscribe **Light**, `evocation`, level 0 and **Mage Armor**, `abjuration`, level 1. Write *west stair* beside Light. Reverse twice. Edit the name of Light so that it changes position. Does the note stay with the same spell?
3. Try **Glass Bell**, `weather`, level 1. Inspect all three drafts after the 400. Correct the school to `illusion`. Test the stopped API case, restart, check the list and finish the save. Refresh. Compare the spells with the temporary notes.
4. Log in as Bran. Start with an empty list, then add **Silent Image**, `illusion`, level 1. Sign back in as Sera. Check what each account can see. Use the separate two-account script to exercise both refused writes. Delete one of Sera’s own spells from her screen and reload.
5. Extend the test yourself. Have Sera patch a spell from level 1 to level 0 while sending **only** the level. Read it back. Check that the name, school and owner all survived. Try `0.5` next. Which response and which later read would convince you the invalid edit did no harm?
6. Run `npm run build` in the client. Inspect the server’s practice database locally. Find the stored spell’s owner id and confirm the user has a password hash. Keep credentials, hashes and tokens out of your evidence.

## The quest

![](diagram:session-4-13/fig3-evidence)

Keep the original `CONTRACT.md` and annotate a question mark or a prediction that changed. In `SPELLBOOK.md`, write a short report someone else could use to check the app.

- When did you draw the contract relative to your first route? Which decision did you make differently from the slate?
- Record the missing-school response and the status of `GET /api/todos` on port 4000. Include the result of your level-only edit.
- Name one spell from each book. What happened to Bran’s update and deletion, and what did Sera read afterward?
- Give the three audience results. Explain what the successful case ruled out. If you ran both apps, add the result from the other app’s real token.
- Describe one defect you caught or deliberately introduced and repaired. Include what you saw, the relevant line and the result after the repair.

Commit both new projects with the two notes. Review the staged files first. The API’s `.env.example` should contain empty values and `.env` should be ignored. Leave the slate’s history untouched.

### What if only half the edit is valid?

Open **Is zero a valid level?** in [Kofu models and collections](https://kofu.codecomeup.com/docs/models/). In this small model, change Light’s name to Beacon and its level to 10 in the same call. Which name do you expect to read next?

![](checkpoint:level)

The model runs locally. Find the independent check in the spellbook API that protects the saved record.

## Side quests

Trace the imports starting at `src/main.mamba`. Could a browser import pull in code that reads the signing key? Try the small setup experiment in [Modules](/docs/basics/modules/). Then use the [Kofu guide](/ecosystem/kofujs/) to explain why a note survives sorting and disappears at logout. Sketch what would have to change if Sera wanted the note back tomorrow.

## Before next session

In MongoDB, Sera’s spell holds one user id. Read the opening of [Mongoose populate](https://mongoosejs.com/docs/populate.html) and predict what could appear in a query result if you asked for the owner’s email. Would reading that result change the stored id?

Mara scouts for the Night Watch and heals for the River Company. Try putting a single `role` on Mara’s record. Now try putting one on the Night Watch. Bring the question that neither choice answers to the next session.
