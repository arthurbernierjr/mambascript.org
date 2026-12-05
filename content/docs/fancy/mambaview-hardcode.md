---
title: MambaView hardcode
section: docs
tier: fancy
description: Bake fixed values and helper functions into a compiled MambaView template at compile time, so a template rendered thousands of times never looks them up.
sessions: [4.7]
go-deeper: ["MDN: JSON.stringify — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify", "Book: 00 Foreword", "Reference: MambaView"]
---
# MambaView hardcode

MambaView turns a MambaScript function into HTML: every tag is a function call, and `@` inside the template
is the data you pass. `MambaView.compile` goes one step further and returns a standalone function,
`(data) -> html`, that no longer needs the compiler. The `hardcode` option is for the things that never
change between renders: a site name, a list of navigation links, a `money` formatter. Instead of looking
them up in the data on every render, the compiler writes their values straight into the compiled function's
source. The template runs faster and is self-contained, at the price of a template whose behaviour depends
on an option passed at compile time rather than on anything visible in the template itself.

> **If you already know JavaScript:** `hardcode: {tax: 0.08}` emits `var tax = 0.08;` at the top of the
> generated template function; a function value is emitted as a wrapper that calls it with `this` set to
> the data. The alternative, `locals`, wraps the template body in a `with (data.locals) { … }` block and
> resolves names at render time.

## Syntax

| Form | Meaning |
|---|---|
| `MambaView.compile template, {hardcode: {name: value}}` | `name` is a variable inside the template, holding `value` (anything `JSON.stringify` can write) |
| `MambaView.compile template, {hardcode: {helper: (x) -> …}}` | `helper` is callable in the template; inside it, `@` is the render-time data |
| `MambaView.render template, data, {hardcode: …}` | the same for a one-off render |
| `MambaView.compile template, {locals: {…}}` | names resolved at *render* time from `data.locals` instead |

A hardcoded value is copied once, when the template is compiled. Changing the original object afterwards
does not change what the template renders.

## Readable alternative

The plain form is to pass everything through the data and read it with `@`. Reach for `hardcode` only when a
template is compiled once and rendered many times with the same fixed pieces.

```mamba
grab {MambaView} from 'mambascript'
# fancy: mambaview-hardcode: the site name is written into the compiled template, not read from data (https://mambascript.org/docs/fancy/mambaview-hardcode)
header = MambaView.compile (-> h1 "#{site}: #{@page}"), {hardcode: {site: 'Mamba Cafe'}}
present header {page: 'Menu'}

# the plain form: the site name travels with the data
headerPlain = MambaView.compile (-> h1 "#{@site}: #{@page}")
present headerPlain {site: 'Mamba Cafe', page: 'Menu'}
```
It prints `<h1>Mamba Cafe: Menu</h1>` twice.

## Examples

```mamba
grab {MambaView} from 'mambascript'
hard = MambaView.compile (-> p "#{greeting}, #{@name}"), {hardcode: {greeting: 'Welcome'}}
present hard {name: 'Bo'}
present hard {name: 'Cy'}
```
It prints `<p>Welcome, Bo</p>` and `<p>Welcome, Cy</p>`: `greeting` is fixed, `@name` changes per render.

```mamba
grab {MambaView} from 'mambascript'
nav = MambaView.compile (->
  ul ->
    li -> a href: link.href, link.label forEvery link in links
), {hardcode: {links: [{href: '/', label: 'Home'}, {href: '/menu', label: 'Menu'}]}}
present nav()
```
It prints `<ul><li><a href="/">Home</a><a href="/menu">Menu</a></li></ul>`. The list of links is part of the
template now; `nav()` needs no data at all.

```mamba
grab {MambaView} from 'mambascript'
menu = MambaView.compile (->
  ul ->
    li "#{item.name}: #{money item.price}" forEvery item in @items
), {hardcode: {money: (n) -> "$#{n.toFixed 2}"}}
present menu {items: [{name: 'Jollof', price: 12}, {name: 'Suya', price: 9.5}]}
```
It prints `<ul><li>Jollof: $12.00</li><li>Suya: $9.50</li></ul>`. A hardcoded function is a helper the
template can call by name.

```mamba
grab {MambaView} from 'mambascript'
price = MambaView.compile (-> span money @price), {hardcode: {money: (n) -> "#{@currency}#{n.toFixed 2}"}}
present price {price: 12, currency: '$'}
present MambaView.render (-> p "#{site} says hi to #{@name}"), {name: 'Ada'}, {hardcode: {site: 'Cafe'}}
```
It prints `<span>$12.00</span>` and `<p>Cafe says hi to Ada</p>`. Inside a hardcoded helper, `@` is the data
of the current render, so the formatter can read `@currency`; and `render` accepts the option too.

## Where it breaks

**A name that is neither hardcoded nor in the data is a crash at render time.** The template is plain code;
an unknown name is a `ReferenceError` when the template runs, not when it compiles.

```mamba
grab {MambaView} from 'mambascript'
broken = MambaView.compile (-> p missingName)
attempt
  broken {}
onFail e
  present e.constructor.name
```
It prints `ReferenceError`. Read render-time values with `@`, and hardcode only names you spelled in the
option.

**`locals` is not `hardcode`.** A template compiled with `locals` resolves those names at render time from
`data.locals`, so the caller must pass them on every render; the option given to `compile` is not baked in.

```mamba
grab {MambaView} from 'mambascript'
viaLocals = MambaView.compile (-> p "#{greeting} #{@name}"), {locals: {greeting: 'Hey'}}
present viaLocals {name: 'Bo', locals: {greeting: 'Hey'}}
present viaLocals {name: 'Cy', locals: {greeting: 'Yo'}}
```
It prints `<p>Hey Bo</p>` and `<p>Yo Cy</p>`. Calling `viaLocals {name: 'Bo'}` without `locals` throws.
When the value is fixed, hardcode it; when it varies, pass it in the data and read it with `@`.

**Values go through `JSON.stringify`.** Dates become strings, `missing` disappears, and anything with a
cycle throws at compile time. Hardcode plain data and functions, nothing else.

**A function hardcoded by name must be called like one.** `money @price` renders the formatted text because
the template calls `money`; writing just `money` would insert nothing useful.

## In the course

- 4.7 The Paper Ledger ([/learn/4-7-the-paper-ledger/](/learn/4-7-the-paper-ledger/)): server-rendered HTML
  with Express and MambaView, where the shared layout pieces are the natural candidates for `hardcode`.

## Go deeper

- Reference: [MambaView](/docs/reference/#mambaview), the whole option table; the Basics page
  [MambaView](/docs/basics/mambaview/) and the ecosystem page [MambaView](/ecosystem/mambaview/).
- MDN: [JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify),
  which decides what a hardcoded value can be.
- Smooth MambaScript, chapter 00 Foreword ([/book/00-foreword/](/book/00-foreword/)): the first taste of a
  web page built from nested tag functions.
