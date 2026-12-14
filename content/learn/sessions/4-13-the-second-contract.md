---
title: The Second Contract
subtitle: Another CRUD app with the same JWT auth
hook: "You have built this shape once, with the notes open. Today you build it again, a spellbook instead of a todo list, and the notes stay closed until something actually breaks."
read: 50
artifact: "A second authenticated CRUD app, a spellbook, built from the same contract without copying the todo files"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /ecosystem/kofujs/
say:
  - "Same contract, new noun. If you can only build a todo, you memorized a todo."
  - "Copying the files and renaming strings hides whether you understand the boundary."
  - "When it breaks, open the docs for the layer that broke, not the whole stack."
---

## The hook

You have built this shape once, with the notes open. A screen, a token, a JSON API, an owner on every row. Today the noun changes and the notes stay closed until something actually breaks. The noun is a spell. It has a name, a school, and a level. It does not have a title, and it does not have a done flag. If the only app you can build is a todo, you memorized a todo. Same contract, new noun.

Copying the files and renaming strings hides whether you understand the boundary. A folder produced by search-and-replace still has the holes of the folder you copied, including the early-saved state from the slate if you never fixed it, and it is missing every field you did not remember to add. The spellbook is a second project. New directory, new `package.json`, new model, new routes, new components, typed while the slate repository is closed. When something breaks, you open the document for the layer that broke. You do not open the whole stack, and you do not open the slate repository to transplant a file.

By the end you can draw a spell request on paper before you touch either project: method, path, header, body, success status, and the query that keeps one account's spells off another account's list. A spell without a school is rejected. A request to a todo path on this process does not hit a todo route, because this process does not have one. Each app only lists its own user's records.

> *A second door, cut to the same measure, proves the measure. A copied door proves the copy.*

## The idea

Draw the login screen, the list and the three fields of a new spell. Give login to the parent and the drafts and array to Spellbook. Give each SpellRow its own private note. Reverse the order and the notes should follow their records. The minimal state includes a direction for sorting. There is no need to keep a second sorted copy in state. If you still see a done flag in the drawing, you are holding the previous noun.

The model page is [Mongoose models](https://mongoosejs.com/docs/models.html). A model is the object you call to talk to one collection. `Spell` talks to spells. It is not `Todo` with a different variable name. The schema is the whole noun.

```mamba
grab mongoose from "mongoose"
schools = ["abjuration", "conjuration", "divination", "enchantment", "evocation", "illusion", "necromancy", "transmutation"]
spellSchema = make mongoose.Schema {
  name: {
    type: String
    required: yes
    trim: yes
  }
  school: {
    type: String
    required: yes
    enum: schools
  }
  level: {
    type: Number
    required: yes
    min: 0
    max: 9
  }
  owner: {
    type: mongoose.Schema.Types.ObjectId
    ref: "User"
    required: yes
    index: yes
  }
}, {
  timestamps: yes
}
Spell = mongoose.model "Spell", spellSchema
share {Spell, schools}
```

`enum` means a school outside that list never reaches the collection. `min` and `max` mean a level of 10 never reaches it either. `owner` is required because a spell without an account is a spell you cannot authorize. The unique email still lives on the user schema, in this project, written again. You are allowed to remember that email is unique and that the password is stored as `passwordHash`. You are not allowed to paste the user file. Typing the ten lines is how you find out whether you remember which field is unique.

[The routing guide](https://expressjs.com/en/guide/routing.html) is the contract's skeleton, and it does not mention spells. You do. The routes this process mounts are:

- `POST /api/register` creates a user and returns 201, or 409 when the email is taken.
- `POST /api/login` compares the password and returns a token, or 401.
- `GET /api/spells` returns the array of spells whose `owner` is the token's `sub`.
- `POST /api/spells` validates name, school, and level, creates the document with `owner` set from the token, and returns 201 with the document.
- `PATCH /api/spells/:id` updates fields you allow, only when `_id` and `owner` both match, and returns the new document or 404.
- `DELETE /api/spells/:id` deletes under the same pair of conditions and returns 204, or 404.

`GET /api/todos` is not on this list. If that path answers with a todo array, you are still running the slate, or you mounted the slate's router inside the spellbook. The evidence is a different shape and a process that does not know the old noun. Use a different port, `4000`, so a slate you forgot to stop cannot answer on `3000` and convince you the new client works. Point the spellbook's `fetch` base at `4000`. A client that still says `localhost:3000` is a renamed client, whatever the button text says.

The header is the same sentence as the slate, and the server still verifies it. `Authorization: Bearer` plus the token. The middleware reads `sub` into `req.userId`. Create assigns `owner` from that id and ignores any owner in the body. List filters on it. Update and delete filter on `_id` together with it. Show saved only after a 2xx. Keep the three drafts if the request fails. The token stays out of the URL and out of the console. None of those sentences is a new idea. The session is whether you can implement them without a file open beside you.

What you may not soften: the password still goes through bcrypt with the cost factor you already chose. A shorter password rule, or a password stored in clear so the demo is easier to reset, is the failure mode the authentication sheet is about. The second app is where that shortcut feels harmless, because you have done the careful version once and you are tired. The careful version is the contract. Eight characters was the floor on the slate. Keep a floor. Keep the hash. If login accepts the password you typed and the database shows that same password, this project failed even if the list renders.

A paper contract, written before the editor, fits on one page.

- Noun: name, school, level, owner.
- Identity: register and login, hash, token, `sub`.
- Header: `Authorization: Bearer`.
- Collection routes under `/api/spells`, each with its method and its success status.
- Owner in every query. Owner never taken from the client.
- Saved only after `response.ok`. Drafts kept otherwise.
- This process has no todo route. This client has no todo component.

Tape that page to the side of the screen. Implement from it. When a test disagrees with the page, the test wins and you fix the page too, so the page stays true. The page is how the evidence named Closed notes is met: you can draw the request before you open the slate repository.

![](diagram:session-4-13/fig1-model)

### A create path that only accepts a spell

The handler is short because the schema is doing real work. You still check the types before you call `create`, so a wrong JSON shape becomes a 400 you wrote, with a message you recognize, rather than a validation error you have to decode under pressure.

```mamba
grab {Spell, schools} from "./spell"

createSpell = (req, res) ->
  body = req.body or {}
  name = if typeof body.name is "string" then body.name.trim() otherwise ""
  school = if typeof body.school is "string" then body.school otherwise ""
  level = body.level
  if name is ""
    return res.status(400).json {
      error: "name required"
    }
  if schools.indexOf(school) is -1
    return res.status(400).json {
      error: "unknown school"
    }
  if not Number.isInteger(level) or level < 0 or level > 9
    return res.status(400).json {
      error: "level must be an integer from 0 to 9"
    }
  spell = waitForIt Spell.create {
    name: name
    school: school
    level: level
    owner: req.userId
  }
  res.status(201).json spell
```

Send `{ "name": "Mage Armor", "school": "abjuration", "level": 1 }` and expect 201. Send `{ "name": "Mage Armor", "level": 1 }` and expect 400. Send `{ "title": "Oil the hinges", "done": false }` and expect 400, because `name` and `school` are missing and `level` is not a number. That third body is the renamed-todo test. A handler that reads `req.body.title` and stores a spell-shaped document with an empty name will fail it. A handler that was copied and still inserts into the todos collection will fail it in a worse way: the request "succeeds" and the spellbook's list, which reads the spells collection, stays empty. Success against the wrong collection is the bug a rename produces when you only look at the status line.

Mount the handler on a router that does not know any other noun.

```mamba
grab 'dotenv/config'
grab express from "express"
spells = express.Router()
spells.use requireUser
spells.get "/", listSpells
spells.post "/", createSpell
spells.patch "/:id", updateSpell
spells.delete "/:id", deleteSpell
app.use "/api/spells", spells
```

`requireUser` on the router means you cannot forget it on one of the four lines. Login and register stay on `app`, above this mount, because they are how you get a token. A `GET /api/spells` without a token is 401. A `GET /api/todos` falls through to a JSON 404, which you should mount at the end on purpose so a stray client sees `{ "error": "not found" }` and not an HTML stack.

### The audience, so a token has a home

`jwt.sign` and `jwt.verify` accept an `audience` option. The readme for `jsonwebtoken` documents it next to `expiresIn`. Sign the spellbook token with `audience: 'spellbook'`. Verify with the same audience. A token whose audience is `slate`, or a token that has no audience because the slate signed it that way, fails `verify` on this process.

```mamba
signSpellbookToken = (userId :: String, secret :: String) ->
  jwt.sign {
    sub: userId
  }, secret, {
    expiresIn: "2h"
    audience: "spellbook"
  }

readSpellbookToken = (token :: String, secret :: String) ->
  jwt.verify token, secret, {
    audience: "spellbook"
  }
```

Here is the bug the diagnosis names. Both projects read `JWT_SECRET` from the environment. In a hurry you export one secret and launch both servers from the same shell. `verify` checks the signature and the expiry. If you never set an audience, a token minted by the slate verifies on the spellbook, and a token minted by the spellbook verifies on the slate. The `sub` is a user id. If the two apps share a database and a users collection, that id is the same person, and logging into the spellbook has just authorized the todo API. If the databases are separate, the id might not exist on the other side, or it might collide with a different person who received the same ObjectId by chance in a tiny database you reset a lot. You will not notice. The request returns 200 and a list. The list might even be empty, which looks like privacy and is only an empty query.

Give each project a separate random signing secret. Configure the spellbook to require its audience. A slate token should receive 401, but a different secret alone could explain that result. To isolate the audience check, test a token signed with the spellbook’s own test key and an incorrect audience. Verify that it also receives 401.

The owner filter is still required after the audience check. Audience answers “Which application is this token intended for?” Owner answers "which rows may this `sub` see." A spellbook token for Sera must not list Bran's spells. Audience does not do that. `find({ owner: req.userId })` does. Both lines stay.

### The screen, built from the picture

The browser gives you strings even when a control looks numeric. Before converting level, require a single digit. In particular, the empty string would otherwise become zero, which is a perfectly good level for a cantrip. The school field accepts a name and lets the API enforce its enum. Try an invented school and watch what happens to all three drafts.

```mamba
# file: src/Spellbook.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, form, input, p, button, ul, li, span, komponent} from '@codecomeup/kofu/view'

blueprint SpellRow inheritsFrom Komponent
  state: -> {note: ''}
  edit: (event) => @setState note: event.target.value
  present: ->
    {name, school, level} = @props.spell
    li =>
      span "#{name} · #{school} · level #{level}"
      input {'aria-label': "Note for #{name}", value: @state.note, oninput: @edit}

blueprint Spellbook inheritsFrom Komponent
  state: ->
    {spells: [], name: '', school: 'abjuration', level: '1', notice: '', busy: yes, reverse: no}

  komponentDidMount: ->
    @controller = make AbortController()
    @send 'GET'

  komponentWillUnmount: -> @controller.abort()

  send: (method, data) =>
    {signal} = @controller
    @setState {busy: yes, notice: ''}
    attempt
      headers = {Authorization: "Bearer #{@props.token}", 'Content-Type': 'application/json'}
      body = JSON.stringify data
      response = waitForIt fetch @props.apiBase + '/api/spells', {method, body, headers, signal}
      if response.status is 401
        return @props.logout()
      unless response.ok
        panic make Error 'Rejected'
      result = waitForIt response.json()
      unless signal.aborted
        if method is 'GET'
          @setState spells: result
        otherwise
          @setState {spells: @state.spells.concat([result]), name: '', notice: 'saved'}
    onFail error
      unless signal.aborted
        @setState notice: if method is 'GET' then 'Reload the spellbook' otherwise 'not saved'
    regardless
      unless signal.aborted
        @setState busy: no

  save: (event) =>
    event.preventDefault()
    if @state.busy
      return
    name = @state.name.trim()
    school = @state.school.trim()
    unless name and school and /^[0-9]$/.test(@state.level)
      return @setState notice: 'Enter a name, school and level from 0 to 9'
    @send 'POST', {name, school, level: Number(@state.level)}

  field: (key, title) =>
    change = (event) => @setState {[key]: event.target.value}
    input {'aria-label': title, value: @state[key], oninput: change, disabled: @state.busy}

  sort: => @setState reverse: not @state.reverse
  present: ->
    compare = (a, b) -> a.name.localeCompare b.name
    rows = @state.spells.slice().sort compare
    if @state.reverse
      rows.reverse()
    main =>
      button {onclick: @props.logout}, 'Log out'
      form {onsubmit: @save}, =>
        @field 'name', 'Spell name'
        @field 'school', 'School'
        @field 'level', 'Level'
        button {disabled: @state.busy}, 'Inscribe'
      p {role: 'status'}, @state.notice
      button {onclick: @sort}, 'Reverse order'
      ul ->
        komponent SpellRow, {key: spell._id, spell} forEvery spell in rows

share Spellbook
```

Keep the account boundary from the slate. In the new App module, import Spellbook in place of the board, set the development base to `http://localhost:4000` and use a distinct session key such as `spellbookToken`. In the signed-in branch return `komponent Spellbook, {token, apiBase: base, logout: @logout}`. Keep the request helper and the register and login paths. This gives the list a fresh lifetime when the account changes.

The form converts its draft only at the point where the request is created. The list receives a new document only after the status check and JSON decoding. Its notes belong to keyed children and last until the list leaves the page. Make two spells with different names, give the first a note and reverse their order twice. If the note moves to the other spell, inspect the key before changing your sorting code.

The browser does not need the database schema. It knows the three input fields, the status codes, and the shape of a returned record. That separation is what lets you keep this Kofu screen when another language handles the same HTTP contract.

## The demonstration

Stop the slate first, in both terminals: Ctrl-C on the API and Ctrl-C on its webpack dev server, so nothing answers on 3000 and the spellbook's own webpack prints 5173 again. Then close the slate. Keep your paper contract beside the editor. Create `~/projects/spellbook-api` and `~/projects/spellbook-client` as new directories. `npm init -y` and run `npm install mambascript express dotenv mongoose bcryptjs jsonwebtoken cors` in the API and load configuration with `grab 'dotenv/config'`. Use `grab bcrypt from 'bcryptjs'` for the same hash/compare interface. Create the client with the explicit webpack/Kofu files from [the primer](/learn/4-10-the-illusionist-s-primer/). You are allowed to remember those commands. You are not allowed to `cp -R` the slate and then run a rename.

Write the schema from the block above. Write register and login again, with `audience: 'spellbook'` on `sign` and on `verify`. Write the four spell routes on a router mounted at `/api/spells`. Write a final 404 that returns JSON. Listen on port `4000`. Mount `cors({ origin })` with the origin read from `PAGE_ORIGIN`, the way the slate did; that origin is `http://localhost:5173`, which is what webpack prints once the slate's dev server is stopped. Write the API's `.env` the same way too: `MONGODB_URI=mongodb://127.0.0.1:27017/spellbook`, `JWT_SECRET`, and `PAGE_ORIGIN=http://localhost:5173`, started with `npx mamba server.mamba`. The database name is `spellbook`, not `slate`, so a careless find cannot show you the slate's todos and look like success. A `MONGODB_URI` still exported in the shell wins over the file, so `unset MONGODB_URI` first.

In the client, hard-code the API base as `http://localhost:4000`. Build login, the list, and the form. The list mounts with a token and requests `/api/spells`. The form is the one in the idea section, or yours, as long as the body has `name`, `school`, and `level`, and the saved notice waits for `response.ok`.

Then run the four checks that tell a rebuild from a copy.

First, the shape. `POST /api/spells` with no school returns 400 and the collection is unchanged. `POST` with Mage Armor, abjuration, level 1 returns 201. The document in MongoDB has those three fields and an `owner`. It does not have `title`.

Second, the other noun. `GET http://localhost:4000/api/todos` with a valid spellbook token returns 404. If it returns an array, a todo router is mounted or the client is pointed at the wrong port.

Third, the other account. Register Sera and Bran. Inscribe a spell as Sera. Log in as Bran. The list is empty. Call `DELETE` on Sera's spell id with Bran's token. Expect 404. Sera's list still shows the spell after she logs in again.

Fourth, the audience, if the slate is still around to mint a token. Present a slate token to `GET /api/spells`. Expect 401 from `verify`. If you get 200, the audience option is missing on one side or both, and you are living in the shared-token bug. Fix the spellbook first. Note whether the slate still accepts a spellbook token. That note is the diagnosis, written down while the fact is in front of you.

The checkpoint is a model of the shape test, the audience test, and the owner test. It does not connect to MongoDB. Your two terminals do.

```mamba run=checkpoint-4-13
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message
schools = ["abjuration", "conjuration", "divination", "enchantment", "evocation", "illusion", "necromancy", "transmutation"]

validateSpell = (body) ->
  if not body or typeof body.name isnt "string" or body.name.trim() is ""
    return 400
  if typeof body.school isnt "string" or schools.indexOf(body.school) is -1
    return 400
  if not Number.isInteger(body.level) or body.level < 0 or body.level > 9
    return 400
  201
check validateSpell({
  name: "Mage Armor"
  school: "abjuration"
  level: 1
}) is 201, "a spell with name, school, and level is accepted"
check validateSpell({
  name: "Mage Armor"
  level: 1
}) is 400, "a spell without a school is rejected"
check validateSpell({
  title: "Oil the hinges"
  done: no
}) is 400, "a todo body is not a spell"

audienceAllows = (tokenAudience :: String, routeAudience :: String) ->
  tokenAudience is routeAudience
check audienceAllows("spellbook", "spellbook") is yes, "a spellbook token matches the spellbook audience"
check audienceAllows("slate", "spellbook") is no, "a slate token does not match the spellbook audience"
check audienceAllows("", "spellbook") is no, "a token with no audience does not match a route that requires one"

routeExists = (method :: String, path :: String) ->
  routes =
    "GET /api/spells": yes
    "POST /api/spells": yes
    "GET /api/todos": no
  routes[method + " " + path] is yes
check routeExists("GET", "/api/spells") is yes, "the spell list route exists"
check routeExists("GET", "/api/todos") is no, "this process has no todo route"

listedFor = (spells, userId) ->
  _.filter spells, (spell) ->
    spell.owner is userId

book = [{
  name: "Mage Armor"
  owner: "sera"
}, {
  name: "Silent Image"
  owner: "bran"
}]
seraSees = listedFor book, "sera"
check seraSees.length is 1 and seraSees[0].name is "Mage Armor", "each account sees only its own spells"
present "ok: checkpoint-4-13"
```

## Where it breaks

![](diagram:session-4-13/fig2-diagnosis)

### Renamed todo

The files are the slate with the word spell pasted over todo. A field the spell needs was never added. The form still has one text input. The schema still requires `title`. Or the schema was edited and the handler still reads `req.body.title`, so every create is a 400 you blame on Mongoose. Or the path was edited in the client and not on the server, so the network panel shows `POST /api/spells` and the server log shows no such route. Or both still say `/api/todos` and the heading on the page is the only thing that changed.

Open the network panel and read the request body, not the component's filename. The JSON has to contain `name`, `school`, and `level`. Open the schema and read the paths. The paths have to be those three plus `owner`. Search the server project for the string `todos`. A hit on a route is this diagnosis. A hit inside `node_modules` is not. Search the client for `title` as a state variable. A draft named `title` is a leftover. Keep your current work intact. Rebuild the mismatched route from your paper contract in a fresh file, then compare both versions against the checks.

A quieter version of the same bug is a correct spell schema and a client whose `apiBase` still points at the slate's port. The slate should return 404 for a spell route. If you also kept the old route and body, you may instead be writing to the other database. The spellbook list stays empty and you debug Mongoose for an hour. Read the host and the port on the request before you read the schema. `4000` and `spellbook` are part of the contract you wrote on the paper. Use them.

### Shared token bug

Logging into the spellbook authorizes the slate, or the other way around, because they share a secret and neither `verify` call checks the intended audience. The symptom is a 200 you did not expect when you paste the other app's token into the `Authorization` header. The list may be empty. Empty is not proof. Proof is `verify` throwing when the audience does not match, which your middleware turns into 401.

Read the `sign` call and the `verify` call side by side. The audience strings must match exactly, including case. Setting an audience while signing has no effect on a verifier that never checks it. Test a correctly signed token with the wrong audience and record the 401, then repeat with the correct audience and confirm success.

Do not "fix" this by putting the app name in the password hash or in the URL. The audience claim is the tool the library already has.

### Copied bug

The early-saved state from the slate is in this app too. Repetition copied the defect. The form sets the notice to saved, or appends a spell-shaped object, and then awaits `fetch`. You stop the API and the screen still says saved. You refresh and the spell is gone. The slate taught this once. Copying the component brought the order with it. A from-scratch form can grow the same bug if you celebrate in the handler before you read the status. The order is the contract: send, then branch on `response.ok`, then append the parsed document, then clear the name draft, then set the notice.

Search the submit function for the notice patch and for the append. If either appears above the `ok` check, move it. Force the failure by pointing `apiBase` at a closed port for one submit. The drafts, all three, remain. The notice does not say saved. Restore the port and submit. The row that appears shows the school and the level from the response. If the row shows them from the drafts you closed over, you are still displaying hope. Display `saved.school` and `saved.level`.

There is a second copied bug worth hunting while you are in the file. An index key on the spell list. A lifecycle method that copies `spells` into `visibleSpells`. A `present` of the token. They rode along in the paste, or your hands typed them because the last project still had them. The paper does not ask for them. Delete them when you find them. The session is the contract, kept, not the previous file, preserved.

## Your turn

Build the spellbook with the slate closed.

1. Write the one-page contract on paper or in `CONTRACT.md` before you create the routes. Include the noun, the six routes, the header, the owner rule, and the port.
2. Create a new API project and a new client project. Do not copy files. Install the dependencies by name.
3. Schema: `name`, `school` as the enum, `level` from 0 to 9, `owner`. Database name `spellbook`. Port `4000`. CORS origin `http://localhost:5173`.
4. Sign and verify with `audience: 'spellbook'`. Register, login, list, create, update, delete. Every spell query includes the owner. `GET /api/todos` on this port is a 404.
5. Client: login, list, form with the three fields. `response.ok` gates the saved notice. Keys are spell ids. The token is in the header and in `sessionStorage`, and it is not in the URL.
6. Prove two accounts do not see each other's spells. Prove a body with no school is a 400. Prove a slate token, if you still have the slate, is a 401 against the spellbook. If you no longer have the slate, prove that a token you sign without an audience is a 401 against a verifier that requires one. A tiny node script is enough for that last proof, and then delete it or keep it out of the client.

When you are stuck, name the layer in a sentence before you open a tab. "Mongoose rejected the level" opens the validation docs. "The browser blocked the request" opens the CORS setup you already used, retyped. "The list did not update" opens the Kofu primer on state. A search for the slate's filename is the move this session is here to retire.

## The quest

![](diagram:session-4-13/fig3-evidence)

`CONTRACT.md` is the drawing, written first. `SPELLBOOK.md` is the record of what the running process did, written after.

- Different shape. The 400 body for a spell with no school, and the 404 for `GET /api/todos` on port 4000. Quote the status lines.
- Closed notes. State the time you wrote the contract relative to the first route, and one place where the running app disagreed with the paper. What you changed.
- Both apps, or this app's two users if the slate is gone. Who created which spell, and what the other account's list contained. The status when the other token hit `DELETE`.
- Audience. The status a token from the other audience received, or the status a token signed without an audience received.
- One defect you noticed because you were not looking at the old file, and the line you wrote instead.

Commit the new projects and both notes. Leave the slate's history untouched. The spellbook should read like a sibling, not like a branch of a rename. The next session adds a relationship the spellbook does not have. You will want the habit of choosing a shape on purpose, which is all this hour was.

## Side quests

The spellbook client should meet a facade over Mongoose rather than the schema, and loosening the password rules to make the second demo easier is the authentication-failures page you should read before you touch the hash.

## Before next session

Next session a spell's single owner is no longer the interesting relationship. A party has many members, and a member stands in many parties. That is a different shape from a ref on one side. Read the opening of [Mongoose populate](https://mongoosejs.com/docs/populate.html) and notice what it claims to replace: paths in the documents you got back, by a separate query, before the results return. Come in able to say what your spell's `owner` field stores when you look at it in the database. It stores an id. Populate is not how that id got there. You are about to need a place to store a fact that belongs to the pair, not to either person, and an array on each side will not be that place.
