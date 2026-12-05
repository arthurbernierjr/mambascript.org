---
title: Decision
section: docs
tier: fancy
description: Build React elements without JSX, using the same nested tag functions MambaView uses for HTML, through any library that has a createElement.
sessions: [4.10, 4.11]
go-deeper: ["MDN: Document.createElement — https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement", "React: createElement — https://react.dev/reference/react/createElement", "Reference: Decision"]
---
# Decision

React and its relatives describe a screen as a tree of *elements*: an element is a plain object that says
"a `main` with this class containing an `h1` and a `button`". Most people write that tree in JSX, a mix of
HTML and JavaScript that MambaScript does not have. *Decision* builds the same tree with function calls:
`$ 'h1', "#{count}"` or `tags.div '#card.shadow', -> …`, the shape MambaView uses for HTML. You hand Decision
a *pragma*, any object with `createElement` and `isValidElement` (React, Preact, or a fake one for tests),
and it hands back tag functions bound to it. It is in the Fancy tier because a function tree is less
familiar than JSX to React readers, and because the bits that matter (keys, hooks, event handlers) live in
ordinary MambaScript around the calls.

> **If you already know JavaScript:** `$ 'div', {className: 'a'}, -> $ 'span', 'hi'` calls
> `Pragma.createElement('div', {className: 'a'}, Pragma.createElement('span', null, 'hi'))`. With React,
> `$ = Decision(React).$` and the component functions you write are ordinary React function components.

## Syntax

| Form | Meaning |
|---|---|
| `tags = Decision Pragma` | bind the tag functions to a pragma; `{$} = tags` for the general builder |
| `$ type, attrs, children` | `type` is a tag name or a component; `attrs` an object or nothing; children a string, a number, an element or a function body |
| `tags.div`, `tags.h1`, `tags.ul`, … | `$ 'div', …` for every HTML tag in the table (138 of them) |
| `tags.div '#id.one.two', …` | selector shorthand: sets `id` and merges `className` |
| `attrs: {data: {k: v}}` | expands to `data-k` attributes |
| `tags.text str` | push a string child from inside a function body |
| `tags.pureComponent fn` | a component whose children are collected apart from the surrounding tree |
| `tags.use plugin` | run `plugin decision` to extend the builder |

A function argument is a *body*: every tag called inside it becomes a child of the enclosing element.

## Readable alternative

The plain form is a component that returns elements built with the pragma's `createElement` directly, or a
`.jsx` file compiled by a separate tool. Decision is the readable choice when the whole project is
MambaScript and the markup is small enough to read as nested calls.

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
{$} = Decision Pragma

# fancy: decision: nested tag calls build the element tree instead of JSX (https://mambascript.org/docs/fancy/decision)
fancy = $ 'main', {className: 'app'}, ->
  $ 'h1', 'Hello'

# the plain form: call the pragma yourself
plain = Pragma.createElement 'main', {className: 'app'}, Pragma.createElement('h1', nothing, 'Hello')
present JSON.stringify(fancy) is JSON.stringify(plain)
```
It prints `true`.

The programs on this page use a tiny fake pragma so they run anywhere; with React the setup is:

```mamba fragment
grab Decision from 'mambascript/decision'
grab React from 'react'
{useState} = React
$ = Decision(React).$

Counter = (props) ->
  [count, setCount] = useState 0
  $ 'main', {className: 'counter'}, ->
    $ 'h1', "#{count}"
    $ 'button', {onClick: -> setCount count + 1}, -> $.text 'more'
share Counter
```

## Examples

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
tags = Decision Pragma
{$} = tags
count = 3
el = $ 'main', {className: 'counter'}, ->
  $ 'h1', "#{count}"
  $ 'button', {onClick: -> count += 1}, -> $.text 'more'
present el.type
present el.children[0]
present el.children[1].children
present typeof el.children[1].props.onClick
```
It prints `main`, `{ type: 'h1', props: {}, children: [ '3' ] }`, `[ 'more' ]` and `function`. The body
function collected two children; the handler is passed through untouched for the pragma to attach.

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
tags = Decision Pragma
present tags.div('#card.shadow').props
present tags.div('#a.b.c', {className: 'd'}).props
present tags.article(className: 'a', data: {kind: 'x', n: 2}).props
```
It prints `{ id: 'card', className: 'shadow' }`, `{ className: 'b c d', id: 'a' }` and
`{ className: 'a', 'data-kind': 'x', 'data-n': 2 }`. The selector's classes merge with an explicit
`className`, and `data:` fans out into `data-` attributes.

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
tags = Decision Pragma
{$} = tags
Card = tags.pureComponent (props) ->
  tags.div '#card.shadow', ->
    tags.h2 props.title
    tags.p props.body
page = tags.main className: 'app', ->
  $ Card, title: 'Hello', body: 'from Decision'
  tags.ul ->
    tags.li item forEvery item in ['one', 'two']
present page.children[0].props
present (li.children[0] forEvery li in page.children[1].children)
present Card({title: 'Hi', body: 'there'}).children[0]
```
It prints `{ title: 'Hello', body: 'from Decision' }`, `[ 'one', 'two' ]` and
`{ type: 'h2', props: {}, children: [ 'Hi' ] }`. A component is passed to `$` like a tag name; a loop in a
body adds one child per item; and a `pureComponent` renders its own subtree when the pragma calls it.

## Where it breaks

**Void elements refuse children.** `img`, `br`, `input` and the other self-closing tags throw when given
content, with a message that names the tag.

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
tags = Decision Pragma
present tags.img(src: 'x.png').props
attempt
  tags.img src: 'x.png', -> tags.span 'no'
onFail e
  present e.message.split('\n')[0]
```
It prints `{ src: 'x.png' }` and then
`Decision.Mamba: <img/> must not have content big dog because its a self closing tag.`

**A string in a body is not a child; `tags.text` is.** Inside a function body only tag calls and
`tags.text` add children; a bare string expression is evaluated and dropped.

```mamba
grab Decision from 'mambascript/decision'
Pragma =
  createElement: (type, props, children...) -> {type, props: (props orElse {}), children}
  isValidElement: (x) -> x exists and x.type exists
tags = Decision Pragma
present tags.p('plain text').children
present tags.p(-> tags.text 'one'; tags.text 'two').children
```
It prints `[ 'plain text' ]` and `[ 'one', 'two' ]`.

**Not every HTML tag is in the table.** `tags.section` is not a function in 2.0 (`main`, `article`, `nav`,
`header` and `footer` are); use `$ 'section', …` for any tag name the table lacks.

**Brace-less attributes followed by a postfix `if` bind to the last attribute.** `$ 'p', className: 'x' if
c` puts the condition inside the object (see [postfix forms](/docs/fancy/postfix-forms/)); write
`$ 'p', {className: 'x'} if c`.

## In the course

- 4.10 The Illusionist's Primer ([/learn/4-10-the-illusionist-s-primer/](/learn/4-10-the-illusionist-s-primer/)):
  React as a description of the screen from state, built with Decision instead of JSX.
- 4.11 The Second Circle ([/learn/4-11-the-second-circle/](/learn/4-11-the-second-circle/)): effects, forms and
  shared state in the same element trees.

## Go deeper

- Reference: [Decision](/docs/reference/#decision), the full table; the ecosystem page
  [Decision](/ecosystem/decision/); [MambaView](/docs/basics/mambaview/) for the same tag-function shape
  producing HTML strings.
- React: [createElement](https://react.dev/reference/react/createElement), the call every `$` becomes.
- MDN: [Document.createElement](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement),
  what the browser eventually does with the tree.
