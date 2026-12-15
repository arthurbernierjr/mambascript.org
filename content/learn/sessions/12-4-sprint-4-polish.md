---
title: Sprint 4 — Polish
subtitle: Give the Tutor a Way Back
hook: "Sera has never saved a lesson. Bran just marked his last one Paid. The ledger says All checked to both of them. What’s the smallest question the page could ask to tell them apart?"
read: 55
artifact: "A locally tested second candidate, a polish log, a README checked in a fresh clone and a timed demo with a rehearsed fallback"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/strings/
  - /docs/basics/if-unless-otherwise/
say:
  - "Cover the bottom half of the screen. What do you think happened?"
  - "I know the save worked. I don’t know whether I can read it back."
  - "Before you press Retry, tell me which request you want to send."
---

## The hook

Sera walks into the guild, opens a brand-new account and gets a compliment.

> **Needs checking**
>
> All checked

“That was easy.”

Bran gets exactly the same message. He spent the morning matching Tuesday’s lesson with a payment he found in his records. He’d quite like to see that message again.

Would you take it away from both of them?

Open the local capstone from [Sprint 3](/learn/12-3-sprint-3-harden/). Bring your note about the screen you’d hesitate to show a tutor. Put it beside `docs/release-candidate.md`, the board, the deck or brief from [War Council](/learn/11-4-war-council/) and the question you wanted two tutors to answer in [Field Work](/learn/8-4-field-work/).

We’ll do this in three sittings. First hunt for places you have to explain the screen. Then fix them and see if you can start from a clean copy using only your README. Keep one sitting for a rehearsal you can watch back. The clock gets a vote today.

## The idea

### Cover the history

Take a piece of paper and cover **All lessons**. You can still see **Needs checking**. Which of these could give you an empty list?

- Sera signed in for the first time.
- Bran added Finch’s nickname and went to find the date.
- Bran marked Tuesday Paid.
- The ledger didn’t answer.

The first three. In the fourth case we haven’t got a list.

Find `unless book` inside `present` in `app/Ledger.mamba`. Put a finger on the `return`. Everything below that line gets to work with a book because the component turns back here when it hasn’t got one. If you start with two empty arrays to make the view easier to write, you can congratulate someone while their request is still on the way.

![](trace:polishStates)

Uncover the history. If there’s a lesson in it and the open list came back empty, we can give Bran his **All checked**. If there isn’t a lesson yet, ask a smaller question. Can I actually see a client to pick?

### Follow the next click

Read these two lines aloud as if they came from the app.

> Couldn’t load lessons. Retry.
>
> Saved a lesson for Finch on 2026-11-12. Couldn’t load lessons. Retry.

You’ve just typed a fee and pressed Save. Which version would tempt you to type it all in again?

The form makes a POST. When that works it asks for the whole ledger and then the open list. Three requests. One place on the page to tell the tutor what happened. The **receipt** is the short sentence we can write once the server has confirmed the save. If the next read fails we can still give the tutor that sentence.

![](diagram:session-12-4/fig1-model)

A missing reply to the POST is harder. We keep the uncertain-save warning from [Sprint 1](/learn/12-1-sprint-1-foundation/). A second POST could give us two Thursdays.

### Spend twenty minutes being new here

Start at the capstone root on your private practice machine. Use a clean Bash shell, Node 24, the installed root package, local `mongod` and Chromium from Sprint 3. Keep real accounts, keys, database settings and Node preload scripts out. This exercise uses a temporary database without a login.

```bash
git status --short --branch
git rev-parse HEAD
command -v mongod
```

Check the version against the tested code ID in your first candidate report. If a later commit added evidence, inspect the difference. Preserve unrelated work. Begin with the reviewed code and a clear staging area. If you’re missing the database, go back to [Dungeon Trials](/learn/7-2-dungeon-trials/) before continuing.

```bash
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
npm run build && npm start
```

Use the printed address in a private window. Leave the server running while you test. Open `docs/polish-log.md`. Write down the date, revision, browser and window sizes. Give each trial a row even when it passes. Here’s how I started mine.

| Trial | Expected | Saw | Cost | Decision |
| --- | --- | --- | --- | --- |
| Paste `/tuesday` after the origin | A way home | Cannot GET /tuesday | Dead end | Fix 1 |
| Sign in for the first time | A first step | All checked | Wrong impression | Fix 2 |
| Save with a blocked read | Confirmation, then Retry | Only the read failure | Missing feedback | Fix 3 |

Hunt in this order. Start with the broken address, then return to `/`. Register Bran at `bran@example.com` with a fresh practice password of at least 15 characters and at most 72 bytes. Enter it again to log in.

1. Read the new account aloud. Add Finch. Read it again. Can you tell what to do next without scrolling?
2. Try the same nickname twice. Try `<b>🐦`. Look for the actual brackets in the picker. Add a nickname made of forty capital Ws. Try forty-one. Narrow the viewport to 320 CSS pixels. Can you reach the buttons without scrolling sideways?
3. Choose Finch. Use November 10, 2026 and a zero fee. Correct just the fee to **30**. Try a fast second click. Count POSTs in the Network panel and rows under **All lessons**. Record what you saw in this tab.
4. Reload and log back in. Find Tuesday. Imagine you’ve checked the payment separately. Mark it Paid. Look in both lists.
5. Pick Finch again. Enter November 12 and **0.01**. Before saving, block just `*/api/ledger` with the browser’s request blocking tool. Leave `/api/lessons` alone. Save. Did the POST get 201? Clear the block. Use Tab to find Retry and press Enter. Count Thursdays.

Keep at least ten observations. Capture page-only pictures of the three issues you’ll fix **before** you edit. Check each for addresses, autofill, credentials and private details. Keep network panels out of the pictures. Sign out, close the window and press Enter in the terminal.

Fix dead ends and misleading results before missing feedback, then layout and decoration. If a second click really did save two lessons, that moves ahead of a tab icon. Give the duplicate its own failing test. Don’t mark a risk closed just because you couldn’t repeat it.

## The demonstration

### Fix 1 · Give the wrong address a way home

Try to predict which of `/tuesday` and `/api/tuesday` will reach this component. Check the order of the mounts in `server.mamba` and the end of `makeApi` in `api/app.mamba`.

Create this page.

```mamba
# file: app/NotFound.mamba
grab {Komponent, Link} from '@codecomeup/kofu/core'
grab {main, h1, p} from '@codecomeup/kofu/view'

blueprint NotFound inheritsFrom Komponent
  present: ->
    main =>
      h1 'Page not found'
      p 'Check the address or start again at sign-in.'
      Link @props.router, '/', 'Back to sign-in'

share {NotFound}
```

Replace the two-line route setup and its imports in `app/routes.mamba` with this file.

```mamba
# file: app/routes.mamba
grab {route} from '@codecomeup/kofu/router'
grab {Home} from './Home'
grab {NotFound} from './NotFound'

routes = [route('/', Home), route('*', NotFound)]
share {routes}
```

The wildcard matches the page address that slipped past Home. In this Kofu build a wildcard match carries HTTP status 404. Both the server and the browser import our routes. The server can send a real page for the pasted address. Once the browser takes over, the link uses the same router for the trip home.

A request inside `/api` has already met Express. An unknown route there still gets a 404 with JSON. A missing or inaccessible lesson can have a third meaning for 404. Keep the owner checks you wrote in [Sprint 2](/learn/12-2-sprint-2-build/).

Append these rules to `app/style.css`. The existing wrap rule covers list items. Which element holds the forty Ws beside the radio button?

```css
main { overflow-wrap: anywhere; }
main a { color: #f8d477; }
main a:focus-visible { outline: .2rem solid #ffe6a4; outline-offset: .2rem; }
```

Our Kofu server supplies the HTML shell. Give the tab a title and a small gold T in the browser entry point, `client.mamba`. Here’s the whole file. Encoding the SVG keeps the hash in the colour from turning into a URL fragment.

```mamba
# file: client.mamba
grab {hydrate} from '@codecomeup/kofu/core'
grab {routes} from './app/routes'
grab './app/style.css'

document.title = 'Tutor ledger'
icon = document.createElement 'link'
icon.rel = 'icon'
mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#f8d477"/><path d="M6 7H26V12H19V26H13V12H6Z"/></svg>'
icon.href = 'data:image/svg+xml,' + encodeURIComponent(mark)
document.head.append icon
hydrate {routes}
```

Run `npm run build && npm start` again. Use that pair whenever I ask you to rebuild and start. Open `/tuesday` directly on this run’s address. In Network check the document status, not just the words on screen. Tab to **Back to sign-in**, press Enter, then try Back and Forward. Check the tab title after the script runs. Open `/api/tuesday` separately. Find **Unknown route**. Stop the server.

Save the after picture and note your results. Review and commit just the route, page, style and browser changes. For each commit below check `git status --short`, stage the named files, inspect `git diff --cached` and commit only if the whole change belongs to this fix.

### Fix 2 · Ask what the tutor can do

Create `app/words.mamba`. We’ll use the first function now. Cover the second until you’ve tried the first.

```mamba
# file: app/words.mamba
firstStep = (clients) ->
  if clients.length
    'Choose a client below, then enter the date and fee.'
  otherwise
    'Enter a nickname below and press Add client.'

receipt = (saved, clients) ->
  if saved.nickname
    return "Added #{saved.nickname}."
  person = _.find clients, (client) -> client._id is saved.client
  name = person?.nickname or 'your client'
  "Saved a lesson for #{name} on #{saved.date}."

share {firstStep, receipt}
```

In `app/Ledger.mamba`, import `firstStep` from `./words`. Find the line that prints **All checked**. Use `unless rows.length` to check for an empty open list. Inside that branch use `lessons.length` to choose between **All checked** and **New lessons will appear here.**

Under `p 'No lessons yet.'` add `p firstStep clients` with the same indentation. There’s no point offering a date field until a nickname exists. Find the other `if clients.length` that makes this true.

Rebuild and start. Register and sign in again. The terminal’s Enter key ended the old practice database.

![](checkpoint:polish-empty)

Add Finch. The list still has no lessons. Which line changed? Try the long nickname at 320 again. On my Chromium run the page needed 821 pixels for those forty Ws before the wrap rule. Afterwards it fit in 320. Record your own result as a narrow browser test. Leave physical device coverage open unless you actually tested one.

Stop, save your evidence and commit the words module and Ledger change. Use the complete file below to check your edits if you get lost.

### Fix 3 · Keep the receipt when the read fails

Uncover `receipt`. The server sends a nickname back for a new client. For a lesson it sends a client ID and the date. How would you accidentally show the first name in the picker every time? Find the comparison that prevents it.

Follow these four changes in `app/Ledger.mamba`.

1. Import `receipt` beside `firstStep`. In `save`, build the message **after** the early returns. Use the confirmed record in `reply.data`. Pass the message to `load`.
2. Give `load` a default empty string. When both lists agree, put the message in `note` where we used to erase it.
3. If the read fails or the lists disagree, keep any receipt and tell the tutor what failed. The first read has no receipt.
4. Use `onclick: => @load()` for Retry. Passing `@load` directly would hand it the click event where it now expects a sentence.

Here’s my complete file for comparison. If you’ve made other changes, keep them. Trace the early returns with your finger before you decide what to copy. The payment check still has its own job.

```mamba
# file: app/Ledger.mamba
grab {firstStep, receipt} from './words'
grab {Komponent} from '@codecomeup/kofu/core'
grab {section, h2, p, form, label, input, strong, button, ul, li} from '@codecomeup/kofu/view'
grab {api} from './api'
grab {transition} from './payment'

blueprint Ledger inheritsFrom Komponent
  state: -> {book: nothing, busy: no, note: '', phase: 'idle', target: nothing}
  komponentDidMount: -> @load()
  komponentWillUnmount: -> @gone = yes

  load: (message = '') =>
    @setState busy: yes, note: 'Reading the ledger…'
    reply = waitForIt api '/api/ledger'
    return if @gone
    open = waitForIt api '/api/lessons' if reply.ok
    return if @gone
    if reply.ok and open.ok
      book = reply.data
      expected = _.filter book.lessons, (row) -> row.status is 'Needs checking'
      if _.isEqual expected, open.data
        return @setState {busy: no, book, note: message, rows: open.data}
    note = if message then "#{message} Couldn’t load lessons." otherwise 'Couldn’t load lessons'
    @setState {busy: no, book: nothing, note}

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
    message = receipt reply.data, @state.book.clients
    sheet.reset()
    waitForIt @load message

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
        button {onclick: => @load()}, 'Retry' unless busy
        return
      {clients, lessons} = book
      names = _.indexBy clients, '_id'
      describe = (row) ->
        who = names[row.client]?.nickname or 'Unknown client'
        fee = (row.feeCents / 100).toFixed 2
        "#{who} · #{row.date} · $#{fee}"
      h2 'Needs checking'
      unless rows.length
        p if lessons.length then 'All checked' otherwise 'New lessons will appear here.'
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
        p firstStep clients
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

Rebuild, start and repeat the first run with just Finch. Save Tuesday for **30** after trying zero. Look for one receipt and count the lessons.

![](checkpoint:polish-saved)

How many did I save? Point to the same Tuesday in two places. Mark it Paid after the imaginary check. **All checked** comes back, and Tuesday stays in history.

Try the blocked read on Thursday again. Wait for the POST to finish.

![](checkpoint:polish-read)

Take the after picture while that message is visible. Remove the block. Press Retry with the keyboard. I saw two GETs, one Thursday under **All lessons** and no second POST. Check that the receipt has cleared.

Stop and commit the Ledger change after review. If your three issues differed, record each change and repeat its original test. Keep a short explanation of anything you deferred.

### Try the script before you say it

Allow five minutes. I’ve got eight half-minute moves and a fifteen-second close. I’m tempted to use the spare time for a tour of the code. Try giving the return to sign-in fifty **extra** seconds first.

Run this small rehearsal here. Its first function models four cases from this form. The numbers in the second half are my estimates. Predict both lines about time.

```mamba run=checkpoint-12-4
nextMove = (status, loaded) ->
  if status is 201
    if loaded then 'Read the row.' otherwise 'Saved. Retry the read.'
  otherwise if status is 400
    'Correct the draft.'
  otherwise
    'Check before saving again.'

forEvery [status, loaded, expected] in [
  [400, no, 'Correct the draft.']
  [201, no, 'Saved. Retry the read.']
  [201, yes, 'Read the row.']
  [0, no, 'Check before saving again.']
]
  line = nextMove status, loaded
  panic 'Wrong next move' unless line is expected
  present "#{status} · #{line}"

remaining = (steps) ->
  used = steps.reduce ((total, seconds) -> total + seconds), 0
  300 - used

plan = [30, 30, 30, 30, 30, 30, 30, 30, 15]
spare = remaining plan
panic 'Check the running order' unless spare is 45
present "Planned finish with #{spare} seconds left"
plan[3] += 50
panic 'We should be over time' unless remaining(plan) < 0
present "Slow login runs #{-remaining(plan)} seconds over"
present 'ok: checkpoint-12-4'
```

![](checkpoint:checkpoint-12-4)

Change `plan[3]` to add forty seconds instead. Which check should fail? How many seconds would you have left? Restore the original before moving on.

## Where it breaks

![](diagram:session-12-4/fig2-diagnosis)

### Retry says something about an object

If you see `[object PointerEvent]` or another event name, follow the argument from the button. What’s the first thing Kofu hands a click handler? Check the zero-argument call inside the short function we gave Retry. A default value applies when the argument is missing. A click event is a perfectly good argument.

### Both reads returned 200 and I still got Retry

Which read came first? Suppose another tab marked Finch Paid between the two. The first answer says the lesson still needs checking. The second leaves it out. Find `_.isEqual` and predict what the screen will do.

Try Retry once the edits have stopped. If it keeps happening, compare the order, fields and status values in both replies privately. Keep the check in place. A screen that hides the difference can give the tutor two answers at once.

### I can’t log in for the second take

Did you press Enter in the browser or in the terminal? If you ended the practice server, even the account is gone. Start again at registration on the new printed address. After a page reload in the same run, just log in. A 429 means the shared limit is asking you to wait. Read the wait time before trying again.

Watch for one more quiet spot in `app/Home.mamba`. Registration and login clear the password and disable the buttons. The status paragraph goes blank. In `submit`, change `@setState busy: yes, note: ''` to `@setState busy: yes, note: 'Checking account…'`. Follow each return from there. What replaces that line on success? On a refused password? Rebuild and try both before committing this change.

## Your turn

### Leave yourself one page of instructions

Open `README.md` at the capstone root. Write it for a reviewer who has the project and no running server. Here’s my working copy. Add any prerequisites particular to your machine without publishing private locations. Keep any existing setup details that still apply.

```markdown
# Tutor ledger

A tutor can log a fictional lesson and mark it Paid after checking payment
elsewhere. Local practice only. Ending the server discards the database.

**Start from a fresh copy**

Use Bash, Node 24, a trusted local mongod on PATH and a private machine.
Start without database or signing settings or Node preload scripts.
The practice database has no login. Use fictional data only.

Check package-lock.json for file:local/. If present, supply the original
trusted archives in local/ before installing. They are ignored by Git.
The files are mambascript-2.0.3.tgz and codecomeup-kofu-2.0.3.tgz.

    command -v mongod
    npm ci
    npx playwright --version

Use the matching Chromium for Playwright 1.65.2. If needed, install it
with npx playwright install chromium. Stop on a failed prerequisite.

**Check the candidate**

    bash rehearse.sh

Expect Passed fast and Passed peg. See TESTING.md for the individual
checks and docs/release-candidate.md for the results and known gaps.

**Try one lesson**

    export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
    export MONGOMS_RUNTIME_DOWNLOAD=false
    export MAMBA_TYPECHECK=error
    npm run build && npm start

Use the printed address in a private window. Register Bran at
bran@example.com with a new practice password of at least 15 characters
and at most 72 bytes. Enter it again to log in. Add Finch. Choose Finch
and save November 10, 2026 for 30 dollars. Reload and log in again.
Find Needs checking. Imagine you checked the payment. Mark paid.
Look in All lessons for one Paid lesson. Close the window and press
Enter in the terminal to stop. A new run starts empty.
```

Why repeat the exports? `bash rehearse.sh` creates its own shell. It can set variables for its children. Your next command runs in the parent shell.

### Take your working folder out of the test

Commit the reviewed README and any updates to `TESTING.md`. Keep draft evidence and notes private until you’ve checked them. Commit the safe initial log and pictures separately if they’re in the working tree. Start from a clean commit on your working branch. Use a fresh private copy each time. Run these lines one at a time and stop at the first failure.

```bash
git status --short --branch
candidate=$(git rev-parse HEAD)
echo "$candidate"
trial=$(mktemp -d)
echo "$trial"
git clone --no-local --quiet . "$trial"
```

Read the README in the clone. If the lockfile calls for the two archives from [Barrier Magic](/learn/10-1-barrier-magic/), supply them from the original trusted copies now. Run this from the original root.

```bash
if grep -q 'file:local/' "$trial/package-lock.json"
then
  mkdir "$trial/local" &&
    cp local/mambascript-2.0.3.tgz local/codecomeup-kofu-2.0.3.tgz "$trial/local/"
fi
```

Leave those archives out of Git. Use the same terminal to enter the clone.

```bash
cd "$trial"
git rev-parse HEAD
```

Compare the ID to `candidate`. Follow the README from installation through both parser runs and the human test. Use the locked packages from your cache or approved source. If a required package or browser is unavailable, record the gap and leave the release open. Record any point where you reached back into this lesson for an answer. Fix the instructions in the original folder and commit the correction. Start again in a new copy. A successful test of yesterday’s README won’t cover today’s edit.

Repeat the three fixes in that same build. Check the narrow layout, keyboard recovery and the sign-in message. Keep the running process for any cross-account comparison. Register Sera at `sera@example.com` with a different fresh password. Verify she has no Finch, no lessons and no **All checked**. Close the window and end practice.

### Name the version you actually tested

Go back with `cd -` if your only directory change was into the clone. Compare both IDs again. Use your file manager to remove just the printed temporary copy after checking that it has no work you need.

```bash
git status --short --branch
git rev-parse HEAD
git tag --list rc-2
```

Only if the tree is clean, the commit still matches, every required local check passed and the tag is free, run these commands in the original repository.

```bash
git tag rc-2 "$candidate"
git rev-parse 'rc-2^{commit}'
```

A **tag** gives the tested commit a name. If the name already exists, check its ID. Keep a matching one. Choose a new unused name for a different revision and use it consistently. Leave the old tag alone.

Append the new section to `docs/release-candidate.md`. Include the date, tag, ID, setup, both runs of all six checks, the manual observations, any gaps and your two release decisions. If a check failed, record that and leave the candidate open. Recheck any change on a new commit. Keep the hosting decision from `docs/security-audit.md` visible. My second candidate is local. It still loses the accounts on restart.

### Fix yesterday’s slide

Rebuild from the verified version. Refresh the product pictures at the same viewport. Catch Tuesday under **Needs checking**, then again in history after marking it Paid. Put the date, revision and **local practice** in the notes. Keep every screen and caption honest about who checked the payment.

- **Noble Houses.** Open `docs/pitch-deck.md` and your twelve slides. Replace the plan on slide 3 with the actual behaviour. Put the two pictures on slide 4. Check slides 7 and 8 for claims about customers and the work you finished.
- **Village.** Open `docs/stakeholder-brief.md` and your four slides. Update slide 3 with the pictures and the restart limit. Read the two-tutor test on slide 4. Has anyone tried it without your help? Keep the field test pending unless you have the observations it calls for.

On both roads keep the financial narrative and revised costs from War Council. Finch’s $30 is a fictional lesson fee. How much revenue can you add to the ledger business for it?

Export `docs/pitch-deck.pdf` or `docs/stakeholder-brief.pdf` locally. Open it, count pages, read the captions and check the file properties, pictures and links for private information. Keep editable slides private.

### Get through Tuesday in four minutes and fifteen seconds

Start `docs/demo-script.md` with the date, local tag and full ID. Choose one fictional moment from `docs/research.md`. I’d use the blank beside Tuesday that nearly led to a second request.

For each run, start fresh. Before recording, register, sign in and add Finch. Select Finch and enter the date. Leave the fee blank. Check the screen for suggestions or notifications and frame just the page. Have a timer, a local screen recorder and the two pictures ready. Practice switching to the pictures with the app covered.

![](trace:demoPlan)

| Start | Show | Say it in your own words |
| --- | --- | --- |
| 0:00 | Fictional Tuesday | I built this local ledger for a tutor. A blank almost got Finch a second request. What would you check first? |
| 0:30 | Enter zero and save | There’s my mistake. The tutor still has Finch, Tuesday and the zero. |
| 1:00 | Change only the fee to 30 | The save came back. One lesson appears in two lists. |
| 1:30 | Reload, cover the capture and sign back in privately | I’m signing back in. The page forgot my login. I’ve left the practice server running. |
| 2:00 | Resume on the ledger | There’s Tuesday again. Needs checking leaves room for someone who already paid. |
| 2:30 | Imagine finding the transfer, then press Mark paid | The tutor checked. The ledger kept their decision. |
| 3:00 | Point to Tuesday in history | The open list is empty. Here’s why we kept the second list. |
| 3:30 | Show the limitation and next question | Stopping this practice server erases the data. Can two tutors find Tuesday and explain that first label without a hint? |
| 4:00 | Show the README title and local version | Here’s where to run the same check. What would you change about the wording? |
| 4:15 | Stop | Leave forty-five seconds for delays. |

Do two timed reads aloud with the clicks. Include the time spent signing back in. Practice covering the whole sign-in step with a plain title card, including any autofill, or pause capture and announce the gap on return. Keep the timer running. If you can’t hide credentials reliably, use reviewed stills for that transition and say so.

On one run deliberately stop at **1:30**. Say “I’m switching to two pictures from an earlier local run.” Show each one and explain what changed. Time the switch. Which part of the reload can your audience verify from those pictures alone?

Record a rehearsal locally. Watch it once with the sound off. Can you spot the zero and read Tuesday before the screen changes? Play it with sound. Did you say the app checked a payment? Write three notes with a timestamp, an observation and a change. For instance, **1:08 · scrolled before the receipt appeared · wait and point to Finch**. Redo any take that captured something private. Keep recordings outside the repository.

## The quest

![](diagram:session-12-4/fig3-evidence)

Hand yourself the keyboard tomorrow. Can you find the exact version, the rehearsal and the place where you explained why Retry is safe?

1. In `docs/polish-log.md`, keep the ten or more observations, their costs, your decisions and the three fixes. For each, link the change and the two safe captures under `docs/evidence/`. Use names like `12-4-fix1-before.png` and `12-4-fix1-after.png`. Include the clone attempts and what you changed between them.
2. Link the README and the new section of `docs/release-candidate.md`. Include the manual cases the six automated checks don’t cover. Compare the actual hours to `docs/sprint-plan.md`. Record deferred work and update the board against its Definition of Done.
3. In `docs/demo-script.md` keep the version, timeline, both read times, rehearsal length, three watch-back notes, fallback words and measured switch time. Give the recording a private label you’ll recognise. Link the updated deck or brief and its PDF. Leave recordings, passwords and private paths out.
4. Review the changed files and stage just the safe reports, pictures, notes and PDF for your road. Inspect the staged list and diff, then commit the evidence separately. Compare the code tag with that new commit. Can you explain why the IDs differ?

For another capstone, give your reviewer the equivalent of a new account and a completed task. Make a write succeed and the next read fail in a disposable test. Show exactly how to recover without doing the work twice.

## Side quests

Try [Strings](/docs/basics/strings/). Write the added-client sentence once with single quotes and once with double quotes. Which one would tell Bran he’d added a client called `#{saved.nickname}`?

In [if, unless, otherwise](/docs/basics/if-unless-otherwise/), find the branch that supplies a value. Trace the line below `unless rows.length` with zero, one and two historical lessons. Which answer depends on the open list?

### Give the same number two meanings

Try [Which zero did the tutor see?](https://kofu.codecomeup.com/docs/components/#tutor-summary) in a spare fullstack starter. Choose **New tutor**. Read both counts.

![](checkpoint:summary-new)

Choose **One lesson**, then **Paid**. Read those counts again.

![](checkpoint:summary-done)

Cover the total with your hand. Could you still choose the right heading from the remaining count alone?

## Before next session

Bring the verified local version, the rehearsal notes and your answer to the question about the two pictures to [Coronation Day](/learn/12-5-coronation-day/). Leave the practice server stopped. Keep the app at the tested revision for the final take.

Sera wants to see **All checked** again. This time she wants to earn it.
