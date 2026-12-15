---
title: The Runesmith's Forge
subtitle: Strict MambaScript Boundaries and a Design Doc
hook: "Bran hands you a letter addressed to Sera. It says Sera sent it. Which part of the draft gets to decide?"
read: 60
artifact: "A reviewed strict-boundaries branch in hall-api with the same public replies, tests for rejected inputs and ADR-2 in the capstone design"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/hard-parts/error-handling-design/
  - /docs/basics/modules/
say:
  - "Who gets to fill in the sender?"
  - "The compiler caught a missing field. Will it catch an extra one?"
  - "A hundred is a perfectly good whole number. Will it fit in the pack?"
---

## The hook

Sera’s at the forge with a letter in her hand.

> Mind the step.

“I could’ve used this yesterday,” she says. “Who sent it?”

Bran points to himself. You look at his draft. Sera’s name is on it twice. Once under **recipient** and again under **sender**.

Open `tests/messages.test.mamba` from [Dungeon Trials](/learn/7-2-dungeon-trials/). Find `creates with 201 and stores the sender from the token`. The words there are “The gate is shut.” The draft pulls the same trick. Which name actually made it into the database?

Bran’s. The hall already gets this right. Today somebody wants to pull the code that checks a draft out of the route so it’s easier to test. You get to review the change. What would convince you the letter will still come from Bran?

## The idea

### Two strings with different jobs

The **boundary** is where we turn somebody else’s proposal into a value our program can use. Follow the two names through `app.mamba`.

- Bran can choose a recipient. The hall checks the ID, rules out Bran himself and looks for the account.
- The signed-in account supplies the sender. `requireUser` sets `req.userId` after checking the token and its claims.
- Nobody gets to mark the letter read while sending it. `readAt` starts empty.

![](diagram:session-9-6/fig1-model)

Both IDs can be 24 perfectly good hexadecimal digits. Swap them and a `String` annotation has no complaint. Look at the two places we need to make a choice. Who gets to supply each field? Which fields do we carry forward?

![](trace:forgeSender)

### What can you check before you look up Sera?

A **struct** describes the shape we expect. A **parser** here is a function that inspects a value we already decoded, trims the text and builds a fresh object. Its last line will be `{recipient, body}`. Those are the only fields we take from the draft. That short list is an **allowlist**.

Can the parser tell whether Sera has an account? It has no database. Leave that question for `otherUser`. Can the database tell whether the writer sent three spaces? By the time the model gets a letter the route should already have answered that one.

In [Ancient Runes](/learn/9-1-ancient-runes/) you returned `nothing` for a bad quest card. Here’s a reason to change tactics. Try composing one reply for both of these drafts.

| Draft | What would help Bran? |
| --- | --- |
| Three spaces and a bad ID | Ask him to write something first. |
| 2,001 letters addressed to Sera | Tell him exactly how much will fit. |

Our hall already has two different 400 replies. Keep the reason with the refusal. We’ll use its existing `refuse` helper to stop the work. The error middleware sends the reply. If the parser returns normally, we have a draft we can pass along.

## The demonstration

### Start with the hall that passed

**On the page**, predict the replies, run the little parser below and draft the decision for your capstone. Mark those results **modeled**. You’ll need the project to verify the real routes, database and browser.

**On your laptop**, open the clean `hall-api` revision that passed [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/). Keep your capstone’s `docs/system-design.md` v1.0 from [Grand Architecture](/learn/9-5-grand-architecture/) handy in its own repository.

Use the same Bash setup, Node 24, MambaScript 2.0.3, installed packages, local `mongod` and Chromium from Unit 7. Stop the practice servers. Start in a shell without exported database addresses, signing keys or Node preload scripts. Leave `.env` closed. Check `tests/settings.mamba` and `tests/setup.mamba`. Each Jest file starts a disposable replica set and checks the host, database and random set name before clearing records.

```bash
git status --short --branch
git rev-parse --short HEAD
git check-ignore .env
command -v mongod
npm test -- --silent
```

Stop if the tree is dirty, `.env` isn’t ignored, the executable is missing or a test fails. Keep the commit and your own counts. With the six suites from 7.4 I got this.

![](checkpoint:baseline)

```bash
git switch -c strict-boundaries
```

Start a **Boundaries** section in `TESTING.md`. Make one row for each value you follow. Here are my first two.

| Who supplies what? | What checks it now? | What would I try? |
| --- | --- | --- |
| Writer supplies `body` | `sendMessage` trims it and checks the length | Send a blank body **and** a bad ID. Which error wins? |
| Sign-in supplies `sub` | `requireUser` verifies the token and checks the subject | Give it a correctly signed token with no subject. |

Add the pack amount, the ID in a message URL, a database result and a setting. Name a test or write **untested**. Where does the program learn that a successful lookup found no match?

### Catch the old answers before moving a line

In `tests/messages.test.mamba` append this at the left margin, **outside** the block that starts with a saved letter. You’ll get Bran, Sera and an empty collection. Why does the first case need two mistakes?

```mamba
it 'keeps the reason for a refusal and writes no letter', ->
  cases = [
    [{recipient: 'bad', body: '  '}, 'Enter a message up to 2000 characters']
    [{recipient: 'bad', body}, 'Choose another account by id']
    [{recipient: bran._id.toUpperCase(), body}, 'Choose another account by id']
  ]
  forEvery [draft, reason] in cases
    reply = waitForIt post(bran, 'messages', draft).expect 400
    expect(reply.body).toEqual {error: reason}
  expect(waitForIt Message.countDocuments()).toBe 0
```

```bash
npm test -- --silent tests/messages.test.mamba
```

I get ten passes. The first draft has to fail on the text. The last draft tries Bran’s own ID with the letters capitalized. Look for `value.toLowerCase() isnt userId` in `otherUser`. The lowercase comparison keeps the same account from passing as somebody else.

### Give the draft a shape

Create `boundaries.mamba` beside `app.mamba`. Start with these two small contracts. We’ll use `PackChange` in Your turn. Watch its last field. The writer requests an **amount**. The hall stores a **quantity**.

```mamba
struct MessageInput
  recipient :: String
  body :: String

refuse = (status :: Int, message :: String) ->
  err = make Error message
  err.status = status
  err.publicMessage = message
  panic err

validId = (value) :: Boolean ->
  typeof value is 'string' and /^[a-f0-9]{24}$/i.test value

parseMessage = (draft) :: MessageInput ->
  raw = draft?.body
  body = if typeof raw is 'string' then raw.trim() otherwise ''
  if Array.isArray(draft) or not body
    refuse 400, 'Enter a message up to 2000 characters'
  refuse 400, 'body is at most 2000 characters' if body.length > 2000
  recipient = draft.recipient
  refuse 400, 'Choose another account by id' unless validId recipient
  {recipient, body}

struct PackChange
  item :: String
  amount :: Int

parseChange = (item, amount) :: PackChange ->
  refuse 400, 'Check item id' unless validId item
  unless Number.isSafeInteger(amount) and amount > 0
    refuse 400, 'Enter a positive whole number'
  {item, amount}

share {refuse, validId, parseMessage, parseChange}
```

`draft?.body` lets a missing draft take the same path as an empty one. `typeof` protects `trim` from a number. Whitespace comes off **before** we measure. The hall calls the limit 2,000 characters and measures it in UTF-16 code units with JavaScript string `length`. A single 😀 takes two units. Changing the counting rule would be a separate decision.

A `MessageInput` is a plain pair of strings. The database can add an ID and timestamps and return a document with methods. We don’t ask the draft to supply any of that.

> **If you already know JavaScript**, inspect `npx mamba --strict --cjs --print boundaries.mamba`. Find the `throw` from `panic err` and the `return` for the final object. Both structs and every `::` annotation disappear. The comparisons still run.

### Test the parser without Jest’s database setup

Save this as `check.mamba` next to `boundaries.mamba`. The [Node assertions](https://nodejs.org/api/assert.html) run in a plain process. Why pass `assert.throws` a little function starting with `->`?

```mamba
grab assert from 'node:assert/strict'
grab {parseMessage, parseChange} from './boundaries.mamba'

recipient = 'a'.repeat 24
draft = {recipient, body: '  Mind the step.  ', sender: 'Sera', readAt: yes}
letter = parseMessage draft
assert.deepEqual letter, {recipient, body: 'Mind the step.'}
assert.notEqual letter, draft
assert.equal draft.body, '  Mind the step.  '
limit = parseMessage {recipient, body: 'x'.repeat(2000)}
assert.equal limit.body.length, 2000

bad = (publicMessage) -> {status: 400, publicMessage}
empty = bad 'Enter a message up to 2000 characters'
forEvery value in [nothing, [], 7, {}, {recipient, body: 7}, {recipient, body: '  '}]
  assert.throws (-> parseMessage value), empty
long = {recipient, body: 'x'.repeat(2001)}
assert.throws (-> parseMessage long), bad 'body is at most 2000 characters'
wrong = {recipient: 'bad', body: 'Hello'}
assert.throws (-> parseMessage wrong), bad 'Choose another account by id'
present 'Letter accepted', _.keys(letter).sort().join ' '

item = 'b'.repeat 24
invalid = bad 'Enter a positive whole number'
forEvery amount in [0, -1, 1.5, '2', NaN, Infinity, 2 ** 53]
  assert.throws (-> parseChange item, amount), invalid
assert.throws (-> parseChange 'bad', 2), bad 'Check item id'
assert.deepEqual parseChange(item, 2), {item, amount: 2}
assert.equal parseChange(item, 100).amount, 100
present 'Change accepted', _.keys(parseChange item, 2).sort().join ' '
```

```bash
npx mamba --strict check.mamba
```

Look for `Letter accepted body recipient` and `Change accepted amount item`. The little function gives the assertion a chance to catch the throw and compare **both** properties. Calling the parser first would throw before the assertion got a turn.

Why does `100` pass the last check? A hundred is a positive whole number. There’s another question waiting at the pack.

### Put the same function on the route

In `app.mamba` remove the old definitions of `refuse` and `validId`. Add this line with the other imports.

```mamba
grab {refuse, validId, parseMessage, parseChange} from './boundaries.mamba'
```

Replace only the `sendMessage` function. Keep `otherUser`, the route registration, the schema and the final error handler in place.

```mamba
sendMessage = (req, res) ->
  input = parseMessage req.body
  recipient = waitForIt otherUser input.recipient, req.userId
  letter = waitForIt Message.create {sender: req.userId, recipient, body: input.body}
  res.status(201).json letter
```

`otherUser` still checks the ID because `transfer` calls it too. Keep the lookup outside the parser. A missing account earns 404. A failed database operation should reach the existing error handler. Turning every failure into “No such account” would send Bran looking for a friend he spelled correctly.

Repeat `npm test -- --silent tests/messages.test.mamba`. Find the saved sender in the first test, the count after the long letter and the exact reply to our two-mistake draft. If all pass, review and commit this first change.

```bash
git add -- app.mamba boundaries.mamba check.mamba tests/messages.test.mamba
git diff --cached
git commit -m "Check the letter draft before looking up its recipient"
```

### Try the smaller version here

This one only answers **can I build a draft?** It can return `nothing` because we don’t need the reason on this page. The names are stand-ins. It verifies no token, looks up no account and writes no letter.

```mamba run=checkpoint-9-6
struct MessageInput
  recipient :: String
  body :: String

parseMessage = (draft) :: MessageInput? ->
  raw = draft?.body
  return nothing if Array.isArray(draft) or typeof raw isnt 'string'
  body = raw.trim()
  return nothing unless body and body.length <= 2000
  recipient = draft.recipient
  return nothing unless typeof recipient is 'string' and /^[a-f0-9]{24}$/i.test recipient
  {recipient, body}

recipient = 'a'.repeat 24
draft = {recipient, body: '  Mind the step.  ', sender: 'Sera', readAt: yes}
input = parseMessage draft
panic 'missing draft' unless input?
panic 'wrong words' unless input.body is 'Mind the step.'
fields = _.keys(input).sort().join ' '
panic 'extra field' unless fields is 'body recipient'
forEvery value in [nothing, [], {}, {recipient, body: ' '}, {recipient, body: 7}]
  panic 'bad draft accepted' if parseMessage(value)?
present 'Accepted', fields
present 'Rejected five bad drafts'
present 'ok: checkpoint-9-6'
```

![](checkpoint:checkpoint-9-6)

Put `sender: draft.sender` beside `body` in the returned object. Which line keeps the final message from printing? Restore the two fields and run again.

## Where it breaks

### I got 400. Did I pass?

Trace the first draft from the new request test. Swap the order of the ID and text checks in your head. What would change in the reply? What would stay the same?

![](diagram:session-9-6/fig2-diagnosis)

A test that checks only the number would still pass. Look at the exact `error` string and count the letters after the refusal. If you see `Check the id or request body` for the oversized letter, revisit the two length checks in 7.4. The model may have caught a letter the route let through.

### The strict build let me add a sender

Try two temporary edits in `boundaries.mamba`. Keep them out of commits.

1. Change the last line of `parseMessage` to `{recipient}`. Run `npx mamba --strict --print boundaries.mamba > /dev/null`. Read the [MS2001](/docs/reference/errors/#ms2001) diagnostic. It points at the promised `MessageInput`. Which field did the return value lose?
2. Now try `{recipient, body, sender: draft.sender}`. Repeat the compile. Then run `npx mamba --strict check.mamba`.

![](checkpoint:lost)

We met the structural requirement. Both required fields were there. The exact comparison spotted the extra one. And the route still chooses `req.userId`, so even the saved-sender test can pass while the parser carries a field it promised to drop.

Restore `{recipient, body}`. Run `npx mamba --strict check.mamba` again and check `git diff -- boundaries.mamba` is empty.

![](checkpoint:restored)

### My “quick” test starts MongoDB

The Jest configuration from 7.2 gives **every** matching test file the same setup. Keep the fast check next to the parser and run it with `mamba`. Keep the HTTP checks in `tests/`. If either command is missing from your review, you’ve left a question unanswered.

## Your turn

### A hundred bottles of oil

Bran’s pack is empty. The clerk sends `'2'`, then `100`, then `2`, then `98`. The last three are numbers. Write the status and the number of bottles left in the pack after each attempt.

![](trace:forgeQuantity)

The first request fails the safe integer check. The second passes that check but exceeds the pack limit all by itself. The third fits. The last one would fit in an **empty** pack. Who can tell the difference?

![](diagram:session-9-6/fig3-evidence)

Append this to `tests/pack.test.mamba`. The existing setup gives you Bran and the ID of the lamp oil. Sera’s only here to see if the clerk can give away somebody else’s pack.

```mamba
it 'distinguishes a bad amount from a full pack', ->
  sera = waitForIt signUp 'Sera'
  give = (amount) -> post bran, 'pack/give', {item, amount, owner: sera._id}
  text = waitForIt give('2').expect 400
  expect(text.body).toEqual {error: 'Enter a positive whole number'}
  large = waitForIt give(100).expect 409
  expect(large.body).toEqual {error: 'Pack limit is 99'}
  empty = waitForIt get(bran, 'pack').expect 200
  expect(empty.body).toEqual []
  saved = waitForIt give(2).expect 201
  expect(saved.body).toMatchObject {owner: bran._id, qty: 2}
  over = waitForIt give(98).expect 409
  expect(over.body).toEqual {error: 'Pack limit is 99'}
  mine = waitForIt get(bran, 'pack').expect 200
  other = waitForIt get(sera, 'pack').expect 200
  expect(mine.body.map (row) -> row.qty).toEqual [2]
  expect(other.body).toEqual []
```

Run `npm test -- --silent tests/pack.test.mamba`. Look for five passes **before** the edit. Then remove `validateChange` in `app.mamba` and replace `spend` and `give` in their original positions.

```mamba
spend = (ownerId, itemId, amount) ->
  change = parseChange itemId, amount
  enough = {owner: ownerId, item: change.item, qty: {$gte: change.amount}}
  debit = {$inc: {qty: -change.amount}}
  updated = waitForIt Holding.findOneAndUpdate enough, debit, {returnDocument: 'after'}
  refuse 409, 'not enough' unless updated
  updated
```

```mamba
give = (req, res) ->
  {item, amount} = parseChange req.body?.item, req.body?.amount
  refuse 409, 'Pack limit is 99' if amount > 99
  refuse 404, 'No such item' unless waitForIt Item.exists {_id: item}
  row = waitForIt credit req.userId, item, amount
  res.status(201).json row
```

Leave `credit`, `transfer` and `spendRoute` alone. Find `qty: {$lte: 99 - amount}` in `credit`. With a request for 98, the current quantity must be **at most one** when the database does the update. Bran has two. Even if a second clerk changes the pack while we’re talking, the database checks the condition at the write.

The unique index on `{owner, item}` still guards the pair. The transaction still rolls a failed transfer back. Which of those promises could the parser possibly keep on its own?

```bash
npm test -- --silent tests/pack.test.mamba tests/history.test.mamba
git diff -- app.mamba tests/pack.test.mamba
```

Expect eight passes, including the race for the last oil and the failed transfer. Commit just these two files when the checks pass.

### Can a properly signed token still be wrong?

In `tests/errors.test.mamba` find the test that signs a token with the wrong key. Reverse the experiment. Keep the right **temporary test key** and change the subject. Append this test. Never print the key or any token.

```mamba
it 'refuses a signed claim with a missing or malformed subject', ->
  options = {algorithm: 'HS256', audience: 'guild', expiresIn: '1h'}
  forEvery claims in [{}, {sub: 7}, {sub: ''}, {sub: 'A'.repeat(24)}]
    token = jwt.sign claims, process.env.JWT_SECRET, options
    reply = waitForIt get({token}, 'pack').expect 401
    expect(reply.body).toEqual {error: 'Log in again'}
    expect(reply.headers['www-authenticate']).toBe 'Bearer'
  return
```

Run `npm test -- --silent tests/errors.test.mamba`. The hall already turns those subjects away. Notice the difference between the IDs. Our login writes a lowercase subject. The recipient field accepts either case. Sharing one regular expression would change a rule.

Now in `accounts.mamba` put `subjectId` immediately above `requireUser` and replace the old `requireUser` with the version below. Find the first line that can call `subjectId`. What has to succeed before it runs?

```mamba
subjectId = (claims) :: String? ->
  return nothing unless Number.isInteger claims?.exp
  id = claims.sub
  return nothing unless typeof id is 'string' and /^[a-f0-9]{24}$/.test id
  id

requireUser = (req, res, next) ->
  refuse = ->
    res.set 'WWW-Authenticate', 'Bearer'
    res.status(401).json error: 'Log in again'
  parts = /^Bearer +([^\s]+)$/i.exec req.get('Authorization') or ''
  return refuse() unless parts
  claims = missing
  attempt
    claims = jwt.verify parts[1], secret, {algorithms: ['HS256'], audience: 'guild'}
  onFail err
    return refuse() if err areYouA jwt.JsonWebTokenError
    panic err
  id = subjectId claims
  return refuse() unless id?
  req.userId = id
  next()
```

`jwt.verify` still checks the signature and audience with the configured algorithm and handles expiration when supplied. Our helper also requires an integer expiration and the hall’s particular form of ID. The `String?` return type reminds the caller there may be no accepted ID. `return refuse() unless id?` keeps the request from reaching `next()` in that case.

Run `npm test -- --silent tests/errors.test.mamba tests/auth.test.mamba`. Look for eleven passes, including a successful login followed by a real inbox read. An implementation that refuses every token would sail through the new test alone. Review and commit just the account and error-test changes.

### Read the whole branch

Make the commands repeatable in `TESTING.md`. Here’s my strict compile and regression run from the project root. The subshell stops at the first failure. If you added source directories, include those files too.

```bash
(
  set -e
  for parser in fast peg
  do
    npx mamba --strict --parser "$parser" --cjs --print *.mamba tests/*.mamba > /dev/null
    npx mamba --strict --parser "$parser" check.mamba
    MAMBA_PARSER="$parser" npm test -- --silent
  done
  npm run test:e2e
)
```

I started with 30 tests and added one test in each of three files. I got **33 passes** in six suites on each parser. The separate assertions ran twice. Chromium saw Bran’s letter, one unread become zero after opening and stay zero on reload. A refused login left the form visible. Compare your run with your own starting counts. Account for every skipped or missing test.

The compile prints CommonJS and discards it. `npm start` still runs `server.mamba` through `mambascript/register` with the ordinary local configuration. Jest loads `app.mamba` with `mambascript/jest`. Document those paths in your README and keep the server stopped during tests. A release built from compiled files would need its own complete artifact and a clean run of the same requests.

## The quest

### Ask another reader to trace the letter

Finish the inventory. Beside each guard name the operation that trusts it and the test that would notice a mistake. Include one gap. For example, an account lookup can fail while the database is down. Which test distinguishes that failure from a missing recipient?

Review and commit the notes in `hall-api`. Use `git log --oneline` and `git diff` against your starting commit. Check for unrelated edits, settings, tokens and test output before sharing. Keep the detailed logs private. Follow the review route from 7.4 on your practice repository.

Give your reviewer the branch and the name of the saved-sender test. Ask them to trace the letter without your help, then show where Ivo gets 403 and an anonymous reader gets 401. Have them point out which check catches the extra sender. Record one question and the answer you found in the code. If you’re working alone, do the trace cold tomorrow and label it a self-review. Leave any outstanding peer or remote checks marked **unverified**.

### Carry one decision into the ledger

Switch to the **capstone repository**. Open `docs/system-design.md` at section 4. The tutor wants to mark Tuesday’s lesson Paid. There’s no body at all. Where should the owner come from?

Keep sections 1 through 10. Change the design version to **1.1** and leave the product spec at **1.0**. Add section 11 before `## Changes`. Here’s my second architecture decision record. Adapt it to the request in your own design.

```text
## 11. ADR-2 · Who can mark a lesson Paid?

Context · PUT /api/lessons/:id/paid has no body. The caller can
choose a lesson ID. Only its owner may change the lesson.
Options · Tests alone leave the input shape implicit. A schema
library could share validation rules but adds a dependency for
one path field. Neither chooses the owner for us.
Decision · Keep MambaScript. Use strict checks on annotated
internal values and runtime guards on outside data. Get the
owner from requireUser. Check the 24 hex digits at the route.
Match owner on both the conditional update and the fallback read.
Consequences · Keep guards and annotations in sync by hand.
Test 401 for no login, 400 for a bad ID, 404 for another tutor,
200 for the owner and 200 on retry. Reread as the owner.
Unit 7 tests cover the hall. Ledger tests are still planned.
Revisit · If two routes disagree about a valid lesson ID,
compare a shared parser with a schema library on the failing case.
```

Keep the v1.0 entry. Add your date and a line such as `2026-11-13 · v1.1 · Added ADR-2 for owner checks and request types.` Read sections 4 and 11 together. In the hall, Ivo gets 403 for an existing letter. In the ledger, another tutor gets 404 for Tuesday. Which reply would tell a stranger the record exists?

Review and commit `docs/system-design.md` in the capstone. Ask the reader to follow the unsuccessful update and its second lookup. A filter on the update alone could still let the second lookup reveal Tuesday. Keep those ledger tests marked **planned** until the capstone actually runs them.

## Side quests

- In [Structs and types](/docs/basics/structs-and-types/) take a field away from a menu item. In [Types in depth](/docs/hard-parts/types-in-depth/) follow the string that gets into a total. Which mistake resembles the extra sender?
- In [Error-handling design](/docs/hard-parts/error-handling-design/) try **Can a 409 hide a successful debit?** Compare the result with the transfer test. Use [Modules](/docs/basics/modules/) to trace how `grab` finds the same parser in the test and the route.

### Test a proposal before you save it

Try **Will two fit in the pack?** in [Kofu server functions](https://kofu.codecomeup.com/docs/actions/#pack-preview). Open the Network panel. Press **Text 2**. Can you point to the quotes in the request body that explain the refusal?

![](checkpoint:text)

Press **Number 100**. The action can read this number. Which rule stops it?

![](checkpoint:limit)

Now press **Number 2**. Check the response status as well as the new quantity. The preview returns 200 and writes nothing. The first successful addition to the hall returns 201. Which test would tell you that the hall actually kept the item?

![](checkpoint:two)

Why would a preview of 98 for an empty pack tell you so little about Bran’s next request?

## Before next session

Leave both trees clean and the practice servers stopped. Bring the reviewed hall branch, your starting and ending results and design v1.1 to [Barrier Magic](/learn/10-1-barrier-magic/). Find the place where the gatekeeper sets `req.userId`. You’ll need it again.

Back at the stairs, Sera finds a fresh chalk circle around the loose stone. She takes out a piece of chalk, draws an arrow to the safe step and signs her own name.
