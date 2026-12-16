---
title: Kofu field guide
section: docs
tier: reference
description: Build a mental model of a Kofu application from its smallest component to its server and database. Each section connects an application decision to a source example.
---
# Kofu field guide

Kofu 2.0.4 is a framework written in MambaScript. A framework coordinates when your application code runs. You supply a page, a description of what should appear and functions to handle changes. Kofu coordinates rendering, navigation and communication with the server.

Try [the live examples](https://kofu.codecomeup.com/examples/) in your browser, or follow a task from a click to a saved record in [the Todo walkthrough](/docs/reference/inside-kofu/).

[Create the fullstack starter](#cli-and-scaffolding) with Node.js 22.15 or newer. In that project, save the collection, store and routing examples one at a time in `try.mamba` beside `package.json`. Run each with `npx mamba try.mamba`. The server action needs its own file. The short “Example in context” lines show calls inside Kofu and depend on surrounding code.

## Components

A component is one reusable piece of a screen. In Kofu you extend `Komponent`. Props come from the parent. State belongs to the instance. `present` describes the current view. Keep writes in event handlers so presenting twice cannot submit an order twice.

REFERENCE-component

| Name | Job |
|---|---|
| `state` | Supply the initial object before the first presentation. |
| `komponentGenesis` | Connect to the model or collection after state initialization. |
| `@props` | Read the inputs for this presentation. |
| `@setState` | Merge a patch. Replace a nested object explicitly when changing one of its children. |
| `@prevState()` | Read the last explicitly retained state. |
| `@rePresent()` | Request another presentation after an external change. |
| `mount` | Start a browser root in a host element. Retain the root to update or unmount it. |

An object patch containing only `count` preserves a sibling field such as `label`. An array or a primitive is invalid state. See the [counter example](/docs/reference/inside-kofu/) for a complete component.

PRACTICE-component

## Models and collections

A model holds fields for one record. `get` reads a field, `set` changes local attributes and `toJSON` returns a snapshot of the attributes. A collection keeps records addressable by ID even when the list order changes.

REFERENCE-collection

```mamba
grab {Collection} from '@codecomeup/kofu/core'
rows = make Collection()
tea = rows.add {id: 7, title: 'Tea'}
rows.add {id: 8, title: 'Coffee'}, {at: 0}
present rows.at(0).get 'title'
present rows.get(7).get 'title'
```

Expect Coffee, then Tea. `at(0)` follows position. `get(7)` follows identity. Adding another 7 must fail. Use `remove` for one record, `reset` to replace membership and `where` to select records by attributes. Local edits need a separate persistence path, such as a server action.

PRACTICE-collection

## Events and reactivity

An event is a named notification. Reactivity is the connection between a changed value and the code that uses it. A **subscription** is an agreement to receive future changes.

REFERENCE-event

| Operation | Behavior to check |
|---|---|
| `on` and `trigger` | Register a handler, then publish a named event with its arguments. |
| `once` and `off` | Listen for a single delivery or explicitly remove a subscription. |
| `createStore value` | Read with `get()`. Pass a replacement or an updater function to `set`. |
| `subscribe listener` | Keep the returned cleanup function and call it when leaving. |
| `derived [a, b], compute` | Compute from current values and notify only when the result changes. |
| `batch work` | Group synchronous changes so subscribers can observe the combined update. |

```mamba
grab {createStore, derived} from '@codecomeup/kofu/core'
quantity = createStore 1
price = derived [quantity], (count) -> count * 4
stop = price.subscribe (amount) -> present amount
quantity.set 3
stop()
quantity.set 5
present price.get()
```

Expect 12 from the subscriber and 20 from the final read. Ending a subscription leaves the store usable. Create a new object when changing object state. Setting the same reference can produce no notification.

PRACTICE-event

## Routing

A URL is a shareable location. A router turns it into the page, parameters and data the visitor needs. The path chooses the resource. A query string can carry optional choices such as sorting.

REFERENCE-routing

```mamba
grab {route, matcher} from '@codecomeup/kofu/router'
grab {Komponent} from '@codecomeup/kofu/core'
blueprint Task inheritsFrom Komponent
  present: -> @props.params.id
routes = [route '/tasks/:id', Task, {params: {id: 'Int'}}]
findPage = matcher routes
page = findPage '/tasks/7'
present page.params.id
```

The matcher converts the path value to the integer 7. Change `/tasks/7` to `/tasks/tea` and run the file again. Expect `Invalid route parameters.` before the print statement runs.

A parent layout can show the matching child with `Outlet @props`. Use `Link` for navigable links or `router.navigate` after a successful edit. A replacement navigation edits the current history entry. A normal navigation lets Back return to it.

PRACTICE-routing

## Server-side rendering

REFERENCE-ssr

In an application, configure `serve` with routes and a context factory. The loader resolves data and the renderer builds the initial document. Keep private request details inside the server. Only serialize data meant for that visitor. A page should be intelligible before its script runs, including labels for its controls.

PRACTICE-ssr

## Hydration

REFERENCE-hydration

A browser entry imports `hydrate` from the core package and supplies the same routes used on the server. The default host is the element with ID `kofu`. Confirm that a control already in the HTML works after startup. A screenshot can establish visual appearance, but an interaction test must also check the resulting state.

PRACTICE-hydration

## Server actions

REFERENCE-action

In the fullstack starter, `app/routes.mamba` uses `greet` to load the first heading. It calls that function without a name. Leave `api/greeting.server.mamba` and the route unchanged. Create `api/name.server.mamba` for a second action that requires a name.

```mamba
grab {serverFn, problem} from '@codecomeup/kofu/server'
greetByName = serverFn (name, context) ->
  unless typeof name is 'string' and name.trim()
    panic problem 400, 'Enter a name.'
  "Hello, #{name.trim()}"

share {greetByName}
```

In `app/Home.mamba`, make two edits.

1. Replace `grab {greet} from '../api/greeting.server'` with `grab {greetByName} from '../api/name.server'`.
2. In `ask`, replace `message = waitForIt greet 'again'` with `message = waitForIt greetByName 'Ari'`. Keep the indentation and the rest of the handler.

Run `npm run dev` if you stopped the server. Wait for the build and refresh the page. The heading should still read **Hello from Kofu.** Click **Say hello** to see **Hello, Ari**.

In `ask`, try `'  Ari  '`, then `''` and `'   '`. Save, wait for the rebuild and refresh before each click. The padded name gives **Hello, Ari**. For either blank input, select the POST whose path starts with `/_kofu/actions/` in the browser’s Network panel. Expect status 400 and **Enter a name.** The heading shows **Try again.** Check that **Say hello** is enabled again.

Restore the original import and call when you finish so you can repeat the [starter exercise](#cli-and-scaffolding).

For a write, use the server context to decide who can change the record. Keep private helpers unexported.

PRACTICE-action

## Database integration

Kofu allows application code to choose the storage layer. The Todo example uses MongoDB. A document is a record with fields. A collection in MongoDB is a set of saved documents. The Kofu collection in the browser is a live view of models with event listeners. The two have different lifetimes.

REFERENCE-mongo

Keep connection management on the server. Reuse a database client across requests, bind the current viewer in each request context, and close the client when the server closes. Query by owner and order results deterministically. Project records into the fields the browser needs. Test creation, reload, editing from two tabs, and deletion followed by another reload. See [the conflict diagram](/docs/reference/inside-kofu/) for the expected sequence.

PRACTICE-mongo

## CLI and scaffolding

REFERENCE-starter

**Scaffolding** creates the initial project files. Choose a folder where `coffee` doesn’t already exist. Use `fullstack` for the greeting exercise. The smaller `basic` template gives you a counter instead.

```bash
npx @codecomeup/create-kofu-app@2.0.4 coffee --template fullstack
cd coffee
npm install
```

Save `PORT=3000` in a new file named `.env` beside `package.json`. Run `npm run dev` and open the address printed in the terminal. If that port is busy, choose another in `.env` and start again.

| Location or command | What to expect |
|---|---|
| `main.mamba` | Server entry for requests and startup. |
| `client.mamba` | Browser entry for hydration. |
| `app/routes.mamba` and `app/Home.mamba` | Route declarations and the initial page. |
| `api/greeting.server.mamba` | Example action in the fullstack starter. |
| `npm install`, then `npm run dev` | Install project dependencies and run the development build. Refresh after a rebuild. |
| `npm run build`, then `npm start` | Produce assets and run the built server with the required runtime configuration. |

The development command supplies temporary session settings. With the original starter files, look for **Hello from Kofu.** Press **Say hello** to see **Hello again.** In `api/greeting.server.mamba`, change only `'Hello again.'` to `'Welcome back.'`. Save, wait for the rebuild and refresh. The first heading should stay the same. Click again to see your edit. Stop the server with Ctrl+C.

A built server started with `npm start` needs three settings. `PORT` selects its listening port. `KOFU_ORIGIN` is the exact address visitors use, including the scheme, host and any nonstandard port, without a page path. `KOFU_SESSION_KEY` is a persistent secret generated from at least 32 random bytes. Set these in the server environment. Keep the key out of version control and browser code. If startup reports an invalid URL, check `KOFU_ORIGIN` before editing your routes.

PRACTICE-starter

## Framework internals

REFERENCE-build

During navigation a router must distinguish the latest destination from an earlier request that finished late. Stores keep shared values. A query client can cache work by key. Use `fetch` to load, `invalidate` to mark related entries stale and `clear` to remove cached data. Use a request-local cache for personalized work. A cache key must distinguish results that are allowed to differ.

For a concrete test, start a slow request for one task and navigate to a second task before the first finishes. The final screen must still show the second task. Then unmount the page and verify that a later model change no longer updates it.

Compare [the framework diagrams](/docs/reference/how-frameworks-work/) or look up [the MambaScript language tools](/docs/reference/mambascript-guide/).

PRACTICE-build
