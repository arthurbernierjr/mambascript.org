---
title: Warding the Kingdom
subtitle: Audit and Rehearse a Capstone Deployment
hook: "The tutor’s sign-in page opens. The database is gone. Which request would you ask the guard to make before opening the gates?"
read: 60
artifact: "A capstone release decision in docs/security-audit.md, a local deployment rehearsal from a commit and a separate summary lab with a switch and a per-account limit"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
say:
  - "Which door did you try? Whose name came back?"
  - "The sign’s still in the window. Where’s the ledger?"
  - "What would have to change for you to open the gate?"
---

## The hook

The guard gets to the tutor’s desk first. The sign says **Tutor ledger**. There’s a space for an email address, a space for a password and a button that says **Log in**.

“Ready,” he calls.

Sera reaches under the desk. “Anybody seen the ledger?”

I can make both of them right. I can even give the guard an HTTP 200 after Sera takes the ledger away.

Today you’re signing the order to open the gates. You can open them for a rehearsal on your laptop, for a few invited tutors on a test service, or for the whole kingdom. What would you need to see for each decision?

Bring the capstone from [Barrier Magic](/learn/10-1-barrier-magic/) and the separate `summary-lab` from [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/). Leave both stopped. You can do the whole rehearsal with fictional accounts, a local database and the packages you already installed. We’ll finish with a decision about public deployment. Leave your hosting and payment accounts closed.

## The idea

### Which desk are we opening?

Put your product spec beside the two programs. Find the line about marking Tuesday’s lesson Paid in [Grand Architecture](/learn/9-5-grand-architecture/). Now point at the button in the capstone that lets the tutor do it.

Still looking? So am I.

![](diagram:session-10-4/fig1-model)

We built the account screen. We planned the lesson records. In a separate folder we gave Bran a way to buy practice summaries. Even if you can show me a signed receipt and a perfect summary, the tutor still needs that button.

Start an **inventory** at the top of `docs/security-audit.md` in the capstone. Give each operation a home, someone who can do it and a way to catch a mistake.

| Home | Operation | Who can do it? | Try this |
| --- | --- | --- | --- |
| Ledger | Register | A visitor with valid fields | Ask for Host. Inspect the proposed write. |
| Ledger | Log in | Someone with matching credentials | Try a wrong password and expect 401. |
| Ledger | Read my account | The account in the verified token | Sign in twice as different people. Compare replies. |
| Ledger | Mark Tuesday Paid | Planned for the owning tutor | Record the missing route. |
| Lab | Grant summary access | The signed event handler, after checking the payment and order | Replay one delivery. Count changes. |
| Lab | Ask for a summary | A paid reader while the service is on and both limits allow it | Send two requests from different tabs. |

Add the password hash and both signing keys. Who needs each one? Would you expect to see any of them in a reply? Use the [OWASP logging guide](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) when deciding what to keep. I want the operation, result and date. Leave credentials, cookies, tokens, connection strings and private documents out of your evidence.

### Write the rule while the gates are still shut

For a **local rehearsal** I want to rebuild the commit, show that each reader gets the right account and catch a disconnected database. For a **hosted test** I also need a service that can restart without losing the account. For a **public launch** the tutor has to be able to keep the promises we advertise, including keeping lessons private.

Give each required check, or **Must**, a result. PASS means you saw what you predicted. FAIL means you saw something else. OPEN means you still need to check. One FAIL, OPEN or missing result keeps that gate shut. A gate can have a different answer from the next one.

Try reviewing three Musts here. One row looks empty. Another is missing entirely. Find them before you press Run.

```mamba run=checkpoint-10-4
required = ['account', 'readiness', 'restart']

missingProof = (rows) ->
  _.filter required, (name) ->
    matches = _.filter rows, (row) -> row.name is name
    return yes unless matches.length is 1
    row = matches[0]
    return yes unless row.status is 'PASS'
    return yes unless typeof row.evidence is 'string'
    row.evidence.trim().length is 0

report = (rows) ->
  gaps = missingProof rows
  if gaps.length then "HOLD · #{gaps.join ', '}" otherwise 'Ready for review'

rows = [
  {name: 'account', status: 'PASS', evidence: 'Two accounts read their own names'}
  {name: 'readiness', status: 'PASS', evidence: ' '}
]
present report rows
rows[1].evidence = 'Disconnected database gave 503'
present report rows
panic 'Lost a requirement' unless _.isEqual(missingProof(rows), ['restart'])
rows.push {name: 'restart', status: 'PASS', evidence: 'TODO'}
present report rows
panic 'Check the example' unless missingProof(rows).length is 0
present 'ok: checkpoint-10-4'
```

![](checkpoint:checkpoint-10-4)

That last row got through. Would you sign it?

The program can find a blank cell. It can’t judge whether a sentence describes a test you ran. Change `'TODO'` to `'The page opened'`. Same result. Tell the guard which part of the restart test he’s missing.

Try copying the account row twice. Why does the reviewer start with `required` and insist on exactly one match? Restore the original before moving on.

## The demonstration

### Close the summary desk for a minute

Open **`summary-lab`** first. In a clean Bash shell use Node 24, the local `mongod` and the checks from 10.3. Leave real keys, database settings and Node preload scripts out. Keep these settings for both projects.

```bash
command -v mongod
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
```

If the first line has no result, recover the [local database setup](/learn/7-2-dungeon-trials/) before continuing. Check that `api/gate-fixtures.mamba` and `api/fake-messages.mamba` are here. If you’re missing those, check which desk you’re sitting at.

Bran paid for summaries. Suppose we need to pause generation during a fault. Do we need to stop taking payment updates? Should Bran still be able to read his account?

In the lab’s **`api/app.mamba`**, add these two functions just above `makeApi`. You already imported `rateLimit`.

```mamba
open = (req, res, next) ->
  unless process.env.AI_ENABLED is 'true'
    return res.status(503).json error: 'Summaries paused'
  next()

burst = (limit) ->
  rateLimit {
    limit
    windowMs: 15 * 60 * 1000
    keyGenerator: (req) -> req.userId
    message: {error: 'Pause before another summary'}
  }
```

Change the first line of the factory to `makeApi = (access, ai, limit = 30) ->`. Inside `if ai`, keep the parser definition. Replace the line that mounts the summary routes with this one, at the same indentation.

```mamba
app.use '/api/ai', open, requireUser, access.requirePaid, burst(limit), parse, ai
```

Start on the left. The earlier limit for the whole API still runs. Then a missing switch or any value except the string `'true'` pauses both summary routes. We check the account before using its ID. Even a blank notice from a paid reader uses one place in the new counter. Where would you move the limiter if you wanted a different rule?

The factory makes **one** counter for both routes. Its [default store](https://express-rate-limit.mintlify.app/reference/configuration) lives in this process. A fresh process starts over. Two workers could each let Bran through. We’ll use two places in fifteen minutes for the experiment, thirty by default. The daily allowance in MongoDB still measures tokens.

### Can Sera use Bran’s last place?

Save **`burst.mamba`** in the lab root. Predict which request will get 429. Now predict how many times the provider will have counted a notice by then.

```mamba
grab {practice, signup} from './lab.mamba'
grab request from 'supertest'
grab assert from 'node:assert/strict'
grab {makeApi} from './api/app.mamba'
grab {labGate, buy} from './api/gate-fixtures.mamba'
grab {summaries} from './api/ai.mamba'
grab {fakeMessages} from './api/fake-messages.mamba'
grab {Usage} from './api/budget.mamba'

practice (connect) ->
  access = labGate()
  waitForIt access.ready()
  fake = fakeMessages()
  ai = summaries fake, 'practice', 1000
  server = waitForIt connect makeApi(access, ai, 2)
  api = request server
  bran = waitForIt signup api, 'Bran'
  sera = waitForIt signup api, 'Sera'
  post = (user, mode, text) ->
    api.post("/api/ai/#{mode}").auth(user.token, {type: 'bearer'}).send {text}
  me = -> api.get('/api/me').auth(bran.token, {type: 'bearer'}).expect 200

  process.env.AI_ENABLED = 'false'
  waitForIt buy server, access, bran.token
  forEvery mode in ['summarize', 'stream']
    waitForIt post(bran, mode, 'Café').expect 503, {error: 'Summaries paused'}
  waitForIt me()
  present 'Off · both 503 · account 200'

  process.env.AI_ENABLED = 'true'
  waitForIt api.post('/api/ai/summarize').send({}).expect 401
  waitForIt post(sera, 'stream', 'Café').expect 403
  forEvery mode in ['summarize', 'stream']
    waitForIt post(bran, mode, ' ').expect 400
  waitForIt post(bran, 'summarize', 'Café').expect 429, {error: 'Pause before another summary'}
  assert.equal fake.counts + fake.calls, 0
  present 'Guest 401 · Sera 403'
  present 'Bran 400 + 400 + 429 · counts 0'

  waitForIt buy server, access, sera.token
  fake.mode = 'count'
  waitForIt post(sera, 'stream', 'Café').expect 502, {error: 'Summary unavailable'}
  assert.equal fake.counts, 1
  assert.equal fake.calls, 0
  assert.equal (waitForIt Usage.countDocuments()), 0
  waitForIt me()
  present 'Paid Sera 502 · usage rows 0 · account 200'
```

![](trace:wardBurst)

Run `npx mamba --strict burst.mamba`. Which result would change if every reader shared one counter?

![](checkpoint:ward-burst)

That 502 is good evidence. Sera got far enough to ask for a count after Bran had run out of places. The stand-in threw an error. Her usage collection was empty. Look back at `lost` in 10.3. That 502 left 966 on hold. What happened between the two points of failure?

The test changes a variable **inside its own process**. Setting a variable in another shell won’t change this running app. In a service that reads settings at launch, change the setting and restart the workers. Requests already past the switch can still finish.

Rerun the old tests with summaries explicitly enabled for each command. Keep the switch off by default.

```bash
npm run build
AI_ENABLED=true npx mamba --strict spirits.mamba
AI_ENABLED=true npx mamba --strict panel.mamba
```

Find the lost reply and the browser’s successful retry after cancellation. Record the results, the two new commands and the burst test in the lab’s `docs/ai-feature.md`. Save your lab changes there in the separate project. Leave the switch, payment handlers and model there too.

### Ask the ledger a better question

Return to the **capstone root** from 10.1. Check `git status --short --branch` and read `TESTING.md`. Look for `check.mamba`, `server.mamba` and a single root `package-lock.json`. On the tutor’s desk there’s no `api/gate-fixtures.mamba`.

A **readiness check** asks whether a service can handle work now. For our rehearsal I want the Express route to get an answer from MongoDB. A [ping](https://www.mongodb.com/docs/manual/reference/command/ping/) asks the database to respond to a command. Even a database that can’t take a write might answer. Keep a real registration in the test.

In the capstone’s **`api/app.mamba`**, add `grab mongoose from 'mongoose'` with the imports. Put this route inside `makeApi` right after `app.use '/api', throttle 100`. Indent the whole block two spaces.

```mamba
app.get '/api/health', (req, res) ->
  attempt
    db = mongoose.connection.db
    if db
      reply = waitForIt db.command {ping: 1}
      return res.json {ready: yes} if reply.ok is 1
  onFail err
    return res.status(503).json {ready: no}
  res.status(503).json {ready: no}
```

Why put it here? Helmet and the rule against caching API replies have already run. Checking readiness won’t spend one of the ten places reserved for login and registration. It does spend one of the hundred general places. How could an eager monitor make its own checks start returning 429?

Save **`ready.mamba`** at the capstone root. This is the only place we’ll deliberately disconnect the database. Check the import of `practice` before you run anything.

```mamba
grab {practice, signup, origin} from './lab.mamba'
grab assert from 'node:assert/strict'
grab mongoose from 'mongoose'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'
grab {mount} from './dist/main.js'

practice (connect) ->
  app = makeApi()
  server = waitForIt connect app
  mount app, origin(server)
  api = request server
  page = -> api.get('/').expect('Content-Type', /html/).expect 200
  health = -> api.get('/api/health').expect('Cache-Control', 'no-store')
  waitForIt page()
  waitForIt health().expect('X-Content-Type-Options', 'nosniff').expect 200, {ready: yes}
  present 'Page 200 · health 200 · nosniff'
  waitForIt api.get('/api/me').expect 401
  forEvery name in ['Bran', 'Sera']
    user = waitForIt signup api, name
    reply = waitForIt api.get('/api/me').auth(user.token, {type: 'bearer'}).expect 200
    assert.deepEqual reply.body, {_id: user._id, name, email: user.email}
    present "#{name} · 200 · #{reply.body.name}"
  waitForIt api.get('/api/payments/status').expect 404, {error: 'Unknown route'}
  waitForIt api.post('/api/ai/stream').send({}).expect 404, {error: 'Unknown route'}
  present 'Guest 401 · payment status 404 · stream 404'
  waitForIt mongoose.disconnect()
  waitForIt health().expect 503, {ready: no}
  waitForIt page()
  present 'Disconnected · health 503 · page 200'
```

`signup` registers a fresh account and logs in. `assert.deepEqual` compares the whole record. What if Sera gets 200 and a perfectly good account that starts with the letter B?

![](trace:wardReadiness)

Run the original account test and the new one. Each gets its own database.

```bash
npm run build
npx mamba --strict check.mamba
npx mamba --strict ready.mamba
```

![](checkpoint:ward-ready)

There’s the guard’s 200. The Kofu page can draw the login form with no database. Hold your hand over the last line. Could any of the earlier results have told you what to expect?

## Where it breaks

![](diagram:session-10-4/fig2-diagnosis)

### I got 200 on the wrong desk

If `/api/health` returns HTML, check the path, the order of the API and Kofu handlers and the server you started. This test expects JSON with `ready`. If `/api/me` returns Bran to Sera, stop the release. Follow the verified subject into the database query. Adding another login prompt to the page won’t change that query.

The two 404s check two particular requests. Read the mounted routes too. What other lab URL would you try before claiming that the ledger has no checkout?

### The readiness check took a minute

We disconnected on purpose. A slow network could leave a real database command waiting. Measure how long a failed check takes. Set and test connection and operation deadlines for the driver you deploy. Give the monitor its own deadline. Treat a missing answer as a failed check. Our test hasn’t measured that wait.

### The build works on my machine

Open `package-lock.json` and search for `file:local/`. Did you use the archive fallback from 10.1? The packages in `local/` are ignored. A second machine can have every commit you made and still be short two files.

There’s a second trap in `main.mamba`. The build exports `mount`. Starting the built file alone doesn’t call it. Find the file that calls it. Now follow that file’s first import until you get to `MongoMemoryServer.create()`. How long will the accounts last?

## Your turn

### Rehearse the commit

In the capstone, add the new test and its prediction to `TESTING.md`. Keep your audit draft open. We’ll commit it separately so we can put the ID of the code we tested in the report.

Read the changes privately. Check the files already tracked as well. A new ignore rule won’t take a previously tracked file out of a commit. If you discover a secret, stop and use [the response from 10.1](/learn/10-1-barrier-magic/).

```bash
git status --short
git ls-files
git diff
git add api/app.mamba ready.mamba TESTING.md
git diff --cached --name-only
git diff --cached
```

Expect just those three staged files. If the review passes, commit them and copy the ID into your audit.

```bash
git commit -m "Check ledger readiness with and without MongoDB"
git rev-parse HEAD
```

Now leave your working copy behind. [Git archive](https://git-scm.com/docs/git-archive) gives us the files from that commit. We’ll unpack them into a fresh private directory. The two copies under `local/` are the only extra inputs we’ll allow if the lockfile needs them. Use the original trusted archives. Keep them out of Git and out of anything you distribute.

Run this from the capstone root in the same shell. [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) needs the locked packages in your cache or available from your package sources. The parentheses keep the directory change inside the rehearsal.

```bash
(
  set -eo pipefail
  trial=$(mktemp -d)
  git archive HEAD | tar -x -C "$trial"
  if grep -q 'file:local/' "$trial/package-lock.json"
  then
    mkdir "$trial/local"
    cp local/mambascript-2.0.3.tgz local/codecomeup-kofu-2.0.3.tgz "$trial/local/"
  fi
  cd "$trial"
  npm ci
  npm run build
  npx mamba --strict check.mamba
  npx mamba --strict ready.mamba
  npm start
  npm start
)
```

Yes, there are two starts. Here’s what to do between them.

1. **First address.** Open the printed address in a private window. Register Bran at `bran@example.com` with a fresh practice password. Log in. Look for **Signed in as Bran**. In the browser’s Network panel find 201, 200 and 200 for register, login and me. Write down only paths and statuses.
2. **Between runs.** Close that window. Press Enter in the terminal. Wait for the second address. Don’t register again.
3. **Second address.** Open the new address and log in with exactly the same details. Look for **Check email and password**. Check the login status. Press Enter in the terminal to finish.

![](checkpoint:ward-restart)

I got **401**. That result alone could mean a typo. Follow `practice` into its `regardless` block and find `db.stop()`. Now find the new database at the start of the next run. We asked for a fresh ledger and got one.

If installation stopped at a missing archive, leave the rehearsal OPEN until you restore the trusted files and rerun it. Even a successful run with those two copies leaves a question about shipping. Can the build machine fetch every dependency from an approved source using only the reviewed manifest and lockfile? Switch to available, verified registry releases, review the new lockfile and repeat the rehearsal without copying local files before distributing this build.

### Give each gate its own answer

Make the next section of `docs/security-audit.md` a table. I’d start here. Fill in the date, revision and evidence from **your** run. Keep lab results in their own section with their own revision or dated file list.

```markdown
Ledger revision · …
Date and environment · …

| Gate | Must | Result | Evidence |
| --- | --- | --- | --- |
| Local | Registration limits what gets saved and returned | OPEN | |
| Local | Both forms share the limit | OPEN | |
| Local | Guest refused and each account reads its own record | OPEN | |
| Local | Health changes when MongoDB disconnects | OPEN | |
| Local | Fresh build and browser sign-in | OPEN | |
| Hosted test | Builder can fetch every locked package | OPEN | |
| Hosted test | Accounts survive a service restart | OPEN | |
| Hosted test | Secrets, proxy and readiness checked on the host | OPEN | |
| Public | Tutor can save, reload and mark a lesson Paid | OPEN | |
| Public | Other tutor cannot read or change that lesson | OPEN | |
```

Here’s one of my results. **Hosted test · Accounts survive a service restart · FAIL.** In the two-start rehearsal, the first login gave 200 and the second gave 401. `server.mamba` starts a fresh practice database each time. I’d attach that to the date and commit, then name the person who’ll replace the launcher.

Give your reviewer one more column for the next test. For the tutor’s deployment on Railway, I’d want the following changes and observations **before inviting anyone**.

| Change to make | What to verify in an isolated staging environment |
| --- | --- |
| Build the single root package with Node 24 and `npm run build`. Write a service launcher without `lab.mamba` or `settings.mamba`. | With a missing key it stops before listening. With the right settings it connects to a private persistent database, calls `prepare`, mounts the API and built Kofu page and listens on the host’s `PORT`. |
| Supply `MONGODB_URI`, a fresh random `JWT_SECRET` in the format `prepare` checks, the HTTPS `KOFU_ORIGIN` and a separate random `KOFU_SESSION_KEY` through [service variables](https://docs.railway.com/variables). Change `mount` to use the supplied values. | Keep the keys stable across restarts. Log in after restarting only the app. Verify the same account ID. Practice restoring a backup into a separate database. |
| Review [Express proxy trust](https://expressjs.com/en/guide/behind-proxies/) for the actual network path. Plan shared counters if several processes serve requests. | Verify distinct clients get the intended limits. Check the page, its assets and the API over HTTPS. Inspect the HTML response headers separately from Helmet on `/api`. |
| Configure the [deployment health check](https://docs.railway.com/deployments/healthchecks) for `/api/health`. Give probes a bounded rate and a deadline. | See the intended build answer 200. Exercise a dependency failure in isolation. Test monitoring after startup and rehearse restoring the last working build. |

Railway checks a new deployment before routing traffic to it. That check won’t keep watch after it goes live. Who gets the first alert if Sera takes the ledger away tomorrow?

Leave anything you haven’t exercised OPEN. The current `npm start` is still a practice command. Keep the rehearsal local.

## The quest

![](diagram:session-10-4/fig3-evidence)

Hand the guard a decision he can repeat.

- Start with the inventory and a table of expected and observed replies for a guest, Bran and Sera. Include the **contents** of the account replies you checked by listing the field names and which fictional account matched.
- For each Must, give the test file or command, the observation and the revision and date it belongs to. For every gap, name the risk, the person taking it on and the next test. Include any unresolved dependency or secrets review.
- In the separate lab section, explain why the switch let a payment through and why Sera’s 502 helped test the limiter. Cite the [signed replay](/learn/10-2-sealed-gates/) and the interrupted stream. Mark live payment and model behavior untested.
- Finish with three dated decisions. Name the evidence that would change each one. My local rehearsal passed. I’d keep the hosted test closed because the second login failed. I’d keep the public launch closed even after fixing that. I still owe the tutor a private way to mark Tuesday Paid.

Review the audit for private details before you save it. Stage just `docs/security-audit.md`, inspect `git diff --cached` and commit your decision. Check `git status --short --branch`. If you changed the code after the rehearsal, run the checks against the new commit and update the report.

## Side quests

Open **Which settings belong to the launcher?** in [Modules](/docs/basics/modules/). Pass the two probes in the opposite order. Which part of our rehearsal should run once at launch? Which part should happen for every check?

Try **Who can act on a 503?** in [Error-handling design](/docs/hard-parts/error-handling-design/). Put the two 503s from today side by side. Which one should keep the tutor from signing in? Who could restore the missing feature in the other case?

### Could you tell the two requests apart?

Use a **spare fullstack starter** for [Can the desk open?](https://kofu.codecomeup.com/docs/cli/#ready-for-guests). Leave the ledger and summary lab stopped. This time you control a switch in place of the database.

Start with `DESK_READY=no`. Open the page. Before you press **Check readiness**, find the first document in the Network panel. What status did it have? Now press the button.

![](checkpoint:wait)

Stop the process, set `DESK_READY=yes` and restart the same build. Reload and check again.

![](checkpoint:open)

Which line in the component would catch an HTML page that came back with 200 by mistake? How would you check for the same mistake on the ledger?

## Before next session

Open the product spec you kept in [Field Work](/learn/8-4-field-work/). Mark each promise you could show a tutor today. Which features ran only in the separate practice lab? Save a dated **v1.1** with those limits and the questions still open. Keep the earlier version in Git.

Leave both projects stopped. Bring the decision, `docs/product-spec.md` and `docs/system-design.md` to [Rallying the Villagers](/learn/11-1-rallying-the-villagers/). Circle the first promise in the spec you couldn’t demonstrate today.

The guard has found the ledger. Bran has found the line about two hundred tutors. He’s already working out what they might pay.

How many of them have you met?
