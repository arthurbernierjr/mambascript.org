---
title: Decision
section: docs
tier: fancy
description: Supply an element library to Decision, inspect the tree its tag functions build and see when a button handler actually runs.
sessions: [3.17, 4.10, 4.11]
go-deeper: ["MDN: Document.createElement — https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement", "React: createElement — https://react.dev/reference/react/createElement", "Reference: Decision"]
---
# Decision

An existing application expects a React element from your score panel. Your panel is written in MambaScript. **Decision** lets you describe the element with nested function calls and hand it back to that application. The host still has to render it. This is optional interoperability work. The course client uses [Kofu](#in-the-course) directly.

The caller supplies a **pragma**, the object Decision asks to make and recognize elements. Its `createElement` function builds an element from a type, attributes and children. Its `isValidElement` function helps Decision distinguish an existing element from a plain attributes record. You can supply a compatible library or a tiny substitute that records exactly what Decision asked for.

> **If you already know JavaScript** — `Decision(React)` returns tag functions bound to one builder. They produce React elements without a JSX transform. A function used as a tag body runs while building the tree. A function in the `onClick` property waits for the host to call it.

## Syntax

| Form | What it does |
|---|---|
| `tags = Decision Pragma` | Create tag functions for this element library |
| `{$} = tags` | Take the general builder from the same set |
| `$ 'h1', 'East'` | Describe a heading containing text |
| `$ Card, {title: 'East'}` | Hand a component and its properties to the library |
| `tags.div '#east.board', …` | Supply an ID and a class using a selector |
| `tags.article {data: {gate: 2}}` | Supply a `data-gate` attribute |
| `tags.text 'East'` | Add a text child inside a body |
| `tags.pureComponent fn` | Give a component its own child collection while it runs |
| `tags.use plugin` | Call a plugin with this builder and return its result |

## Readable alternative

For one heading you can call `createElement` yourself. Compare the two ways to build a panel with a heading inside. Save this as `compare.mamba` in a project with MambaScript installed locally. Run `npx mamba --strict compare.mamba`. This example needs no browser or extra element library.

```mamba
grab Decision from 'mambascript/decision.js'

Pragma =
  createElement: (type, props, children...) -> {type, props, children}
  isValidElement: (value) -> value exists and value.type exists

heading = Pragma.createElement 'h1', {}, 'East'
direct = Pragma.createElement 'main', {className: 'board'}, heading

tags = Decision Pragma
nested = tags.main {className: 'board'}, ->
  tags.h1 'East'

present JSON.stringify(direct) is JSON.stringify(nested)
present nested.children[0].children[0]
```

You get `true` and `East`. The direct calls start at the heading and work outwards. The nested calls start at the panel and work inwards. Both end up asking this little library for the same records. The `children...` parameter gathers the extra arguments into an array. That array belongs to our test helper. A real library chooses its own representation for children.

## Examples

### Read a button before and after the click

Save each example in its own file. Here our substitute for the host calls the button handler by hand. Predict what the heading on the original panel will say afterwards.

```mamba
grab Decision from 'mambascript/decision.js'
Pragma =
  createElement: (type, props, children...) -> {type, props, children}
  isValidElement: (value) -> value exists and value.type exists
tags = Decision Pragma
{$} = tags

points = 3
panel = ->
  $ 'main', {className: 'board'}, ->
    $ 'h1', "#{points}"
    $ 'button', {onClick: -> points += 1}, ->
      tags.text 'Add a point'

first = panel()
[title, button] = first.children
present title.children[0], button.children[0]
button.props.onClick()
present points, title.children[0]
second = panel()
present second.children[0].children[0]
```

The lines are `3 Add a point`, `4 3` and `4`. The body of `main` ran while the panel was being built. The handler changed the variable later. The first heading already contained the string `'3'`. Calling `panel()` again built a fresh tree with the new score. This substitute has no renderer to update a screen for us.

### Pass a component through the tree

```mamba
grab Decision from 'mambascript/decision.js'
Pragma =
  createElement: (type, props, children...) -> {type, props, children}
  isValidElement: (value) -> value exists and value.type exists
tags = Decision Pragma
{$} = tags

Card = tags.pureComponent (props) ->
  tags.article '#seat.pass', {className: 'paid', data: {gate: 2}}, ->
    tags.h2 props.title

names = ['East', '', 'West']
page = tags.main ->
  $ Card, {title: 'Admit one'}
  tags.ul ->
    forEvery name in names when name isnt ''
      tags.li name

[entry, list] = page.children
present entry.type is Card, list.children.length
card = entry.type entry.props
present card.props.id, card.props.className, card.props['data-gate']
present card.children[0].children[0]
```

You get `true 2`, `seat pass paid 2` and `Admit one`. The first child holds the component function and the properties it will receive. The test helper simply records them. We call the component ourselves so we can inspect the resulting article. The class from the selector comes first, followed by the explicit class. The loop adds just two items to the list because it skips the empty name.

### In an existing React application

If the host already uses React, supply that library in place of the substitute. Save this as `Counter.mamba` beside `App.jsx` in the app’s source folder.

```mamba fragment
grab Decision from 'mambascript/decision.js'
grab React from 'react'
{useState} = React
tags = Decision React

Counter = ->
  [count, setCount] = useState 0
  add = -> setCount (previous) -> previous + 1
  tags.section {className: 'counter'}, ->
    tags.h1 "#{count}"
    tags.button {type: 'button', onClick: add}, 'Add a point'

share Counter
```

From that folder, run `npx mamba -c --esm Counter.mamba`. Add `import Counter from "./Counter.js"` at the top of `App.jsx`. Have `App`, which your React root already renders, return `<Counter />`. Let React call `Counter` so it can associate the state hook with that component.

The heading starts at **0**. Click **Add a point** once to see **1** and again to see **2**. The update function receives the previous count. Decision supplies the elements on each render.

## Where it breaks

**A label vanished.** A direct string argument such as `tags.p 'East'` supplies content. Inside a function body a bare string expression has no effect on the collection. Use `tags.text` there. This also lets you print a label beginning with `#` or `.` that the first argument might otherwise treat as a selector.

**A tag refuses a child.** A void element such as an image takes attributes only. Run this file to see both cases and check that the builder still works after an error.

```mamba
grab Decision from 'mambascript/decision.js'
Pragma =
  createElement: (type, props, children...) -> {type, props, children}
  isValidElement: (value) -> value exists and value.type exists
tags = Decision Pragma

attempt
  tags.img {src: 'badge.png', alt: 'East'}, ->
    tags.span 'East'
onFail error
  present error.message

empty = tags.p -> 'East'
label = tags.p ->
  tags.text '#1'
  tags.text ' East'
present empty.children.length, label.children.join('')
```

In MambaScript 2.0.4 the first line reads `Decision: <img/> cannot contain children. Pass attributes only.` The second reads `0 #1 East`. Move the caption into a sibling element and leave the image’s `alt` text in its attributes.

**A condition hides only one attribute.** With [postfix forms](/docs/fancy/postfix-forms/), put braces around the attributes to make the whole tag conditional, as in `tags.p {className: 'ready'} if ready`. For a longer body put the `if` on its own line and indent the tag beneath it.

**The module can’t be found.** Install MambaScript in the project running the example. The explicit `.js` in `'mambascript/decision.js'` lets Node’s ES module resolver find the package file too. If the installed release lacks a particular tag helper such as `tags.section`, try `$ 'section', …` after taking `{$}` from that builder.

## In the course

In [3.17 Modules](/learn/3-17-modules/), find the value passed into `Decision` and the functions it returns. For the course client, use the tag functions in `@codecomeup/kofu/view`. Start with [components and state](/learn/4-10-the-illusionist-s-primer/), then try [shared state and forms](/learn/4-11-the-second-circle/).

## Go deeper

- Check the [Decision reference](/docs/reference/#decision) and [ecosystem guide](/ecosystem/decision/). [MambaView](/docs/basics/mambaview/) uses similar calls to produce HTML strings.
- Compare React’s [createElement](https://react.dev/reference/react/createElement) for element descriptions with the browser’s [Document.createElement](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement) for DOM elements.
