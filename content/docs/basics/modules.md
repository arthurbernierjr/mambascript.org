---
title: Modules
section: docs
tier: basics
description: Share a ticket price, choose which fields a quest card reveals and run the same files as CommonJS and ES modules.
sessions: [3.17, 4.1, 4.8, 4.13, 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3, 6.4, 9.6, 10.1, 10.2, 10.3, 10.4, 12.3]
go-deeper: ["YDKJS: ES6 & Beyond ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules", "Book: 10 Modularity"]
---
# Modules

The desk sells two tickets for 16 coins. At the gate, a second copy of yesterday’s price still says 12. Which file should you edit when the price changes tomorrow?

Give one **module** the job of calculating prices. A module is a file with its own scope. In that file, `share` makes selected values available to other files. In each file that needs one of those values, `grab` brings it into the local scope. Both the desk and the gate can use the same calculation.

> **If you already know JavaScript**, CommonJS output uses `require` and `module.exports`. ES module output uses static `import` and `export`. You’ll see both translations below. Use `import()` to request a module as the program runs.

## Syntax

Start with the braces. A **named** share such as `share {price}` gives the caller a particular name to ask for. A **default** share such as `share ticket` gives the caller one main value and lets them choose a name for it.

| Write this | What it means |
|---|---|
| `share {price, capacity}` | Offer two named values. |
| `grab {price} from './seats.mamba'` | Ask for the value named `price`. |
| `share {price: calculate}` | Offer the local function `calculate` under the public name `price`. |
| `grab {price: cost} from './seats.mamba'` | Ask for `price` and call it `cost` here. |
| `share ticket` | Offer `ticket` as the default. |
| `grab printTicket from './ticket.mamba'` | Take the default and call it `printTicket`. |
| `grab * as seats from './seats.mamba'` | Read the public values as a group, such as `seats.capacity`. |
| `share {price} from './seats.mamba'` | Pass a named value on to another module. |
| `grab './setup.mamba'` | Run setup code without binding a local name. |
| `grab {posix} from 'node:path'` | Load a built-in Node helper. |
| `grab express from 'express'` | Load the main value from an installed package. |
| `paths = waitForIt import('node:path')` | Request a module at this point and wait for it. |

**Which name has to match?** In both alias forms, read the left side of the colon as the public name and the right side as the name inside this file. Follow `calculate` out of one file as `price` and into the next as `cost`. Only `price` has to match across the two files.

## Examples

### A three-file ticket desk

Use a new practice folder in Bash with Node 24. You’ll switch the folder’s module format during this experiment, so keep it separate from other projects.

```bash
mkdir ticket-desk && cd ticket-desk
npm init -y
npm pkg set type=commonjs
npm install --save-exact mambascript@2.0.4
```

Save the price calculation in **`seats.mamba`**. Predict which two names the next file will be able to read.

```mamba
perSeat = 8
capacity = 30
calculate = (seats :: Number) :: Number -> seats * perSeat
share {price: calculate, capacity}
```

The public names are `price` and `capacity`. The function still has access to `perSeat` when another file calls it. A caller can buy two seats without having to know the rate.

Save the printer in **`ticket.mamba`**. Its only job is to turn a name and a total into a sentence. It offers that function as its default.

```mamba
ticket = (name :: String, total :: Number) :: String ->
  "#{name} pays #{total} coins"
share ticket
```

Save **`main.mamba`** beside the other two files. Each `./` path starts in the folder containing this file. The first two lines request the same module in different ways so you can compare the results.

```mamba
grab {price: cost} from './seats.mamba'
grab * as seats from './seats.mamba'
grab printTicket from './ticket.mamba'

present printTicket 'Ava', cost 2
present seats.capacity, seats.price(2) is cost(2)
present seats.perSeat is missing
```

Run `npx mamba --strict main.mamba`. Read the first call from the inside out. The calculation `cost 2` gives 16. The printer receives Ava and 16. Finally `present` displays the ticket.

```text
Ava pays 16 coins
30 true
true
```

The second line compares two ways to ask for the price. The final `true` checks that the private rate is absent from the public group.

**Try a price change.** Change `perSeat` to 9 and rerun the command. Only the first line should change, to `Ava pays 18 coins`. Now rename `cost` to `quote` everywhere in `main.mamba`. Predict what should happen to the ticket before you run it. Leave the public name `price` alone.

**Compare the loaders.** Restore the original examples, then run these commands from `ticket-desk`.

```bash
npx mamba --strict -p main.mamba
npm pkg set type=module
npx mamba --strict -p main.mamba
npx mamba --strict main.mamba
```

The two print commands show generated JavaScript. Look for `require` in the first translation and `import` in the second. The final command runs the ES module version. Did Ava’s total change? The explicit `.mamba` extensions let both loaders find the source files. To return the folder to CommonJS, run `npm pkg set type=commonjs`.

[Where it breaks](#where-it-breaks) can help you debug the three ticket files. For extra practice, try the [optional exercises](#a-built-in-module-and-a-delayed-request).

### A built-in module and a delayed request

Save **`paths.mamba`** in `ticket-desk`. This program builds two ticket filenames. It doesn’t create any files.

```mamba
grab {posix: path} from 'node:path'
present path.join 'tickets', 'east.txt'

getName = (gate :: String) ->
  paths = waitForIt import('node:path')
  paths.posix.join 'tickets', "#{gate}.txt"

present waitForIt getName 'west'
```

Run `npx mamba --strict paths.mamba`. You should see `tickets/east.txt` followed by `tickets/west.txt`. The `posix` helper uses forward slashes on every platform.

The first line asks for `node:path` as the file loads. The second request happens only when you call `getName`. In this comparison the module is already loaded. Remove the first two lines and run again to leave just the request inside the function. The first `waitForIt` waits for the module. The second waits for the filename the function promises to produce. See [waitForIt](/docs/basics/waitforit/) for how the two waits fit together.

### One card for two readers

The same split helps at the guild. A database document can carry more information than you want the caller to receive. Give one module the job of selecting a card’s public fields. Both the list handler and the single-card handler can call it. Try the idea without starting a server.

Save **`cards.mamba`** in `ticket-desk`. The example uses a fictional internal shelf number so you can tell if the caller gets too much.

```mamba
cardFor = (record) ->
  id: String record._id
  title: record.title
  status: record.status
  hero: record.hero

share {cardFor}
```

Save **`board.mamba`** beside it. Predict which keys will appear on the first line. Will the second card have a `hero` key when you print the JSON?

```mamba
grab {cardFor: pack} from './cards.mamba'

records = [
  {_id: 7, title: 'Ring the bell', status: 'done', hero: 'Cyra', shelf: 3}
  {_id: 8, title: 'Carry the flag', status: 'open', shelf: 4}
]
present JSON.stringify pack records[0]
present JSON.stringify records.map pack
```

Run `npx mamba --strict board.mamba`. Look for one object followed by an array. The same card starts the list.

```text
{"id":"7","title":"Ring the bell","status":"done","hero":"Cyra"}
[{"id":"7","title":"Ring the bell","status":"done","hero":"Cyra"},{"id":"8","title":"Carry the flag","status":"open"}]
```

Two decisions happened in different places. The function chose the four keys each card could have. The JSON serializer left out `hero` where its value was `missing`. The shelf number never made it into either card. Try adding `shelf: record.shelf` to the function. Which replies change? Remove the line after checking.

The braces in `share {cardFor}` control the names another file can import. They say nothing about which fields a function returns. In [The Courier](/learn/4-8-the-courier/), `share quests` offers the router as the default. The handlers can use their local `cardFor` without offering it as a separate export. If a second router needs that function, give it a file of its own as you did here.

### Which file gets the secret?

A browser bundle and a Node API are separate programs. In [The Second Contract](/learn/4-13-the-second-contract/), both programs need the word `spellbook`. Only the API needs a signing key. Would it be safe to put them in one file and share just the word?

Think about what happens when you load a module. Try this small experiment in `ticket-desk`. In **`settings.mamba`**, stand in for private setup with a harmless print.

```mamba
present 'Reading local settings'
audience = 'spellbook'
share {audience}
```

In **`server.mamba`**, ask for one name.

```mamba
grab {audience} from './settings.mamba'
present audience
```

Run `npx mamba --strict server.mamba`. Which line appears first? You only asked for `audience`, yet you see `Reading local settings` before `spellbook`. Loading the module runs its top-level code. A named import chooses which binding you get. It doesn’t restrict which parts of that file can run.

Keep the module that reads a signing key in the API project. Leave it out of the files the browser imports, including imports made by other imports. A browser can send a request with a token without knowing the key that signed it. If you want a list of school names in both programs, you can give that list its own module with no database connection, environment access or private configuration. Check the school again on the server even if the browser offers a fixed menu.

### A review you can run without starting the hall

A reviewer suggests `grab {canOpen} from './server.mamba'` to test a letter rule. What else happens when that file loads? The setup experiment gives you a clue. A server module might connect to a database and begin listening for requests. For a rule that only compares two values, give it a separate file.

Keep using `ticket-desk`. These two files are an isolated exercise. Save this one as **`review.mamba`**. Assume the caller has already found a letter and verified the reader’s string id.

```mamba
canOpen = (letter, readerId :: String) ->
  String(letter.recipient) is readerId

share {canOpen}
```

Save **`try-review.mamba`** beside it. We give the recipient an object with a string representation so the exercise can distinguish comparing ids from comparing objects.

```mamba
grab {canOpen} from './review.mamba'

letter =
  sender: 'bran'
  recipient: {toString: -> 'sera'}

forEvery reader in ['sera', 'ivo', 'bran']
  present reader, canOpen letter, reader
```

Run `npx mamba --strict try-review.mamba`. You should see `sera true`, `ivo false` and `bran false`. Remove the conversion to `String` and predict which line changes. Restore it afterward.

The test file knows about a function, a letter and a reader. It needs no account credentials. The route still has to verify the reader, fetch the letter, call the rule and handle a refusal. When you review a generated import, check both questions. Does the file offer that name? What work will loading the file start?

### Can you test the count without opening a port?

Sera can open an old letter with no `readAt` field. Once she opens it, the answer to “can she open this?” stays true. What changes is the answer to “should we count it?” Keep the two questions separate.

In `ticket-desk`, leave `review.mamba` as it is. Add **`unread.mamba`** below. This is a small exercise with fictional records. The hall repository has a separate HTTP test with the same filename.

```mamba
grab {canOpen} from './review.mamba'

unreadFor = (rows, readerId :: String) ->
  matches = rows.filter (row) ->
    canOpen(row, readerId) and not (row.readAt exists)
  matches.length

share {unreadFor}
```

Add **`try-unread.mamba`** beside it. Which of these two imports does the test file need, `canOpen` or `unreadFor`?

```mamba
grab {unreadFor} from './unread.mamba'

older = {recipient: 'sera'}
rows = [older, {recipient: 'sera', readAt: nothing}, {recipient: 'ivo'}]
present unreadFor rows, 'sera'
older.readAt = 'Monday'
present unreadFor rows, 'sera'
present unreadFor rows, 'ivo'
```

Run `npx mamba --strict try-unread.mamba`. You should see `2`, `1` and `1`. Trace the files in order. The test loads `unread.mamba`, which loads `review.mamba`. Only the middle file needs to know that `canOpen` exists. Change its import to `grab {canOpen: belongsTo} from './review.mamba'` and update the call there. Run the original test unchanged. What did the caller have to know about your edit?

A module boundary can make a rule easier to test. This exercise still leaves out authentication, MongoDB and simultaneous updates. In [5.2](/learn/5-2-advanced-incantations/), the server uses a database query with the verified recipient. Keep that check at the write too.

### Find the callers before moving code

**Course files.** The next two sections use the projects in sessions 5.3 through 6.2. If you have only `ticket-desk`, skip ahead to [Which name does the browser use?](#which-name-does-the-browser-use).

In [5.3](/learn/5-3-summoned-familiars/), follow the character limit from the Kofu compose form to `sendMessage`. What would an import of `server.mamba` bring into the browser? If both projects need a common rule, its inputs could be a string and a limit. Keep server setup out of that calculation. The API still checks every incoming message even if the form already disabled its button.

In [5.4](/learn/5-4-cheat-skill-trials/), look up every call to `spend`. The function takes an owner, an item and an amount. The HTTP handler `spendRoute` supplies those values and sends the resulting row. The transfer operation also calls `spend`, then credits another holding inside a transaction. If `spend` sent a response itself, what could the hall tell a caller when the credit failed?

These functions can stay in one file. Before moving a helper to a new module, list the names it would need, the work it would start on import and the existing callers that depend on its return value or errors.

### Which program loads the file?

In [6.1](/learn/6-1-claiming-territory/), you can have the same source on two machines and get different startup results. Look at `hall-api/server.mamba`. Node needs the MambaScript loader to read a `.mamba` file. The first `grab` asks for `dotenv/config` for its side effect. Later the server checks its settings before it connects to the database.

Suppose the server reports that a required setting is missing. Could it have reached that check if it couldn’t load the file at all? Look for the earliest error. Compare the Node version, the installed packages and the launch command before you change the code. Check for the presence of a setting without printing its value.

In [6.2](/learn/6-2-the-gatekeeper/), there are two files you might call “the program.” PM2 reads the CommonJS configuration in `ecosystem.config.js` to learn which script to start and which arguments to give Node. The test app uses `grab express from 'express'` inside `server.mamba`. Which file needs the MambaScript loader? Find `node_args` in the configuration, then find the line in the application that begins listening. Changing the route means editing the application. Changing how Node loads it means looking at the launch settings.

### Which name does the browser use?

Bran opens a page at `https://www.hall.example/desk/`. The page asks for `/api/ping`. Sera opens the same page without the `www`. Both names point to one machine. Will the requests have the same URL?

Back in `ticket-desk`, save **`destination.mamba`**. The built-in `URL` constructor can work out a destination without making a request.

```mamba
destination = (page :: String, path :: String) ->
  make URL path, page

share {destination}
```

Save **`try-destination.mamba`** beside it. The `./` in the first line and the `/` in the request start two different searches. Which one uses the page as its starting point?

```mamba
grab {destination} from './destination.mamba'

forEvery host in ['www.hall.example', 'hall.example']
  page = "https://#{host}/desk/"
  target = destination page, '/api/ping'
  present target.hostname, target.pathname
```

Run `npx mamba --strict try-destination.mamba`. Look at the two columns.

```text
www.hall.example /api/ping
hall.example /api/ping
```

The module path starts beside `try-destination.mamba`. The leading slash in the URL path takes you to the root of each page’s origin. Try `'api/ping'` instead. Both paths become `/desk/api/ping`. Restore the slash, then try `'https://hall.example/api/ping'`. Now even Bran’s request goes to the bare name. No DNS answers or certificates changed during this experiment.

**Course files.** In [6.3](/learn/6-3-the-teleportation-network/), DNS can lead both visitors to one address. Each visitor still checks the certificate against the hostname in the URL. In [6.4](/learn/6-4-opening-the-world-gate/), trace a different trip through the hall.

1. In `hall-client`, webpack starts from `src/main.mamba`, follows the import of `App` and finds `Hall.mamba`. Find the bundle filename in `webpack.config.mamba`.
2. The browser runs that bundle. Look for the base that `App` uses for login and passes to `Hall` as `apiBase`. What URL will `Hall.request` build for `'inbox'` when the base is empty?
3. With the page at `https://hall.example/`, the browser requests `https://hall.example/api/inbox`. Nginx passes the request to the API. Which process loaded the database modules?

Node loaded them when it started the API. A request for the inbox carries data between the two programs. You can follow the request all the way to the handler without ever importing the server into the browser.

### Does importing the app start the hall?

**Course files required.** In [7.2 Dungeon Trials](/learn/7-2-dungeon-trials/) you split the application from its startup file. Try this small check in the root of your **local** `hall-api` after the split. Use the same clean shell as the tests. Save it as `boundary.mamba`.

```mamba
grab assert from 'node:assert/strict'
grab mongoose from 'mongoose'
grab {app, ready} from './app.mamba'

assert.equal typeof app, 'function'
assert.equal typeof ready, 'function'
assert.equal mongoose.connection.readyState, 0
present 'App loaded. Database disconnected.'
```

Run `node --require mambascript/register boundary.mamba`. The two names should be functions. Zero means Mongoose’s default connection is disconnected at the instant you check it. Expect the line above and your prompt back. This probe never calls `ready`. Read the source as well. A delayed connection could start after the assertion.

In [The Gauntlet](/learn/7-3-the-gauntlet/), follow the first import in `e2e/hall.mamba`. It loads test settings before the accounts module reads its key. Next, find out who starts the listener. Why would importing `server.mamba` here give two pieces of code a claim on the same port?

In [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/), the browser build runs from a separate snapshot inside the API project. Change a word in your original client on paper. Which copy of `Hall.mamba` will the test see? Trace the build command back to its working directory before checking the revision. Keep the local probe out of the commit.

### Should checking a letter start the hall?

**Course files.** Open `boundaries.mamba` from [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/). Follow its imports before running the checks. The parser needs only a draft. You should be able to import it in `check.mamba` with the server stopped.

If a database connection starts anyway, read each imported file from the top. A `grab` for one name can still run the whole module. Keep startup work in the server entry point. Let the app and the check file both import the parser directly.

### Why did my test read yesterday’s settings?

**Standalone CommonJS exercise.** A module can do work the moment you import it. Suppose the first line of your account module reads a setting. A test that changes the setting after importing that module may still be using the old value. Try this with a harmless workshop name in a new CommonJS practice folder.

```mamba
# room.mamba
opening = process.env.WORKSHOP_NAME
current = -> process.env.WORKSHOP_NAME
share {opening, current}
```

```mamba
# visit.mamba
grab {opening, current} from './room.mamba'
process.env.WORKSHOP_NAME = 'Print room'
present opening
present current()
```

Run `WORKSHOP_NAME=Library npx mamba --strict visit.mamba` in Bash. The first line says `Library`. The second says `Print room`. Which read happened before the assignment?

**Course files.** Follow the imports in [Barrier Magic](/learn/10-1-barrier-magic/). Set up the test environment before the account module reads it. In [Sealed Gates](/learn/10-2-sealed-gates/) and [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/), keep the provider client on the server. Pass a stand-in to the function that builds the routes so you can check the request without sending it.

### Which settings belong to the launcher?

**Standalone CommonJS exercise.** You’re reviewing a readiness check. Just importing it should never open a practice database. In a CommonJS exercise folder, give the launcher a choice of two probes. A **probe** is a small function that asks whether a dependency can answer.

```mamba
# status.mamba
statusFor = (canRead) ->
  if canRead() then 200 otherwise 503
share {statusFor}
```

```mamba
# rehearse.mamba
grab {statusFor} from './status.mamba'
online = -> yes
disconnected = -> no
present statusFor online
present statusFor disconnected
```

Run `npx mamba --strict rehearse.mamba`. Expect `200`, then `503`. The launcher chooses the probe. The imported function decides what its answer means. Passing `online()` would hand over a Boolean where the next line needs a function.

These probes return immediately. A database read may take time or fail.

**Course files.** In [Warding the Kingdom](/learn/10-4-warding-the-kingdom/), find the code that starts the practice database, then the route that checks it. Which one should run again for each readiness request?

### Can I import the check without running the demo?

**Standalone CommonJS exercise.** Imagine your release test imported a count comparison and immediately started a new practice server. You only wanted to ask a question. Keep the calculation in one file and put the decision to print, connect or exit in the program that calls it.

In a CommonJS practice folder, save this as `compare.mamba`.

```mamba
# compare.mamba
sameCounts = (before, after) ->
  before.all is after.all and before.open is after.open

share {sameCounts}
```

Put `check-copy.mamba` in the same folder.

```mamba
# check-copy.mamba
grab {sameCounts} from './compare.mamba'

original = all: 2, open: 1
present sameCounts original, {all: 2, open: 1}
present sameCounts original, {all: 2, open: 2}
```

Run `npx mamba --strict compare.mamba` first. Expect silence. Run `npx mamba --strict check-copy.mamba` and expect `true` then `false`. The second copy still contains two lessons. Which count changed?

Now imagine the two lessons traded statuses. Both counts would agree. [Sprint 3](/learn/12-3-sprint-3-harden/) follows individual records through a restore. The counts here assume valid numeric fields and serve as a first check.

## Where it breaks

**You asked for a name the module never offered.** Try changing the printer import to `grab {ticket: printTicket} from './ticket.mamba'`. This keeps the call site the same and asks for a named export. In CommonJS the requested property is `missing`. The call fails with `printTicket is not a function`. In ES module mode Node can stop before any of your code runs, saying the module has no export named `ticket`. Restore `grab printTicket from './ticket.mamba'` so the request and the call both use the original default.

**The compiler points to the grab or share.** Keep static grabs at the top level and share values after defining them. In ES module output, MS3001 flags a pattern deeper than one level. Grab the outer value first and unpack it on the next line. MS3002 flags a nested static declaration. MS3003 flags a second default share. In CommonJS the second default can overwrite the first, so use named shares for a collection of values.

**The program cannot find a file.** Check the path from the file doing the loading. `./seats.mamba` is beside it. `../seats.mamba` is one directory up. A bare name such as `'express'` asks Node for a package. If you plan to run generated JavaScript directly with Node, change the relative source paths to `'./seats.js'` and `'./ticket.js'` and compile all three files. The compiler preserves your path strings. Keep the `.mamba` paths for the source exercise.

**Node reports that it cannot find `mambascript/stdlib`.** In MambaScript 2.0.4, using the built-in `_` can generate an ES import without the `.js` extension. Node 24 can reject that path. An explicit `grab _ from 'mambascript/stdlib.js'` works, but binds the built-in name. To keep that name free, try this separate `helpers.mamba` file with `npx mamba --strict helpers.mamba`. Both module formats print `8`.

```mamba
grab helpers from 'mambascript/stdlib.js'
present helpers.first [8, 9]
```

**Two gates sell the same seat.** A shared calculation answers a question about price. Tracking sales needs a record of which seats are taken. Inside one running program, two requests for the same resolved module normally share its loaded instance. Separate processes each have their own memory. See [Modules in depth](/docs/hard-parts/modules-in-depth/) for shared state and circular dependencies.

## In the course

- Split a game into rules, state and an interface in [3.17 Modules](/learn/3-17-modules/).
- Identify a setup import and an installed package in [4.1 The Runtime Beyond the Browser](/learn/4-1-the-runtime-beyond-the-browser/).
- Share a card formatter between list and item handlers in [4.8 The Courier](/learn/4-8-the-courier/).
- Trace which modules the browser can load in [4.13 The Second Contract](/learn/4-13-the-second-contract/).
- Inspect a proposed import and test a permission rule in [5.1 Awakening the Cheat Skill](/learn/5-1-awakening-the-cheat-skill/).
- Count older letters without loading a server in [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
- Trace a limit across two projects in [5.3 Summoned Familiars](/learn/5-3-summoned-familiars/).
- Find both callers of a helper in [5.4 Cheat Skill Trials](/learn/5-4-cheat-skill-trials/).
- Tell a loader error from missing runtime settings in [6.1 Claiming Territory](/learn/6-1-claiming-territory/).
- Separate the PM2 configuration from the Express application in [6.2 The Gatekeeper](/learn/6-2-the-gatekeeper/).
- Compare a module path and a URL in [6.3 The Teleportation Network](/learn/6-3-the-teleportation-network/).
- Follow a request from the bundle to the server in [6.4 Opening the World Gate](/learn/6-4-opening-the-world-gate/).

## Go deeper

- Kyle Simpson, *You Don’t Know JS*, [ES6 & Beyond, chapter 3, Organization](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md), CC BY-NC-ND 4.0.
- MDN’s [JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) explains how browsers load a module.
- Continue with [Modularity](/book/10-modularity/), [Bundlers](/ecosystem/bundlers/) or the [Modules reference](/docs/reference/#modules).
