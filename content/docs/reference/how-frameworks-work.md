---
title: How frameworks work
section: docs
tier: reference
description: A button shows 0. You click once and it shows 1. Follow the decisions between the click and the next frame in six different tools.
---
# How frameworks work

A browser reads HTML and creates a tree of live objects called the **Document Object Model**, or **DOM**. A button is an object. Its label can be a child text node. Changing that text node changes what the reader sees when the browser next draws the page.

Imagine a café order with a button that adds a sandwich. You must update the quantity, the price and the checkout summary. If you change three labels by hand, it is easy to forget one. A framework lets you describe how those labels depend on one number.

## Start with a single source of truth

**State** is what the application remembers between events. **Derived data** is what you can calculate from it. **Rendering** turns that information into a description of the screen. A **component** packages a piece of the interface so that it can be used with different inputs, often called **props**.

```mamba
price = 4
receipt = (count :: Int) ->
  if count is 0 then 'Empty bag' otherwise "#{count} in bag · $#{count * price}"

present receipt 0
present receipt 1
```

Run the calculation in the [playground](/examples/playground/). Expect `Empty bag`, then `1 in bag · $4`. Change the second count to 3 and predict the price before you run it. The same count supplies both labels. In a browser, **who runs the calculation again, and who writes the result to the DOM?**

FIGURE-UI

Choose a library to see one representative update. The diagrams use each library's own vocabulary. Several support more than one approach. A DOM update and the browser painting pixels are separate moments.

## React and Preact

### React follows the next description

A click handler can call `setCount(n => n + 1)`. The updater receives a pending state value. The old value captured by the running handler still describes its render. This matters if you queue two increments before the next screen appears.

React calls components to compute the next description. A component's output contains elements, children and props. React reconciles that output with the previous tree. The **commit** is where React applies needed host changes. For this example, an existing button can stay in place while its text changes. Rendering should be safe to repeat because React can do work that never reaches a commit. See [Render and Commit](https://react.dev/learn/render-and-commit).

### Preact can subscribe directly to a value

Preact supports components, state and a virtual DOM. A **virtual DOM** is a tree of descriptions in memory. A renderer can compare descriptions before editing real browser nodes. This does not imply rebuilding the entire page.

[Preact Signals](https://preactjs.com/guide/v10/signals/) adds another option. A signal holds a value and tracks its readers. A component that reads `count.value` during rendering can be scheduled again when it changes. Pass the signal itself as a supported text child and the binding can update that text directly. The place you read the signal changes the amount of work subscribed to it.

## Vue, Angular and Svelte

### Vue combines templates and reactive reads

A template describes the HTML you want for a given value. Vue compiles it into a render function. A reactive **ref** wraps a value. When the render effect reads that value, Vue records the dependency. Changing it schedules an update. The next render produces virtual nodes and the renderer patches the real page. The compiler can mark dynamic parts so static sections need less work. See [Vue's rendering mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html).

### Angular checks template bindings

A binding connects an expression to a piece of a template. An Angular component might own a writable `count` signal and a computed price. In the template, `count()` reads the current value. When the signal changes, Angular knows which consumers depend on it. During a check Angular can write the new binding value. A computed price can stay derived from count rather than becoming a second independently edited number. See [Angular signals](https://angular.dev/guide/signals).

### Svelte generates update instructions

In [Svelte 5](https://svelte.dev/docs/svelte/$state), `let count = $state(0)` tells the compiler that the number is reactive. A button handler can increment the variable. The compiler generates code that creates the DOM and connects the reactive value to the places it is read. At runtime the affected effects can update their text. Compilation moves work earlier, while state tracking and event handling still happen in the browser.

### Kofu presents a component again

A Kofu `Komponent` can own a small object of local state. Its `present` method uses tag functions to describe the view. `@setState` merges a patch and asks the mounted renderer to present again. A collection can also notify a page when an existing record changes. The [Kofu walkthrough](/docs/reference/inside-kofu/) follows that second path through an actual Todo application.

## Why a row needs an identity

Suppose the café sorts an order by price while a cook is editing the second row. Does the text field belong to the second position or to the sandwich? Use a stable record ID as the row's key where the renderer supports keyed lists. The renderer can then associate the existing row with the sandwich after sorting. A position is a poor identity when rows can move. In-place edits that never reorder have different requirements.

FIGURE-IDENTITY

The blue dashed line follows a draft a user has typed but hasn’t saved. Switch to **List position** and trace the line again. A stable ID preserves the connection to the right record. It cannot save a draft after a row is destroyed. If a row might disappear and come back, decide whether its parent should keep that draft.

**Try it.** Draw three orders. Write a draft beside the middle order, remove the first and predict which order each strategy will show the draft on. With a stable key the draft moves to the first row with its order. With position keys, the second slot can keep it even though the record occupying that slot changed.

## How an entire page reaches you

A UI library helps change the screen. A full application must also answer a URL, load data, choose which code can run on a server, handle missing pages and decide what to send across the network.

FIGURE-DELIVERY

**Hydration** connects application code to HTML that already arrived. Picture a printed checkout form. You can read it immediately. Custom behavior such as updating a total needs the event handlers to be ready. Native links and ordinary HTML forms have browser behavior of their own.

## Which parts cross the network?

A **payload** is data carried in a response. Below, HTML gives the reader the first view, data helps the app recover the values that produced it, and JavaScript (JS) provides behavior. The three branches describe jobs. A single response can carry more than one of them, and the browser can cache scripts between visits.

FIGURE-ARCHITECTURE

### Next.js and React

In the [Next.js App Router](https://nextjs.org/docs/app/getting-started/server-and-client-components), a route can compose Server Components with Client Components. A server component can read a menu near its database. A client boundary can own the interactive quantity picker. On an initial visit Next.js can send HTML for a preview, a React Server Component payload describing the rendered result and references, and JavaScript for client behavior. A client component can participate in that initial HTML. Its interactive code runs in the browser. A later navigation can use a new payload without reloading the whole document.

### Nuxt and Vue

[Nuxt universal rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering) can run Vue on the server for the initial request. The browser receives HTML and data for the page. Vue hydrates the page, then can handle navigation on the client. A menu price formatted differently on server and client can cause a hydration mismatch. One remedy is to share the same serialized value and formatting rules. Nuxt also supports client-only and route-specific rendering choices.

### SvelteKit and Astro

[SvelteKit page options](https://svelte.dev/docs/kit/page-options) let a route choose whether to prerender HTML at build time, render on the server or run client code. For a café, the story behind the restaurant might be fixed at build time while an order page needs fresh data.

[Astro islands](https://docs.astro.build/en/concepts/islands/) let an otherwise static page contain independently interactive regions. A menu can be HTML while only a cart widget loads client-side component code. Two distant widgets that need the same live order still need a plan for sharing state.

## A test you can do on any site

Inspect the initial document response, then compare it with the live DOM after the scripts load. Which words arrived as HTML? Which appeared after a request? Try a page reload with JavaScript disabled. Then turn it back on, throttle the connection and click twice. Record the first moment you can read the page, the first moment the control works and whether the final total is right. These observations tell you more about the experience than a framework label alone.

Continue to [Inside Kofu](/docs/reference/inside-kofu/) to trace a write from the page to the database and back.
