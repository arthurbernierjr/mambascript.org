---
title: Kofu 2.0.4
section: ecosystem
status: 2.0.4
description: Trace a greeting from a Kofu server action to a MambaScript component, then build a quest board with state and stable keys.
---

# Kofu

Open a Kofu page and read the greeting. Choose **Say hello** and the heading changes. Where did the first sentence come from? Which part of the program asked for the second?

Kofu lets you describe a page in MambaScript. A **component** is a blueprint that inherits from `Komponent`. Its `present` method describes what to show using inputs from its parent, called **props**, and its own **state**. The starter can send a complete first page as HTML. In the browser, Kofu connects that page to its event handlers. That step is called **hydration**.

## Choose a starting point

- To follow a request from a click to the server and back, [build the greeting](#build-a-working-page).
- To work entirely in the browser after the page loads, [build a quest board](/learn/4-10-the-illusionist-s-primer/). Delete the middle row and check which note stays beside the last title. This lesson uses webpack and mounts the board in an empty element.
- To keep a list and tally in agreement, [share state between components](/learn/4-11-the-second-circle/). Predict what happens when a slow request finishes after its owner leaves the page.
- To [connect a Todo app to an API](/learn/4-12-the-quest-slate/), sign in, save a task and reload to check that it survived. This board uses an Express API and MongoDB. Compare a confirmed write with a lost response before sending the same request twice.
- To test what survives a change of order, [reverse a spellbook](/learn/4-13-the-second-contract/). A note follows its spell down the page. Refresh, and the spell comes back with a blank note. Can you explain why?

## Build a working page

Use Node.js 24 and a directory where `hello` doesn’t already exist. These examples use version 2.0.4 of the generator, Kofu and MambaScript. Check the installed packages with `npm ls @codecomeup/kofu mambascript` after setup.

```bash
npx @codecomeup/create-kofu-app@2.0.4 hello --template fullstack
cd hello
npm install
```

Create `.env` in `hello` with a single line such as `PORT=3000`. Choose another free local port if needed. The starter ignores this file in Git. Run `npm run dev` and open the exact address it prints. Keep the terminal open.

1. Read **Hello from Kofu.** in the heading. In `app/routes.mamba`, find `loader: greet`. A **loader** gets the data for a route before the page appears. In `app/Home.mamba`, the initial state takes its message from `@props.data`.
2. Choose **Say hello**. The button calls `ask`. Follow `waitForIt greet 'again'` to `api/greeting.server.mamba`. A **server action** is a function the browser can ask the server to run. Find the reply for `'again'`. Watch **Hello again.** appear in the heading.
3. Change only `'Hello again.'` to `'More coffee?'` in that server file. Save, wait for the rebuild and refresh the page. Which greeting still appears when you open it? Which one changed when you clicked?

If you see **Try again.**, inspect the request in the browser’s Network panel and check the server terminal. If the heading never reacts, confirm that scripts are enabled and the browser loaded `client.mamba`’s compiled code. Stop the server with Ctrl-C. Run `npm run build` to check that the app compiles. Before the next exercise, restore `'Hello again.'` in `api/greeting.server.mamba` and restart the server with `npm run dev`.

## Where the code belongs

| Import | Start here in the greeting project |
|---|---|
| `@codecomeup/kofu/core` | Find `Komponent` in `app/Home.mamba` and `hydrate` in `client.mamba`. |
| `@codecomeup/kofu/view` | Follow `main`, `h1` and `button` inside the page’s `present` method. |
| `@codecomeup/kofu/router` | Find the route for `/` and its loader in `app/routes.mamba`. |
| `@codecomeup/kofu/server` | Find `serve` in `main.mamba` and `serverFn` in `api/greeting.server.mamba`. |

The loader’s result can reach the browser. Return only the fields the page needs. Keep database credentials and session secrets on the server. Check the caller’s permissions inside each protected action, even if the button is hidden.

## Three questions to take to the server

**Where does a job belong?** In [Blood Oaths](/learn/4-14-blood-oaths/), Mara works for two parties. Promote her in one and check the other. Then try the [Kofu collection exercise](https://kofu.codecomeup.com/docs/models/) and see which part of that change survives a restart.

**Can you spend the same potion twice?** In [The Guild Hall](/learn/4-15-the-guild-hall/), two tabs can show the same count. Compare what each tab saw with [what the database actually changed](https://kofu.codecomeup.com/docs/database/).

**Who gets to open the letter?** In [Awakening the Cheat Skill](/learn/5-1-awakening-the-cheat-skill/), a plausible answer to a coding prompt gives the sender an extra privilege. Try the [inbox action](https://kofu.codecomeup.com/docs/actions/) as the sender, the recipient and a stranger. Which caller would catch that mistake?

## How to check a suggested change

A teammate or an AI assistant hands you a patch. Pick one observation that could prove it wrong before you read the explanation.

| Change | What to try |
|---|---|
| [Add an unread count](/learn/5-2-advanced-incantations/) | Give two readers the same letter ID. Who can change the number? Try the [first-read action](https://kofu.codecomeup.com/docs/actions/) twice as the recipient. |
| [Count the space left in a message](/learn/5-3-summoned-familiars/) | Paste a fox emoji into [Short notes](https://kofu.codecomeup.com/docs/events/). Check what the counter uses as its unit before you tell the author there’s a bug. |
| [Rebuild the spending feature](/learn/5-4-cheat-skill-trials/) | Lamp oil stays in the catalog after you use the last bottle. Try the [database review exercise](https://kofu.codecomeup.com/docs/database/) and see whether your checks catch a change to someone else’s pack. |

The Guild Hall uses a Kofu client with an Express API. The smaller exercises let you rehearse a single decision. Pass the same cases through your running project before you accept the patch.

## The page loads. Does the button work?

Run the fullstack greeting on your laptop for these three checks. The Guild Hall has a different shape. In Unit 6, Nginx serves a static page and passes requests starting with `/api/` to a small test server. Kofu’s fullstack starter also needs its own session and action routes.

1. [Check the build](/learn/6-1-claiming-territory/). In [CLI and builds](https://kofu.codecomeup.com/docs/cli/), follow the script name from the manifest to the file on disk. Start the server. What can you prove before the first click?
2. [Follow the request](/learn/6-2-the-gatekeeper/). Open [Server rendering](https://kofu.codecomeup.com/docs/rendering/) and watch the first click in Network. Which two paths would a proxy rule for `/api/` miss?
3. [Compare two names](/learn/6-3-the-teleportation-network/). In [Server functions](https://kofu.codecomeup.com/docs/actions/), try the same greeting from two local addresses. Find the first refusal and explain why changing the hostname mattered.

## How would you prove it still works?

Take the check that’s closest to the problem you can see.

- **The page looks old.** In [Opening the World Gate](/learn/6-4-opening-the-world-gate/), you compare a release with the file a browser received. Try the same check on the greeting in [CLI and builds](https://kofu.codecomeup.com/docs/cli/). Which file does the manifest ask you to fetch?
- **A failed edit erased a title.** Use the Jest setup from [Sparring Grounds](/learn/7-1-sparring-grounds/) in [Models and collections](https://kofu.codecomeup.com/docs/models/). Check what the list contains after the edit throws.
- **The server refused a request.** [Dungeon Trials](/learn/7-2-dungeon-trials/) pairs a refusal with a request that should succeed. In [Server functions](https://kofu.codecomeup.com/docs/actions/) change the origin and keep everything else the same. Which response rules out a server that refuses everyone?

## What could you prove from the page?

- **The button is there. Does it work?** In [The Gauntlet](/learn/7-3-the-gauntlet/), Sera looks for the sender’s name in a real browser. Take that same habit to [Hydration](https://kofu.codecomeup.com/docs/hydration/). Check the greeting before the click, after it and after a reload.
- **Can I recover from one failed request?** In [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/), choose a promise you could break on purpose. Try blocking just the first greeting in [Server functions](https://kofu.codecomeup.com/docs/actions/). Does the visitor get a second chance?
- **Which answer did the visitor give?** Try the tutor’s blank cell in [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/). Then build the worksheet in [Components](https://kofu.codecomeup.com/docs/components/). Keep the reader’s guess separate from what the tutor said.

## Can a screen tell you what to build?

Take the tutor ledger through three small experiments. Each uses its own version of the [fullstack greeting](#build-a-working-page). Save the original file so you can return to it between experiments.

- In [The Quest Board](/learn/8-2-the-quest-board/), one story earns 20 points. Find that score in [the document the server sent](https://kofu.codecomeup.com/docs/rendering/). Can you build the winning story first?
- In [Guild Operations](/learn/8-3-guild-operations/), you have one point left. [Try to add two](https://kofu.codecomeup.com/docs/events/) and watch the message and the budget separately.
- In [Field Work](/learn/8-4-field-work/), two tutors give the same blank different meanings. [Change the reader](https://kofu.codecomeup.com/docs/components/) and see which words belong to the ledger.

## Trace a decision one click at a time

How much can you learn from a single button? In each of these exercises, predict what will stay on screen after the click. Use a fresh copy of the [greeting](#build-a-working-page).

- [Ancient Runes](/learn/9-1-ancient-runes/) checks a quest as it arrives. Try to [edit its status](https://kofu.codecomeup.com/docs/models/) twice. Which value will survive a failed edit?
- [Trial of Blades](/learn/9-2-trial-of-blades/) keeps the print queue moving by remembering the first waiting job. [Build the print desk](https://kofu.codecomeup.com/docs/components/) with a copy instead. How much of the line do you copy per click?
- [Trial of Wits](/learn/9-3-trial-of-wits/) asks how many days it takes to earn seven marks. [Advance the window](https://kofu.codecomeup.com/docs/events/) until it adds up to exactly seven. Can you shorten it again?

## Where did my work go?

Start with the smallest change that makes the problem appear. You can use these three checks on your own app, too.

| Try this | What to look for |
|---|---|
| Type a draft in the quest form. Hide the watch. | If your draft disappears, check whether Kofu had to create a new form. Look at the siblings on either side of it. The [Components guide](https://kofu.codecomeup.com/docs/components/) shows how to spot an unmount. |
| Save a task, sign out and sign in to a second account. | An empty list is a start. Also verify that the second user cannot change the first user’s record. Compare the owner checks in [Database integration](https://kofu.codecomeup.com/docs/database/). |
| Enter a temporary note beside Light. Reverse the order, then reload. | A stable key can keep an existing row alive during a reorder. A new page starts from the data you saved. Look at the response fields and the row’s initial state side by side. |

## Which starter do I need?

The [Kofu starter](https://kofu.codecomeup.com/docs/) includes its own build command. For a smaller exercise, run `npx @codecomeup/create-kofu-app@2.0.4 counter --template basic` in the parent directory and repeat the setup in `counter`. Click **Count 0** once, then refresh. The count returns to zero. Both starters render the first page on the server. The basic counter keeps its clicks in the browser.

The separate [MambaScript project templates](/docs/basics/project-templates/) include a React and Decision client with an Express endpoint at `/api/hello`. That’s the `fullstack-lab` used in the course. Keep the two projects in separate directories so you can follow each greeting to its own source.
