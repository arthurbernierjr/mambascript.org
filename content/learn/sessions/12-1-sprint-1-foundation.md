---
title: Sprint 1 — Foundation
subtitle: Reconcile the plan with the app that already runs
hook: "Your capstone already exists, already runs, and is already deployed. Sprint 1 is the day you stop guessing which Must-haves are finished and prove it, one slice at a time, against the plan you wrote in Unit 8."
read: 55
artifact: "A capstone foundation with one complete vertical slice and an architecture record"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
say:
  - "A Must-have is done when it works on the deployed URL, not when the route exists."
  - "A slice is form, route, validation, persistence, and the refresh that agrees."
  - "The fixture account is the one the demo will use, so seed it on purpose."
---

## The hook

At the start of the path, you opened a terminal for the first time. Today you open `~/projects/<capstone-name>`, and it is not empty. It has the research with its empathy map, the user stories, the sprint plan, and the product spec from Unit 8 in `docs/`, and a GitHub Projects board whose Sprint 1 column has never been emptied. It has the architecture record from 9-5. It has sign-in, a Stripe test checkout from 10-2, an AI feature from 10-3, Helmet and a rate limiter and validators from 10-1, no tests yet, because Unit 7 wrote its suite against the hall and Sprint 3 brings the same pattern here, and it has been live on a real URL since 10-4. The final unit does not start from scratch. It finishes.

That sentence hides the real problem. The app gained its working foundations in Unit 10 and stayed beside you through Unit 11, while the planning documents reach back to Unit 8, and the honest answer to "which Must-haves are done?" is a shrug. Some of them work on the deployed URL. Some work on your laptop and nowhere else. Some have a route and no screen. Some have a screen that saves and then forgets on refresh. Sprint 1 turns the shrug into a table, picks the Must-have that is furthest from done, and finishes it as one complete slice: a form, a route, validation, a saved record, and the refresh that shows it. By the end of the session the plan and the app agree, and you have written down, once, what demo day actually asks of you.

> *You already crossed the river. Sprint 1 is turning around and counting the stones you stepped on.*

## The idea

Unit 8 left you with four files in `docs/`: `research.md` with the interview logs for P0 through P3 and the combined empathy map, `user-stories.md`, `sprint-plan.md`, and `product-spec.md` at v1.1, revised before this session. The spec sorts your stories into Must, Should, Could, and Won't. The sprint plan slices them into four sprints mapped to the four build sessions of this unit, each with hours, capacity, and slack, and its Sprint 1 scope reads "models and seed, auth, one resource end to end, pages stubbed." Most of that happened in Units 9 and 10, which is why today is a reconciliation rather than a build. The plan was a prediction. Now the app is the fact. Sprint 1 is reconciliation: for every Must-have, you find out which of four states it is in, and you write that state down next to the story. Deployed and working. Working locally only. Partly built. Not started. Nothing else counts as a status. "Mostly done" is not one of the four, because a reviewer cannot click on "mostly."

The second idea is the vertical slice. A feature is complete when one user action travels the whole way: a form the user can reach, a route that receives it, validation that rejects the bad case, a record that lands in MongoDB, and a reload that shows the saved record. Five parts. If any one is missing, the slice is not finished, however good the other four look. The most common missing part is the last one. The form sends, the UI updates, you move on, and nobody refreshes the page. On refresh the record is gone, because the client updated its own state and the route returned 500 behind it.

The third idea is that a sprint is a list you can finish. Unit 8 taught capacity. This unit has four build sessions and a final demo session. Each build session is a sprint with the time budget you set in 8.3; it may take more than one sitting. A Must-have list that needs ten build sessions will not fit a four-session plan unless you cut scope or deliberately extend the plan. Sprint 1 is where you cut, and the rule for cutting is coherence: the kept pieces must belong to one path a person can walk from sign-in to the valuable outcome your empathy map named. A sign-in with no feature behind it plus a checkout with no product in front of it is two fragments, not an MVP.

Napkin version: open the spec, grade every Must-have into one of four states, pick the worst one, finish it as a five-part slice with a seeded account, and update the plan so it describes the app. Then write the demo-day contract.

![](diagram:session-12-1/fig1-model)

### The four states, and how to find them without lying

You grade a Must-have by using it, not by reading the code. Open the deployed URL in a private window with no session. Walk the story the way the user story is written: "As a signed-in member, I can create a listing and see it on my dashboard." If you can do that on the live URL, it is **deployed**. If the live URL fails and `localhost` succeeds, it is **local**. If a route exists but the screen does not, or the screen exists but the route 404s, it is **partial**. If nothing exists, it is **missing**.

The private window matters. Your normal browser has `capstoneToken` in `sessionStorage` from 10-1 and a cached bundle. A fresh window is the first-time user, and the first-time user is the one the demo video will show.

Write the result into `docs/sprint-plan.md` under a new heading. Copy this into the file and fill it in:

```markdown
## Sprint 1 — status on <date>, deployed commit <short sha>

| Story (Must) | State | Evidence | Missing part |
|---|---|---|---|
| | deployed / local / partial / missing | what you clicked and what happened | form / route / validation / persistence / refresh |
```

A filled row looks like this:

```markdown
| M1 Sign in with email and password | deployed | logged in as demo@example.com on https://app.example.org, /api/me returned my id | none |
| M2 Create an entry and see it after reload | partial | POST /api/entries returns 201 locally; dashboard shows it until refresh, then empty | refresh |
| M3 Upgrade with test checkout | local | Stripe test card works on localhost; deployed webhook returns 400 with a mismatched signing secret | payment confirmation |
```

The last column is the one that makes the table useful. "Partial" tells you nothing. "Partial, missing refresh" tells you where the bug is: the client is painting its own state and the server is not returning what it saved.

### What a slice has to prove

Walk the five parts for one story and keep a finger on each.

The **form** is a controlled component in `client/src`, the shape you built in 4-11. It holds a draft, it has a button, and it calls a function in the parent when it has a trimmed, non-empty value. The **route** is an Express handler mounted under `/api`, behind the bearer-token middleware from 4-9 and 10-1, in `api/`. **Validation** runs on the server with the `express-validator` chains from 10-1, and it answers 400 with `{ "error": "..." }`, the body shape every route has used since 4-12. **Persistence** is a Mongoose `create` or `save` on a model that has an `owner` field set from `req.userId`, never from the body. The **refresh** is `GET /api/<resource>` filtered by `owner`, called from Kofu’s `komponentDidMount`, so a reload paints what the database holds and not what the client remembers.

The failure path is the sixth thing, and it is part of the slice. If the save fails, the draft stays in the field and the error is visible. If validation rejects the input, nothing is written. If the user is signed out, the route answers 401 before it touches the database. You built each of these once in Unit 4 and again in Unit 10. Today you check that your capstone's most important story has all of them, on the deployed URL, not on a diagram.

### Folders, ports, and the two halves

For this unit, `api/` is the Express half and `client/` is the webpack Kofu half of `~/projects/<capstone-name>`, the layout 10-1 scaffolded and the one `railway.json` from 10-4 builds. If your capstone keeps the API at the repository root, adjust command paths, relative imports and the build scripts to match your layout. The API listens on port 4100, the port it has used since 10-1. The webpack dev server is 5173. The hall-api on 4100 is a different project, and only one server runs at a time: stop anything else with Ctrl-C in its terminal before you start the capstone.

Secrets live in `api/.env`, read by `node --require mambascript/register --env-file=.env server.mamba`, the way 4-6 taught, or through `dotenv` if you took the library option in 10-1. Either way, the names in `.env` are the names the deploy needs, and the deploy has no way to read your laptop. That is why this sprint brings `api/.env.example`, the file 10-1 started with four names, up to date: the same keys as `.env`, empty values, so the README can say "copy this and fill it in" and mean it.

### The fixture account is a product decision

Every demo, every test, and every screenshot in this unit uses one account you create on purpose. Pick `demo@example.com` with a password you write in the README's development section, because this account never exists in a real user's hands. Seed it with a script, not by hand, so a fresh database on a fresh machine gets the same account and the same three or four records. `scripts/seed.mamba` connects with the same `MONGODB_URI` the server uses, deletes the fixture account's records, and re-creates them. The allowlist below limits the script to `demo@example.com` and `other@example.com`. Keep the demo deployment and database isolated from real users, and set `SEED_DEMO_ALLOWED=true` only for those fixtures. The known password is public demo data, not a password to reuse elsewhere. Re-running it is how you reset before a recording.

### The demo-day contract, written once

Demo day in this path is a solo event, and here is what it asks of you, so every later sprint is aimed at the same target. In 12-5 you deliver four things: a recorded five-minute demo of the deployed URL using the fixture account; a written Q&A, five questions a reviewer would ask, answered from your implementation; a self-scored 100-point rubric; and a handoff packet in `docs/demo-day.md` another developer could operate from. The pitch deck or the stakeholder brief from 11-4, whichever road you took in Unit 11, and the financial narrative sit next to those, updated to the product you actually shipped. Nothing on that list requires an audience in a room. All of it requires the app to work on the live URL.

## The demonstration

Carried over from Unit 10, and assumed by every command in this unit: the capstone is `~/projects/<capstone-name>` with `api/` and `client/` side by side. `api/app.mamba` exports `{ app }`, and `api/server.mamba` connects to Mongo and listens, printing `listening on 4100`. Use named `grab` imports for these modules — `{ User }` from `api/models/user.mamba`, `{ requireUser }` from `api/middleware/require-user.mamba`, `{ validateRequest }` from `api/middleware/validate.mamba`, `{ router }` from each file in `api/routes/`. `requireUser` sets `req.userId`, one name, set in one place. On the client, `client/src/api.mamba` exports `apiBase`, chosen by the explicit development-port check: port 5173 calls localhost:4100; other deployments use an empty base and therefore the same origin. The same file keeps the token in `sessionStorage` under the key `capstoneToken`, the capstone's version of 4-12's `slateToken`, behind `getToken`, `setToken`, and `clearToken`. `api/.env` holds the names 10-4 deployed: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `PAGE_ORIGIN`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID`, `ANTHROPIC_API_KEY`, `AI_MODEL`, `AI_DAILY_TOKEN_BUDGET`, `AI_ENABLED`, and `NODE_ENV`. The fixture account is `demo@example.com`. Where your capstone uses a different name, the sprints still use the Unit 10 name, and you translate.

One worked example, on a capstone whose Must-have M2 is "a signed-in member creates an entry and sees it after reload." Your resource has a different name. The shape of the work is the same.

Start in the repository and look at what is actually there before touching anything.

```bash
cd ~/projects/<capstone-name>
git status --short
git log --oneline -5
ls docs
```

```text
 M client/src/App.mamba
a41c9e2 deploy: production webhook url
7d02f1b ai: timeout fallback
...
ai-feature.md           funding-route.md         pitch-deck.md    runway.mamba          threat-model.md
board-sprint-1.png      fundraising-research.md  pitch-deck.pdf   security-audit.md  user-stories.md
cap-table.md            payments.md              product-spec.md  sprint-plan.md
financial-narrative.md  pitch                    research.md      system-design.md
```

That listing is the Noble Houses set from Unit 11. You see one of two sets, and `docs/funding-route.md` says which: on the Village road, `cap-table.md`, `pitch-deck.md`, and `pitch-deck.pdf` read `ownership.md`, `stakeholder-brief.md`, and `stakeholder-brief.pdf`, and `operating-budget.md` sits beside them. `funding-route.md`, `financial-narrative.md`, `runway.mamba`, and the `pitch/` folder are in both.

A modified file you do not remember is the first finding. Read the diff and identify the author before changing the file. Preserve work you’re unsure about. Sprint 1 starts from a clean tree, because the deployed commit is the thing you are grading against, and a dirty tree is a tree nobody deployed.

This worked example assumes an existing entries feature and a fixture account. If either is missing, record that gap first, then build the model, routes and seed below before attempting the requests. Open a private window and grade. For M2 on the live URL: sign in as `demo@example.com`, create an entry, watch it appear, press reload. It is gone. Now the same on `localhost`. Stop any other server with Ctrl-C, then:

```bash
cd ~/projects/<capstone-name>/api
node --require mambascript/register --env-file=.env server.mamba
```

```text
listening on 4100
```

In a second terminal, the route by hand, with a token from the login route.

```bash
TOKEN=$(curl -s -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"demo-pass-1"}' \
  http://localhost:4100/api/login | node -p 'JSON.parse(require("fs").readFileSync(0)).token')
curl -s -i -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"First entry","body":"It works on my machine"}' \
  http://localhost:4100/api/entries
```

```text
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"_id":"6726...","title":"First entry","body":"It works on my machine","owner":"6701..."}
```

Then the read-back that the refresh depends on:

```bash
curl -s -H "Authorization: Bearer $TOKEN" http://localhost:4100/api/entries
```

```text
[]
```

There it is. The create works and the list is empty. That is a partial slice with the persistence or refresh part missing, and the grade in the table is `partial`. Open the router. The `GET` handler filters by `owner: req.user`, and the `POST` handler saved `owner: req.userId`. Two names for the same claim. `requireUser` has set `req.userId` since 4-9, and nothing on this path has ever set `req.user`, so the filter carries `undefined` and matches no saved entry. Pick the name the middleware sets, `req.userId`, and use it in both handlers. While the file is open, make it the shape 10-1 taught: a chain per field, `validateRequest` in front of the handler, and `matchedData` instead of `req.body`.

```mamba
grab express from "express"
grab {body, matchedData} from "express-validator"
grab {Entry} from "../models/entry"
grab {requireUser} from "../middleware/require-user"
grab {validateRequest} from "../middleware/validate"
router = express.Router()
entryRules = [body("title").isString().trim().isLength({
  min: 1
  max: 120

}).withMessage("title is 1 to 120 characters"), body("body").isString().trim().isLength({
  max: 5000

}).withMessage "body is at most 5000 characters"]
router.get "/", requireUser, (req, res) ->
  entries = waitForIt Entry.find({
    owner: req.userId
  }).sort {
    createdAt: -1
  }
  res.json entries

router.post "/", requireUser, entryRules, validateRequest, (req, res) ->
  {title, body} = matchedData req
  entry = waitForIt Entry.create {
    title
    body
    owner: req.userId
  }
  res.status(201).json entry

share {router}
```

MambaScript compiles these `grab` and `share` statements to CommonJS for the capstone. `api/models/entry.mamba` follows `user.mamba`: a schema with `title`, `body`, an `owner` of type `ObjectId` with `ref: 'User'`, timestamps, and `share {Entry}`. In `api/app.mamba` the router mounts beside the others: `grab entries from './routes/entries'` at the top and `app.use '/api/entries', entries.router` under `app.use '/api', auth.router`. Restart, run the two curls again, and the second one returns an array that includes the entry you just created. Now the browser: reload the dashboard and the entry is there. The refresh agrees. The slice is complete, and the table row changes from `partial` to `local`.

It becomes `deployed` only after the fix is live, and that is 12-3's job, not today's. Today you commit it and note it. The seed script comes next, because the fix is useless without an account to demonstrate it with.

```mamba
grab mongoose from "mongoose"
grab bcrypt from "bcrypt"
grab {User} from "../models/user"
grab {Entry} from "../models/entry"
main = ->
  unless process.env.SEED_DEMO_ALLOWED is 'true'
    panic 'set SEED_DEMO_ALLOWED only for an isolated demo database'
  email = process.argv[2] or "demo@example.com"
  unless email in ['demo@example.com', 'other@example.com']
    panic 'only the two fictional fixture accounts may be seeded'
  waitForIt mongoose.connect process.env.MONGODB_URI
  existing = waitForIt User.findOne {
    email: email
  }
  if existing
    waitForIt Entry.deleteMany {
      owner: existing._id
    }
  passwordHash = waitForIt bcrypt.hash "demo-pass-1", 12
  user = waitForIt User.findOneAndUpdate {
    email: email
  }, {
    name: "Demo"
    email: email
    passwordHash: passwordHash
  }, {
    new: yes
    upsert: yes
  }
  waitForIt Entry.create [{
    title: "Scout the ridge"
    body: "Three hours, clear sky."
    owner: user._id
  }, {
    title: "Copy the map"
    body: "The west edge is torn."
    owner: user._id
  }, {
    title: "Relieve Ivo"
    body: "He has been on the wall since dawn."
    owner: user._id
  }]
  present "seeded #{email} with 3 entries"
  waitForIt mongoose.disconnect()

run = ->
  attempt
    waitForIt main()
  onFail err
    complain 'Could not seed the demo database. Check the fixture flag, account and connection.'
    process.exit 1

run()
```

The order matters. The entries are deleted by the id the account already has, before anything touches the account, because a seed that deletes the user first and creates a new one gets a new `_id`, and the old entries are left behind under an id nothing can find. The upsert keeps the same `_id` across runs and only refreshes the hash, which is also why the token you fetched before a reseed still works. `name` is there because 10-1's schema requires it, and the optional email argument is what 12-3 uses to seed a second account. The script reads `MONGODB_URI` directly and requires the explicit demo-seeding flag. Put both in ignored runtime configuration after verifying the database is the isolated demo instance. A production app with real users does not receive that flag.

```bash
cd ~/projects/<capstone-name>/api
SEED_DEMO_ALLOWED=true node --require mambascript/register --env-file=.env scripts/seed.mamba
```

```text
seeded demo@example.com with 3 entries
```

Set `SEED_DEMO_ALLOWED=true` in the isolated development or demo environment before invoking the script. Add `"seed": "node --require mambascript/register --env-file=.env scripts/seed.mamba"` to the `scripts` in `api/package.json` so the README can say `npm run seed`. Then the example env file:

```dotenv
# api/.env.example: copy to api/.env and fill in every value
PORT=4100
MONGODB_URI=
JWT_SECRET=
PAGE_ORIGIN=http://localhost:5173
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID=
ANTHROPIC_API_KEY=
AI_MODEL=
AI_DAILY_TOKEN_BUDGET=50000
AI_ENABLED=true
NODE_ENV=development
```

Only the keys your server actually reads. Grep for `process.env.` in `api/` and make the list match. A key the README promises and the code never reads is a lie that costs a reviewer twenty minutes.

Here is a small model you can run here. It grades a status table the way the session does and checks a slice the way the demonstration did. It proves that the grading rules are mechanical and that a save without a refresh is not a finished slice. It does not open your repository, hit your deploy, or know your stories, so the real table is still yours to fill.

```mamba run=checkpoint-12-1
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic message
  present "PASS:", message

STATES = ["deployed", "local", "partial", "missing"]

grade = (row) ->
  if row.live
    return "deployed"
  if row.localOk
    return "local"
  if row.route or row.screen
    return "partial"
  "missing"

stories = [{
  id: "M1"
  title: "sign in"
  live: yes
  localOk: yes
  route: yes
  screen: yes

}, {
  id: "M2"
  title: "create entry, see after reload"
  live: no
  localOk: no
  route: yes
  screen: yes

}, {
  id: "M3"
  title: "upgrade with test checkout"
  live: no
  localOk: yes
  route: yes
  screen: yes

}, {
  id: "M4"
  title: "export ledger"
  live: no
  localOk: no
  route: no
  screen: no

}]

graded = _.map stories, (s) ->
  id: s.id
  state: grade s

check graded.every((g) -> STATES.indexOf(g.state) isnt -1), "every story lands in one of four states"
check graded[0].state is "deployed" and graded[3].state is "missing", "live wins over local, nothing built is missing"
order =
  missing: 0
  partial: 1
  local: 2
  deployed: 3

worst = _.min graded, (item) -> order[item.state]
check worst.id is "M4", "the sprint starts with the Must-have furthest from done"
slice =
  form: yes
  route: yes
  validation: yes
  persistence: yes
  refresh: no

incomplete = _.filter Object.keys(slice), (key) -> not slice[key]
check incomplete.length is 1 and incomplete[0] is "refresh", "A visual save is not yet a complete slice"
fixed = _.extend {}, slice, {
  refresh: yes

}
check Object.keys(fixed).every((key) -> fixed[key]), "a slice with the refresh is complete"
owners =
  post: "userId"
  get: "userId"

check owners.post is owners.get, "the create and the list read the same claim"
present "ok: checkpoint-12-1"
```

## Where it breaks

![](diagram:session-12-1/fig2-diagnosis)

### Skeleton mistaken for progress

The repository has `controllers/`, `services/`, `hooks/`, and `context/`, and the status table has four rows of `partial`. Folders feel like work because they took an afternoon. They are a filing system, and a filing system does not answer a user story. The cause is building horizontally: a route for every resource, then a model for every resource, then a screen for every resource, with no story finished at any point. The fix is vertical. Pick one Must-have and carry it through all five parts before you touch a second one. The ugliest complete slice outranks the cleanest set of stubs, because the slice is what the demo shows and the stubs are what the demo cannot.

### Too many must-haves

The spec has nine Musts and three sprints left. You grade honestly and five rows say `partial`. The cause is that Unit 8's MoSCoW was written before you knew how long anything takes, and it was never revised. The fix is a cut, made on paper, today. Keep the Musts that belong to the one path from sign-in to the outcome in your empathy map. Move the rest to Should and write the reason in the sprint plan. Coherent is the test: if a kept Must cannot be reached from another kept Must by a user clicking, one of them is a fragment and should move. A fragment finished is less valuable than a path finished.

### Architecture copied without need

The 9-5 record has a queue, a cache, and a second service, and you cannot say what fails if each one is deleted. The cause is a diagram admired in a side quest and reproduced without a pressure to relieve. The fix is a sentence per box: what it is for, what breaks without it, what it costs to run. A box without a sentence comes out of the record and out of the code before the sprint ends. The architecture record is supposed to explain the app that exists. It is not a wish list, and demo day will ask you to defend every box on it.

## Your turn

Work in `~/projects/<capstone-name>`. Stop any other server first.

1. Clean the tree. Run `git status --short`. If anything prints, inspect the diff and preserve any work you don’t recognize. Commit only changes that belong in this sprint. `git log --oneline -1` is your current commit; write the short sha at the top of the status table.
2. Grade every Must-have in a private window on the live URL, then on `localhost`. Add the Sprint 1 status table to `docs/sprint-plan.md` with one row per Must. Every row has one of the four states and, if not `deployed`, the missing part by name.
3. Cut. If more than three rows are `partial` or `missing`, move Musts to Should until one coherent path remains. Record each move in the sprint plan with one sentence of reason, and move the matching cards on the GitHub Projects board from 8-2: `deployed` rows go to Done, the row you are about to finish goes to In Progress, everything else waits in Backlog or Sprint 1.
4. Pick the row furthest from done and finish its slice. Run the two curls from the demonstration against your own route, with your own resource name. The read-back after the create must list the record. In the browser, create one and reload. It must still be there.
5. Write `api/scripts/seed.mamba` for `demo@example.com` and at least three records. Add `npm run seed`. Run it twice. The second run prints the same line and the database does not grow.
6. Commit `api/.env.example` with every key your server reads and nothing it does not. Confirm `.env` is in `.gitignore` with `git check-ignore api/.env`, which prints the path if it is ignored and nothing if it is not.
7. Open your 9-5 architecture record. For every box, add one sentence of what it is for. Delete boxes that get no sentence.

If a `GET` after a `POST` comes back empty, you are in the demonstration's bug. Compare the owner fields in both handlers with the claim set by `requireUser`. Check the response and the saved record using fictional test data.

## The quest

![](diagram:session-12-1/fig3-evidence)

The deliverable is the Sprint 1 section of `docs/sprint-plan.md`, with the status table filled from the live URL and the sprint's one finished slice recorded under it. Under the table, write the demo-day contract in your own words: the four things 12-5 collects and the URL and account the demo will use.

Evidence to keep in the repository:

- `docs/sprint-plan.md` with the Sprint 1 status table, the commit sha it was graded against, and every cut explained.
- The two curl commands and their responses for the finished slice, with the bearer token replaced by `$TOKEN` and only fictional data visible.
- A screenshot named `docs/evidence/12-1-refresh.png` of the dashboard after a reload, showing the record you created.
- `api/scripts/seed.mamba`, `npm run seed` in `api/package.json`, and `api/.env.example`.
- The updated architecture record with one sentence per box.
- One commit with a message that names the story: `sprint 1: finish M2 create-and-reload slice`.

## Side quests

SOLID is the vocabulary for the "what breaks if I delete this" question you just asked of every box, and the system-design primer is where the client, server, and persistence boundaries you reconciled today were first drawn.

## Before next session

Sprint 2 builds the Should-haves that survived the cut, and it gives the core flow an explicit state machine so a double click, a failed save, and an empty list each do one predictable thing. Before then, finish the rows that were `local` and not `deployed` if the fix is small, and leave the deploy itself for 12-3. Read [The Second Circle](/learn/4-11-the-second-circle/) once more with your form open; next session the `status` string from 4-11 grows into the thing that decides what the button does.

Nothing stays running between sessions. Stop the server with Ctrl-C. Your deployed URL stays up on its own, which is the point of having one.
