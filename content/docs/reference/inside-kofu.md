---
title: Inside Kofu
section: docs
tier: reference
description: Open a task list in two tabs. Follow the first page load, the checkbox click and the moment the second tab tries to save an old copy.
---
# Inside Kofu

Your task is **Pick up coffee**. It looks like one row with a checkbox. Three places can have a copy of the answer to “is it done?” The browser remembers what it is showing. The server decides whose task it is. A database keeps the record after the browser closes.

Kofu is a full-stack framework written in MambaScript. This guide follows **Kofu 2.0.4** and its full Todo application. The application supplies the MongoDB adapter and rules for editing tasks. Other Kofu applications can store their data differently.

FIGURE-REQUEST

Read the diagram from top to bottom. A horizontal arrow carries a message. Choose **Check task**, then **Stale tab**. Why does the same checkbox produce two different replies?

## The first visit

1. The browser requests a URL. A **route** pairs a URL pattern with a page. Kofu's router looks for a match and converts declared parameters. A named part of a path can identify one record.
2. Before the page is shown, a **guard** can decline navigation or redirect it. A **loader** is a function that gathers the data for a page. Nested pages can share layouts and use the data a parent loaded. A loader may run ahead of a click, so keep writes out of it.
3. The Todo server supplies a **context** for this request. It contains the viewer's identity and the application's database adapter. The viewer identity in this example distinguishes anonymous sessions. A session alone does not establish a person's real-world identity.
4. The adapter lists records for this viewer, newest first, breaking ties by ID. It turns each record into a public object with `id`, `title`, `done` and `revision`. Only these fields are needed to display and change the task.
5. Kofu presents the page on the server. It turns the description into HTML and passes the initial page data to the browser. This is **server-side rendering**, or **SSR**. Each request needs its own state so one visitor cannot inherit another visitor's list.

## From data to a row

A **model** is an object that holds one record and the behavior associated with it. A **collection** organizes models and can tell its listeners when membership or a record changes. A **store** can keep a collection available while the user navigates. A store in a browser tab disappears on a fresh load unless something explicitly recovers its contents.

The Todo page starts with a collection of models. Each row receives a model as a prop. A draft title belongs to the row until the user saves it. Canceling can discard the draft without changing the shared record.

Here is a smaller component that needs no database. Try [the live counter](https://kofu.codecomeup.com/examples/#lab) now. The example below combines the count and the increment control in a single button. Create the [Kofu starter](/docs/reference/kofu-guide/#cli-and-scaffolding) with `--template basic` instead of `--template fullstack`. After `npm install`, create `.env` in the project root with `PORT=3000` and run `npm run dev`. Come back here before the greeting exercise.

Open `app/Home.mamba` and replace its contents with this code. Keep the export named `Home` so the route can import it.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {button} from '@codecomeup/kofu/view'

blueprint Home inheritsFrom Komponent
  state: -> {count: 0}

  increment: =>
    @setState {count: @state.count + 1}

  present: ->
    button {type: 'button', onclick: @increment}, "#{@state.count}"

share {Home}
```

Open the address printed by the running server. The button reads **0** at first. Click twice to see **2**, then refresh to return to **0**.

`state` supplies the initial value. The bound arrow keeps `@` pointing at the component when a click calls `increment`. `present` describes a button. Passing `@increment` gives the button a function for later. Calling it while presenting would try to update the component before anyone clicked.

## How the HTML becomes interactive

Kofu reads the initial page snapshot from the document and starts the browser router. When the initial state is suitable, the renderer **adopts** matching browser nodes. It records the elements that are already there, then reconciles that description with what the component wants. Where a node does not match, the renderer can replace it. An absent or unreadable snapshot requires a fresh load.

This is why the first render should agree on both sides. If the server shows a timestamp in one time zone and the browser immediately formats it in another, the reader can see the text change. Send a shared starting value. Add browser-only behavior after the component is mounted.

## A click that must survive a reload

1. A row asks its Todo model to toggle. The page records that a request is pending. This discourages a second click in the same page while the first is running.
2. The model takes its task ID and revision and computes the requested `done` value. It invokes `setDone`. The browser has a **proxy**, a small function that sends a message in place of running the database code.
3. A **server action** receives that message. The server verifies the inputs, including that `done` is a Boolean. It obtains the viewer from the request context. A browser-supplied task ID alone cannot establish ownership.
4. MongoDB tries one conditional update. It must match the record's ID, owner and revision at the same time. The write sets the requested fields and increments the revision. The adapter returns the updated public record.
5. The model applies the returned fields. The collection forwards the change. The page subscribed to that collection, so it asks Kofu to present again. The browser can now show the saved value.
6. Whether the request succeeds or fails, the page clears its pending flag. Failure gives the user a chance to correct the problem. Reloading confirms whether the database kept the change.

## Why the second tab gets a conflict

| Moment | Tab A | Tab B | Database |
|---|---|---|---|
| Both load | Open, revision 3 | Open, revision 3 | Open, revision 3 |
| A checks the box | Done, revision 4 | Open, revision 3 | Done, revision 4 |
| B submits an old edit | Done, revision 4 | Conflict, refresh needed | Done, revision 4 |
| B reloads | Done, revision 4 | Done, revision 4 | Done, revision 4 |

The old revision no longer matches. The example returns a public **409 Conflict** when a change finds no matching row. This also avoids telling callers whether someone else owns a particular ID. This pattern is called **optimistic concurrency control**. Multiple readers can work independently. A writer must show that the version it edited is still current.

Losing a response is a different problem. The database could have saved the edit before the connection broke. Read the current record before offering to repeat a write. A test that only checks whether the checkbox changed color cannot prove persistence.

## Where to start when something breaks

| Symptom | First place to inspect | What to establish |
|---|---|---|
| The initial list is empty | Route and loader | Did the loader run for this viewer and return the expected rows? |
| A list appears but clicks do nothing | Browser entry and hydration | Did the bundle load and attach the handler? |
| Two rows change together | Model IDs and row keys | Does each visible row identify the intended record? |
| A checked task reopens after a reload | Action response and database | Was the new revision saved, and did the next read return it? |
| A departed page still reacts | Event ownership | Were subscriptions and timers released when the page left? |

Continue with the [Kofu reference](/docs/reference/kofu-guide/) for the individual calls, or compare [how other frameworks update a page](/docs/reference/how-frameworks-work/).
