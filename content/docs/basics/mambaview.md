---
title: MambaView
section: docs
tier: basics
description: Turn a MambaScript function into HTML. Trace a quest log from indentation to tags, then reuse a template with different data.
sessions: [2.1, 2.5, 4.7]
go-deeper: ["MDN: HTML basics — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content", "MDN: Cross-site scripting — https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS", "Book: 00 Foreword"]
---
# MambaView

In HTML, an opening `<ul>` and a closing `</ul>` enclose the items in a list. In MambaView you write `ul ->` and indent the items underneath. Each tag is a function call. The indentation tells you what goes inside what.

## Set up the example

Save the first quest program as `quests.mamba` beside `package.json` in a CommonJS project with MambaScript 2.0.4 installed locally. From that directory run `npx mamba --strict quests.mamba`. Use a fresh file for each later program and substitute its filename.

If the nearest `package.json` says `"type": "module"`, Node cannot import `MambaView` as a named export from this package. Instead, read it from the default export. In each standalone program, including both quest listings and the receipt, replace `grab {MambaView} from 'mambascript'` with these two lines.

```mamba
grab mamba from 'mambascript'
{MambaView} = mamba
```

In that same ES module project, add `grab _ from 'mambascript/stdlib.js'` to examples that call the standard library. See [Modules in depth](/docs/hard-parts/modules-in-depth/) for the difference between the two loaders.

## Trace a quest log

Start with the adventure log from [The Skeleton Frame](/learn/2-1-the-skeleton-frame/). Find the two `article` lines. Before you run the example, point to the last line inside the first article. Where would you put its closing tag?

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render ->
  section '#quests', ->
    h2 'Current Quests'
    article ->
      h3 'Learn HTML'
      p 'In progress'
    article ->
      h3 'Learn CSS'
      p 'Coming soon'
```

The imports bring in MambaView. The function after `render` is the template. `render` returns HTML text and `present` prints it on one line. Here it is with space added so you can follow the nesting.

```html
<section id="quests">
  <h2>Current Quests</h2>
  <article>
    <h3>Learn HTML</h3>
    <p>In progress</p>
  </article>
  <article>
    <h3>Learn CSS</h3>
    <p>Coming soon</p>
  </article>
</section>
```

The second `article` lines up with the first, so the first closes after “In progress”. Each quest has its own heading and status. The `section` holds the heading for the whole group and both articles. Add a third quest at the same depth. Check that the new `<article>` comes after the second `</article>` and before `</section>`. If you only need a list of quest names, try the `ul` and `li` example below.

## Put a changing value on the page

Save the second program as `board.mamba`. In an ES module project, use the same two-line import as before. Run `npx mamba --strict board.mamba`. Suppose two guild members ask for their own quests. Point to the parts of this program that run twice.

```mamba
grab {MambaView} from 'mambascript'

board = MambaView.compile ->
  h2 'Your quests'
  ul ->
    forEvery quest in @quests
      li -> a href: "/quests/#{quest.id}", quest.title
    return

first = [{id: '7', title: 'Bell & banner'}, {id: '8', title: 'Find the key'}]
present board {quests: first, autoescape: yes}
present board {quests: [], autoescape: yes}
```

```html
<h2>Your quests</h2><ul><li><a href="/quests/7">Bell &amp; banner</a></li><li><a href="/quests/8">Find the key</a></li></ul>
<h2>Your quests</h2><ul></ul>
```

`MambaView.compile` builds one function named `board`. Each call supplies a fresh **record**, a set of names and values. Inside the template, `@` stands for the record used by this call. The first time, `@quests` holds two items. Each trip through the loop makes one list item and puts one link inside it. The next time, the loop runs zero times. The heading and the list itself still appear.

Read the first title in the source and then in the output. With `autoescape: yes`, MambaView writes the ampersand as `&amp;` in HTML. The browser displays **Bell & banner**. You’ll use this distinction again when you put a title into an edit form.

> **If you already know JavaScript** — MambaView descends from CoffeeKup and Markaby. It recreates the template function in a scope with helpers for HTML tags. A name from the surrounding file may disappear. Supply changing values through `@` and fixed helpers through [hardcode](/docs/fancy/mambaview-hardcode/). Use `render` for an HTML string or `compile` for a function you can call repeatedly. Tag content is raw by default.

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
| `input type: 'checkbox', checked: yes` | `yes` renders `checked="checked"`. `no`, `nothing` and `missing` leave the attribute out |
| `div data: {role: 'menu'}` | `data: {k: v}` renders `data-k="v"` |
| `br()`, `img src: 'a.png'` | void tags close themselves |
| `text 'raw'`, `h 'user text'` | write raw text, or return text with `<`, `>`, `&` and `"` encoded |
| `doctype 5` | `<!DOCTYPE html>` |
| `comment 'note'` | an HTML comment |
| `tag 'my-widget', {size: 2}, 'hi'` | a tag MambaView does not know by name |
| `mambascript -> …` | a `<script>` whose body is written in MambaScript and compiled |
| `MambaView.render` options `format: yes`, `autoescape: yes`, `locals: {…}`, `hardcode: {…}` | indent the HTML, escape tag content and attribute values, supply local names or bind values at compile time ([MambaView hardcode](/docs/fancy/mambaview-hardcode/)) |

The functions for built-in tags are listed in `MambaView.tags`. Use `tag` for other elements. You can use `_` from the [standard library](/docs/basics/standard-library/) in a template. Use `present` outside it to inspect the finished HTML.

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
Prints `<h1>Hello</h1><p>world</p>` and `<ul id="menu" class="list"><li>tea</li><li>cake</li></ul>`. Each call becomes a tag. The indented function supplies its contents.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render ->
  a href: '/orders', target: '_blank', 'Orders'
  input type: 'checkbox', checked: yes, name: 'paid'
  img src: 'cat.png', alt: 'a cat'
  br()
present MambaView.render -> p disabled: no, hidden: nothing, 'x'
```
Prints `<a href="/orders" target="_blank">Orders</a><input type="checkbox" checked="checked" name="paid" /><img src="cat.png" alt="a cat" /><br />` and then `<p>x</p>`. A record before the content supplies the attributes. Here `yes` sets the flag, while `no` and `nothing` drop the attribute. The `img` and `br` tags close themselves.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render (-> p "welcome #{@name}"), {name: 'Ava'}
present MambaView.render (-> div -> p 'x'), {format: yes}
```
Prints `<p>welcome Ava</p>`, then the `div` and `p` on three indented lines. `@` is the data record. `format: yes` makes the output readable.

### Print punctuation inside a form

Here’s a test you can perform without a database. A visitor typed `<b>Bell</b> & "banner"` as a quest title. Will the angle brackets stay visible? Will the input stop at the first quote?

```mamba
grab {MambaView} from 'mambascript'
template = ->
  h1 @questTitle
  input name: 'title', value: @questTitle

values = {questTitle: '<b>Bell</b> & "banner"'}
present MambaView.render template, values, {autoescape: yes}
```

```html
<h1>&lt;b&gt;Bell&lt;/b&gt; &amp; &quot;banner&quot;</h1><input name="title" value="&lt;b&gt;Bell&lt;/b&gt; &amp; &quot;banner&quot;" />
```

The browser can now display the original title in both places. To see the default with a trusted constant, compare `p '<b>Bell</b>'` with `p h '<b>Bell</b>'` inside a template. The first produces a bold word with the default settings. The second returns HTML character references so the tag names show up as text. Use one encoding step for each value. If you apply `h` to a value that autoescaping will encode again, the reader may see `&lt;` on the page.

With a reusable template, pass `autoescape: yes` to the function you get back. Setting it on `MambaView.compile` alone leaves the text raw.

```mamba
grab {MambaView} from 'mambascript'
paragraph = MambaView.compile -> p @message
present paragraph {message: '<b>tea</b>', autoescape: yes}
```

Prints `<p>&lt;b&gt;tea&lt;/b&gt;</p>`. The browser shows the angle brackets around the tag names.

### Print an order

Save this as `receipt.mamba`. In an ES module project, put `grab _ from 'mambascript/stdlib.js'` first, followed by the two lines from [Set up the example](#set-up-the-example) in place of the named import. Run `npx mamba --strict receipt.mamba`.

Predict the total for two teas at $2.50 and one slice of cake at $4.75. Try to find where the missing cake quantity becomes one.

```mamba
grab {MambaView} from 'mambascript'

receipt = MambaView.compile ->
  doctype 5
  html lang: 'en', ->
    head ->
      meta charset: 'utf-8'
      title "Order ##{@id}"
    body ->
      h1 '.receipt', "Thanks, #{@customer}"
      table ->
        forEvery {item, price, quantity = 1} in @lines
          tr ->
            td item
            td ".qty", "#{quantity}"
            td ".price", "$#{(price * quantity).toFixed 2}"
        return
      addLine = (sum, row) -> sum + row.price * (row.quantity orElse 1)
      total = _.reduce @lines, addLine, 0
      p '#total', "Total: $#{total.toFixed 2}"
      comment 'rendered by MambaView'

order = {id: 7, customer: 'Ava <3', lines: [{item: 'tea', price: 2.5, quantity: 2}, {item: 'cake', price: 4.75}]}
html = receipt {order..., autoescape: yes}
present html.length
present html[0...61]
present html.indexOf('Ava &lt;3') > 0, html.indexOf('<p id="total">Total: $9.75</p>') > 0
```
Prints `369`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" />`, then `true true`. This page is compiled once. A loop over `@lines` takes each line apart ([Destructuring](/docs/basics/destructuring/)), `autoescape: yes` encodes the angle bracket in the customer’s name, and `_.reduce` totals the order. Called from an Express route, `res.send receipt {order..., autoescape: yes}` is the whole response ([Modules](/docs/basics/modules/) for the `grab` lines a server needs).

### Connect the view to Express

For [The Paper Ledger](/learn/4-7-the-paper-ledger/), a controller calls a view function and sends its string. Express can also look up the template by filename when you call `res.render`. Try this separate example in a CommonJS project with MambaScript and Express 5 installed. Create a `views` directory beside `app.mamba`. Save these two short templates first.

**`views/Layout.mamba`**

```mamba fragment
share (content) -> main content
```

**`views/ThankYou.mamba`**

```mamba fragment
share -> layout -> p @name
```

**`app.mamba`**

```mamba
grab express from 'express'
grab {MambaView} from 'mambascript'
grab layout from './views/Layout.mamba'

mambaViewEngine = (filepath, locals, callback) ->
  attempt
    template = require filepath
    options = {autoescape: yes, hardcode: {layout}}
    html = MambaView.render template, {name: locals.name}, options
  onFail err
    return callback err
  callback nothing, html

app = express()
app.engine 'mamba', mambaViewEngine
app.set 'view engine', 'mamba'
app.set 'views', './views'
app.get '/thankyou', (req, res) -> res.render 'ThankYou', {name: 'Ava & Bo'}
app.listen 3000, 'localhost', -> present 'Ready on 3000'
```

From the project root run `npx mamba --strict app.mamba`. Stop any previous listener on that port first. Open `http://localhost:3000/thankyou` and check the page source for `<main><p>Ava &amp; Bo</p></main>`. Stop the server with Ctrl-C.

Follow `ThankYou` from the route to the template file. Express supplies the file path and the values for the visit. Our engine loads that trusted template, chooses the one field it needs and passes the fixed layout through `hardcode`. The last call hands the finished HTML back to Express. On an error the early return keeps the callback from running twice.

## Where it breaks

**A template cannot see the variables around it.** It is re-run inside the scope that defines the tag functions, so a name from the surrounding file can produce this error.

```text
ReferenceError: siteName is not defined
```
Pass the value as data and read it with `@siteName`, give it as `locals: {siteName}`, or bake it in with `hardcode: {siteName}` ([MambaView hardcode](/docs/fancy/mambaview-hardcode/)).

**A variable named like a tag hides the tag.** Inside the template `title`, `header`, `label`, `form`, `option`, `select`, `b`, `i` and every other tag name are functions. A parameter called `title` makes `title title` fail with `title is not a function`. Use a distinct parameter name such as `pageTitle`.

**Keep the template under your control.** MambaView runs the template as code. Give visitors a data field such as `@comment` and keep the template itself in your application. In MambaScript 2.0.4, `MambaView.render` applies render settings to a fresh copy of the top-level fields. Rendering the same record a second time uses the options for that call. Nested objects remain shared. A compiled function uses its argument directly, so give it a fresh record for each call. Choose the top-level field names yourself. `MambaView.render` also reads settings such as `hardcode`, `locals` and `autoescape` from those fields.

**Check where each value lands.** A visitor's text inserted with `p @comment` lands in the page as HTML, script tags included. For tag content, use `h` or turn on `autoescape: yes`. The `text` helper writes raw markup even with autoescaping on. Use `text h(@comment)` for plain text. HTML encoding leaves the destination of a link unchanged. Validate link destinations separately.

**Only the last bare string appears.** `li -> 'returned text'` renders `<li>returned text</li>`, while a body that ends with two bare strings keeps the last.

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

**Void tags drop their content.** `br 'x'` is `<br />` and `img src: 'a.png', -> span 'inside'` is `<img src="a.png" />`. The content is silently ignored.

**A function as an attribute becomes inline JavaScript text.** `button onclick: (-> alert 'hi'), 'Go'` renders the compiled function source into the attribute. The same goes for the body of `mambascript ->`. Neither can see your server's variables, because they run in the browser.

**A loop at the end of a body can collect values.** Our board writes each list item as it goes. The final `return` after the loop avoids building an unused array of results. See the [style guide](/docs/reference/style-guide/).

## Go deeper

- Read MDN on [HTML basics](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content) and [cross-site scripting](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS).
- See the [Foreword](/book/00-foreword/) in *Smooth MambaScript*, the [MambaView overview](/ecosystem/mambaview/) and the [reference](/docs/reference/#mambaview).
- Learn how to [bind fixed values](/docs/fancy/mambaview-hardcode/) and use a shared frame in [The Paper Ledger](/learn/4-7-the-paper-ledger/).
- Compare the receipt in [Kofu’s server rendering guide](https://kofu.codecomeup.com/docs/rendering/). A server can send either result as HTML before the browser runs any scripts. Kofu escapes text passed to a view tag by default.
