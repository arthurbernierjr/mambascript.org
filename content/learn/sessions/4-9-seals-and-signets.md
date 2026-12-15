---
title: Seals and Signets
subtitle: bcrypt, JWT, and authentication with curl
hook: "Ada logs in successfully. One second later the guild asks who she is. What did the second request leave behind?"
read: 60
artifact: "Registration, login and a protected profile with a curl record that keeps credentials private"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/attempt-onfail/
  - /docs/basics/modules/
say:
  - "Ada already has a quest. Does she have an account?"
  - "Which value stays in the database? Which one travels back with the next request?"
  - "The login worked. Predict the status of a plain GET to /api/me."
---

## The hook

“Name?” asks the clerk.

“Ada. I rang the bell yesterday.”

The clerk finds a quest with **Ada** in the hero box. Good enough to write up a song about her. Would you hand over her private mail on that evidence?

Think back to [The Paper Ledger](/learn/4-7-the-paper-ledger/). Who could type Ada into that box? Anyone with the form. Even the unique index only tells you how many quests carry that name.

Today Ada will open an account. She’ll prove she knows its password, and the guild will issue a pass that expires in an hour. Run the same request for her profile twice. Keep the address, method, server and database exactly the same. Change one header and watch the answer change.

One puzzle to keep beside your terminal. If the login just worked, why would the very next request still get a 401?

## The idea

**Authentication** asks which account a request represents. **Authorization** asks what that account may do. A clerk could recognize Ada perfectly and still need to check the address on a letter before handing it over.

We’ll give the clerk a smaller job first. At `GET /api/me` the only profile anyone can request is their own. The address leaves no room for a caller to choose an account number. You’ll use curl for all three jobs.

| Request | What the client sends | What success gives back |
|---|---|---|
| `POST /api/register` | A name and a password | 201 with `id` and `name` |
| `POST /api/login` | The same name and password | 200 with a `token` |
| `GET /api/me` | The token in the `Authorization` header | 200 with `id` and `name` |

![](diagram:session-4-9/fig1-model)

Trace the password down that table. It travels to the server twice. On the first trip, `bcrypt.hash` does deliberately expensive work and returns a **hash**. The server saves that result. On the second trip, `bcrypt.compare` uses the saved result to check the supplied password. It answers yes or no. The clerk never needs to recover a password from the database.

A **salt** is fresh random data the library includes in the calculation. Hash the same password twice and you’ll usually get different strings. The stored string includes the salt and the cost setting, so `compare` can repeat the right calculation. Trying to make a fresh hash and compare the two strings with `is` would leave Ada standing outside.

Now trace the **token**. The guild puts its seal on a short message identifying the account. We’ll use a JSON Web Token, or JWT. Think of a letter with a wax seal on the outside and the guild’s signet ring locked in a drawer. The letter can travel. The ring stays with the clerk. Here the ring is a random signing key called `JWT_SECRET`.

Anyone holding this kind of token can read its contents and present it. The signature helps the server check who could have issued it and whether the contents changed. It offers no secrecy for those contents. Keep passwords, hashes and the signing key out of the letter.

**Keep this exercise on your own computer with fictional accounts.** We’ll use plain HTTP on localhost, the practice database and a throwaway password that your shell generates. Keep real account details out of the lab. A public service needs HTTPS, limits on login attempts and a plan for account recovery and revocation. We’re learning bcrypt because you’ll meet it in existing applications. For new password storage, [OWASP recommends Argon2id](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

![](trace:signetStorage)

### Register, then look at the document

Start in the `guild-door` project from [The Courier](/learn/4-8-the-courier/). Stop the server with Ctrl-C and leave your local MongoDB running. Use two Bash terminals, **A** for the server and **B** for the requests. In both, run the following commands so an earlier shell export can’t override the practice settings.

```bash
cd ~/projects/guild-door
unset MONGODB_URI JWT_SECRET PORT
```

In A, confirm your ignored `.env` still points to `guild_keeper` or the separate practice database you chose in 4.6. Keep the same port. Leave the quests where they are. Mongoose will store accounts in a separate collection called `users`.

```bash
git check-ignore -v .env
git ls-files -- .env
npm install bcryptjs@3 jsonwebtoken@9
```

The first command should show the ignore rule and the second should print nothing. If either result differs, fix that before adding a key. An ignore rule stops a new file from being picked up. A file already tracked by Git stays tracked. See **Secret in the repo** below for what to do then.

We’ll use `bcryptjs`, a JavaScript implementation of bcrypt. Its asynchronous calls split work into chunks so other requests can get a turn. The cost setting controls how much work each hash takes. Each increase of one roughly doubles that work. We’ll use 12 here. A service operator would measure how much time that takes on their hardware.

Save **`user-model.mamba`** beside `quest-model.mamba`.

```mamba
grab mongoose from 'mongoose'

userSchema = make mongoose.Schema {
  name: {type: String, required: yes, trim: yes, unique: yes}
  passwordHash: {type: String, required: yes, select: no}
}

share mongoose.model 'User', userSchema
```

Read the two field names aloud. Which one will a normal lookup leave out? `select: no` tells Mongoose to omit `passwordHash` by default. Login will ask for it explicitly. That setting affects reads. The document returned by a create can still contain the hash, so we’ll choose the public fields ourselves.

Start **`accounts.mamba`** with the block below. You’ll append two more blocks to this file before starting the server.

```mamba
grab express from 'express'
grab bcrypt from 'bcryptjs'
grab jwt from 'jsonwebtoken'
grab {randomBytes} from 'node:crypto'
grab User from './user-model.mamba'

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
  return nothing unless typeof body?.name is 'string'
  name = body.name.trim()
  password = body.password
  return nothing unless name and typeof password is 'string'
  return nothing if Array.from(password).length < 15 or bcrypt.truncates password
  {name, password}

profile = (user) ->
  id: String user._id
  name: user.name

accounts.post '/register', (req, res) ->
  input = credentials req.body
  unless input
    return res.status(400).json message: 'check name and password length'
  passwordHash = waitForIt bcrypt.hash input.password, cost
  user = waitForIt User.create {name: input.name, passwordHash}
  res.status(201).json profile user
```

Start reading at `accounts.post`. `credentials` checks the body and returns only the two fields this job needs. We trim the name. A space in a password stays exactly where the person put it. We follow [NIST’s minimum length for a password used alone](https://pages.nist.gov/800-63-4/sp800-63b.html) and require at least 15 Unicode code points. `Array.from` lets us count them. The upper limit has a different unit. The [bcryptjs library](https://www.npmjs.com/package/bcryptjs) uses up to 72 **bytes** of a password. A single letter can take several bytes in UTF-8. `bcrypt.truncates` lets us refuse a value that would otherwise be cut short.

The handler waits for a hash before it asks MongoDB to write anything. Put a finger on the object passed to `User.create`, then on the object returned by `profile`. The first contains the hash. The second contains exactly two public fields. Even if the model grows a private field next week, `profile` still picks those same two.

Leave a bookmark on `prepareAccounts`. It will run once during startup, check the format of our key, wait for the unique name index and make a comparison value for the next step. The pattern between the slashes requires exactly 64 lowercase hexadecimal characters. A format check can catch a missing value. The randomness has to come from the generator we’ll run later.

### Login, compare, sign

Append this block to **`accounts.mamba`**. Before reading the explanation, find the one line that allows a normal query to include a hash.

```mamba
accounts.post '/login', (req, res) ->
  input = credentials req.body
  denied = -> res.status(401).json message: 'invalid name or password'
  return denied() unless input
  user = waitForIt User.findOne({name: input.name}).select '+passwordHash'
  stored = if user then user.passwordHash otherwise dummyHash
  matched = waitForIt bcrypt.compare input.password, stored
  return denied() unless user and matched

  options = {algorithm: 'HS256', audience: 'guild-door', expiresIn: '1h'}
  token = jwt.sign {sub: String(user._id)}, secret, options
  res.set 'Cache-Control', 'no-store'
  res.json {token}
```

The plus sign in `.select '+passwordHash'` brings that field back for this one query. Follow two ordinary mistakes through the handler. Ada mistypes her password. The lookup succeeds and `matched` is false. Ada mistypes her name. The lookup finds nobody. Which value will `compare` use now?

That’s the job of `dummyHash`. The clerk does a comparison even for an unknown name, using the throwaway hash created at startup. That keeps a well-formed login from skipping the expensive step altogether. Times can still vary. The important line is `unless user and matched`. Even a successful comparison on its own can’t supply a missing user.

Both mistakes get a 401 with `invalid name or password`. The registration route will still report a duplicate name so you can see the unique index at work. That gives away which names are taken. On a service where membership is private, [review registration and login together](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).

On success, `jwt.sign` returns a string. Each fact inside the message is called a **claim**. The subject, `sub`, is the user’s ID as text. The audience, `aud`, names the intended receiver, `guild-door`. The library adds an issue time and, because we supplied `expiresIn`, an expiry time called `exp`. `HS256` names the signing method we chose. This method uses the same private value to sign and to verify.

The response body contains a single field, `token`. `Cache-Control: no-store` tells caches to leave the response out of storage. The client still has to take care of its copy. When you test this route, you’ll save that reply in a shell variable and see only the status.

### The middleware that actually closes the door

Append the final block to **`accounts.mamba`**. Count how many ways the middleware can stop before `next()`.

```mamba
refuse = (res, message) ->
  res.set 'WWW-Authenticate', 'Bearer'
  res.status(401).json {message}

requireUser = (req, res, next) ->
  header = req.get('Authorization') or ''
  parts = /^Bearer +([^\s]+)$/i.exec header
  return refuse res, 'missing token' unless parts
  options = {algorithms: ['HS256'], audience: 'guild-door'}
  payload = missing
  attempt
    payload = jwt.verify parts[1], secret, options
  onFail err
    panic err unless err areYouA jwt.JsonWebTokenError
    message = if err.name is 'TokenExpiredError' then 'token expired' otherwise 'invalid token'
    return refuse res, message
  unless Number.isInteger(payload.exp) and typeof payload.sub is 'string' and /^[a-f0-9]{24}$/.test payload.sub
    return refuse res, 'invalid token'
  req.userId = payload.sub
  next()

accounts.get '/me', requireUser, (req, res) ->
  user = waitForIt User.findById req.userId
  return refuse res, 'invalid token' unless user
  res.set 'Cache-Control', 'no-store'
  res.json profile user

share {accounts, prepareAccounts}
```

Read the last route first. Express calls `requireUser` before it lets the handler look up a profile. Only the call to `next()` passes the request along. Now follow Ada’s pass from the top.

1. The client sends [the Bearer header](https://www.rfc-editor.org/rfc/rfc6750.html#section-2.1), `Authorization: Bearer` followed by a space and the token. **Bearer** means the holder can use the pass. The pattern looks for that word, one or more spaces and one continuous piece of text. The `i` accepts a different capitalization of the word Bearer. We keep the captured text in `parts[1]` exactly as received.
2. `jwt.verify` checks the signature with the server key, allows only HS256, checks the audience and checks expiry when present. [Reading a JWT with `decode`](https://github.com/auth0/node-jsonwebtoken) would skip verification. A token error takes us into [`onFail`](/docs/basics/attempt-onfail/). We return a 401. The `WWW-Authenticate` header tells the client which scheme the route expects.
3. Our contract requires an expiry even if someone forgot to set it while signing. We require an integer `exp` and a subject with the shape of one of our MongoDB IDs. Only then do we write `req.userId` and call `next()`.
4. The last handler looks up the current account. A pass can still be within its hour after an account disappears. If the lookup finds nobody, the clerk refuses the request.

Notice how little sits inside `attempt`. The database lookup runs elsewhere. A failed connection should reach the server’s error handler. A 401 in that case would send Ada off to change a perfectly good password.

### Wire the router into the guild

In **`server.mamba`**, keep `grab 'dotenv/config'` first. The new router reads the key when its file loads. Add this [named import](/docs/basics/modules/) with the other grabs.

```mamba
grab {accounts, prepareAccounts} from './accounts.mamba'
```

Replace the section from `logRequest =` through `app.use '/quests', pages` with this one.

```mamba
logRequest = (req, res, next) ->
  present req.method, req.path
  next()

app.use '/api', express.json()
app.use '/quests', express.urlencoded {extended: no}
app.use '/quests', methodOverride '_method'
app.use logRequest
app.use express.static path.join __dirname, 'public'
app.use '/api/quests', quests
app.use '/quests', pages
app.use '/api', accounts
```

The JSON parser used to cover `/api/quests`. Where would that have left `/api/register`? Widening the parser to `/api` covers both routers. The quest router still has its own address, and the form parser and method override stay under `/quests`. The logger now uses `req.path` so a query string stays out of the log. Keep credentials out of URLs altogether, and leave bodies and headers out of the log.

Inside `handleError` replace just the `11000` branch. Indent it one level inside the function, beside the existing check for `CastError`.

```mamba
if err.code is 11000
  if err.keyPattern?.name
    return res.status(409).json message: 'name is already taken'
  return res.status(409).json message: 'that hero already has a quest'
```

The database can now report two different duplicate keys. `keyPattern` tells us which field was involved without copying the submitted value into the response. Keep the Courier’s `invalid json` branch above this one.

Replace `main` with the following and keep its existing outer `attempt` and `onFail`. The extra wait belongs before the listener opens.

```mamba
main = ->
  uri = process.env.MONGODB_URI
  unless uri
    panic make Error 'MONGODB_URI is missing'
  waitForIt mongoose.connect uri
  waitForIt Quest.init()
  waitForIt prepareAccounts()
  app.listen port, 'localhost', (error) ->
    panic error if error exists
    present "listening on #{port}"
```

With MongoDB running, try a deliberately empty key in A.

```bash
JWT_SECRET='' npx mamba --strict server.mamba
```

Expect `Check JWT_SECRET` and a return to the prompt. Passing the empty variable to just this command takes precedence over the file. You should see no listening message. If you see one, stop the server and check the call to `prepareAccounts`.

Now generate a fresh key in A. This command uses OpenSSL to make 32 random bytes, writes the hexadecimal form straight into the existing ignored file and leaves any existing key alone. Keep shell tracing off.

```bash
set +x
if test -f .env && git check-ignore -q .env && ! grep -Eq 'JWT_SECRET[[:space:]]*=' .env
then
  chmod 600 .env && key=$(openssl rand -hex 32) && printf '\nJWT_SECRET=%s\n' "$key" >> .env
  unset key
fi
npx mamba --strict server.mamba
```

Expect `listening on 3000` or your chosen port. If you already had a key, use it only if you generated it privately for this project. Keep a separate key per app. A key belongs outside the web root, outside the client bundle and out of every commit, including example files.

## The demonstration

![](trace:signetRequest)

### The requests, one curl each

In B, use Bash, OpenSSL and a recent curl. These commands were tested with curl 7.82. Keep this terminal open for the whole demonstration. If your port differs, change the `api` line once. For a repeat run choose a fresh fictional account name and use it in place of Ada everywhere, including the inspection file. Ada’s existing **quest** in `quests` is fine. Only an existing account in `users` needs a new name.

```bash
set +x
api=http://localhost:3000/api
ada=$(openssl rand -hex 18)
send_account() {
  printf '{"name":"%s","password":"%s"}' "$1" "$2"
}
```

The shell keeps a random practice password in `ada`. The helper writes JSON for our simple fictional names and generated hexadecimal passwords. Use it only in the pipelines shown here. Keep the variables private and leave curl’s verbose and trace modes off. If you lose this terminal, begin again with a fresh name. Generating another password won’t change the old account.

```bash
send_account Ada "$ada" |
  curl -sS -i -H 'Content-Type: application/json' --data-binary @- "$api/register"
printf '\n'
```

The pipe carries the body to curl. `@-` means read from standard input, so the password stays out of curl’s command arguments. Expect `201 Created` and an object with Ada’s name and a string ID. Remember the last four characters of the ID. Repeat **only this request**. Expect `409 Conflict` and `name is already taken`. Did you get the old quest message? Check the duplicate branch.

Now inspect what was stored without printing the document. Save **`inspect-user.mamba`** alongside the server. This uses the driver from [The Vault](/learn/4-5-the-vault/). Each question asks MongoDB for a count. The driver closes the connection even if a count fails.

```mamba
grab 'dotenv/config'
grab {MongoClient} from 'mongodb'

inspect = ->
  client = make MongoClient process.env.MONGODB_URI
  attempt
    waitForIt client.connect()
    users = client.db().collection 'users'
    name = 'Ada'
    found = waitForIt users.countDocuments {name}
    hashed = waitForIt users.countDocuments {name, passwordHash: /^\$2b\$/}
    plain = waitForIt users.countDocuments {name, password: {$exists: yes}}
    present 'One account?', found is 1
    present 'bcrypt prefix?', hashed is 1
    present 'Password field?', plain > 0
  regardless
    waitForIt client.close()

attempt
  waitForIt inspect()
onFail err
  complain 'Could not inspect the practice database'
  process.exitCode = 1
```

Run `npx mamba --strict inspect-user.mamba` in B. Expect these answers.

```text
One account? true
bcrypt prefix? true
Password field? false
```

![](checkpoint:fields)

The middle check looks for the `$2b$` prefix this library writes. That’s a clue about the format. The next step will tell us whether the comparison actually works.

Save the login reply with the assignment on the last line. Running `login_account` by itself would print a pass to the screen.

```bash
login_account() {
  send_account "$1" "$2" |
    curl -sS -H 'Content-Type: application/json' --data-binary @- \
      -w '%{stderr}Login %{http_code}\n' "$api/login"
}
reply=$(login_account Ada "$ada")
```

Expect `Login 200`. The `-w` option sends the status to a separate output stream called standard error, which still reaches the terminal. Bash captures the ordinary output, the JSON body, in `reply`. Leave it there. If you get 401, check that you’re using the same shell and didn’t rerun the line that generated `ada`.

Pause here. Ada just logged in. **Will this request find her?**

```bash
curl -sS -i "$api/me"
printf '\n'
```

`401 Unauthorized`. The server handed the pass to the client. The new curl process knows nothing about the variable in Bash. You have to send the pass back.

Save **`account-header.mamba`**. Its job is to turn one login reply into one header for curl. It refuses to print the header directly to a terminal. If the input is wrong, it gives a short warning without echoing what it read.

```mamba
grab {readFileSync} from 'node:fs'

if process.stdout.isTTY
  panic 'Pipe this helper into curl'

attempt
  reply = JSON.parse readFileSync 0, 'utf8'
  unless typeof reply.token is 'string' and reply.token
    panic 'No token'
  present "Authorization: Bearer #{reply.token}"
onFail err
  complain 'Check the login response status'
  process.exitCode = 1
```

Run this whole block in B. The first pipe passes the reply to the helper. The next pipe lets `-H @-` read the header from standard input. The `-i` option prints **response** headers. The pass belongs to the request.

```bash
read_profile() {
  printf '%s' "$1" | npx mamba --strict account-header.mamba |
    curl -sS -i -H @- "$api/me"
  printf '\n'
}
read_profile "$reply"
```

Expect `200 OK`. Check the last four characters against registration. Same Ada? Look in A too. You should see two identical `GET /api/me` lines. You need the responses in B to tell which request carried the pass.

Repeat the request without the header once more. Does the earlier success change the answer?

![](checkpoint:requests)

Try two mistakes with another throwaway value. If Wren already has an account, substitute an unused fictional name. We discard both response bodies and keep the statuses.

```bash
wrong=$(openssl rand -hex 18)
login_account Ada "$wrong" > /dev/null
login_account Wren "$wrong" > /dev/null
```

Both lines should say `Login 401`. Which comparison used the dummy hash? Next try a header containing a plain placeholder.

```bash
curl -sS -i -H 'Authorization: Bearer unavailable' "$api/me"
printf '\n'
```

Expect `401` with `invalid token`. The first pattern found some text. The verifier refused it. Compare that with the missing header earlier. Which line sent each response?

### What the token is not

Here’s a small clock experiment. In A, stop the server. In `accounts.mamba` temporarily change `expiresIn: '1h'` to `expiresIn: '1s'`, then start the server again. Keep the same key and database. Predict what will happen to the pass **already** in `reply`, assuming you’re still within its hour.

```bash
read_profile "$reply"
brief=$(login_account Ada "$ada")
sleep 2
read_profile "$brief"
unset brief
```

The first request should still work. Its expiry was fixed when that pass was issued. The next login gets the new one-second lifetime. After two seconds the reply is `401` with `token expired`. Restore `'1h'`, restart A and log in again in B with `reply=$(login_account Ada "$ada")`. Check `read_profile "$reply"`.

Restarting the server left the first pass usable. Clearing a variable also leaves any other copy usable. Neither action revokes the pass. This small app has no individual revocation list. It checks the account, the signature, the intended audience and the clock on each protected read.

### Predict which checks run

The page can model a decision without handling credentials. Here `verifyPass` stands in for a library call. It can hand back a subject or raise an error. Count its calls and watch which requests reach the profile lookup. Before running it, predict how many checks a request without a pass needs.

```mamba run=checkpoint-4-9
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

accounts = {a: 'Ada', b: 'Beryl'}
checks = 0
reads = 0

verifyPass = (result) ->
  checks += 1
  panic 'Expired' if result is 'expired'
  {sub: result}

visit = (pass) ->
  return 401 unless pass
  claims = missing
  attempt
    claims = verifyPass pass
  onFail err
    return 401
  reads += 1
  accounts[claims.sub] orElse 401

check visit(nothing) is 401, 'a missing pass stops the request'
check checks is 0 and reads is 0, 'no verification or lookup yet'
check visit('expired') is 401, 'verification failed'
check checks is 1 and reads is 0, 'a refusal skips the lookup'
check visit('gone') is 401, 'the account has disappeared'
check reads is 1, 'the clerk checked the ledger'
check visit('b') is 'Beryl', 'Beryl sees her own profile'
check visit('a') is 'Ada', 'Ada sees hers on the same route'
check checks is 4 and reads is 3, 'four verifications and three lookups'
present 'ok: checkpoint-4-9'
```

![](checkpoint:checkpoint-4-9)

The checkpoint exercises the order of decisions. The terminal requests are what tested bcrypt, the JWT library, Express and MongoDB together.

## Where it breaks

![](diagram:session-4-9/fig2-diagnosis)

### Plain password

The last inspection answer is true. Stop and compare the object passed to `User.create` with the two model fields. A hash field alongside a password field still leaves the password exposed. Correct the write before trying again with a fresh practice account. Keep the practice data isolated. Don’t print a document to diagnose this.

If the first answer is false, check the name, working directory and intended database first. A missing record can give you `Password field? false` too. That answer by itself proves very little.

If the database looks right but the terminal shows secrets, check for extra logging of `req.body`, the login response or the authorization header. Keep only the method, path and status you need. [OWASP’s logging guide](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) explains which values to leave out.

### Secret in the repo

If `git ls-files -- .env` lists the file, add `.env` to `.gitignore` and use `git rm --cached -- .env` in this practice project to stop tracking it while keeping your local copy. Review the staged paths. If a key was committed or shared, treat it as exposed. Removing a line from the latest revision leaves earlier copies intact.

Stop the app. Remove just the compromised key line from the local file and generate a fresh value privately. Restart the server. A token issued under the old key should now get 401. Log in again to get a fresh pass. Did you need to hash Ada’s password again? Her password check and the server’s signing key have separate jobs.

### Expired token still works

First check **which login reply** you sent. The one issued before the one-second change can keep working. Repeat the experiment with a fresh login after the restart. Confirm `expiresIn` includes its time unit, `requireUser` appears before the handler and the code calls `jwt.verify`. A 401 must finish the request. Look for a stray `next()` after a failed check.

If a fresh login gives 200 and every profile read fails, compare the two messages. `missing token` points to the header and the pipes. `invalid token` points to the verification settings, subject or account lookup. Check the configured audience in both places and which server issued the pass. Keep the values of the key and the token private throughout.

## Your turn

A second clerk says the profile handler just remembers whoever logged in last. Design a test that could prove the clerk wrong. You’ll need two fictional accounts, two separate reply variables and **the same URL** for both reads.

1. Keep Ada’s `reply`. Choose an unused second name. Generate a new practice password in a separate shell variable. Adapt the register request and save that account’s login reply in `second`.
2. Call `read_profile "$second"` and then `read_profile "$reply"`. Compare each ID with its own registration. Reverse the order. What would you see if the handler used one shared variable for the current account?
3. Make one more bare request. Record its status. Explain why hiding a profile link on a page couldn’t change that result.
4. Check the public quest list from 4.8. Which line would you point to if someone claimed that adding login had given Ada exclusive rights to edit her old quest?

### Full-stack build, chapter 3 · Add authentication deliberately

Return to the authentication row of `FULLSTACK-BUILD.md`. The starter has no account routes yet. Sketch where the password check, token issuance, verification and ownership decision would belong. Keep server configuration private. Leave live values out of client files and example configuration.

For your own practice build, draw a table with two fictional accounts and one record owned by each. Mark who may read each record. Give a request without credentials its own row. A 401 asks for credentials. A 403 can tell a recognized account it lacks permission. Decide how your app will handle sign-out, restart and expiry before you rely on any screen to describe those states.

## The quest

![](diagram:session-4-9/fig3-evidence)

Write **`SEALS.md`** for the next clerk. Include the three inspection answers and explain what each can prove. Make a table of the method, path, input **field names**, status and public response **field names** for registration, duplicate registration, both failed logins, successful login and the profile checks. Give missing, invalid, fresh and expired passes separate rows.

Pair the two account names with the order you tested. Explain where the ID on `req` came from and what happened to a pass issued before the restart. Record how you checked that startup refuses a missing key. Keep all passwords, hashes, keys, tokens, connection details and raw login replies out of your notes.

Review the changed files. Commit the user model, account router, server, two helpers, dependency files, any ignore rule change and `SEALS.md`. Check the staged filenames before committing. Leave `.env` on your machine.

### Give one member permission

Ada can identify herself. Does that mean she can approve somebody else’s work? Open **Try three callers** in [Kofu server functions](https://kofu.codecomeup.com/docs/actions/). You’ll call a function directly with three practice contexts. These calls isolate the permission decision. They send no HTTP requests and verify no tokens.

![](checkpoint:review)

## Side quests

In [attempt, onFail, regardless and panic](/docs/basics/attempt-onfail/) follow the café’s missing order and broken receipt. Which failure belongs to the clerk and which should reach the caller? Match those two decisions to an expired pass and an unavailable database.

In [Modules](/docs/basics/modules/) find the difference between named and default shares. Give `prepareAccounts` a local alias in `server.mamba`. Update the call, restart and repeat a profile read. Which file needed to change?

## Before next session

In B, clear the practice variables with `unset ada wrong reply second brief` and clear the extra password variable you created. Close that shell. In A, stop the server with Ctrl-C. Keep the files and the practice database.

In [The Illusionist’s Primer](/learn/4-10-the-illusionist-s-primer/) you’ll start a separate project called `primer`. The board will use a public string ID to keep track of a row on screen. If you know a card’s ID, you can point to the right card. What would the clerk still need to check before letting you change it?
