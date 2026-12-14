---
title: Barrier Magic
subtitle: OWASP, Input Validation, and Secrets Management
hook: "The capstone gets its first line of code today, copied from the hall you already trust, and then it gets a barrier: every body validated into a shape you chose, headers Helmet sets for you, a limiter on the login door, and a process that refuses to start without its secrets."
read: 60
artifact: "A capstone API and client scaffolded from the hall's auth pattern, hardened with validation, Helmet, CORS, and rate limits, plus docs/threat-model.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
say:
  - "Validation builds a trusted shape; it does not clean a dirty one."
  - "Sanitizing a string and authorizing an operation are two different checks, and you need both."
  - "A secret that was ever committed is public; rotate it, then delete it."
---

## The hook

The planning documents sit in `~/projects/<capstone-name>/docs`: `research.md` with the interviews and the empathy map, `user-stories.md`, `sprint-plan.md`, `product-spec.md`, and last session's `system-design.md`. The capstone has no `package.json` yet. Today that changes. You scaffold the capstone's API and client, and you do not invent a login from scratch. You copy the user model, `register`, `login`, and `requireUser` from `~/projects/hall-api`, because the hall is the code you have already proven with three accounts and a 403.

Then you put the barrier up before there is anything behind it worth stealing. The order matters. A route that accepts `{ "role": "admin" }` on day one is still accepting it on the day you have real users, unless the validation chain was there first. By the end of the session the capstone answers `POST /api/register` with a 201 that contains only the fields you chose, answers a NoSQL operator with a 400, sends Helmet's headers on every response, returns 429 on the eleventh login attempt, and exits with one FATAL line when `JWT_SECRET` is missing.

> *The hall taught you to check the token. The barrier is everything the token does not check.*

## The idea

The [OWASP Top 10:2025](https://owasp.org/Top10/2025/) is an awareness list, not a certificate. Ten categories assembled from data and expert input to organize common application-security risks. You read it once with the capstone open and ask of each category: where in my API could this happen, and which line prevents it. The answers are the threat model. Most of them are short. Some of them are "nowhere yet, because the feature does not exist," and that is a legitimate entry as long as you come back when the feature arrives in 10-2 and 10-3.

Here is the list, with the capstone's answer next to each item. A01 Broken Access Control: a route reads `req.params.id` and returns the document without checking `req.userId` owns it. The hall's inbox already shows the fix, which is a filter with the token's id in it. A02 Security Misconfiguration: debug output in production, a wildcard CORS origin, a stack trace in a JSON error. A03 Software Supply Chain Failures: a dependency with a known hole, or a lockfile you never read. A04 Cryptographic Failures: a password stored as text, a token signed with the string `secret`. A05 Injection: a request body that is an operator instead of a string, reaching `User.findOne`. A06 Insecure Design: a flow that lets anyone reach the paid feature by typing its URL. A07 Authentication Failures: unlimited login attempts, tokens that never expire. A08 Software or Data Integrity Failures: a webhook you believe without checking its signature, which is next session. A09 Security Logging and Alerting Failures: a failed login that leaves no line anywhere. A10 Mishandling of Exceptional Conditions: a thrown error that becomes a hung request or a leaked message.

The old names you will see in older posts, Broken Authentication, XSS, CSRF, SSRF, are still real attacks. In the 2025 list XSS lives under Injection, SSRF lives under Broken Access Control, and the authentication category was renamed. The [side quest on A01](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/) and [the one on A05](https://top10.owasp.org/2025/A05_2025-Injection/) are the two most likely to bite a JSON API, and the [quick reference](https://cheatsheetseries.owasp.org/) is the glossary for the rest.

### Boundaries first, then controls

Start by listing what the capstone must protect: user records, password hashes, the JWT secret, and from next session on, payment state and a provider key. Then name where untrusted input crosses into an operation. The JSON body, the query string, the URL parameters, the `Authorization` header, and later a webhook body and a model's reply. Each of those is a boundary. A boundary has an ordinary request and an abuse request, and the server has to tell them apart without help from the screen. A user editing their own profile is ordinary. The same user changing the id in the URL to someone else's is abuse. Hiding the edit button in Kofu does nothing to a `curl` command.

Draw one request through the capstone and mark the boundary it crosses. `POST /api/register` carries a body. The body is bytes until `express.json()` parses it. After parsing it is an object with whatever keys the client chose. That object is not your data. It is a proposal. Validation is the step that turns a proposal into a shape you decided on, and that is the sentence to keep: validation builds a trusted shape, it does not clean a dirty one.

### Validation creates a trusted shape

[express-validator](https://express-validator.github.io/docs/) is a set of middleware that checks and transforms fields on `req`. You write a chain per field: `body('email').isString().trim().toLowerCase().isEmail()`. Each call adds a rule. `validationResult(req)` collects the failures, and `matchedData(req)` returns an object holding only the fields that had a chain. That second function is the whole trick. If the client sends `role: 'admin'`, there is no chain for `role`, so `matchedData` does not return it, so it never reaches `User.create`. You did not write code to strip `role`. You wrote code that only accepts `name`, `email`, and `password`, and everything else fell off.

Compare that with the habit of passing `req.body` straight into `User.create(req.body)`. Mongoose drops unknown keys that are not in the schema, so you might feel safe. Then one day you add `role` to the schema for an admin screen, and the register route starts accepting it the same afternoon. The chain is the place that says what register accepts, and it does not change because the schema grew.

Validation and output encoding are different jobs. A `name` of `<script>` is text from a user. Interpreting that text as markup would give it a different meaning. The capstone's client renders text through Kofu text children, so the API does not need to mangle the name on the way in. If a later feature needs rich HTML, that is the moment to add a maintained sanitizer with an allowlist, not a regular expression you wrote at midnight.

### The operator that is not a string

A query can accidentally give user input the meaning of a database operator. The hall checked that `email` was a string before using it. Imagine skipping that check and passing the incoming `email` directly to `User.findOne({ email })`. Consider this request body.

```json
{ "email": { "$gt": "" }, "password": { "$gt": "" } }
```

A comparison against an empty string could match many nonempty addresses. Reject invalid fields before any database or password operation. The capstone uses two checks. The chain's `isString()` rejects an object before the handler runs. A small middleware that walks the body and refuses any key starting with `$` or containing a `.` rejects the shape itself. You will write both. The older `express-mongo-sanitize` package does the second job by assigning to `req.query`, and Express 5 made `req.query` a read-only getter, so write the twelve lines yourself.

### Headers, origins, and the door you throttle

[Helmet](https://helmetjs.github.io/) is one middleware that sets a bundle of response headers: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, and a few more. `app.use(helmet())` with no options is the right call for an API that serves JSON. The CSP it sets on a JSON response does not govern your Kofu page, because the page comes from webpack-dev-server in development and from Express in the deployment in 10.4. Check the CSP on the HTML response when Express starts serving the page.

CORS you already know from 4-12. The origin is `PAGE_ORIGIN` from the environment, a single string, not `*`. A wildcard with credentials is a misconfiguration the browser will refuse anyway, and a wildcard without credentials permits cross-origin browser access. CORS is a browser policy, not authentication: an attacker holding a token can call the API outside a browser regardless of this setting. One origin in development, one in production, both from the environment.

[express-rate-limit](https://express-rate-limit.mintlify.app/) counts requests per key inside a window and answers 429 once the count passes `limit`. The option is `limit`. Older tutorials write `max`, which was the name in version 6, and current versions accept it only as a deprecated alias. Two limiters are enough today: a general one on `/api` with a generous number, and a strict one on `/api/login` and `/api/register` with a number you can hit by hand in a loop. The login limiter is the control for A07. Here login and registration share ten attempts per IP address in fifteen minutes. People sharing a network may also share that limit.

### Secrets, and the process that refuses to start

The capstone reads `.env` the way every project since 4-6 has: `node --require mambascript/register --env-file=.env server.mamba`. There is no package for it. The `dotenv` package you will see in other codebases does the same job from inside the program, with `require('dotenv').config()` as the first line; it is the library alternative, and you only need it when you cannot control the command line, which you can. What you add today is a check that runs before `app.listen`: a short list of required names, a loop that prints `FATAL: missing environment variable X` and exits with code 1 if one is absent. A startup check makes a missing signing key visible before the first login request.

The secret-handling rules fit on a card. `.env` is in `.gitignore` before the first commit, and `git check-ignore api/.env` proves it. A `.env.example` with names and empty values is the file that belongs in the repo. A secret that was ever committed is public, even if the next commit deleted it, because history keeps it; rotate first, then clean. Secrets never go in a log line and never in a URL. This exercise stores the token in `sessionStorage` and sends it in the `Authorization` header. Document that scripts running on your origin can read that storage.

Here is the napkin version. Untrusted input crosses a boundary. A chain turns it into a trusted shape or a 400. A middleware rejects operator keys. Helmet and CORS set the envelope. A limiter guards the door that can be guessed at. The process checks its secrets before it listens. Authorization is still a separate check inside every handler, because none of the above knows who owns what.

![](diagram:session-10-1/fig1-model)

## The demonstration

Stop any server from Unit 9 with Ctrl-C in its terminal. Nothing else should be on port 4100. Mongo is running locally on 27017 from 4-5.

The capstone repo already exists from 8-1, with `docs/` inside it. Scaffold the two halves beside the docs. Replace `<capstone-name>` with your folder's name in every command.

```bash
cd ~/projects/<capstone-name>
mkdir -p api/models api/routes api/middleware
cd api && npm init -y
npm install mambascript@2 express mongoose bcrypt jsonwebtoken cors helmet express-rate-limit express-validator
cd ..
mkdir -p client/src client/tools client/public
cp ~/projects/hall-client/package.json client/
cp ~/projects/hall-client/webpack.config.mamba ~/projects/hall-client/index.html client/
cp ~/projects/hall-client/tools/{mamba-loader,copy-public}.mamba client/tools/
cp ~/projects/hall-client/src/main.mamba client/src/
cp ~/projects/kofujs-2.0.0-alpha.1.tgz .
cd client && npm install ../kofujs-2.0.0-alpha.1.tgz && cd ..
printf 'node_modules/\n.env\n.env.*\n!.env.example\ndist/\n' >> .gitignore
```

The repo root `.gitignore` covers both halves: `node_modules/` and `.env` match at any depth. The extra patterns protect `.env.test` and `.env.demo` while allowing a blank `.env.example`. Ensure the Kofu archive from 4.10 is available at the same relative path in every build. Run `git check-ignore api/.env` before filling in any secrets. It prints the path back when the rule works, and prints nothing when it does not.

Now the four pieces from the hall. Open `~/projects/hall-api` beside the capstone. The hall already uses MambaScript. Preserve its runtime boundary checks and carry useful structs and annotations into the new project. The following source is MambaScript 2.0 throughout. Copy the `userSchema` and the `User` model into `api/models/user.mamba`. Copy `requireUser` into `api/middleware/require-user.mamba`. Copy `register` and `login` into `api/routes/auth.mamba`. Change the token audience from `'guild'` to `'capstone'` and the database name from `guildhall` to `<capstone-name>`. Keep port 4100 as the local teaching default; stop the hall before starting this API.

`api/models/user.mamba` is the hall's schema with timestamps:

```mamba
grab mongoose from "mongoose"
userSchema = make mongoose.Schema {
  name:
    type: String
    required: yes
    trim: yes
  email:
    type: String
    required: yes
    unique: yes
    lowercase: yes
    trim: yes
  passwordHash:
    type: String
    required: yes

}, {
  timestamps: yes

}
User = mongoose.model "User", userSchema
share {User}
```

`api/config.mamba` is new. It runs before anything listens.

```mamba
required = ["MONGODB_URI", "JWT_SECRET", "PAGE_ORIGIN"]
forEvery name from required
  unless process.env[name]
    complain "FATAL: missing environment variable " + name
    process.exit 1

if process.env.JWT_SECRET.length < 32
  complain "FATAL: JWT_SECRET is too short; generate one with: openssl rand -hex 32"
  process.exit 1

config =
  port: Number(process.env.PORT) or 4100
  mongoUri: process.env.MONGODB_URI
  jwtSecret: process.env.JWT_SECRET
  pageOrigin: process.env.PAGE_ORIGIN
  nodeEnv: process.env.NODE_ENV or "development"
share config
```

`api/middleware/require-user.mamba` is the hall's middleware with the new audience:

```mamba
grab jwt from "jsonwebtoken"
grab config from "../config"
requireUser = (req, res, next) ->
  header = req.get("authorization") or ""
  parts = header.split " "
  if parts.length isnt 2 or parts[0] isnt "Bearer" or parts[1] is ""
    return res.status(401).json {
      error: "missing token"
    }
  attempt
    payload = jwt.verify parts[1], config.jwtSecret, {
      audience: "capstone"
      algorithms: ["HS256"]
    }
    if not payload or typeof payload isnt "object" or typeof payload.sub isnt "string" or not /^[a-f0-9]{24}$/i.test payload.sub
      return res.status(401).json {
        error: "bad token"
      }
    req.userId = payload.sub
    next()
  onFail err
    res.status(401).json {
      error: "bad token"
    }

share {requireUser}
```

`req.userId` is the name every later route reads. Not `req.user.userId`, not `req.user.id`. One name, set in one place.

`api/middleware/validate.mamba` holds the two small pieces the chains need:

```mamba
grab {validationResult} from "express-validator"
validateRequest = (req, res, next) ->
  errors = validationResult req
  unless errors.isEmpty()
    return res.status(400).json {
      error: "invalid input"
      fields: errors.array().map (e) ->
        field: e.path
        message: e.msg

    }
  next()

hasOperatorKey = (value) ->
  if Array.isArray value
    return value.some hasOperatorKey
  if value and typeof value is "object"
    return Object.keys(value).some (key) -> key.startsWith("$") or key.includes(".") or hasOperatorKey value[key]
  no

rejectOperators = (req, res, next) ->
  if hasOperatorKey(req.body) or hasOperatorKey req.query
    return res.status(400).json {
      error: "invalid input"
    }
  next()

share {validateRequest, rejectOperators}
```

In `api/routes/auth.mamba`, put validation before the handlers and read only `matchedData`. Check the UTF-8 byte length on both routes because [bcrypt uses only the first 72 bytes](https://www.npmjs.com/package/bcrypt#security-issues-and-concerns). Test a password with multibyte characters as well as one made of plain ASCII.

```mamba
grab express from "express"
grab bcrypt from "bcrypt"
grab jwt from "jsonwebtoken"
grab {body, matchedData} from "express-validator"
grab {User} from "../models/user"
grab {validateRequest} from "../middleware/validate"
grab {requireUser} from "../middleware/require-user"
grab config from "../config"
router = express.Router()
registerRules = [body("name").isString().trim().isLength({
  min: 1
  max: 60

}).withMessage("name is 1 to 60 characters"), body("email").isString().trim().toLowerCase().isEmail().withMessage("email must be an address"), body("password").isString().bail().isLength({min: 8}).withMessage("password needs at least 8 characters").isByteLength({max: 72}).withMessage "password exceeds 72 bytes"]
loginRules = [body("email").isString().trim().toLowerCase().isEmail().withMessage("email must be an address"), body("password").isString().bail().notEmpty().withMessage("password is required").isByteLength({max: 72}).withMessage "password exceeds 72 bytes"]

signToken = (user) -> jwt.sign {
  sub: String user._id

}, config.jwtSecret, {
  expiresIn: "2h"
  audience: "capstone"

}
router.post "/register", registerRules, validateRequest, (req, res) ->
  {name, email, password} = matchedData req
  passwordHash = waitForIt bcrypt.hash password, 12
  attempt
    user = waitForIt User.create {
      name
      email
      passwordHash
    }
    res.status(201).json {
      id: user._id
      name: user.name
      email: user.email
    }
  onFail err
    if err.code is 11000
      return res.status(409).json {
        error: "email already registered"
      }
    panic err

router.post "/login", loginRules, validateRequest, (req, res) ->
  {email, password} = matchedData req
  user = waitForIt User.findOne {
    email
  }
  ok = if user then waitForIt bcrypt.compare password, user.passwordHash otherwise no
  unless ok
    return res.status(401).json {
      error: "wrong email or password"
    }
  res.json {
    token: signToken user
    id: user._id
    name: user.name
    email: user.email
  }

router.get "/me", requireUser, (req, res) ->
  user = waitForIt User.findById(req.userId).select "name email"
  unless user
    return res.status(401).json {
      error: "bad token"
    }
  res.json {
    id: user._id
    name: user.name
    email: user.email
  }

share {router}
```

`api/app.mamba` is the stack, in the order that is the program. It exports the app the way the hall did after Unit 7, so tests can import it without listening.

```mamba
grab express from "express"
grab helmet from "helmet"
grab cors from "cors"
grab {rateLimit} from "express-rate-limit"
grab config from "./config"
grab {rejectOperators} from "./middleware/validate"
grab auth from "./routes/auth"
app = express()
app.use helmet()
app.use cors {
  origin: config.pageOrigin

}
app.use (req, res, next) ->
  present req.method + " " + req.path
  next()

apiLimiter = rateLimit {
  windowMs: 15 * 60 * 1000
  limit: 100
  standardHeaders: yes
  legacyHeaders: no
  message:
    error: "too many requests"

}
authLimiter = rateLimit {
  windowMs: 15 * 60 * 1000
  limit: 10
  standardHeaders: yes
  legacyHeaders: no
  message:
    error: "too many attempts, wait 15 minutes"

}
app.use "/api", apiLimiter
app.use "/api/login", authLimiter
app.use "/api/register", authLimiter
app.use express.json {
  limit: "10kb"

}
app.use rejectOperators
app.get "/api/health", (req, res) -> res.json {
  ok: yes

}

app.use "/api", auth.router
app.use (req, res) -> res.status(404).json {
  error: "no such path"

}

app.use (err, req, res, next) ->
  if res.headersSent
    return next err
  if err.type is "entity.too.large"
    return res.status(413).json {
      error: "body too large"
    }
  if err.type is "entity.parse.failed"
    return res.status(400).json {
      error: "body is not JSON"
    }
  complain 'Unexpected API error', err.name or 'Error'
  res.status(500).json {
    error: "server error"
  }

share {app}
```

`api/server.mamba` connects and listens:

```mamba
grab mongoose from "mongoose"
grab config from "./config"
grab {app} from "./app"
start = ->
  attempt
    waitForIt mongoose.connect config.mongoUri
    app.listen config.port, -> present "listening on #{config.port}"
  onFail err
    complain 'MongoDB connection failed. Check the database settings.'
    process.exit 1

start()
```

`api/.env` holds the four values. Run `openssl rand -hex 32` privately and paste the result after `JWT_SECRET=`.

```dotenv
PORT=4100
MONGODB_URI=mongodb://127.0.0.1:27017/<capstone-name>
JWT_SECRET=
PAGE_ORIGIN=http://localhost:5173
```

Copy it to `api/.env.example` with the values blanked. Then start it from `api/`: `node --require mambascript/register --env-file=.env server.mamba`. The line is `listening on 4100`. Start it once more with `JWT_SECRET` commented out, and the line is `FATAL: missing environment variable JWT_SECRET`, and the prompt comes back, because the process exited. That is the fail-fast evidence. Restore the secret and restart the API before sending requests.

Now the one worked example, the register boundary, with three curls. First the ordinary request with one extra key:

```bash
curl -i -H 'Content-Type: application/json' \
  -d '{"name":"Bran","email":"Bran@Example.com","password":"correct horse","role":"admin"}' \
  http://localhost:4100/api/register
```

The status is `201 Created`. The body has `id`, `name`, and `email`, with the email lowercased, and no `role`. The response alone cannot prove what the server stored. Inspect the saved user separately and verify that only `name`, `email` and the computed hash reached `User.create`.

Second, the operator:

```bash
curl -i -H 'Content-Type: application/json' \
  -d '{"email":{"$gt":""},"password":{"$gt":""}}' \
  http://localhost:4100/api/login
```

The status is `400 Bad Request` with `{"error":"invalid input"}`. `rejectOperators` answered before the chain ran, and the chain's `isString()` would have answered if it had not. The handler never saw the body.

Third, the headers. `curl -i http://localhost:4100/api/health` and read the top of the response: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and `RateLimit-Limit: 100` beside `RateLimit-Remaining`. Then the loop, after one restart. `authLimiter` is a single instance mounted on both `/api/login` and `/api/register`, its count lives in the process's memory, and the register and login curls you just sent are already in it, so the eleventh line below would arrive early. Press Ctrl-C in the API terminal and start it again with `node --require mambascript/register --env-file=.env server.mamba`. The window is fresh and the count starts at zero.

```bash
for i in $(seq 1 11); do
  curl -s -o /dev/null -w '%{http_code}\n' -H 'Content-Type: application/json' \
    -d '{"email":"bran@example.com","password":"wrong"}' http://localhost:4100/api/login
done
```

Ten lines of `401`, then one `429`. The eleventh attempt in the window is refused before the database is asked anything. Wait fifteen minutes or restart the process to reset the counter; the counter is in memory, which is fine for one process and is a thing you will note in the threat model.

Restart the local API again before trying the form. Otherwise the shared limit will refuse your first login. The client is the hall’s login screen with the capstone’s names. `client/src/api.mamba` keeps the token and builds every request. `_.extend {}, source` makes a shallow copy into a fresh target; using `source` as the first argument would mutate it. Free `_` loads the bundled standard library through the MambaScript compiler, and webpack includes that module in the client bundle:

```mamba
# file: src/api.mamba
apiBase = if window.location.port is '5173' then 'http://localhost:4100' otherwise ''
KEY = 'capstoneToken'

getToken = -> sessionStorage.getItem(KEY) or ''

setToken = (token) -> sessionStorage.setItem KEY, token

clearToken = -> sessionStorage.removeItem KEY

api = (path, options = {}) ->
  headers = _.extend {}, options.headers or {}
  token = getToken()
  headers.Authorization = 'Bearer ' + token if token
  body = missing
  if options.body isnt missing
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify options.body
  attempt
    response = waitForIt fetch apiBase + path, {method: options.method or 'GET', headers, body}
    data = waitForIt response.json()
    {ok: response.ok, status: response.status, data}
  onFail error
    {ok: no, status: 0, data: {error: 'Connection failed. Try again.'}}

share {apiBase, getToken, setToken, clearToken, api}
```

Use the Kofu mount file and webpack tools from [the primer](/learn/4-10-the-illusionist-s-primer/). Place the same Kofu archive at the capstone root before installing the client. During development, run webpack on the origin allowed by your API. Only the server should read its environment file. Inspect the browser bundle for accidental imports from the server before relying on a clean login screen.

In `client/src/App.mamba`, restore the identity on mount. A temporary outage and a rejected session need different responses. The former deserves a retry. The latter clears the stored token. When the owner leaves, a late response should never sign anyone back in. A busy form keeps a second click from submitting another copy while you wait.

```mamba
# file: src/App.mamba
grab {Komponent} from 'kofujs/core'
grab {main, p, form, input, button} from 'kofujs/view'
grab {api, setToken, clearToken, getToken} from './api'

blueprint App inheritsFrom Komponent
  state: ->
    {name: '', email: '', password: '', me: nothing, note: '', busy: no}

  komponentDidMount: ->
    if getToken()
      @setState busy: yes
      result = waitForIt api '/api/me'
      unless @gone
        if result.ok
          @setState me: result.data
        otherwise if result.status is 401
          clearToken()
        otherwise
          @setState note: 'Unable to check account'
        @setState busy: no

  komponentWillUnmount: -> @gone = yes

  submit: (event) =>
    event.preventDefault()
    if @state.busy
      return
    name = @state.name
    email = @state.email
    password = @state.password
    signup = event.submitter?.value is 'register'
    unless email.trim() and password and (not signup or name.trim())
      return @setState note: 'Fill in the required fields'
    path = if signup then '/api/register' otherwise '/api/login'
    body = if signup then {name, email, password} otherwise {email, password}
    @setState {busy: yes, note: ''}
    result = waitForIt api path, {method: 'POST', body}
    if @gone
      return
    @setState busy: no
    unless result.ok
      return @setState note: result.data.error or 'Request refused'
    if signup
      return @setState note: 'Registered. Now log in.'
    setToken result.data.token
    {id, name, email} = result.data
    @setState {me: {id, name, email}, password: ''}

  exit: =>
    clearToken()
    @setState {me: nothing, note: ''}

  field: (key, title, type = 'text') =>
    change = (event) => @setState {[key]: event.target.value}
    input {type, 'aria-label': title, placeholder: title, value: @state[key], oninput: change, disabled: @state.busy}

  present: ->
    me = @state.me
    busy = @state.busy
    note = @state.note
    main =>
      if me
        p "Signed in as #{me.name} (#{me.email})"
        button {onclick: @exit}, 'Sign out'
      otherwise
        form {onsubmit: @submit}, =>
          @field 'name', 'Name'
          @field 'email', 'Email', 'email'
          @field 'password', 'Password', 'password'
          button {disabled: busy}, 'Log in'
          button {value: 'register', disabled: busy}, 'Register'
        p {role: 'status'}, note

share App
```


`cd client && npm run dev` in a second terminal prints `http://localhost:5173`, the origin the API's `.env` allows. Log in with the Bran account you already created by curl (`bran@example.com`, password `correct horse`); the page says `Signed in as Bran`. Restarting the API did not erase the account, so registering that email again should return 409. To exercise the page's Register button, click Sign out and use a different email that is not yet in your database, then log in with that new account. Open the network panel and reload the page. The request to `/api/me` carries `Authorization: Bearer` and the URL carries nothing.

Here is a small model you can run here. It models the trusted-shape step, the operator check, and the limiter's window. It proves those three rules can be stated and tested. It does not prove your API sends the headers or that your `.env` is ignored by git; those are the curls and the `git check-ignore` on your machine.

```mamba run=checkpoint-10-1
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic message
  present "PASS:", message

registerChains =
  name: (v) -> if typeof v is "string" and v.trim().length >= 1 then v.trim() otherwise nothing
  email: (v) -> if typeof v is "string" and /^[^@\s]+@[^@\s]+$/.test v.trim() then v.trim().toLowerCase() otherwise nothing
  password: (v) -> if typeof v is "string" and v.length >= 8 then v otherwise nothing

matchedData = (body, chains) ->
  shape = {}
  errors = []
  forEvery field from Object.keys chains
    value = chains[field] body[field]
    if value is nothing
      errors.push field
    otherwise
      shape[field] = value
  shape: shape
  errors: errors

proposal =
  name: " Bran "
  email: "Bran@Example.com"
  password: "correct horse"
  role: "admin"

result = matchedData proposal, registerChains
check result.errors.length is 0 and result.shape.name is "Bran" and result.shape.email is "bran@example.com", "Allowed field normalized"
check not Object.hasOwn(result.shape, "role"), "Privilege field excluded"
short = matchedData {
  name: "Ivo"
  email: "ivo@example.com"
  password: "short"

}, registerChains
check short.errors.length is 1 and short.errors[0] is "password", "a failing chain names the field"

hasOperatorKey = (value) ->
  if Array.isArray value
    return value.some hasOperatorKey
  if value and typeof value is "object"
    return Object.keys(value).some (key) -> key.startsWith("$") or key.includes(".") or hasOperatorKey value[key]
  no

check hasOperatorKey({
  email:
    $gt: ""
  password:
    $gt: ""

}) is yes, "an operator body is refused before the query"
check hasOperatorKey({
  email: "bran@example.com"
  password: "correct horse"

}) is no, "a string body passes the operator check"

limiter = (limit) ->
  hits = make Map()
  (key) ->
    count = (hits.get(key) orElse 0) + 1
    hits.set key, count
    if count > limit then 429 otherwise 200

login = limiter 10
statuses = []
i = 0
while i < 11
  statuses.push login "203.0.113.9"
  i += 1

check statuses[9] is 200 and statuses[10] is 429, "the eleventh attempt in the window is 429"
check login("198.51.100.4") is 200, "another key has its own count"
present "ok: checkpoint-10-1"
```

## Where it breaks

![](diagram:session-10-1/fig2-diagnosis)

### Sanitization replaces authorization

You validated the string, you rejected the operator, and any logged-in user can still delete any record, because the route never checked who owns it. Sanitization changes what a value can do. Authorization decides who may do the operation. They fail in different ways and you need both. Log in as a second account, send a well-formed id that belongs to the first, and expect a refusal. If a clean payload from the wrong person succeeds, the chain did its job and the boundary you meant to protect is wide open. The fix is the filter the hall taught: `{ _id: req.params.id, owner: req.userId }`, so the query itself cannot find someone else's document.

### Secrets committed

A key landed in a commit. You removed it in the next commit and feel fine. Anyone who clones the repo has the first commit. Rotate the secret first, so the leaked value stops working: a new `JWT_SECRET` logs everyone out, a new provider key is one click in the provider's dashboard. Then clean the history or accept that the old value is public forever. Add the ignore rule that would have kept the file out, confirm it with `git check-ignore api/.env`, and inspect candidate commits privately. `git log --all -G 'JWT_SECRET=.+' --format=%h --name-only` shows matching commit IDs and paths without printing the patch. A clean search for this one pattern cannot rule out other leaked secrets. A rotation you skipped because you deleted the file is the incident still in progress.

### Audit fix breaks behavior

`npm audit` named a package, you ran `npm audit fix`, and a route started rejecting a body it used to accept. The advisory was real and so is the break. Read the report before the fix: which package, which version range, whether the vulnerable path is one you call. Run `npm audit fix` without `--force`; the forced form will jump major versions on your behalf. Then run the tests from Unit 7, or if the capstone has none yet, the three curls from the demonstration, and commit the lockfile diff on its own so the change is one commit you can revert. An audit that goes green by applying every bump with no run afterwards has traded a reported risk for an unknown one.

## Your turn

Build the barrier in `~/projects/<capstone-name>`. Everything below is on your machine; Mongo is on 27017 and nothing else is on 4100.

1. Scaffold `api/` and `client/` with the commands from the demonstration. Check that `api/package.json` uses CommonJS like the hall. The `type` field can be absent or set to `commonjs`. `git check-ignore api/.env` prints `api/.env` once the file exists.
2. Copy the four pieces from `hall-api` into `api/models/user.mamba`, `api/middleware/require-user.mamba`, and `api/routes/auth.mamba`. Rename the audience to `capstone`. Add `api/config.mamba` with the required-variables loop. Starting with a missing `JWT_SECRET` prints `FATAL: missing environment variable JWT_SECRET` and exits.
3. Write `api/app.mamba` in the order shown: Helmet, CORS, logger, the two limiters, `express.json({ limit: '10kb' })`, `rejectOperators`, routes, 404, error handler. `node --require mambascript/register --env-file=.env server.mamba` prints `listening on 4100`.
4. Register with an extra `role` key. The status is `201` and the body has no `role`. Register the same email again: `409`.
5. Send the `$gt` login body. The status is `400` and the body is `{"error":"invalid input"}`.
6. Read the headers on `/api/health`. `X-Content-Type-Options: nosniff` and `RateLimit-Remaining` are both there. Restart the API with Ctrl-C and `node --require mambascript/register --env-file=.env server.mamba` so the limiter's count is zero, then run the eleven-login loop. Ten `401` lines and one `429`.
7. Restart the local API to clear the test limit. Start the client, register a new account, log in and reload the page. Confirm the network panel shows the bearer header on `/api/me` and no token in any URL.
8. Run `npm audit` in `api/` and in `client/`. Read the report. Fix what has a fix without `--force`, rerun the three curls, and commit the lockfiles separately.

If step 3 fails with `Cannot find module 'express-rate-limit'`, you ran the install in the wrong folder. The API's dependencies live in `api/package.json`, not the repo root.

## The quest

![](diagram:session-10-1/fig3-evidence)

Write `docs/threat-model.md` in the capstone repo. Copy this into the file and fill it in.

```markdown
# Threat model

## Assets
- (what the capstone must protect: records, hashes, secrets, later payment state)

## Boundaries
| Boundary | Ordinary request | Abuse request | Control | Evidence |
|---|---|---|---|---|
| POST /api/register body | | | | |
| POST /api/login body | | | | |
| Authorization header | | | | |

## Secrets
- Where each secret lives, who can read it, and what rotating it costs.

## Known gaps
- (controls that do not exist yet and the session that adds them)
```

A filled row looks like this:

```markdown
| POST /api/register body | name, email, password | extra role key, $gt operator | registerRules + matchedData, rejectOperators | 201 without role (curl, 2026-11-11); 400 on $gt |
```

The evidence column is the point. Each control points at a curl you ran, a header you read, or a command whose output you pasted. Commit `api/`, `client/`, `docs/threat-model.md`, and `api/.env.example`. Include the reviewed Kofu archive referenced by the client lockfile in the build context, or supply it separately before installation. Keep `api/.env` out of Git, and say in the Secrets section how you checked.

- `docs/threat-model.md` with every boundary row filled and dated.
- The four register and login statuses: 201, 409, 400, 401.
- The header dump from `/api/health`.
- The eleven-line loop output.
- The `FATAL` line from a start without `JWT_SECRET`.
- The `git check-ignore api/.env` output.

## Side quests

Broken access control is the diagnosis you cannot fix with a chain, injection is the one you just fixed with two, and the quick reference names the attacks you will meet in a code review before you meet them in a log.

## Before next session

Next session the capstone takes money, in test mode, through a checkout page Stripe hosts, and a webhook that your server must verify before it believes. Create a Stripe account at [dashboard.stripe.com/register](https://dashboard.stripe.com/register) before the session and confirm you can access a test environment. Read the first page of the [webhooks guide](https://docs.stripe.com/webhooks) and notice the phrase about the raw body. That phrase is the reason next session's first edit to `app.mamba` goes above `express.json`.

Nothing stays running between sessions. Stop the API and the webpack server with Ctrl-C. The capstone now has a barrier and a login, both committed, and `docs/threat-model.md` has a Known gaps section that says "webhook signature" and "paid feature" with next session's number beside them.
