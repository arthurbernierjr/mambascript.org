---
title: Sprint 1 — Foundation
subtitle: Save a Lesson and Find It Again
hook: "Bran presses Reload. Finch’s lesson disappears and the sign-in form comes back. Did we lose the lesson? What would you try before entering it again?"
read: 60
artifact: "A working local tutor ledger, a Sprint 1 status table and a revised architecture record with evidence from two accounts"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/waitforit/
  - /docs/hard-parts/error-handling-design/
say:
  - "What did you restart?"
  - "Leave the fee at zero. I want to see what happens to the date."
  - "Now give Sera the same client number."
---

## The hook

Bran’s got a pencil behind his ear and the same line written twice.

> Finch · Tuesday · $30

“Two lessons?”

“One. I put it in, went back to look and the ledger asked me to sign in. I figured I’d better put it in again.”

I’d like to catch him just before that second click.

Open the capstone you took to [War Council](/learn/11-4-war-council/). Put a finger on one claim you made about it. Could you hand Bran the keyboard and let him try it?

On my copy he can register and sign in. That’s as far as he gets. We’ve drawn the route for marking a lesson Paid, decided who can do it and even worked out what to do if two tabs try at once. We still owe him a place to put the lesson.

Bring the **capstone** from [Warding the Kingdom](/learn/10-4-warding-the-kingdom/). Leave the separate summary lab closed. We’ll work locally with fictional accounts. The first sitting gets the data in and out. Save another sitting for the screen and one for the review.

## The idea

### What did Bran restart?

Find `token` in `app/api.mamba`. Where would it be after a reload? Find `db.stop()` in `lab.mamba`. What has to finish for that line to run?

| Try this | What starts fresh? | What should we find? |
| --- | --- | --- |
| Reload the tab | The page and its in-memory token | The sign-in form. After login, Bran’s saved lesson. |
| Sign out and log in as Sera | The signed-in part of the page | Sera’s records. She’s new, so there are none. |
| Press Enter in the terminal and start practice again | The whole app, including its disposable database | Even Bran’s account is gone. |

![](diagram:session-12-1/fig1-model)

The second test needs the **same running server** as the first. Give Sera a brand-new database and you could forget every owner check in the app and still pass.

### Read the board like a tester

In `docs/product-spec.md` find the version 1.1 note from [Field Work](/learn/8-4-field-work/). If the last entry is still 1.0, add the date, what you learned from the release rehearsal and what you still need to test. Keep the original. Pull out the learning criterion. We’re going to need the exact question about Finch.

Open **Board** in `docs/user-stories.md`. Read the acceptance examples for each Must. In `docs/sprint-plan.md`, look for the Sprint 1 goal and the Definition of Done. What does #1 ask you to show besides a successful login?

Here’s how I’d grade a story on the day I try it.

- **Missing.** I can’t find any of the feature in this revision.
- **Partial.** Some of it works or exists, but I can name an example that fails or still needs a check.
- **Local.** I’ve seen the acceptance examples pass on this machine.
- **Deployed.** I’ve also seen them pass on an identified hosted revision.

Keep a separate column for open checks. If you couldn’t run anything, write **untested** beside your inventory and come back to it. A deployment was a forecast in [Guild Operations](/learn/8-3-guild-operations/). Check the decision in `docs/security-audit.md`. My hosted test is still on hold.

### Choose the first piece you can finish

A **vertical slice** takes one outcome through the screen, the route, the checks on the input, the saved record and the read that brings it back. Pick #3. What’s the first thing you’d expect the tutor to select? A client. Can you save a lesson for someone who exists only in a list you typed into the page?

That puts #2 ahead of #3. We’ll do the work for T1, the supporting task, as we need it. Our plain **All lessons** list will do for this sprint. A separate list of lessons still to check and the **Mark paid** button belong to #4 and #5.

If you’re building a different capstone, pick the equivalent of Tuesday. Name the person who can save it, someone who can’t and the smallest value the form should accept. Keep those three examples beside the tutor’s while you work.

## The demonstration

### Take attendance

Start at the capstone root in a clean Bash shell on your private practice machine. Use Node 24 and the locked packages from [Barrier Magic](/learn/10-1-barrier-magic/). Keep real keys, database settings and Node preload scripts out of the shell. The temporary database has no login.

```bash
git status --short --branch
git rev-parse HEAD
ls api app docs
node --version
command -v mongod
```

I’m looking for `api/accounts.mamba`, `api/app.mamba`, `app/Home.mamba`, `app/api.mamba` and the root package with `lab.mamba`, `check.mamba`, `ready.mamba` and `server.mamba`. Read the diff privately if anything has changed. Preserve work in progress. Start from the reviewed version and write down its commit ID. If the last command gave no path, recover [the local database setup](/learn/7-2-dungeon-trials/) first.

```bash
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
npm run build
npx mamba --strict check.mamba
npx mamba --strict ready.mamba
npm start
```

Open the printed address in a private window. Register Bran at `bran@example.com` with a fresh practice password of at least 15 characters and at most 72 bytes. Log in. Try the first step of each Must. Inspect the routes inside `makeApi` too. Sign out, close the window and press Enter in the terminal.

Append a dated section to `docs/sprint-plan.md`. Put the starting commit and environment above the table. Leave room for the ending commit and observations. Here’s my first pass.

| Must | Start | What I could show | Next check |
| --- | --- | --- | --- |
| #1 Sign in | Partial | Bran’s name came back. There’s no ledger yet. | Open an empty account while Bran has a lesson. |
| #2 Add a client | Missing | No picker or client route | Try spaces, K and Kite. Reload. |
| #3 Log a lesson | Missing | No form or lesson route | Find the right Tuesday after login. |
| #4 Needs checking | Missing | No filtered list | Keep a Paid Monday off the list. |
| #5 Mark paid | Missing | The update is on paper. | Send it twice. Read the lesson again. |

Check your promise from the council against that last column. A claim about receiving money would need changing even after #5 passes. The tutor checks payment elsewhere.

My original forecast was 11 of 12 points in seven hours. I’m keeping it visible. I’ll allow two points to finish checking #1, two for T1, one for #2 and three for #3. That leaves four for surprises. I’ll use one page for both forms instead of adding placeholder pages. Record that change against T1. The revision to #1 is a new guess about the remaining work. I can’t count the five points I estimated for sign-in as work I finished today.

### Decide what a cent looks like

The browser hands us text. We want a positive whole number of cents. Suppose I split `2.5` at the dot and add five cents to two dollars. How far out am I?

Try this here. Before you run it, write the number of cents you expect for each input.

```mamba run=checkpoint-12-1
cents = (text) ->
  return nothing unless typeof text is 'string'
  parts = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec text.trim()
  return nothing unless parts
  fraction = (parts[2] or '').padEnd 2, '0'
  amount = Number(parts[1]) * 100 + Number(fraction)
  return nothing unless amount > 0
  amount

forEvery fee in ['30', '0.01', '2.5', '0', '2.505']
  amount = cents fee
  if amount?
    present fee, '→ cents saved', amount
  otherwise
    present fee, '→ Enter a positive fee'

panic 'Check pennies' unless cents('0.01') is 1
panic 'Check tenths' unless cents('2.5') is 250
panic 'Check extra digits' if cents('2.505')?
panic 'Check the input type' if cents(30)?
present 'ok: checkpoint-12-1'
```

![](checkpoint:checkpoint-12-1)

The first pair of parentheses captures up to six digits for dollars. The optional group starts with a literal dot. Its inner parentheses capture one or two digits. Try changing `padEnd` to `padStart`. Which check catches the missing 45 cents? Put it back.

For this rehearsal we use one currency, a dot and at least one digit before it. A third decimal place gets a refusal. I’d put a format example beside the field before asking anyone to use it. The little program has tested our conversion rule. We still have to make the server apply it.

### Give Finch a number

Save **`api/ledger.mamba`** in three pieces. Start with the two records from section 6 of [Grand Architecture](/learn/9-5-grand-architecture/).

```mamba
grab express from 'express'
grab mongoose from 'mongoose'
grab {requireUser} from './accounts.mamba'

id = mongoose.Schema.Types.ObjectId
clients = make mongoose.Schema {
  owner: {type: id, required: yes}
  nickname: {type: String, required: yes}
}
clients.index {owner: 1, nickname: 1}, {unique: yes}
lessons = make mongoose.Schema {
  owner: {type: id, required: yes}
  client: {type: id, required: yes}
  date: {type: String, required: yes}
  feeCents: {type: Number, required: yes}
  status: {type: String, enum: ['Needs checking', 'Paid'], required: yes}
}
lessons.index {owner: 1, status: 1, date: 1}
Client = mongoose.model 'Client', clients
Lesson = mongoose.model 'Lesson', lessons
ledger = express.Router()
```

A client belongs to a tutor. A lesson belongs to a tutor **and** points to a client. Give Bran and Sera one Finch each. How many client records should you have? The unique index pairs the owner with the trimmed nickname. I’m letting the two tutors choose the same name. Within one ledger, `Finch` and `finch` would still count as two different names.

Copy just the **`cents` function** from the runnable example below those definitions. Leave the loop, checks and prints behind. Append this next piece.

```mamba
validDate = (date) ->
  return no unless typeof date is 'string' and /^[1-9]\d{3}-\d{2}-\d{2}$/.test date
  day = make Date date
  Number.isFinite(day.getTime()) and day.toISOString().slice(0, 10) is date

ledger.post '/clients', requireUser, (req, res) ->
  text = req.body?.nickname
  unless typeof text is 'string' and text.trim() and Array.from(text.trim()).length <= 40
    return res.status(400).json error: 'Enter a nickname'
  nickname = text.trim()
  waitForIt Client.init()
  attempt
    saved = waitForIt Client.create {owner: req.userId, nickname}
  onFail err
    panic err unless err.code is 11000
    return res.status(409).json error: 'Choose another nickname'
  res.status(201).json {_id: saved._id, nickname}
```

Try February 30. It has all the right punctuation. If the date parser rolls it into March, the trip back to a string catches the change. We store a calendar day in year-month-day order. We can sort those strings without having to pick a time of day.

`Client.init()` lets us wait for the index before trusting it in a fresh practice database. Two requests could both look for Kite before either of them saved it. The database can still refuse the duplicate. Here we know which nickname message to give the tutor. Other failures go to the existing error handler.

### Ask whose client it is

Read the third piece before you append it. Sera has a valid account and somehow has the number of Bran’s client. Find the line that stops her writing a lesson for that client. Then find the line that stops her **reading** Bran’s lessons.

```mamba
ledger.post '/lessons', requireUser, (req, res) ->
  owner = req.userId
  client = req.body?.client
  date = req.body?.date
  feeCents = cents req.body?.fee
  unless feeCents?
    return res.status(400).json error: 'Enter a positive fee'
  unless validDate date
    return res.status(400).json error: 'Check the date'
  unless typeof client is 'string' and /^[a-f0-9]{24}$/.test client
    return res.status(400).json error: 'Choose a client'
  unless waitForIt Client.findOne {_id: client, owner}
    return res.status(404).json error: 'Client unavailable'
  status = 'Needs checking'
  saved = waitForIt Lesson.create {owner, client, date, feeCents, status}
  res.status(201).json {_id: saved._id, client, date, feeCents, status}

ledger.get '/ledger', requireUser, (req, res) ->
  mine = {owner: req.userId}
  rows = waitForIt Lesson.find(mine).select('client date feeCents status').sort {date: 1, _id: 1}
  names = waitForIt Client.find(mine).select('nickname').sort {nickname: 1}
  res.json {clients: names, lessons: rows}

share {ledger, Client, Lesson}
```

![](trace:ledgerEntry)

The form supplies a client ID, a day and a fee. The verified account supplies the owner. The route supplies the starting status. Trace a request with an extra `status` of `Paid`. Which object actually reaches `Lesson.create`?

We read lessons first and names second. Each query uses the signed-in owner. These are two reads, so another write could happen between them. In this version nobody can delete a client. If we add that power later, what should an old lesson show?

In **`api/app.mamba`** put `grab {ledger} from './ledger.mamba'` with the imports. Inside `makeApi`, right below `app.use '/api', accounts`, add `app.use '/api', ledger` with the same indentation. Check that the catch-all 404 still comes **after** both routers.

### Let Sera go first

Save **`slice.mamba`** at the project root. Here’s our repeatable setup, or **fixture**. The `signup` helper registers each tutor with a new random password and signs them in. The test adds three clients and eventually two lessons. Each run gets a fresh database. Nothing needs to delete old records or know a shared password.

```mamba
grab {practice, signup} from './lab.mamba'
grab assert from 'node:assert/strict'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'
grab {Lesson} from './api/ledger.mamba'

practice (connect) ->
  server = waitForIt connect makeApi()
  api = request server
  bran = waitForIt signup api, 'Bran'
  sera = waitForIt signup api, 'Sera'
  post = (user, path, body) -> api.post(path).auth(user.token, {type: 'bearer'}).send body
  read = (user) -> api.get('/api/ledger').auth(user.token, {type: 'bearer'}).expect 200
  add = (nickname) -> post bran, '/api/clients', {nickname}
  waitForIt api.get('/api/ledger').expect 401
  waitForIt api.post('/api/lessons').send({}).expect 401
  waitForIt add(' ').expect 400, {error: 'Enter a nickname'}
  waitForIt add('K').expect 201
  kite = waitForIt add(' Kite ').expect 201
  waitForIt add('Kite').expect 409
  waitForIt add('Finch').expect 201
  names = (waitForIt read bran).body.clients
  assert.deepEqual _.pluck(names, 'nickname'), ['Finch', 'K', 'Kite']
  present 'Guest 401 · Bran has Finch, K and Kite'

  client = kite.body._id
  date = '2026-11-10'
  draft = {client, date, fee: '30'}
  save = (changes) -> post bran, '/api/lessons', {draft..., changes...}
  waitForIt save({fee: '0'}).expect 400, {error: 'Enter a positive fee'}
  waitForIt save({date: '2026-02-30'}).expect 400
  waitForIt post(sera, '/api/lessons', draft).expect 404
  assert.equal (waitForIt Lesson.countDocuments()), 0
  present 'Zero 400 · date 400 · Sera 404 · lessons 0'

  first = waitForIt save({owner: sera._id, status: 'Paid'}).expect 201
  row = {_id: first.body._id, client, date, feeCents: 3000, status: 'Needs checking'}
  assert.deepEqual first.body, row
  assert.deepEqual (waitForIt read bran).body.lessons, [row]
  assert.deepEqual (waitForIt read sera).body, {clients: [], lessons: []}
  present 'Bran 201 · read back 3000 · Needs checking · Sera empty'

  penny = waitForIt save({date: '2026-11-12', fee: '0.01'}).expect 201
  assert.equal penny.body.feeCents, 1
  assert.deepEqual (waitForIt read bran).body.lessons, [row, penny.body]
  assert.equal (waitForIt Lesson.countDocuments()), 2
  present 'Thursday 1 cent · lessons 2'
```

Run it twice. Count the lessons just before Bran gets his first turn. If Sera’s request wrote a lesson and then returned 404 anyway, which line would catch it?

```bash
npx mamba --strict slice.mamba
npx mamba --strict slice.mamba
```

![](checkpoint:ledger-slice)

Look at the two uses of Sera’s identity. First she tries her own login with Bran’s client ID. Later, Bran sends her ID in his draft. In one case the service refuses the request. In the other it accepts the lesson. Explain both results without using the word “valid.”

Each run ends with two lessons. The browser we’re about to open will have **zero**. Which function makes that prediction possible?

### Let the page forget

Save **`app/Ledger.mamba`**. Follow the calls to `@load()`. One comes from mounting a fresh ledger. The other comes after a successful write. Both ask the server what belongs on the page.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {section, h2, p, form, label, input, strong, button, ul, li} from '@codecomeup/kofu/view'
grab {api} from './api'

blueprint Ledger inheritsFrom Komponent
  state: -> {book: nothing, busy: no, note: ''}
  komponentDidMount: -> @load()
  komponentWillUnmount: -> @gone = yes

  load: =>
    @setState busy: yes, note: 'Reading the ledger…'
    reply = waitForIt api '/api/ledger'
    return if @gone
    unless reply.ok
      return @setState busy: no, book: nothing, note: 'Couldn’t load lessons'
    @setState busy: no, book: reply.data, note: ''

  save: (event) =>
    event.preventDefault()
    return if @state.busy
    sheet = event.target
    fields = make FormData sheet
    body = Object.fromEntries fields
    path = if fields.has('nickname') then '/api/clients' otherwise '/api/lessons'
    @setState busy: yes, note: 'Saving…'
    reply = waitForIt api path, {method: 'POST', body}
    return if @gone
    if reply.status is 0 or reply.status >= 500
      return @setState note: 'Save uncertain. Reload and sign in to check before trying again.'
    unless reply.ok
      return @setState busy: no, note: reply.data.error
    sheet.reset()
    waitForIt @load()

  present: ->
    book = @state.book
    busy = @state.busy
    note = @state.note
    section '.ledger', =>
      p {role: 'status'}, note
      unless book
        button {onclick: @load}, 'Retry' unless busy
        return
      {clients, lessons} = book
      h2 'All lessons'
      unless lessons.length
        p 'No lessons yet.'
      names = _.indexBy clients, '_id'
      ul ->
        forEvery row in lessons
          who = names[row.client]?.nickname or 'Unknown client'
          fee = (row.feeCents / 100).toFixed 2
          li {key: row._id}, "#{who} · #{row.date} · $#{fee} · #{row.status}"
      form {onsubmit: @save}, ->
        label {for: 'nickname'}, 'Nickname'
        input {id: 'nickname', name: 'nickname', disabled: busy}
        button {disabled: busy}, 'Add client'
      if clients.length
        form {onsubmit: @save}, ->
          p 'Choose a client'
          forEvery person in clients
            label {key: person._id}, ->
              input {type: 'radio', name: 'client', value: person._id, disabled: busy}
              strong person.nickname
          label {for: 'date'}, 'Lesson date'
          input {id: 'date', name: 'date', type: 'date', disabled: busy}
          label {for: 'fee'}, 'Fee in dollars'
          input {id: 'fee', name: 'fee', inputmode: 'decimal', disabled: busy}
          button {disabled: busy}, 'Save lesson'

share {Ledger}
```

In **`app/Home.mamba`** put `grab {Ledger} from './Ledger'` with the imports. The view already imports `komponent`. Just after `button {onclick: @logout}, 'Sign out'`, add `komponent Ledger` at the same indentation, inside `if me`.

Why give the ledger its own component? Sign out while a request is waiting. The child leaves the page. `@gone` keeps a late reply from doing more work in that instance. The server may still have saved the lesson. Signing out can’t undo a write.

Read the two forms again. The browser holds the drafts. We collect the fields **before** disabling the controls. On a 400 we put the message on the page and leave the fields alone. Find the one line that clears the submitted form. Can the nickname form clear the date on the other one?

The old stylesheet makes every input as wide as the page. Append this to **`app/style.css`** so the little circles sit beside the names.

```css
main { margin: 0 auto; }
.ledger form { border-top: 1px solid #6c5f48; padding-top: .75rem; margin-top: .5rem; }
.ledger label { display: block; margin: .3rem 0; }
.ledger input[type=radio] { display: inline-block; width: auto; margin-right: .6rem; }
.ledger li { overflow-wrap: anywhere; }
.ledger [role=status], .ledger h2 { color: #f8d477; }
```

### Save the wrong amount

Check both parsers, build the page and repeat the earlier tests. Keep the same shell settings. Stop on the first failure.

```bash
(
  set -e
  for parser in fast peg
  do
    npx mamba --strict --parser "$parser" --cjs --print *.mamba api/*.mamba app/*.mamba > /dev/null
  done
  npm run build
  npx mamba --strict check.mamba
  npx mamba --strict ready.mamba
  npx mamba --strict slice.mamba
)
```

When all three tests pass, run `npm start`. Open the printed address in a fresh private window. Register Bran again with a new practice password. Log in. Look for **No lessons yet.**

1. Enter **Finch** under Nickname and press **Add client**. Pick Finch.
2. Set the date to Tuesday, November 10, 2026. Enter **0** and press **Save lesson**.
3. Take your hands off the keyboard. Which fields would you have to fill in again?

![](checkpoint:ledger-zero)

Look for **Enter a positive fee**, the selected client, the date and the zero. Find the 400 in the Network panel. Leave credentials, headers and bodies out of your notes.

Change only the fee to **30**. Watch for `POST /api/lessons` with 201 followed by `GET /api/ledger` with 200. Count the rows.

### Come back on Tuesday

Reload the page. There’s the sign-in form. **Don’t register again.** Log in as Bran. Follow the requests in order. Which response contains the price?

![](trace:ledgerReturn)

![](checkpoint:ledger-again)

There’s one Finch. Check all four parts of that line. What can you tell me about the payment?

Sign out. Keep the process running. Register Sera at `sera@example.com` with a different fresh practice password. Log in. Expect **No lessons yet** and no Finch to pick. Sign out, then sign back in as Bran. Count again.

Stop here if you’re out of time. Write down the result before pressing Enter in the terminal. The next sitting starts with a fresh account.

## Where it breaks

![](diagram:session-12-1/fig2-diagnosis)

### I got 201 and a blank page

Was there a GET? If there wasn’t, check the call after `sheet.reset()`. If the GET returned 200, look for the new lesson ID in the response privately. If it’s there, trace `book.lessons` into the list and the client ID into `names`. If it’s absent, check which account made each request and which owner the database saved. A missing row alone won’t tell you where to fix it.

### I got a warning, so I pressed Save again

Two failures can look very similar. A 400 for a zero fee comes before the write. With a lost reply we don’t know how far the request got. Look at the branch for status `0` in `save`. That number comes from our helper in `app/api.mamba` when it can’t get a usable answer.

I tried letting a one-cent lesson reach the server and dropping the reply. The draft stayed on screen with **Save uncertain**. Save stayed disabled. After reloading and signing back in I found both Tuesday and Thursday. What would a second click have cost?

A read can also arrive before an earlier write finishes. Don’t promise that this form prevents duplicates across tabs. Record the risk and a proposed test in the design. How would you tell a retry from a second real lesson on the same day for the same fee?

### I can see the screen but the test says 404

The page is served from the Kofu build. The API uses the order in `makeApi`. If even the guest read gets 404 instead of 401, check the router mount and its position relative to the fallback. If only Sera’s save gets 404, read the owner filter before changing anything. That’s one of the results we wanted.

## Your turn

### Keep the evidence, change the names

1. Start another local rehearsal. Try a wrong password, then the right one. Add a nickname of spaces, then **K**, then **Kite**. Reload, sign in and check the picker. Try saving Kite twice. What’s the difference between that message and the one for spaces?
2. Log a one-cent lesson for Kite. Keep the browser’s Network panel open. Switch it to **Offline** while the ledger is visible. Try adding a different client. Find the warning. Switch back online, reload and sign in before deciding what to do. Which half of my lost-reply experiment did this reproduce? Could anything have reached the server while you were offline?
3. For a failed read, use the browser’s request blocking tool on just `*/api/ledger`. Reload and sign back in. Look for **Couldn’t load lessons** and **Retry**. Is there an empty ledger message? Remove the block and press Retry. Check the penny. Clear the blocking rule when you’re finished.
4. Close the window and press Enter in the terminal. If the shared login and registration limit ever gives you 429, check the wait in the response. Starting over also takes away the data you were trying to see.

### Go back to the question from Field Work

Read the exact task in your spec. Here’s my solo rehearsal. Imagine Finch transferred $30 just before the lesson. Now imagine the payment is due Friday. Could the line you saw after reload be true in both cases? What if the page said **Finch owes $30**?

Record your wording decision. Keep the check with two tutors **pending** unless you’ve actually met [the conditions in 8.4](/learn/8-4-field-work/). A successful solo run tells us what the software did. It gives us zero observations of how other tutors read the label. Keep private material out of the board, screenshots and repository.

### Close the sprint

Add the ending results beside your starting table. For example, I’d write **#3 · local · zero refused, one cent saved, Sera refused, one $30 Tuesday after reload and login** once I’d seen those results. Keep #4 and #5 open. The presence of the words **Needs checking** on a row doesn’t give us the filtered list.

- **Board.** Use the Definition of Done on #1, T1, #2 and #3. A passing check on a branch can be local while the card still waits for review and merge. Keep one copy of each card. Update any optional board copy too.
- **Capacity.** Compare actual hours with the original forecast. Revisit the 10 of 13 points left in Sprint 2 after removing #8. Finish #4 and #5 before #6 and #9. If the remaining work won’t fit, name what moves out and why. Leave time for hardening and rehearsal.
- **Architecture.** In `docs/system-design.md`, add a dated change under the two existing decisions. Draw the actual trip through Home, Ledger, Express, the account check and MongoDB. Give each a job and one failure you could observe. Label the hosting plan and Paid route as proposed. Which promised time limits have you measured? Record any gaps.
- **Rehearsal.** Update `TESTING.md` with the two shell settings for the local database, build, tests, fictional account steps and the Enter key reset. Check the release decision in `docs/security-audit.md`. Keep hosting details and secrets out of the practice setup. No payment or AI settings belong in this app.

Review the exact files before committing. Include your code, tests and testing instructions together. Here’s my list from the capstone root.

```bash
git status --short
git diff
git add api/app.mamba api/ledger.mamba app/Home.mamba app/Ledger.mamba app/style.css slice.mamba TESTING.md
git diff --cached --name-only
git diff --cached
```

If the staged changes match your review, commit them with a message such as `Save a tutor’s lesson and read it back after sign-in`. Use `git rev-parse HEAD` to identify the code. Repeat the checks against that revision. Record the ID, date, results and failures in the sprint report. Review and commit the documentation and any safe evidence separately. Keep unknown changes out of both commits.

## The quest

![](diagram:session-12-1/fig3-evidence)

Give a reviewer **one starting place** in `docs/sprint-plan.md`. Can they follow the row for #3 to a test, a screen and the decision about who can save it?

- Keep the before and after table for every Must, the two revisions, the environment, your revised budget and a link to the board. Explain changes to the forecast.
- Link `slice.mamba`, the setup in `TESTING.md` and the revised architecture record. Include the result of running the fixture twice and a short request log with methods, paths, statuses and fictional row counts.
- Save a page-only screenshot as `docs/evidence/12-1-refresh.png` after reload and login. Check it privately before committing. Leave browser chrome, credentials, console and network details out. Pair it with the observation from Sera’s account.
- Write the plan for [Coronation Day](/learn/12-5-coronation-day/). Allow for a five-minute demonstration, five questions answered from your implementation, a 100-point self-review and a handoff in `docs/demo-day.md`. Name the revision and environment you can demonstrate today. Carry forward the brief or deck and the financial narrative from Unit 11. Which claim still needs evidence?

Finish with a short retrospective. Did the experiment you chose in Unit 8 after reviewing the Unit 7 suite help you catch anything? Pick one change you can try in Sprint 2.

## Side quests

Find the difference between waiting for a result and reading a property of a promise in [waitForIt](/docs/basics/waitforit/). In `slice.mamba` cover the parentheses around `waitForIt read bran`. What would own `.body` now?

Open [Error-handling design](/docs/hard-parts/error-handling-design/). Who can correct a zero fee? Who can tell whether a lost reply hid a write? In [The Second Circle](/learn/4-11-the-second-circle/) find a component that stops waiting when it leaves the page. Compare that with the guard in Ledger.

### Can an old screen finish work after you leave?

In a spare fullstack starter, try [What happens after Close?](https://kofu.codecomeup.com/docs/events/#close-register). Open the register once and close it before the name appears.

![](checkpoint:mount)

Wait three seconds. Now open it again and leave it open.

![](checkpoint:loaded)

Find the line that clears the timer. In your real ledger the server might finish a request after you leave. Which part of your code keeps a late reply from updating the wrong screen?

## Before next session

Leave the practice server stopped. Bring the two accounts’ results and the design for `PUT /api/lessons/:id/paid` to [Sprint 2](/learn/12-2-sprint-2-build/).

Bran’s crossed out the second line in pencil. Now he has a new question.

“If I mark Tuesday Paid, where do I go to see what I did?”
