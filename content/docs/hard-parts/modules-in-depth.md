---
title: Modules in depth
section: docs
tier: hard-parts
description: How a program is split into files that hide their insides and share a chosen few names, the two module systems the same source compiles to, how a file is found and loaded, and what the loader and the require hook do.
sessions: [4.1, 4.3, 4.4, 6.2]
go-deeper: ["YDKJS: Scope & Closures (2nd ed.) ch8 The Module Pattern — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch8.md", "YDKJS: ES6 & Beyond (1st ed.) ch3 Organization — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules", "Book: 10 Modularity"]
---
# Modules in depth

A *module* is a file with a boundary: everything inside is private unless the file chooses to `share` it, and another file reaches it only by name, with `grab … from`. That boundary is what lets a program grow past one file without every name colliding with every other, and it is why a well-made module can be tested, replaced and read on its own. MambaScript has one spelling for modules, `grab` and `share`, and compiles it to either of the two module systems the platform understands, CommonJS or ES modules, chosen by a flag or by the project's `package.json`. This page explains what the boundary really is, what the two systems do differently at run time, how a file is located, and how `.mamba` files get loaded without a compile step.

> **If you already know JavaScript:** `grab x from 'm'` is `require` or `import`, `share X` is `module.exports = X` or `export default X`, and `share {a, b}` is `module.exports.a = a` or `export {a, b}`; the output kind is `modules: 'esm'`, `mamba -c --esm`, or `"type": "module"`. The CommonJS output is byte-identical to MambaScript 0.5. `import`/`export` are errors with a hint (MS1124); `grab`/`share` must be top level in ES-module output (MS3002). `node --import mambascript/esm.js` is the ESM loader; `require('mambascript')` installs the `.mamba` require hook.

## Syntax

| MambaScript | CommonJS output (default) | ES-module output (`--esm`) |
|---|---|---|
| `grab x from 'm'` | `x = require('m')` | `import x from 'm'` |
| `grab {a, b: c} from 'm'` | a destructured `require` | `import {a, b as c} from 'm'` |
| `grab * as ns from 'm'` | `ns = require('m')` | `import * as ns from 'm'` |
| `grab 'm'` | `require('m')` | `import 'm'` |
| `share X` (once per file) | `module.exports = X` | `export default X` |
| `share {a, b}` | `module.exports.a = a; …` | `export {a, b}` |
| `share {name: expr}` | `module.exports.name = expr` | `name$ = expr; export {name$ as name}` |
| `share {a, b} from 'm'` | `module.exports.a = require('m').a; …` | `export {a, b} from 'm'` |
| `share * from 'm'` | `Object.assign(module.exports, require('m'))` | `export * from 'm'` |
| `waitForIt import('m')` | `await import('m')` | `await import('m')` |

## Examples

```mamba
# the module pattern inside one file: a factory over hidden state is the idea a file-module makes official
makeStats = ->
  values = []
  add: (v) -> values.push v
  mean: -> values.reduce((a, b) -> a + b) / values.length
  size: -> values.length

stats = makeStats()
stats.add 2
stats.add 4
present stats.mean()
present stats.values
present stats.size()
```
Prints `3`, `undefined` and `2`. `values` is private because it is a variable of `makeStats`; the three methods are the public surface. A file is this with the function boundary replaced by the file boundary.

```mamba fragment
# greet.mamba: top-level names are private to the file; share names the public ones
greeting = 'hi'
exclaim = (s) -> s + '!'
shout = (s) -> exclaim s.toUpperCase()
share {greeting, shout}
```
The file exports `greeting` and `shout`; `exclaim` is a helper nobody else can see.

```mamba fragment
# main.mamba: two static imports and one deferred import
grab {greeting, shout} from './greet'
grab * as g from './greet'
present shout greeting
present g.greeting

loadChart = -> waitForIt import('./chart')
```
Prints `HI!` and `hi` when run next to `greet.mamba`. Run this version with `mamba main.mamba` in a CommonJS project. For the ES-module loader include `.mamba` on relative imports. For precompiled ES modules use `.js` to match the emitted files.

```mamba fragment
# one default share, or several named ones; a re-export passes names through
blueprint Router
  constructor: -> @routes = []
share Router

# in another file:
grab Router from './router'
grab {User, Order} from './models'
share {User, Order} from './models'
share * from './helpers'
```
`share Router` is the file's single default; in CommonJS a default share after named shares would overwrite them (MS3003). Pick one style per file. The two `share … from` forms re-export without grabbing first.

```mamba fragment
# a realistic one: the shape of an API project's files
# config.mamba
PORT = Number(process.env.PORT ? 3000)
SECRET = process.env.JWT_SECRET
panic 'JWT_SECRET is required' unless SECRET?
share {PORT, SECRET}

# models/order.mamba
struct Order
  id :: String
  total :: Int
orders = make Map
save = (order :: Order) :: Order -> orders.set order.id, order; order
find = (id :: String) :: Order? -> orders.get(id) ? nothing
share {save, find}

# controllers/orders.mamba
grab {save, find} from '../models/order'
create = (req, res) ->
  {id, total} = req.body ? {}
  unless typeof id is 'string' and id.trim() and Number.isSafeInteger(total) and total >= 0
    return res.status(400).json error: 'invalid order'
  res.status(201).json save {id, total}
show = (req, res) ->
  order = find req.params.id
  return res.status(404).json {error: 'not found'} unless order?
  res.json order
share {create, show}

# server.mamba
grab express from 'express'
grab {PORT} from './config'
grab * as orders from './controllers/orders'
app = express()
app.use express.json()
app.post '/orders', orders.create
app.get '/orders/:id', orders.show
app.listen PORT, -> present "listening on #{PORT}"
```
`config` demonstrates a startup check. The routes here cover module boundaries only. They do not implement authentication or protect against duplicate IDs. The in-memory `orders` map is private to its file, so the only ways to touch it are `save` and `find`, which the type annotations document. This is the layout `mamba init` and the reference applications follow: one concern per file, `grab` at the top, `share` at the bottom.

## What the boundary is

A module is a scope, like a function, with two extras: it runs once, and it has an export surface. The first time any file grabs `./greet`, the platform loads the file, runs its body top to bottom, and remembers the result; every later grab of the same path gets that same remembered object without running the body again. That gives you a singleton for free: a module-level `make Map` or a database connection is created once per process. It also means a module's body is not a function you can call again to get a fresh copy; for that, share a factory (`makeStats`) rather than an instance.

Everything you assign at the top level of a `.mamba` file is a variable of the file, not a property of the global object. In CommonJS output the compiler wraps a non-bare program in a function to guarantee it; in ES-module output the platform guarantees it. The only way a name leaves the file is `share`.

`share X` is the file's one *default*: the whole export is `X`, and a consumer writes `grab X from './x'`. `share {a, b}` adds *named* exports, consumed with braces, `grab {a, b} from './x'`, or all at once with `grab * as x from './x'`. A file should use one of the two styles.

## CommonJS and ES modules

The two systems differ in when they load and what they hand over.

**CommonJS** (`require`) is synchronous and runs at the moment the `require` line executes. The export object is a plain object built as the module body runs: `module.exports.a = a` is a copy of the value at that moment, so a later reassignment of `a` inside the module is not seen outside (a property set on an exported object is, because the object is shared). A module can `require` conditionally or inside a function. It is the default output and the one `node file.js` uses for a plain `.js` file.

**ES modules** (`import`) are resolved before any code runs: the platform reads every `import` line of every file first, builds the whole graph, then runs the bodies in dependency order. Exports are *live bindings*: a consumer sees the current value of an exported variable, not a copy. `import` and `export` must be at the top level, which is why `grab` inside a function is an error in this output (MS3002), and why the compiler hoists every `grab` to the top of the file. A top-level `waitForIt` becomes a real top-level `await`, and the module's dependents wait for it. Node uses this system for `.mjs` files and for `.js` files in a package with `"type": "module"`.

The same MambaScript compiles to both; the choice is `mamba -c --esm` (or `--cjs`), `modules: 'esm'` in the API, or a `"type": "module"` in the nearest `package.json`, which `mamba file.mamba` reads for you. The one dynamic form, `waitForIt import('./chart')`, is the same in both outputs and waits for the dynamic import to resolve to the module namespace.

## Finding and loading a module

A path starting with `./` or `../` is relative to the file doing the grabbing; the extension may be omitted in CommonJS (`./greet` finds `greet.mamba`, `greet.js` or `greet/index.*`), and should be written in full in ES-module output (`./greet.mamba`), where the platform does not guess. A bare name (`express`, `fs/promises`) is a built-in module or a package in `node_modules`, searched upward from the file's folder. A package's `main` or `exports` field says which file a bare name means.

MambaScript files are loaded in three ways:

- `mamba app.mamba` compiles and runs, and installs a hook so that every `.mamba` file the program grabs is compiled on the fly. CommonJS by default; ES modules when the package says `"type": "module"`.
- `node --import mambascript/esm.js app.mamba` runs `.mamba` files as ES modules through Node's loader hooks, with no compile step and no `mamba` command.
- `mamba -c src/*.mamba -o lib` compiles to `.js` files beside or into a folder, for publishing or for a bundler. Add `--esm` or `--cjs` to choose the output.

Under Jest, the `mambascript/jest` transform compiles each `.mamba` file as it is required, in CommonJS normally and in ES modules when Jest runs in ESM mode (`MAMBA_MODULES=esm` forces it).

## Where it breaks

**A module runs once; its top level is not a function.** State created at the top level is shared by every file that grabs the module, for the life of the process. That is what you want for a connection pool or a config object, and a trap for a test suite that expects a clean slate: share a `reset` function, or share a factory.

**`import` and `export` are not MambaScript.** They are rejected with a hint (MS1124) that says to write `grab` and `share`. `import.meta` and `require.main` are platform-specific and have no MambaScript spelling; `__dirname` and `__filename` exist in CommonJS output only.

**`grab` inside a function or an `if`.** Allowed in CommonJS output (it becomes a `require` where it stands) and an error in ES-module output (MS3002), because `import` must be static. Use `waitForIt import('./m')` for a module you want to load conditionally in either output.

**Two default shares, or a default after named shares.** A file has one `share X`. A `share X` written after `share {a}` would overwrite the named exports in CommonJS, so the compiler rejects that order (MS3003), and in ES-module output a second `share X` is rejected too; in CommonJS output two bare `share X` lines compile and the second silently replaces the first. Pick one style per file.

**Destructuring deeper than one level.** `grab {a: {b}} from 'm'` cannot become an `import` (MS3001). Grab `a` and destructure on the next line.

**`grab * from 'm'` needs a name.** Write `grab * as ns from 'm'` (MS3004).

**Omitted extensions in ES-module output.** `grab x from './x'` compiles to `import x from './x'`, which Node refuses to resolve as an ES module. Write `'./x.mamba'` in ESM projects; the loader compiles it.

**Reassigning a shared variable.** In CommonJS, `module.exports.count = count` copies the value at the moment of the share, so `count += 1` later in the module is not seen by consumers. Share a function that reads the variable (`read: -> count`), or share an object and mutate its properties. In ES-module output the binding is live and consumers see the change.

**Circular grabs.** When `a` grabs `b` and `b` grabs `a`, one of them receives a partially-built module (an empty exports object in CommonJS, an uninitialised binding in ESM). Move the shared piece into a third file both can grab, or grab inside the function that needs it (CommonJS) or with `import()` (either).

**`module` is a keyword.** `module App.Models` declares a namespace (the `_module_` helper), so a variable named `module` is not available; use `module.exports` only through `share`.

## In the course

- 4.1 The Runtime Beyond the Browser (What Node.js is, and what Express is): the first file that grabs another — /learn/4-1-the-runtime-beyond-the-browser/
- 4.3 The Listening Door (Create a server with Express): routes, middleware and the error handler in separate files — /learn/4-3-the-listening-door/
- 4.4 The Counter's Three Laws (REST, MVC, and JSON): models, views and controllers as modules, one concern per file — /learn/4-4-the-counters-three-laws/
- 6.2 The Gatekeeper (Nginx, Reverse Proxies, and Process Management): what `node` loads when `pm2` starts your entry file — /learn/6-2-the-gatekeeper/
- Unit 3 addition, "Modules" (`grab`/`share`, CommonJS and ES modules, the loader, `import()`): this page is its deep reading.

## Go deeper

- You Don't Know JS: Scope & Closures, 2nd edition, chapter 8 "The Module Pattern", and ES6 & Beyond, chapter 3 "Organization" (modules) — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch8.md and https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- Smooth MambaScript, chapter 10, Modularity — /book/10-modularity/
- Reference: Modules — /docs/reference/#modules
- Related pages: /docs/basics/modules/, /docs/basics/project-templates/, /docs/basics/command-line/, /docs/hard-parts/scope-and-closures/, /docs/hard-parts/testing-with-jest/
