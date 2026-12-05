---
title: MambaView
section: docs
tier: basics
description: Building a web page as a MambaScript function where every HTML tag is a function call, and turning it into the text a browser can show.
sessions: [2.5, 4.7]
go-deeper: ["MDN: HTML basics — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content", "MDN: Cross-site scripting — https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS", "Book: 00 Foreword"]
---
# MambaView

A web page is text written in HTML, a language of nested tags: `<ul>` holds `<li>` items, `<p>` holds a paragraph. MambaView lets you write that page as a MambaScript function instead, where each tag is a function call and the indentation says what is inside what: `ul -> li 'tea'`. `MambaView.render` runs the function and gives back the HTML text; `MambaView.compile` gives back a reusable function that takes data and returns the page. Inside the template, `@` is the data you passed in, so the same template renders a different page for every order, player or menu. It ships with the compiler: `grab {MambaView} from 'mambascript'` and nothing else to install.

> **If you already know JavaScript:** MambaView descends from CoffeeKup and Markaby; the template function's source is re-evaluated inside a scope that defines one function per HTML tag, so it cannot see closure variables (pass them as data, `locals` or `hardcode`); `render(template, data, options)` returns a string, `compile(template, options)` returns `(data) -> html`; `MambaView.adapters.express` is an Express view engine; nothing is escaped unless you ask.

## Syntax

| Form | Meaning |
|---|---|
| `grab {MambaView} from 'mambascript'` | bring it in (`require 'mambascript/mambaview'` works too) |
| `MambaView.render -> …` | run the template, return the HTML text |
| `MambaView.render template, data` | the same, with `data` available as `@` inside |
| `MambaView.compile -> …` | a function `(data) -> html`, built once and called many times |
| `p 'text'`, `h1 'Hello'` | a tag with text inside |
| `ul -> li 'tea'` | a tag whose body (an indented function) holds other tags |
| `a href: '/orders', 'Orders'` | attributes as a record, then the content |
| `h1 '#top.big', 'Hello'` | a leading `'#id.class'` string sets the id and classes |
| `input type: 'checkbox', checked: yes` | `yes` renders `checked="checked"`; `no`, `nothing` and `missing` leave the attribute out |
| `div data: {role: 'menu'}` | `data: {k: v}` renders `data-k="v"` |
| `br()`, `img src: 'a.png'` | void tags close themselves |
| `text 'raw'`, `h 'user text'` | insert text as it is; insert text with `<`, `>` and `&` made safe |
| `doctype 5` | `<!DOCTYPE html>` |
| `comment 'note'` | an HTML comment |
| `tag 'my-widget', {size: 2}, 'hi'` | a tag MambaView does not know by name |
| `mambascript -> …` | a `<script>` whose body is written in MambaScript and compiled |
| options `format: yes`, `autoescape: yes`, `locals: {…}`, `hardcode: {…}` | indented output; escape every string; extra names; values baked in at compile time ([MambaView hardcode](/docs/fancy/mambaview-hardcode/)) |

Every tag name in HTML is a function inside the template (`MambaView.tags` lists them); `_` from the [standard library](/docs/basics/standard-library/) and `present` are also there.

## Examples

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render ->
  h1 'Hello'
  p 'world'
present MambaView.render ->
  ul '#menu.list', ->
    li 'tea'
    li 'cake'
```
Prints `<h1>Hello</h1><p>world</p>` and `<ul id="menu" class="list"><li>tea</li><li>cake</li></ul>`. Each call becomes a tag; the indented function is what goes inside.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render ->
  a href: '/orders', target: '_blank', 'Orders'
  input type: 'checkbox', checked: yes, name: 'paid'
  img src: 'cat.png', alt: 'a cat'
  br()
present MambaView.render -> p disabled: no, hidden: nothing, 'x'
```
Prints `<a href="/orders" target="_blank">Orders</a><input type="checkbox" checked="checked" name="paid" /><img src="cat.png" alt="a cat" /><br />` and then `<p>x</p>`. A record before the content is the attributes; `yes` becomes a flag; `no` and `nothing` drop the attribute; `img` and `br` close themselves.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render (-> p "welcome #{@name}"), {name: 'Ava'}
present MambaView.render (-> div -> p 'x'), {format: yes}
```
Prints `<p>welcome Ava</p>`, then the `div` and `p` on three indented lines. `@` is the data record; `format: yes` makes the output readable.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render -> p '<b>bold</b>'
present MambaView.render -> p h '<b>bold</b>'
present MambaView.render (-> p @comment), {comment: '<script>alert(1)</script>'}
present MambaView.render (-> p @comment), {comment: '<script>alert(1)</script>'}, {autoescape: yes}
```
Prints `<p><b>bold</b></p>`, `<p>&lt;b&gt;bold&lt;/b&gt;</p>`, `<p><script>alert(1)</script></p>` and `<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>`. Text goes in as it is; `h` makes one string safe; `autoescape: yes` makes every string safe. Text that came from a visitor must go through one of the two.

```mamba
grab {MambaView} from 'mambascript'

receipt = MambaView.compile ->
  doctype 5
  html lang: 'en', ->
    head ->
      meta charset: 'utf-8'
      title "Order ##{@id}"
    body ->
      h1 '.receipt', "Thanks, #{h @customer}"
      table ->
        forEvery {item, price, quantity = 1} in @lines
          tr ->
            td item
            td ".qty", "#{quantity}"
            td ".price", "$#{(price * quantity).toFixed 2}"
      total = _.reduce @lines, ((sum, l) -> sum + l.price * (l.quantity orElse 1)), 0
      p '#total', "Total: $#{total.toFixed 2}"
      comment 'rendered by MambaView'

order = {id: 7, customer: 'Ava <3', lines: [{item: 'tea', price: 2.5, quantity: 2}, {item: 'cake', price: 4.75}]}
html = receipt order
present html.length
present html[0...61]
present html.indexOf('Ava &lt;3') > 0, html.indexOf('<p id="total">Total: $9.75</p>') > 0
```
Prints `369`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />`, then `true true`. A complete page compiled once: a loop over `@lines` takes each line apart ([Destructuring](/docs/basics/destructuring/)), `h` keeps the customer's name harmless, and `_.reduce` totals the order. Called from an Express route, `res.send receipt order` is the whole response ([Modules](/docs/basics/modules/) for the `grab` lines a server needs).

```mamba fragment
# app.mamba: the shape the Cookout API uses for its pages
grab express from 'express'
grab {MambaView} from 'mambascript'
grab layout from './views/Layout'

mambaViewEngine = (filepath, locals, callback) ->
  attempt
    template = require filepath
    callback nothing, MambaView.render template, {}, {hardcode: {props: locals, layout}}
  onFail err
    callback err

app = express()
app.engine 'mamba', mambaViewEngine
app.set 'view engine', 'mamba'
app.set 'views', './views'
app.get '/thankyou', (req, res) -> res.render 'ThankYou', {name: 'Ava'}
```
Each file under `views/` shares a template function; the shared `layout` and the route's data reach it through `hardcode`, because a template cannot see variables from outside (next section).

## Where it breaks

**A template cannot see the variables around it.** It is re-run inside the scope that defines the tag functions, so a name from the surrounding file is unknown:

```text
ReferenceError: siteName is not defined
```
Pass the value as data and read it with `@siteName`, give it as `locals: {siteName}`, or bake it in with `hardcode: {siteName}` ([MambaView hardcode](/docs/fancy/mambaview-hardcode/)).

**A variable named like a tag hides the tag.** Inside the template `title`, `header`, `label`, `form`, `option`, `select`, `b`, `i` and every other tag name are functions. A parameter called `title` makes `title title` fail with `title is not a function`; the Cookout layout calls its parameter `pageTitle` for that reason.

**Nothing is escaped unless you ask.** A visitor's text inserted with `p @comment` lands in the page as HTML, script tags included. Wrap it in `h`, or render with `autoescape: yes`.

**A body's returned string is content, but only the last one.** `li -> 'returned text'` renders `<li>returned text</li>`, while a body that ends with two bare strings keeps the last:

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render -> p ->
  'a'
  'b'
present MambaView.render -> p ->
  text 'a'
  text 'b'
```
Prints `<p>b</p>` and `<p>ab</p>`. Use `text` for every piece that should appear.

**Void tags drop their content.** `br 'x'` is `<br />` and `img src: 'a.png', -> span 'inside'` is `<img src="a.png" />`; the content is silently ignored.

**A function as an attribute becomes inline JavaScript text.** `button onclick: (-> alert 'hi'), 'Go'` renders the compiled function source into the attribute; the same goes for the body of `mambascript ->`. Neither can see your server's variables, because they run in the browser.

**A loop at the end of a body collects values, which is harmless here but slow.** Everything is an expression, so `ul -> forEvery item in @items then li item` also builds a list of the `li` results; a long page is cheaper with `return` after the loop, as the [style guide](/docs/reference/style-guide/) asks for every loop-ending function.

## In the course

- 2.5 The Character Sheet Forge: Build and Deploy Your Landing Page (/learn/2-5-the-character-sheet-forge/)
- 4.7 The Paper Ledger: Server-rendered HTML with Express, Mongoose, and INDUCES (/learn/4-7-the-paper-ledger/)

## Go deeper

- MDN: HTML basics — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content; Cross-site scripting — https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS
- Smooth MambaScript: 00 Foreword (/book/00-foreword/)
- Fancy Stuff: MambaView hardcode (/docs/fancy/mambaview-hardcode/); Decision (/docs/fancy/decision/), the same tag-function style for React; Ecosystem: MambaView (/ecosystem/mambaview/)
- Reference: MambaView (/docs/reference/#mambaview)
