---
title: Sprint 2 — Build
subtitle: Mark Tuesday Paid, Even If the Reply Goes Missing
hook: "Finch is on the list twice. Bran marks Tuesday Paid. The reply never arrives. Which button would you give him now, and what should happen to Thursday?"
read: 55
artifact: "A local Needs checking list and Mark paid action with evidence from two tutors, two tabs and a lost reply"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/consider-when/
  - /docs/hard-parts/error-handling-design/
say:
  - "What should still be on the screen while we wait?"
  - "Count the replies. Now count the changes."
  - "Which Tuesday did we just check?"
---

## The hook

“If I mark Tuesday Paid, where do I go to see what I did?”

Bran’s still holding the pencil from [Sprint 1](/learn/12-1-sprint-1-foundation/). There are two Finch lessons on the page now. Tuesday for $30. Thursday for $45.

“Look under **All lessons**.”

“Then why am I looking at all of them while I’m trying to figure out which ones I still have to check?”

Try folding a sheet of paper in half. Put the lessons Bran still needs to check on the left. On the right, put every lesson he’s recorded. Add Monday for $25, already marked Paid.

Now he’s checked Tuesday against his own records. Cross it off on the left. What do you change on the right? And how long would you wait to make either change if the server went quiet?

We’ll build those two halves in Kofu. The tutor makes the decision. Our app records it. No money moves.

## The idea

### Keep the right promise

Find stories #4 and #5 in `docs/user-stories.md`. Take the extra Wednesday from [Field Work](/learn/8-4-field-work/) and give it to Sera. Read these rows as Bran.

| Lesson | Needs checking | All lessons |
| --- | --- | --- |
| Monday · Finch · Paid | | Monday · Paid |
| Tuesday · Finch | Tuesday | Tuesday · Needs checking |
| Wednesday · Kite · Sera’s | | |
| Thursday · Finch | Thursday | Thursday · Needs checking |

Circle Tuesday in the last two columns. How many records do we store for that lesson? One. Both appearances have the same lesson ID. If you use the nickname to decide which row to remove, what happens to Thursday?

![](diagram:session-12-2/fig1-model)

Check the Sprint 2 forecast in `docs/sprint-plan.md`. After moving #8 out, we had ten points pencilled in against thirteen. We gave #4 and #5 just two points each. Now look at sections 4 and 5 of `docs/system-design.md`. Who priced in the second tab, the five-second wait and a read that can fail too?

Here’s my revision. I’ll allow three points for the list, five for Mark paid and three to try the failure cases across the app. That leaves two free. I’ll return #6, client history, and #9, fee correction, to Backlog. Each needs three points. Write your own revision beside the original. If you have room for a Should, give it acceptance examples and run the whole journey again before the sprint closes. Keep the release checks in Sprint 3.

### Which bit of state belongs to whom?

The lesson has a **status**. It starts at Needs checking. Once Bran marks it Paid, that’s where it stays in this version.

The screen has a **phase** for the action it’s handling. It also remembers the target lesson ID. A phase lasts only as long as this page needs it. There’s no column in MongoDB for “Bran’s browser hasn’t heard back yet.”

| Current phase | What just happened? | Next phase | What starts now? |
| --- | --- | --- | --- |
| idle | Mark paid | marking | PUT for Tuesday |
| marking | Mark paid again | marking | Nothing |
| marking | Tuesday confirmed Paid | idle | Update both lists |
| marking | No confirmation | uncertain | Offer Check again |
| uncertain | Check again | reading | GET Tuesday |
| reading | Tuesday confirmed | idle | Show the status we read |
| reading | No confirmation | uncertain | Keep the warning and Check again |

That’s a **state machine**. Give it a phase and an event and it tells you the next phase. An event it doesn’t recognise leaves the phase alone. If the function returns `'marking'` twice and the next line says “send a PUT,” how many PUTs go out?

![](trace:paidOnce)

### Stop the second click on paper

Try this here, even if you don’t have the capstone with you. Before running it, write down the request counts for all three walks. In the third walk somebody tries to mark the lesson again while the result is uncertain.

```mamba run=checkpoint-12-2
transition = (phase, event) ->
  consider phase
    when 'idle'
      return 'marking' if event is 'mark'
    when 'uncertain'
      return 'reading' if event is 'check'
    when 'marking', 'reading'
      return 'uncertain' if event is 'lost'
      return 'idle' if event is 'confirmed'
  phase

walk = (events) ->
  phase = 'idle'
  puts = 0
  gets = 0
  forEvery event in events
    next = transition phase, event
    keepGoing if next is phase
    puts += 1 if next is 'marking'
    gets += 1 if next is 'reading'
    phase = next
  {phase, puts, gets}

once = walk ['mark', 'mark', 'confirmed']
retry = walk ['mark', 'lost', 'check', 'confirmed']
stuck = walk ['mark', 'lost', 'mark', 'check', 'lost']
forEvery run in [once, retry, stuck]
  present run.phase, '· PUT', run.puts, '· GET', run.gets

unless once.phase is 'idle' and once.puts is 1 and once.gets is 0
  panic 'Count the second click'
unless retry.phase is 'idle' and retry.puts is 1 and retry.gets is 1
  panic 'Check again should read'
unless stuck.phase is 'uncertain' and stuck.puts is 1 and stuck.gets is 1
  panic 'Keep the warning'
present 'ok: checkpoint-12-2'
```

![](checkpoint:checkpoint-12-2)

Find `keepGoing if next is phase`. It skips the rest of this trip through the loop. Take it out and try the first walk. The phase after the second click is still `marking`. The counter goes up anyway. Put the line back. Which guard will we need before calling the API?

Try one more change. Give the third walk another `'check'` while it’s already reading. Does it need another GET? The exercise counts requests the page **would** make. We’ll need a different test to count writes.

## The demonstration

### Open the same ledger

Use the capstone root from 12.1 with its locked packages, Node 24 and local MongoDB binary. Work in a clean Bash shell on a private practice machine. Keep real connection strings and credentials out. Leave the checkout and summary labs closed. Stop the practice server with Enter if it’s still running.

```bash
git status --short --branch
git rev-parse HEAD
node --version
command -v mongod
```

Preserve other work. Write down the starting revision and check for `api/ledger.mamba`, `app/Ledger.mamba`, `app/api.mamba` and `slice.mamba`. If the last command gave no path, go back to the [database setup](/learn/7-2-dungeon-trials/).

```bash
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
npx mamba --strict slice.mamba
```

Look for the Thursday penny and two lessons. Those records go away when the test ends. If that check fails, get back to a working Sprint 1 before you continue. Take this in two sittings if you like. The API test makes a good stopping place.

### Give the two halves different questions

Keep the existing `GET /api/ledger`. It brings back the client names and the full history. We’ll add three routes to the same router. Say the questions aloud.

| Request | Question |
| --- | --- |
| GET /api/lessons | Which of my lessons still need checking, oldest first? |
| PUT /api/lessons/:id/paid | Will you record this one as Paid? |
| GET /api/lessons/:id | What’s recorded for this one now? |

In **`api/ledger.mamba`**, insert this block immediately **above** the final `share`. Leave the two models, the earlier routes and that export in place. The router already lives at `/api`.

```mamba
ledger.get '/lessons', requireUser, (req, res) ->
  open = {owner: req.userId, status: 'Needs checking'}
  rows = waitForIt Lesson.find(open).select('client date feeCents status').sort {date: 1, _id: 1}
  res.json rows

identify = (req, res, next) ->
  unless /^[a-f0-9]{24}$/i.test req.params.id
    return res.status(400).json error: 'Check the lesson ID'
  req.mine = {_id: req.params.id, owner: req.userId}
  next()

unavailable = (res) -> res.status(404).json error: 'Lesson unavailable'

ledger.get '/lessons/:id', requireUser, identify, (req, res) ->
  row = waitForIt Lesson.findOne(req.mine).select 'status'
  return unavailable res unless row
  res.json row

ledger.put '/lessons/:id/paid', requireUser, identify, (req, res) ->
  open = {req.mine..., status: 'Needs checking'}
  result = waitForIt Lesson.updateOne open, {$set: {status: 'Paid'}}
  changed = result.modifiedCount is 1
  unless changed
    paid = waitForIt Lesson.exists {req.mine..., status: 'Paid'}
    return unavailable res unless paid
  res.json {_id: req.params.id.toLowerCase(), status: 'Paid', changed}
```

`identify` runs after `requireUser`. It checks the ID and makes a filter out of the ID and the authenticated owner. Now point to **every** place a request can reach the lessons collection. Where does the owner come from in each one?

Look closely at `updateOne`. MongoDB checks the ID, owner and old status as part of the same write. Only a lesson that’s still open qualifies. The first successful change makes the filter stop matching. `modifiedCount` tells us how many documents that operation actually changed.

Zero could mean “your other tab got there first.” It could also mean “you don’t own Tuesday.” The second lookup asks whether **this owner** has this Paid lesson. We made that decision in [Grand Architecture](/learn/9-5-grand-architecture/) and wrote it into [ADR-2](/learn/9-6-the-runesmith-s-forge/). What would Sera learn if we dropped the owner from just that second lookup?

The PUT takes no body. Its path names the result we want. Repeating the same request leaves Tuesday Paid. That’s what **idempotent** means here. The replies can differ in one useful detail. Which one reports `changed: yes`?

### Make Sera try before and after

Save **`paid.mamba`** beside `slice.mamba`. This time we’ll use $30 throughout. We’ll make the dates do the work of distinguishing the lessons. Predict which two dates survive the first read as Bran. Then find the two attempts Sera makes to change Tuesday.

```mamba
# file: paid.mamba
grab {practice, signup} from './lab.mamba'
grab assert from 'node:assert/strict'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'

practice (connect) ->
  server = waitForIt connect makeApi()
  api = request server
  bran = waitForIt signup api, 'Bran'
  sera = waitForIt signup api, 'Sera'
  asUser = (user, call) -> call.auth user.token, {type: 'bearer'}
  get = (user, id) -> asUser user, api.get("/api/lessons/#{id}")
  put = (user, id) -> asUser user, api.put("/api/lessons/#{id}/paid")
  list = (user) -> asUser(user, api.get('/api/lessons')).expect 200
  save = (user, path, body) -> asUser(user, api.post(path)).send(body).expect 201
  add = (user, client, date) ->
    lesson = waitForIt save user, '/api/lessons', {client, date, fee: '30'}
    lesson.body

  finch = waitForIt save bran, '/api/clients', {nickname: 'Finch'}
  kite = waitForIt save sera, '/api/clients', {nickname: 'Kite'}
  thu = waitForIt add bran, finch.body._id, '2026-11-12'
  tue = waitForIt add bran, finch.body._id, '2026-11-10'
  mon = waitForIt add bran, finch.body._id, '2026-11-09'
  wed = waitForIt add sera, kite.body._id, '2026-11-11'
  waitForIt put(bran, mon._id).expect 200
  assert.deepEqual (waitForIt list bran).body, [tue, thu]
  assert.deepEqual (waitForIt list sera).body, [wed]
  present 'Bran · Tuesday then Thursday · Sera · Wednesday'

  id = tue._id
  waitForIt api.get('/api/lessons').expect 401
  waitForIt api.get("/api/lessons/#{id}").expect 401
  waitForIt api.put("/api/lessons/#{id}/paid").expect 401
  waitForIt get(bran, 'bad').expect 400
  waitForIt put(bran, 'bad').expect 400
  absent = '000000000000000000000000'
  hidden = {error: 'Lesson unavailable'}
  waitForIt put(bran, absent).expect 404, hidden
  waitForIt get(bran, absent).expect 404, hidden
  waitForIt put(sera, id).expect 404, hidden
  waitForIt get(sera, id).expect 404, hidden
  waitForIt get(bran, id).expect 200, {_id: id, status: 'Needs checking'}
  present 'Guest 401 · bad ID 400 · missing and foreign 404 · Tuesday still open'

  pair = waitForIt Promise.all [put(bran, id).expect(200), put(bran, id).expect(200)]
  forEvery reply in pair
    assert.equal reply.body._id, id
    assert.equal reply.body.status, 'Paid'
  assert.deepEqual _.pluck(_.pluck(pair, 'body'), 'changed').sort(), [no, yes]
  waitForIt put(bran, id).expect 200, {_id: id, status: 'Paid', changed: no}
  waitForIt put(sera, id).expect 404, hidden
  waitForIt get(sera, id).expect 404, hidden
  waitForIt get(bran, id).expect 200, {_id: id, status: 'Paid'}
  assert.deepEqual (waitForIt list bran).body, [thu]
  present 'Two 200s · one change · repeat 200 · Sera 404 · Thursday left'

  waitForIt put(bran, thu._id).expect 200
  assert.deepEqual (waitForIt list bran).body, []
  book = waitForIt asUser(bran, api.get('/api/ledger')).expect 200
  paid = _.map [mon, tue, thu], (row) -> {row..., status: 'Paid'}
  assert.deepEqual book.body.lessons, paid
  present 'Bran · open 0 · Paid 3'
```

```bash
npx mamba --strict paid.mamba
```

![](checkpoint:paid-test)

`Promise.all` lets the two requests run without waiting for the first to finish before starting the second. We don’t know which request will win. Pull the bodies out of the replies, then the flags out of the bodies. Sorting gives us a predictable pair. If we checked only the status codes, a route that rewrote Tuesday twice could pass.

One more test to try locally. Change the expected list from `[tue, thu]` to `[thu, tue]`. Read the first difference in the failure. Restore the expectation and rerun. The client and fee are identical. Which two fields distinguish those records?

### Put the guard in front of the request

Back in `app/`, save the transition function from the exercise as **`app/payment.mamba`**. Export it and leave the counters behind.

```mamba
# file: app/payment.mamba
transition = (phase, event) ->
  consider phase
    when 'idle'
      return 'marking' if event is 'mark'
    when 'uncertain'
      return 'reading' if event is 'check'
    when 'marking', 'reading'
      return 'uncertain' if event is 'lost'
      return 'idle' if event is 'confirmed'
  phase

share {transition}
```

In **`app/api.mamba`** we need one change to the fetch options. Here’s the full file so you can check the token handling against yours. Use a current browser with `AbortSignal.timeout`.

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
    reply = waitForIt fetch apiBase + path, {method, headers, body, redirect: 'error', signal: AbortSignal.timeout(5000)}
    data = waitForIt reply.json()
    {ok: reply.ok, status: reply.status, data}
  onFail err
    {ok: no, status: 0, data: {error: 'Could not confirm. Try again.'}}

share {apiBase, api, getToken, setToken, clearToken}
```

The timer starts afresh for each request using this helper, including login. After five seconds of active time the browser can abandon a request, even if the database finished in the first second. It can also lose the response while reading the JSON. Look for the two waits under `attempt`. The helper uses status zero for a missing usable reply. You won’t find an HTTP response with that status in the Network panel.

A server refusal, say a 404 with an error message, takes a different path through the helper. You met both kinds of failure in [The Waiting Room](/learn/4-2-the-waiting-room/). For Mark paid we’ll keep the row and offer a read in either case. A failed check can’t count as evidence that Tuesday is Paid.

### Keep Tuesday in view

Replace **`app/Ledger.mamba`**. Read `load` first. Then follow a single click from `show` up to `pay` and back to the two lists. Look for the line that plays the part of `keepGoing` from our exercise.

```mamba
# file: app/Ledger.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {section, h2, p, form, label, input, strong, button, ul, li} from '@codecomeup/kofu/view'
grab {api} from './api'
grab {transition} from './payment'

blueprint Ledger inheritsFrom Komponent
  state: -> {book: nothing, busy: no, note: '', phase: 'idle', target: nothing}
  komponentDidMount: -> @load()
  komponentWillUnmount: -> @gone = yes

  load: =>
    @setState busy: yes, note: 'Reading the ledger…'
    reply = waitForIt api '/api/ledger'
    return if @gone
    open = waitForIt api '/api/lessons' if reply.ok
    return if @gone
    if reply.ok and open.ok
      book = reply.data
      expected = _.filter book.lessons, (row) -> row.status is 'Needs checking'
      if _.isEqual expected, open.data
        return @setState {busy: no, book, note: '', rows: open.data}
    @setState busy: no, book: nothing, note: 'Couldn’t load lessons'

  pay: (id, event) =>
    busy = @state.busy
    phase = @state.phase
    target = @state.target
    book = @state.book
    rows = @state.rows
    return if busy or (target and target isnt id)
    next = transition phase, event
    return if next is phase
    marking = next is 'marking'
    method = if marking then 'PUT' otherwise 'GET'
    path = "/api/lessons/#{id}"
    path += '/paid' if marking
    note = if marking then 'Marking paid…' otherwise 'Checking again…'
    @setState {phase: next, target: id, note}
    reply = waitForIt api path, {method}
    return if @gone
    status = reply.data?.status
    paid = status is 'Paid'
    confirmed = paid or (not marking and status is 'Needs checking')
    unless reply.ok and reply.data?._id is id and confirmed
      note = 'Couldn’t confirm. Check again.'
      return @setState {phase: transition(next, 'lost'), note}
    lessons = _.map book.lessons, (row) ->
      if row._id is id then {row..., status} otherwise row
    rows = _.reject(rows, (row) -> row._id is id) if paid
    note = if paid then 'Recorded as Paid.' otherwise 'Still needs checking.'
    @setState {phase: transition(next, 'confirmed'), target: nothing, note, rows, book: {book..., lessons}}

  save: (event) =>
    event.preventDefault()
    return if @state.busy or @state.phase isnt 'idle'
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
    phase = @state.phase
    rows = @state.rows
    target = @state.target
    note = @state.note
    busy = @state.busy or phase isnt 'idle'
    section '.ledger', =>
      p {role: 'status'}, note
      unless book
        button {onclick: @load}, 'Retry' unless busy
        return
      {clients, lessons} = book
      names = _.indexBy clients, '_id'
      describe = (row) ->
        who = names[row.client]?.nickname or 'Unknown client'
        fee = (row.feeCents / 100).toFixed 2
        "#{who} · #{row.date} · $#{fee}"
      h2 'Needs checking'
      p 'All checked' unless rows.length
      show = (row) =>
        id = row._id
        li {key: id}, =>
          strong describe row
          if target is id and phase is 'uncertain'
            button {onclick: => @pay id, 'check'}, 'Check again'
          otherwise
            button {disabled: busy, onclick: => @pay id, 'mark'}, 'Mark paid'
      ul '.open', ->
        forEvery row in rows
          show row
      h2 'All lessons'
      unless lessons.length
        p 'No lessons yet.'
      ul ->
        forEvery row in lessons
          li {key: row._id}, "#{describe row} · #{row.status}"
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

Append these rules to **`app/style.css`**.

```css
.ledger .open { list-style: none; padding: 0; }
.ledger .open li { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; justify-content: space-between; margin: .5rem 0; }
.ledger .open button { padding: .5rem .8rem; margin: 0; }
```

Three places to stop and check your reading.

1. **Two reads.** `load` checks that the open rows agree with what we’d expect from the full book. A second tab can change a record between reads. We’ll offer Retry if the answers disagree. This costs another trip and still loads the entire history. It suits a small practice ledger. A much bigger ledger deserves a different plan.
2. **One action.** `return if next is phase` stops the extra request. We set the new phase before waiting. `target` keeps the check tied to Tuesday. We pause other edits on this page until the action settles. There’s no lock on another tab.
3. **One answer.** Check `ok`, the returned ID and the status. A PUT has to confirm Paid. A GET can confirm either status. Only a confirmed Paid removes the row from the top list. `_.map` replaces Tuesday in the full history. `_.reject` keeps every other open row.

Why does `show` take one row as an argument? Each call gives the button its own ID to remember. If every button ends up acting on Thursday, inspect the value the click handler captured.

### Give Bran the keyboard

From the capstone root in the same shell, stop on the first failure. If you’ve come back for a second sitting, set those three shell variables again.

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
  npx mamba --strict paid.mamba
)
```

When those pass, run `npm start`. Use the address printed in the terminal. Open a private window. Register Bran at `bran@example.com` with a fresh practice password of at least 15 characters and at most 72 bytes. Log in. Leave the server running throughout this exercise.

1. Look at **Needs checking** and **All lessons** before adding anything. Do the two empty messages belong together? Save that question for Sprint 4.
2. Add Finch once. Pick Finch before each save. Record **November 12, 2026** for **45**, then **November 10** for **30**, then **November 9** for **25**, all in the same year. What order did you enter them in? What order do they appear in?
3. Mark **Monday the 9th** Paid. Reload and sign back in. Use the same password. Count Monday, Tuesday and Thursday under each heading.

![](checkpoint:paid-before)

Cover the lower half. If you were trying to remember how much Monday cost, where would you look?

### Leave the pencil on Tuesday

Open the same local address in a second tab. Log in as Bran there too. Leave Tuesday visible in both. We’ll call the tabs A and B.

Open the Network panel in each tab. Keep the panels open while you work. Use the browser’s request blocking tool on just `*/api/lessons/*/paid`. In A press **Mark paid** on Tuesday. Watch the list, then find the blocked PUT.

Here’s the moment just before the answer on a slower connection. I held the response open to take this picture. A blocked request can fail too quickly to see this step.

![](checkpoint:paid-pending)

Find **Couldn’t confirm. Check again.** Which row gets the new button? Can you still see Thursday’s fee?

![](checkpoint:paid-lost)

Remove the block. Press **Check again**. Find the method on the next request. It should say GET. The PUT never arrived, so we get **Still needs checking.** We’re back where we started.

### Change the ending

Block the same path in A, try Tuesday again and **remove the block**. Leave A looking at the warning. Now go to B and mark Tuesday Paid for real. Wait for **Recorded as Paid.** Return to A. What does it say?

In my browser test I was able to let the first PUT through, wait for the server to save the change and then drop the reply. You’ve used B to put the same change in the database while A is waiting for you to act. Two different experiments, the same question for A. Does it know what’s on the server?

![](trace:paidRetry)

Press **Check again** in A. Point to the change under **each** heading.

![](checkpoint:paid-after)

Reload A. Sign back in. Thursday is the only lesson left to check. Tuesday’s $30 should still be in the full ledger beside Paid.

One last trick. Both tabs still have Thursday on the top list. Press **Mark paid** on Thursday in A, then in B. Look at the two PUT responses privately. Which one has `changed` set to `false`? How many Thursdays are there in each full ledger? You should see **All checked** above the three Paid lessons.

## Where it breaks

![](diagram:session-12-2/fig2-diagnosis)

### I blocked the list and it said All checked

Look for a default empty array on the failure path. An empty answer is useful information. A missing answer gives you no count at all. Trace the early return under `unless book`. It keeps both lists off the screen until the page has a pair of successful, consistent reads. Retry asks for both again.

### Sera gets 404 until Bran marks Tuesday Paid

The first filter probably checks the owner. Does the second? Search for `Lesson.exists` and read every field in its filter. A successful answer to Sera would tell her Tuesday exists and Bran marked it Paid. That’s why `paid.mamba` brings Sera back after the two 200s.

### I pressed Check again and I’m still stuck

Look for a GET ending in the lesson ID. If it failed, keep the last row and the warning. Check the Network panel for a forgotten block, a rate limit or an expired login. Restore the connection or sign out and back in as needed. If you’ve hit the shared login limit, respect the wait in `Retry-After`. Restarting practice erases every account.

What if that GET succeeds but says Needs checking? A slow PUT could still finish later. We’re showing the last answer we could confirm. Repeating the PUT is safe for **this operation**. Go back to Sprint 1’s **Save lesson**. Sending that POST twice could create two lessons. Leave its uncertain-save guard in place.

## Your turn

### Make the wrong result easy to spot

Try these on the same running server. Keep a short log of methods, route patterns, response codes or blocked requests and visible results. Leave names other than fictional ones, credentials, request bodies and headers out of your evidence.

1. **Break the first read.** Block just `*/api/lessons` before reloading A. Log in. Look for **Couldn’t load lessons** and **Retry**. Look for **All checked** too. It should be missing. Unblock, press Retry and count the three Paid rows.
2. **Make Wednesday somebody else’s.** Sign out in A and register Sera at `sera@example.com` with a different fresh practice password. Log in. Can she pick Finch? Add Kite and a November 11 lesson for $20. Reload B and log back in as Bran. Is Wednesday in either of his lists? Use the test output to answer the harder question about what Sera can change.
3. **Try a failed check.** In Sera’s tab block the Paid path, press Mark paid, then block `*/api/lessons/*` too. Press Check again. The warning and Wednesday should survive. Remove **both** blocks. Check again before marking Wednesday Paid.
4. **Try four widths.** At 375, 768, 1024 and 1440 pixels, add a fictional lesson, find it in both lists and mark it Paid. Try a forty-character nickname. Tab through the controls. Record horizontal scrolling, missing focus, awkward line breaks or a button you can’t match to its date. Keep the narrowest and widest views of the lesson area.

My first pass looked fine at 375 pixels. Then I tried a nickname made of forty capital Ls. The page grew to 486 pixels across in my browser. Try inspecting the picker and the lesson rows separately. Write down which text needs to wrap for [Sprint 4](/learn/12-4-sprint-4-polish/).

If you’re building another capstone, choose a repeatable action on one existing record. What can the user safely repeat? Draw the point where the server could finish before the page hears back. Test that point with your own two accounts and name anything that still needs a different recovery rule.

### Close the sprint

Sign out of both tabs. Clear request blocking and close the private window. Press Enter in the practice terminal. Review the changed files in your capstone. Stage just the work you mean to keep. For the worked example I’d review these together.

```bash
git status --short
git add api/ledger.mamba paid.mamba app/api.mamba app/payment.mamba app/Ledger.mamba app/style.css
git diff --cached --check
git diff --cached
```

Check the staged diff privately. When it matches the tested change, commit it with a message such as `Finish #4 and #5 with an owner check and a fresh read`. Record the revision from `git rev-parse HEAD`. Apply your Definition of Done before moving either card. If review or merge is still ahead, keep that visible.

## The quest

![](diagram:session-12-2/fig3-evidence)

Hand a reviewer the Sprint 2 section of **`docs/sprint-plan.md`**. Give them enough to follow Tuesday through the app without you. Put the date, tested revision and **local practice** at the top. Keep the original forecast, your revision, the work you actually finished and a reason for each card you put back.

| Claim | What could the reviewer check? |
| --- | --- |
| #4 shows only the right lessons | Exact order before marking Tuesday, Sera’s separate Wednesday, the blocked read and the successful empty result |
| #5 changes only Tuesday | Thursday still open, Tuesday Paid after login, two successful PUTs and one change in `paid.mamba` |
| Bran can recover | Warning beside Tuesday, method used by Check again and both possible endings |
| We know which layouts need work | Results at four widths and two page-only pictures with fictional data |

Link the checks from `TESTING.md`. Add the build, `paid.mamba`, both tab steps and the Enter reset to the earlier instructions. In `docs/system-design.md`, date the change to sections 4 and 5 and link ADR-2. Record the five-second browser limit separately from the proposed three-second database budget. This code leaves that database deadline, its 503 response and the request timing log open. Record anything else you haven’t checked, including hosted persistence. Keep the release decision from `docs/security-audit.md`.

Review and commit those notes. Which sentence in your demo plan can you now back up by handing somebody the keyboard? “Bran can record that he checked Tuesday” is a smaller claim than “Finch paid.” Which one did you test?

## Side quests

In [consider and when](/docs/basics/consider-when/) look at a branch with more than one match. Find the two phases in `transition` that share a branch. Can you give them different rules for which lesson statuses they can accept? Where does the component check that today?

In [Error-handling design](/docs/hard-parts/error-handling-design/) try the example about a debit that might have succeeded. Compare a second debit with recording Paid twice. What would you have to remember before offering the same retry button?

### Ask the ledger a question

In a spare fullstack starter, try [Did the click reach the ledger?](https://kofu.codecomeup.com/docs/events/#lost-reply). Choose **Mark paid**. This time you can see how many writes the button sent. The field `@saved` plays the part of the database.

![](checkpoint:lost)

Predict both numbers before you press **Check again**.

![](checkpoint:confirmed)

Which line gave Bran an answer without writing again? Find its counterpart in the real ledger.

## Before next session

Leave the server stopped. Bring the revision, the open checks and the small set of fictional dates to [Sprint 3](/learn/12-3-sprint-3-harden/). Revisit the request checks in [Dungeon Trials](/learn/7-2-dungeon-trials/) and the browser walk in [The Gauntlet](/learn/7-3-the-gauntlet/). Which question can only the browser answer? Bring the Thursday penny from the Sprint 1 test too.

Bran’s got one more for us. “If I hand you a copy of my ledger, how do you know you can get Tuesday back?”
