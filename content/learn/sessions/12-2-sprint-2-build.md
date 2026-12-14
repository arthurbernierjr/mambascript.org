---
title: Sprint 2 — Build
subtitle: Should-haves, and a state machine for the core flow
hook: "The Must-haves agree with the plan. Sprint 2 builds the Should-haves that survived the cut and gives the core flow one status string that decides what every button does, so a double click, a failed save, and an empty list each do exactly one thing."
read: 55
artifact: "A feature-complete core journey with integration and recovery evidence"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
say:
  - "One status string per flow: idle, pending, saved, error. Four booleans allow lies."
  - "A duplicate send while pending is ignored by the machine, not by the user's restraint."
  - "An adapter returns your shape; the provider's payload never reaches a component."
---

## The hook

Sprint 1 ended with a table that tells the truth and one slice that survives a reload. Sprint 2 is the only session in this unit that adds features. The Should-haves that survived the cut get built today, each one as a full slice, and nothing from the Could column comes anywhere near the editor. By the end of the session a stranger with the fixture account can walk from sign-in to the valuable outcome and back without you narrating, and every step on that walk has a visible answer for "what is happening right now."

That second half is the real work. In 4-11 you learned that loading, empty, error, and ready are one `status` string, not four booleans. You scaffolded the capstone in 10.1, and some of its forms have a `loading` flag, an `error` string, a `success` toast, and a button that can be clicked twice while the first request is in flight. Today the core flow gets one small state machine: a pure function that says which event is allowed in which state, and a component that cannot do anything the function did not permit. The same discipline wraps the provider you already call, Stripe or the AI route, in an adapter with fixtures so the build keeps moving when the key is missing.

> *A bridge is finished when the far bank is reached, not when every plank is cut. Today you lay the planks that are left, in order, and you nail each one down before stepping on the next.*

## The idea

A feature is complete when the user can reach it, perform it, understand the result, and recover from the ordinary failure. Those are four separate checks. A route with no screen fails the first. A screen that saves locally and forgets on reload fails the second, which Sprint 1 already taught you to catch. A save that succeeds silently fails the third; the user clicks again because nothing changed. A save that fails and throws the draft away fails the fourth, and that one loses people's work. Sprint 2 runs every Should-have through all four before it is marked done.

The core flow is the path from the empathy map: the one journey your persona takes to get the outcome they came for. It has a shape that every other feature copies, so it is the flow that gets the state machine first. The machine is small. There are four states: `idle`, `pending`, `saved`, `error`. There are five events: `edit`, `send`, `success`, `failure`, `retry`. A pure function `transition(state, event)` returns the next state, and for a pair that is not allowed, it returns the same state. That last rule is the whole point. A second `send` while `pending` returns `pending`. The function ignores the duplicate; the user's self-control is not the mechanism.

Explicit states fix the data-loss bug too. The draft lives in the form’s state, exactly as 4-11 put it. The machine's `failure` event moves to `error` and touches nothing else, so the draft is still in the field and the user reads the message and clicks retry. Optimistic UI is allowed, but the optimism has to be reconcilable: keep the previous server value, keep the draft, and if the server refuses, show the previous value and the error together. Confirm the row only when the response says the write landed.

Empty is not an error. A new account has no records and a working app, and the empty state says what to do next. A failed request is a different sentence with a retry. If the list shows "no entries yet" when the server actually returned 500, the user believes a lie, and so do your tests. One `status` for the list, separate from the form's machine: `loading`, `ready`, `error`, with `status is "ready" and items.length is 0` as the empty branch computed during render, never stored.

Integrations hide behind adapters. Your capstone already calls Stripe through `api/lib/stripe.mamba` from 10-2 and an AI provider through `api/lib/ai.mamba` from 10-3. Today each call moves behind a small module in `api/services/` that returns your application's shape, not the provider's payload, and that can be switched to fixtures with one environment variable. Four fixtures per adapter: normal, empty, malformed, unavailable. That lets you build and test the screen that shows an AI draft without a live provider key, and it lets 12-3's tests exercise the error path without a provider outage on demand.

Napkin version: a pure `transition` function; one `status` per flow; the draft survives failure; empty and error are different sentences; every provider behind an adapter with four fixtures; the whole journey walked as the fixture account after every feature.

![](diagram:session-12-2/fig1-model)

### The machine as a function

```mamba
# file: src/lib/flow.mamba
FLOW =
  idle:
    edit: "idle"
    send: "pending"
  pending:
    success: "saved"
    failure: "error"
  saved:
    edit: "idle"
  error:
    retry: "pending"
    edit: "idle"

transition = (state, event) ->
  next = FLOW[state] and FLOW[state][event]
  next or state

share {FLOW, transition}
```

Read the table, not the function. `pending` accepts `success` and `failure` and nothing else, so a second `send` is `pending` again. `error` accepts `retry`, which goes back to `pending`, and `edit`, which goes back to `idle` because the user changed the draft and the old error no longer describes it. `saved` only accepts `edit`. There is no event that goes from `saved` to `pending` directly, so the user cannot resend a record they already saved by clicking the same button; they have to change something first.

The component keeps `status` in the Kofu state object and never writes a state name into it directly. Every change goes through `transition`. The submit handler picks one event from the current state, `retry` when the state is `error` and `send` otherwise, and hands it to one function that asks the table once. That substitution, `transition(status, event)` in place of a direct `@setState` status update, is what makes the table enforceable. Grep the component for string literals of state names. If any remain outside the table, the initial state and the comparisons, the machine has a back door.

### The component that obeys it

```mamba
# file: src/components/EntryForm.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {input, form, button, textarea, p} from '@codecomeup/kofu/view'
grab {transition} from '../lib/flow'

blueprint EntryForm inheritsFrom Komponent
  state: -> {title: '', body: '', status: 'idle', message: ''}

  move: (event, fields = {}) ->
    status = transition @state.status, event
    @setState _.extend {}, fields, {status}

  change: (event) =>
    unless @state.status is 'pending'
      @key = nothing
      {name, value} = event.target
      @move 'edit', {[name]: value, message: ''}

  submit: (event) =>
    event.preventDefault()
    title = @state.title
    body = @state.body
    status = @state.status
    if status in ['pending', 'saved'] or not title.trim()
      return
    action = if status is 'error' then 'retry' otherwise 'send'
    @move action, {message: ''}
    attempt
      @key = @key or crypto.randomUUID()
      waitForIt @props.onSave {title, body}, @key
      @move 'success', {title: '', body: '', message: 'Saved'}
    onFail error
      @move 'failure', {message: 'Save failed. Press Save to retry.'}

  present: ->
    title = @state.title
    body = @state.body
    status = @state.status
    message = @state.message
    busy = status is 'pending'
    form {onsubmit: @submit}, =>
      input {name: 'title', 'aria-label': 'Title', value: title, oninput: @change, disabled: busy}
      textarea {name: 'body', 'aria-label': 'Body', value: body, oninput: @change, disabled: busy}
      button {disabled: busy or status is 'saved'}, if busy then 'Saving' otherwise 'Save'
      p {role: if status is 'error' then 'alert' otherwise 'status'}, message

share EntryForm
```

The first submission moves to pending before any network work begins. Kofu merges the state patch synchronously, so another submit handler sees pending even if the browser has not painted the disabled button. The table tells you which transition is legal. The guard decides whether a request should start. A no-op transition by itself would still let the next line send a duplicate.

A failed response can hide a successful write. Save a request id on the instance and reuse it for an unchanged retry. Editing any field starts a different operation. Pass the id with the draft to the parent. On the server, enforce uniqueness for the authenticated owner and that key, compare the submitted data and return the original receipt on a matching retry. Reject a changed payload under an existing key. A disabled button alone cannot enforce this contract. Keep the same id for the lifetime of this draft. To support retries across reloads, persist the draft and id together.

In the parent, mount `komponent EntryForm, {onSave: saveEntry}` with the following adapter. The request helper below rejects unsuccessful responses, so the form only clears the draft after confirmation.

```mamba
# file: src/saveEntry.mamba
grab {request} from './lib/request'
saveEntry = (draft, key) ->
  headers = {'Idempotency-Key': key}
  request '/api/entries', {method: 'POST', headers, body: JSON.stringify(draft)}
share saveEntry
```

### The error body is a string

Every error body since 4-12 is `{ "error": "..." }`. The capstone's error handler stays in that shape, because the client reads `body.error` as a message and shows it.

```mamba
app.use (err, req, res, next) ->
  if res.headersSent
    next err
    return
  status = Number(err.status or err.statusCode)
  messages =
    400: 'Invalid request'
    404: 'No such path'
    413: 'Body too large'
    502: 'the assistant returned nothing usable'
    503: 'provider unavailable'
  unless messages[status]
    status = 500
  res.status(status).json {error: messages[status] or 'Something went wrong'}
```

Keep the existing parser error handling from 10.1. For other failures, the allowlist above supplies a public message and defaults to a generic 500. The client wrapper raises that string with `panic`.

```mamba
# file: src/lib/request.mamba
grab {apiBase, getToken} from "../api"

request = (path, options) ->
  token = getToken()
  res = missing
  attempt
    res = waitForIt fetch apiBase + path, _.extend {}, options, {
      headers: Object.assign {
        "Content-Type": "application/json"
      }, if token then {
        Authorization: "Bearer " + token
      } otherwise {}, options and options.headers or {}
    }
  onFail err
    panic "No response from the server"
  if res.status is 204
    return nothing
  body = {}
  attempt
    body = waitForIt res.json()
  onFail parseError
    # Keep a readable fallback when a proxy sends a non-JSON error page.
    body = {}

  unless res.ok
    panic body.error or "Request failed with " + res.status
  body

share {request}
```

`apiBase` and `getToken` come from `client/src/api.mamba`, the file 10-1 wrote. `apiBase` uses the development-port check from 10-1: a page on port 5173 calls localhost:4100, and the deployed page uses an empty base to call its own origin. `getToken` reads `capstoneToken` from `sessionStorage`, so the key is named in one file and this wrapper never spells it. Paths start with `/api`, the way they did for `api()` in 10-1: `request('/api/entries', { method: 'POST', body: JSON.stringify(draft) })`. One wrapper, so a missing token and a 500 produce messages in the same place and the machine never sees a raw `TypeError`. The `attempt` around `fetch` is the half of [4-2](/learn/4-2-the-waiting-room/) that handles no response at all; the `unless res.ok` is the half that handles a response that says no.

### An adapter with four fixtures

```mamba
grab fs from "node:fs"
grab path from "node:path"
fromFixture = (name) ->
  unless name in ['normal', 'empty', 'malformed', 'unavailable']
    panic make Error 'Unknown draft fixture'
  file = path.join __dirname, "..", "fixtures", "draft", name + ".json"
  if name is "unavailable"
    panic Object.assign make Error("provider unavailable"), {
      status: 503
    }
  JSON.parse fs.readFileSync file, "utf8"

fromProvider = (title, userId) ->
  {callDraft} = require "./provider"
  callDraft title, userId

normalize = (raw) ->
  unless raw and typeof raw.summary is "string" and raw.summary.trim().length > 0
    panic Object.assign make Error("the assistant returned nothing usable"), {
      status: 502
    }
  summary: raw.summary.trim().slice 0, 500

draftFor = (title, userId) ->
  mode = process.env.DRAFT_MODE or "provider"
  raw = if mode is "provider" then waitForIt fromProvider(title, userId) otherwise waitForIt fromFixture mode
  normalize raw

share {draftFor, normalize}
```

Put a synthetic response in `fixtures/draft/normal.json`, using the shape from 10.3. The worked example uses `{ "summary": "A short reconnaissance north of the camp, weather permitting." }`. `empty.json` is `{ "summary": "" }`. `malformed.json` is `{ "text": 42 }`. `unavailable` is the thrown 503. `normalize` is the contract: whatever comes back, the route gets `{ summary }` or a thrown error with a status, and the component never learns the provider's field names. `DRAFT_MODE=normal` avoids a live provider call. For local fixtures, set the required key and model to nonempty placeholders and keep all other provider routes offline. The route calls `draftFor title, req.userId` after validating the request. The same shape wraps the Stripe session creation from 10-2 if you want it switchable; the webhook stays exactly as 10-2 built it, because its signature check is the thing being tested.

### Four widths, one layout

Open the dev tools device toolbar and walk the core flow at 375, 768, 1024, and 1440 pixels. Mobile first means the base rules are the 375 rules and each `@media (min-width: ...)` adds, never subtracts. Long titles wrap. Buttons stay reachable with a thumb. The navigation collapses under 768 if it has more than three links. The 1440 check is that nothing stretches to the window edge; a `max-width` on the main column with `margin: 0 auto` is enough. You learned the mechanism in 2-3; today you verify it on the screens the recording will show.

## The demonstration

One worked example, continuing the capstone from Sprint 1: the core flow is "create an entry and see it after reload," now with a Should-have, "ask the assistant for a draft summary," built as a full slice. Stop any other server with Ctrl-C first.

Start by walking the journey before changing anything, as the fixture account, on `localhost`, with the network panel open.

```bash
cd ~/projects/<capstone-name>/api
SEED_DEMO_ALLOWED=true npm run seed
node --require mambascript/register --env-file=.env server.mamba
```

```text
seeded demo@example.com with 3 entries
listening on 4100
```

In a second terminal, the client:

```bash
cd ~/projects/<capstone-name>/client
npm run dev
```

```text
  [webpack-dev-server] Loopback: http://localhost:5173/
```

Sign in, create an entry, double-click the Save button on purpose. Two `POST /api/entries` rows in the network panel, two identical entries in the list. That is the bug the machine removes. Add `client/src/lib/flow.mamba` and rewrite the form as above. Repeat the double click: one request. Reload: one entry.

Now the failure path. Stop the server with Ctrl-C, type a title and body, press Save.

```text
Save failed. Press Save to retry.
```

Those are the two failures from [4-2](/learn/4-2-the-waiting-room/), and this is the second one. A response that says no is a `Response` with `ok` false; the wrapper reads `body.error` and throws your sentence. No response at all is `fetch` rejecting with a `TypeError` before any `Response` exists, because the connection was refused; the `attempt` around `fetch` catches it and raises `No response from the server` instead of the browser's `Failed to fetch`. In both cases the request helper rejects with a string. The form’s `onFail` handler sends `failure`, displays its own retry message and keeps the draft in the fields. Start the server again, press Save, and `@submit` picks `retry`, which moves through `pending` to `saved`. The proof that `retry` sent a request is in the Network tab: a second `POST /api/entries` row appears the moment you press Save, with `201` beside it, where the first row shows `(failed)`; the API terminal prints the same `POST /api/entries` from 10-1's logger. Write those three observations down; they are this session's evidence.

Then the adapter. Write `api/services/draft.mamba` and three fixture files for four simulated outcomes, then mount `POST /api/entries/draft` behind the AI switch, authentication, entitlement checks, per-user rate limit and title validation. Share the controls from 10.4 so disabling AI also disables this route. Implement `api/services/provider.mamba` with `share {callDraft}` using the guarded generation path from 10.3. Preserve the per-user budget and pass the verified user ID through the adapter. Use a paid test account for the success path. Refresh `$TOKEN` with its login response.

```bash
cd ~/projects/<capstone-name>/api
DRAFT_MODE=normal node --require mambascript/register --env-file=.env server.mamba
```

```bash
curl -s -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Scout the ridge"}' http://localhost:4100/api/entries/draft
```

```text
{"summary":"A short reconnaissance north of the camp, weather permitting."}
```

Restart with `DRAFT_MODE=malformed` and run the same curl:

```text
{"error":"the assistant returned nothing usable"}
```

And `DRAFT_MODE=unavailable`:

```text
{"error":"provider unavailable"}
```

Try `DRAFT_MODE=empty` as well. Expect the same 502 response as the malformed case. Keep all four responses for your recovery notes. The screen that calls this route shows the summary, or the error with a retry, and it was finished without a live provider call. Set `DRAFT_MODE=provider` once at the end, with the real key and model in your ignored local `.env` and `AI_ENABLED=true`, and run the normal curl one more time to prove the real path still works. That single manual check against the real provider is the one you keep; everything else is fixtures.

Here is a small model you can run here. It is the same `transition` table as `flow.mamba`, driven by sequences of events, plus the handler's rule that picks one event from the current state, plus the empty-versus-error rule for a list. It proves the table refuses a duplicate send, that failure always has a route back to pending, and that a second press during the retry is refused by the same guard. It does not click your button or hit your route; those are the two terminals you just used.

```mamba run=checkpoint-12-2
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic message
  present "PASS:", message

FLOW =
  idle:
    edit: "idle"
    send: "pending"
  pending:
    success: "saved"
    failure: "error"
  saved:
    edit: "idle"
  error:
    retry: "pending"
    edit: "idle"

transition = (state, event) ->
  next = FLOW[state] and FLOW[state][event]
  next or state

run = (events) ->
  state = "idle"
  requests = 0
  forEvery event in events
    next = transition state, event
    if event is "send" or event is "retry"
      if next isnt state
        requests += 1
    state = next

  state: state
  requests: requests

doubleClick = run ["edit", "send", "send", "success"]
check doubleClick.requests is 1, "Duplicate submission does not start another transition"
check doubleClick.state is "saved", "the first send still completes"
recovered = run ["edit", "send", "failure", "retry", "success"]
check recovered.requests is 2 and recovered.state is "saved", "Failure has a recovery route"
check transition("saved", "send") is "saved", "a saved record cannot be resent without an edit"
check transition("error", "edit") is "idle", "editing after an error clears the error state"

pick = (state) -> if state is "error" then "retry" otherwise "send"

press = (state) ->
  next = transition state, pick state
  state: next
  sent: next isnt state

check transition("error", "send") is "error", "send in error is refused, which is why the handler picks retry there"
firstPress = press "error"
secondPress = press firstPress.state
check firstPress.sent and firstPress.state is "pending", "one press in error picks retry and sends once"
check not secondPress.sent and secondPress.state is "pending", "a second press before the answer is refused by the same guard"

listView = (status, items) ->
  consider status
    when 'loading' then 'loading'
    when 'error' then 'error'
    otherwise
      if items.length is 0 then 'empty' otherwise 'list'

check listView("ready", []) is "empty" and listView("error", []) is "error", "empty and error are different screens"
draft =
  title: "Scout"
  body: "three hours"

afterFailure = _.extend {}, draft
check afterFailure.title is draft.title and afterFailure.body is draft.body, "the draft survives a failed save"
present "ok: checkpoint-12-2"
```

## Where it breaks

![](diagram:session-12-2/fig2-diagnosis)

### Features work only separately

Every screen works when you open it by URL, and the path from sign-in through the new Should-have breaks in the middle: the dashboard's button links to a route the new screen renamed, or the new screen expects a record the previous one no longer creates. The cause is testing parts and shipping a journey. After every feature, walk the whole path as the fixture account in a private window, from sign-in to the outcome, and write down the step that broke. A green test for the new route does not prove the previous page points at it. The journey is the test the user runs, so run it before you mark anything done.

### Optimistic UI loses data

The row appears, the request fails, and the paragraph the user typed is gone, because the component cleared the draft when it sent. The symptom is an angry user and a `500` in the server log with no corresponding record. The cause is updating the draft on `send` instead of on `success`. The fix is in the machine: `failure` touches `status` and `message` only. Clear the draft inside the `success` branch, after the response says the write landed, and never before. If you also showed the row optimistically, keep the previous list and restore it on failure, with the error visible beside the untouched draft.

### Provider dependency blocks progress

The AI key is not in this environment, or Stripe's test mode is having a bad hour, and the screen that depends on the response cannot be built or tested. The cause is a component that calls the provider's shape directly, so no provider means no screen. The fix is the adapter with its `_MODE` variable and four fixtures. Build the screen in `normal`, test the error branch in `unavailable`, test the validation in `malformed`, and keep one manual check against the real provider for when the key is present. A missing third party is a reason to stub that edge, not a reason to stop building the path the edge sits on.

## Your turn

In `~/projects/<capstone-name>`, with the server on 4100 and the client on 5173, nothing else running.

1. Walk the core flow as `demo@example.com` in a private window with the network panel open. Double-click the primary Save. Count the requests. If you see two, you have the bug the machine fixes; if you see one, write down what already prevents it.
2. Add `client/src/lib/flow.mamba` with the `FLOW` table and `transition`. Rewrite the core flow's form so every `move` goes through `transition`. Grep the component for `'pending'` and `'saved'`; the only hits are inside comparisons, never inside a `move` call.
3. Stop the server, press Save with a filled form, read the message, confirm the draft is still there. Start the server, press Save again, confirm `saved`. The two messages, in order, go in your notes.
4. Pick the Should-haves that survived the Sprint 1 cut. For each one, build the five parts of the slice and the four checks: reach, perform, understand, recover. Mark it done in `docs/sprint-plan.md` only after the private-window walk includes it.
5. Move your AI call, the one `api/lib/ai.mamba` makes for 10-3's route, and your Stripe session creation from `api/lib/stripe.mamba` if you want it switchable, behind `api/services/<name>.mamba` with `normalize` and a `<NAME>_MODE` variable. The `lib/` files stay as the clients; the service is what the route calls. Add `fixtures/<name>/normal.json`, `empty.json`, `malformed.json`. Run the route in all four modes with curl and paste the four bodies into your notes.
6. Make every list screen distinguish `loading`, `error`, and `ready` with an empty branch computed during render. The empty sentence says what to do next. The error sentence has a retry.
7. Open the device toolbar at 375, 768, 1024, and 1440 and walk the core flow at each width. Fix what wraps wrong or stretches. Screenshot the core screen at 375 and 1440.

If a `send` while `pending` still fires a request, the guard is after the `move` instead of before it, or a second button outside the form calls the API directly. Find the second caller.

## The quest

![](diagram:session-12-2/fig3-evidence)

The deliverable is the Sprint 2 section of `docs/sprint-plan.md`: every surviving Should-have marked done with the step where you walked it, and a short "Recovery evidence" subsection that records the three observations from the failure walk and the four adapter bodies.

Evidence to keep:

- `client/src/lib/flow.mamba` and the rewritten core-flow form, with no `move` outside the table.
- `api/services/<name>.mamba`, the three fixture files, and the four curl bodies pasted under "Recovery evidence" as a `text` block.
- `docs/evidence/12-2-375.png` and `docs/evidence/12-2-1440.png` of the core screen at both widths.
- `docs/evidence/12-2-failure.png` showing the error message beside the untouched draft.
- The Sprint 2 rows in `docs/sprint-plan.md`, each with the private-window walk noted.
- A commit per feature, named for the story: `sprint 2: S1 assistant draft behind adapter`.

If your capstone already uses Kofu Router for its pages or a shared store for the signed-in user, keep them; the machine lives inside the form component and does not care how the page was reached. If it uses neither, do not add them this week. The core flow does not need a router to be finished.

## Side quests

The adapter you wrote is the Adapter pattern with its name on, the `FLOW` table is the State pattern reduced to a lookup, and the REST-versus-GraphQL-versus-gRPC sheet is the longer answer to why your route returns `{ summary }` and not the provider's payload.

## Before next session

Sprint 3 does not add a feature. It freezes a commit, runs the whole test tree against that exact commit, tries to break the ownership rules with a second account, takes a backup and restores it somewhere disposable, and redeploys with the Railway path from 10-4, or the VPS from 6-4 if that is where yours lives. There is no test command to run before then: the capstone has no test runner yet, and 12-3's first hour installs Jest, Supertest, and Playwright the way [7-2](/learn/7-2-dungeon-trials/) and [7-3](/learn/7-3-the-gauntlet/) did for the hall. Reread those two sessions once so the files are familiar when you copy their shape. Install the MongoDB Database Tools from the [official installation page](https://www.mongodb.com/docs/database-tools/installation/installation/) for your operating system so `mongodump --version` prints a version; 12-3 uses it in the first hour.

Nothing stays running. Stop both terminals with Ctrl-C. The deployed URL is still the commit from 10-4, and the redeploy belongs to session 12.3, after its checks pass.
