---
title: KofuJS framework specification
section: ecosystem
status: specification (building starts after the course content)
description: KofuJS, the MambaScript-first framework: Backbone's clarity, TanStack's out-of-the-box power, object-oriented on purpose, isomorphic by default.
---

# KofuJS

KofuJS is the framework MambaScript deserves: object-oriented on purpose (blueprints, `@`,
`inheritsFrom`), as readable as Backbone (Model, Collection, View, Router, Events: a code base you can
read in an afternoon), and as complete out of the box as TanStack (typed routes with loaders, a query
cache, server rendering and hydration, server functions). This page is the specification. Nothing
here is built yet; it is the contract the build will be checked against.

## 1. Positioning

- **MambaScript first.** Komponents are `blueprint`s, templates are MambaView, props are `struct`s.
  The compiled JavaScript is plain, so a JavaScript project can use Kofu too, but the idioms are
  MambaScript's and the docs are written in MambaScript.
- **Clarity over cleverness.** Every core class fits on a screen. There is no compiler magic, no
  hidden reactivity graph: a Komponent re-presents when its state or a model it listens to changes,
  and that is the whole mental model.
- **Isomorphic by default.** The same `present` renders a string on the server and a virtual DOM on
  the client; the first request is rendered on the server, the client adopts the DOM, and every route
  after that is client side.
- **Batteries included.** Routing, data loading, caching, forms, server functions, project
  generator, Vite/webpack integration, jest transform. One `create-kofu-app` away.
- **The OOP cost question is answered with a benchmark, not with an argument** (section 8).

## 2. What exists today (2026-12-05) and what it taught

| Package | State | Lesson |
|---|---|---|
| `kofujs@1.1.0-alpha.7` (2020) | JS + JSX over snabbdom, rxjs, JSS; `Komponent` with `present()`, `setState` → `rePresent`, hooks `komponentGenesis` / `komponentDidMount` / `komponentResurrection`; `render`, `h`, `fu`, `ko` | the API shape and the names are right; the implementation re-instantiates children on every parent render (state lost), runs `didMount` before DOM insertion, has no keys, no unmount, no SSR, no batching, and duplicates attrs/props |
| `kofuRouter` | a 40-line adapter over `vanilla-router` | routing must be first class: nested, typed, with loaders |
| `kofu-state/createStore` | broken | a store needs batching and subscriptions tied to a lifecycle |
| `create-kofujs-app`, `starter-kit-generator` (`lets-code`) | one template each, webpack 4 + gulp | the generator must produce a tested project, not a skeleton |
| `kofu-loader` | MambaScript webpack loader with the coffee-loader README | keep; add the Vite plugin |
| `kofuscript-starter-kit-template` | Backbone in typed KofuScript (`class ListView extends Backbone.View`, `collection :: List`, `events:` hash) | this is the readability target |

Every defect in that table has a fix by design below.

## 3. Packages (monorepo `kofu/`)

| Package | Contents |
|---|---|
| `kofu` | core: `Komponent`, `Model`, `Collection`, `Store`, `Events`, the scheduler, `render`, `hydrate`, `renderToString` |
| `kofu-router` | nested and layout routes, typed params via structs, `loader` / `beforeLoad`, pending / error / notFound komponents, preloading on hover, search-param structs, `Link`, `Outlet`, `navigate` |
| `kofu-query` | query keys, stale-while-revalidate cache, invalidation, mutations with optimistic updates, `dehydrate` / `hydrate` |
| `kofu-server` | Express 5 adapter: `renderToString` / `renderToStream`, per-request store and query client, `serverFn` typed RPC with validation structs, state serialisation |
| `create-kofu-app` | templates `spa`, `isomorphic`, `api+spa` (replaces `lets-code`; the API side is the `mamba-cookout` shape) |
| `kofu-loader`, `vite-plugin-mamba` | bundler integration (webpack, Vite) |
| `kofu-devtools` | later: komponent tree, state, query cache |

## 4. Rendering model

```mamba
grab {Komponent} from 'kofu'

struct CounterProps
  start :: Int
  label :: String

blueprint Counter inheritsFrom Komponent
  props :: CounterProps
  state: -> {count: @props.start}

  bump: =>
    @setState (s) -> {count: s.count + 1}

  present: ->
    div '.counter', ->
      span @props.label
      button onclick: @bump, "#{@state.count}"
```

- **MambaView is the template language.** MambaView renders HTML strings today; Kofu adds a vnode
  target so one template renders to a string on the server and to a snabbdom-style vnode tree on
  the client. A Komponent's `present` is a MambaView body; `@props`, `@state` and `@` methods are in
  scope. Child komponents are placed with `komponent Child, props` or by class name.
- **Keyed children, cached instances.** Children are matched by `key`, else by type and position;
  the instance is reused and its state kept (fixes the alpha's worst defect). A child that
  disappears is unmounted: `komponentWillUnmount` runs and every `listenTo` subscription is dropped
  automatically (no zombie views).
- **Lifecycle:** `komponentGenesis` (constructed, before first present), `komponentDidMount` (after
  the DOM is inserted, client only), `komponentDidUpdate`, `komponentWillUnmount`,
  `komponentResurrection` (hydrated from server-rendered DOM).
- **Batched updates.** `setState` (object or updater function, shallow merge) and model `change`
  events schedule one re-present per komponent per microtask; `kofu.batch -> …` groups several.
- **Computed properties and watchers:** `computed: {total: -> …}` are memoised per present;
  `watch: {'state.count': (now, before) -> …}`.
- **Events:** the `events:` hash from Backbone (`'click .buy': 'buy'`) is kept alongside inline
  `onclick:`; handlers are delegated at the root for cost.

## 5. Data layer

```mamba
grab {Model, Collection} from 'kofu'

struct ItemAttributes
  id :: String
  name :: String
  price :: Float
  qty :: Int

blueprint Item inheritsFrom Model
  attributes :: ItemAttributes
  defaults: -> {qty: 1}
  validate: (attrs) -> 'price must be positive' unless attrs.price > 0
  extPrice: -> @get('price') * @get('qty')

blueprint Cart inheritsFrom Collection
  model: Item
  comparator: 'name'
  total: -> (item.extPrice() forEvery item in @models).reduce ((a, b) -> a + b), 0
```

- `Model`: `defaults`, typed attributes through a struct, `get` / `set` (with `change` and
  `change:attr` events), `validate`, `toJSON`, `sync` over `fetch` (REST by convention,
  overridable), `save` / `destroy`, `isNew`.
- `Collection`: keyed by `id`, `comparator`, re-emits model events, `add` / `remove` / `reset` /
  `fetch`, array helpers (`filter`, `map`, `find`, `where`).
- `Store`: TanStack-Store-like signals for app state (`createStore`, `derived`, `batch`,
  `subscribe`); a komponent that reads a store in `present` is subscribed for its lifetime.
- Komponents subscribe with `@listenTo model, 'change', @rePresent`; subscriptions are bound to the
  komponent's lifecycle so they end on unmount.

## 6. Routing

```mamba
grab {Router, route, Outlet} from 'kofu-router'

struct OrderParams
  id :: String

routes = [
  route '/', Layout, [
    route '', Home
    route 'orders', OrdersPage, loader: -> api.orders.list()
    route 'orders/:id', OrderPage, params: OrderParams, loader: ({params}) -> api.orders.get params.id
  ]
  route '*', NotFound
]

router = make Router routes, {pending: Spinner, error: ErrorPage}
```

- Routes are a tree of blueprints and loaders, or a file convention (`routes/` → a generated tree,
  like TanStack's router generator). Layout routes render an `Outlet`.
- Params and search params are structs: a bad param is a typed error before the loader runs.
- `beforeLoad` carries context (auth, redirects); loaders run on the server for the first request and
  on the client afterwards, through `kofu-query` so results are cached and deduplicated.
- `Link` preloads on hover/intent; `navigate` is typed by route name.

## 7. Isomorphic contract and server functions

- The same `present` runs on both sides; `present` may not touch `window` or `document`;
  `komponentDidMount` is client only; `ClientOnly` wraps what cannot render on the server.
- Per request: a fresh store and query client; after rendering, their state is serialised into
  `<script type="application/json" id="__KOFU_STATE__">` with a safe serialiser (no `</script>`,
  no prototypes); the client `hydrate root, element` adopts the existing DOM (toVNode + patch),
  attaches events and runs mount hooks; dev mode warns on markup mismatches.
- Per route `ssr: yes | no | 'data-only'`; streaming later.
- Server functions: `serverFn (input :: Struct) -> …` in a `.server.mamba` file compiles to a POST
  endpoint plus a typed client stub; inputs are validated against the struct; same-origin and CSRF
  middleware are on by default.

```mamba
# api/orders.server.mamba
grab {serverFn} from 'kofu-server'

struct CheckoutInput
  cartId :: String

checkout = serverFn (input :: CheckoutInput) ->
  order = waitForIt Order.checkout input.cartId
  order.toJSON()

share {checkout}
```

## 8. Performance budget and the cost of classes

Targets: core ≤ 15 KB min+gz; first paint from the server render; hydration under 50 ms for 500
nodes; at most one patch per komponent per microtask; no re-instantiation of children on a parent
present. Benchmark plan: the js-framework-benchmark table (create 1 000 rows, update every tenth row,
select, swap, remove, create 10 000, append, clear) against Preact, Lit and Svelte, run in CI, with
the numbers published on this page.

Where class-based design costs, and the mitigation: per-instance bound methods (bind in the
blueprint body with `=>`, once per instance, not per present); prototype lookups on hot paths
(flat prototype chains, no mixin stacks in core); closures per handler (root event delegation with
the `events:` hash); object churn in `setState` (shallow merge, structural sharing in the store).
The user's call "willing to see about the performance losses" is answered by the table, not by giving
up classes.

## 9. Developer experience

`create-kofu-app my-app --template isomorphic` gives: Vite with the MambaScript plugin, jest with
`mambascript/jest`, `check.js` (strict, both parsers), typed props and params via structs, an Express
5 server with `kofu-server`, an `api/` in the `mamba-cookout` shape, shared structs between client and
server, a seeded in-memory store with a Mongo switch, and the devtools hook. The full-stack story in
one repo: `server.mamba`, `app/` (routes, komponents, models), `api/` (controllers), `shared/`
(structs).

## 10. Roadmap

| Milestone | Scope |
|---|---|
| M1 | core render, keyed children, lifecycle, batching, hydration; MambaView vnode target |
| M2 | router: tree, layouts, params structs, loaders, pending/error, Link/Outlet |
| M3 | query cache, mutations, server functions, state serialisation |
| M4 | create-kofu-app, kofu-loader 2.0, vite-plugin-mamba |
| M5 | docs on this site, the course's Unit 4 rewritten onto Kofu, the `mamba-goat-cafe` client ported as the first proof |

Risks: the MambaView vnode target (today MambaView emits strings), bundling the compiler for the
browser playground, streaming SSR. Each has a spike before its milestone.
