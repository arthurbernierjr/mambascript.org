---
title: MambaView hardcode
section: docs
tier: fancy
description: Give a MambaView template a fixed name, navigation list or helper while letting each render supply its own page data.
sessions: [4.7]
go-deeper: ["MDN: JSON.stringify — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify", "Book: 00 Foreword", "Reference: MambaView"]
---
# MambaView hardcode

The guild board and the edit form share a header. Each visit brings a different page title. You could pass the brand name and the page title every time. What if you could give the template the brand once and let each visit bring just its title?

[MambaView](/docs/basics/mambaview/) has two moments when you can supply a value. **Compile time** is when MambaView builds a function that can print a page. **Render time** is when you call that function with the data for one page. `hardcode` copies a fixed value or helper into the function during compilation. Inside the template, `@` still refers to the record for this render.

Save each example in its own file in a project with MambaScript installed. For a file named `header.mamba`, run `npx mamba --strict header.mamba`.

```mamba
grab {MambaView} from 'mambascript'

brand = {name: 'Cloud Guild'}
template = -> h1 "#{brand.name} / #{@page}"
heading = MambaView.compile template, {hardcode: {brand}}

present heading {page: 'Quest board', autoescape: yes}
brand.name = 'River Guild'
present heading {page: 'Edit quest', autoescape: yes}
```

```html
<h1>Cloud Guild / Quest board</h1>
<h1>Cloud Guild / Edit quest</h1>
```

Why did the second heading keep **Cloud Guild**? Look at where `brand.name` changed. The first call to `compile` had already copied the original record. Try moving the assignment above that call. Both pages now belong to River Guild.

> **If you already know JavaScript** — MambaView rebuilds the template from its source and adds declarations for the `hardcode` names. It serializes data with `JSON.stringify` and wraps each top-level helper function so its receiver is the current render record. A helper loses its original closure. Keep secrets and visitor input out of generated source.

## Syntax

| Form | What it supplies |
|---|---|
| `MambaView.compile template, {hardcode: {brand}}` | A function that knows the copied value of `brand` |
| `MambaView.compile template, {hardcode: {frame}}` | A callable helper if `frame` is a function |
| `heading {page: 'Menu', autoescape: yes}` | Values and escaping settings for one call to the compiled function |
| `MambaView.render template, data, {hardcode: {frame}, autoescape: yes}` | A complete HTML string in one step |
| `MambaView.compile template, {locals: yes}` | A function that looks up local names in the `locals` record you supply at each call |

Use names you control. A tag name like `title` already has a job inside a template. A variable called `pageTitle` leaves the tag available. When you use a compiled function, pass a fresh record and include `autoescape: yes` at each call that prints visitor text.

## Readable alternative

When the guild can change between visits, pass it alongside the page. The `@` on each name shows which values the caller must supply.

```mamba
grab {MambaView} from 'mambascript'

heading = MambaView.compile -> h1 "#{@guild} / #{@page}"
present heading {guild: 'Cloud Guild', page: 'Menu', autoescape: yes}
present heading {guild: 'River Guild', page: 'Menu', autoescape: yes}
```

This time the output is `<h1>Cloud Guild / Menu</h1>` followed by `<h1>River Guild / Menu</h1>`. Start here when every value already travels with the record. Choose `hardcode` when you want a reusable helper or a fixed value to live with the template. Measure performance on your own pages before assuming a speedup.

## Examples

### Wrap a page in the guild header

Read from the bottom up. The caller supplies a title for this visit. The template supplies the body. The frame decides where to put both.

```mamba
grab {MambaView} from 'mambascript'

frame = (content) ->
  header -> a href: '/quests', 'Cloud Guild'
  main content

template = ->
  frame -> h1 @pageTitle

options = {hardcode: {frame}, autoescape: yes}
present MambaView.render template, {pageTitle: 'Bell & banner'}, options
```

```html
<header><a href="/quests">Cloud Guild</a></header><main><h1>Bell &amp; banner</h1></main>
```

`main content` lets the tag run the body function inside the main element. No one needs to join raw HTML strings. Try adding `p @pageTitle` to the header. The hardcoded helper gets the same data as the body, including the title for this visit.

### Give every page the same links

```mamba
grab {MambaView} from 'mambascript'

links = [{href: '/', label: 'Home'}, {href: '/menu', label: 'Menu'}]
template = ->
  ul ->
    forEvery item in links
      li -> a href: item.href, item.label
    return
navigation = MambaView.compile template, {hardcode: {links}}
present navigation()
```

This prints `<ul><li><a href="/">Home</a></li><li><a href="/menu">Menu</a></li></ul>`. Both addresses and both labels belong to the application. No record is needed for this call. If visitors can supply destinations, validate which addresses you allow separately from escaping their labels.

### Keep the rule and change the currency

```mamba
grab {MambaView} from 'mambascript'

money = (amount :: Number) -> "#{@currency}#{amount.toFixed 2}"
template = -> span money @price
price = MambaView.compile template, {hardcode: {money}}
present price {price: 12, currency: '$', autoescape: yes}
present price {price: 9.5, currency: '€', autoescape: yes}
```

Expect `<span>$12.00</span>` and `<span>€9.50</span>`. The helper always uses two decimal places. It reads the symbol from `@currency` each time. This example formats an amount already priced in the selected currency.

## Where it breaks

**An outside name disappears.** What would you expect to fail first here, compiling the function or calling it?

```mamba
grab {MambaView} from 'mambascript'
broken = MambaView.compile -> p missingName
attempt
  broken {}
onFail err
  present err.constructor.name
```

The call prints `ReferenceError` through the error handler. The template runs only when you call `broken`. Read a changing value as `@name` and pass `{name: 'Bo'}`, or include a fixed `missingName` in `hardcode`. Check any helper for outside names too. A formatter that needs a rate defined in your file must receive that rate as an argument, a data field or another hardcoded value.

**A local name needs a value at every call.** The `locals` option lets an existing template keep using a bare name such as `greeting` while taking its value from the current render.

```mamba
grab {MambaView} from 'mambascript'
template = -> p "#{greeting} #{@name}"
welcome = MambaView.compile template, {locals: yes}
present welcome {name: 'Bo', locals: {greeting: 'Hey'}, autoescape: yes}
present welcome {name: 'Cy', locals: {greeting: 'Hi'}, autoescape: yes}
```

This prints `<p>Hey Bo</p>` and `<p>Hi Cy</p>`. Omitting the `locals` record makes this call fail. For a new template, `@greeting` usually makes the source of the value easier to spot.

**The copied shape changes.** A date inside a record becomes a string, a record property holding `missing` disappears and a circular record fails during compilation. Put helpers directly under `hardcode`. A function nested inside a data record gets left out by JSON serialization. Give the compiler only names, helpers and data you chose in your application.

## In the course

In [4.7 The Paper Ledger](/learn/4-7-the-paper-ledger/), follow `frame` from its definition through `renderPage` to the form. Identify which value changes between New and Edit. Try changing the guild name once and checking both pages.

## Go deeper

- Find more options in the [MambaView reference](/docs/reference/#mambaview) and [overview](/ecosystem/mambaview/).
- Read MDN on [JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) to predict how a record will be copied.
- See the [Foreword](/book/00-foreword/) of *Smooth MambaScript* for a page built from nested tag functions.
