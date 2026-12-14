---
title: Modules
subtitle: grab, share, CommonJS and ES modules, the loader, import()
hook: "grab what you need, share what you made; the same file runs as a CommonJS module or an ES module."
read: 55
artifact: "arena-modules: separate rules and interface modules with a checked entry point"
docs:
  - /docs/basics/modules/
  - /docs/fancy/decision/
  - /docs/hard-parts/modules-in-depth/
say:
  - "A module exports a public surface and imports dependencies."
  - "A shared module instance and a factory that creates independent state offer different ownership contracts."
---

## The hook

Your arena file has become a scroll long enough to hide a second game. The rules, state transitions and screen updates sit together, so changing one risks accidentally changing another. Modules provide boundaries between files and explicit names for what crosses those boundaries. They do not automatically remove shared state or make a circular dependency sensible. Today you split a small program, run it in the correct module mode and prove that moving a function did not change its public contract.

## The idea

A module exports a public surface and imports dependencies. Relative paths are resolved from the importing file; bare names identify packages or built-ins. CommonJS and ES modules are different runtime formats, even when your MambaScript source uses grab and share in both. The compiler’s output mode and the runtime loader must agree. A module usually runs once per resolved identity and may retain state between importers. A factory export creates independent state only when the caller invokes it to do so.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Draw three files: rules, scoreboard and entry. Put an arrow from each importer to each dependency. Predict which file owns the score variable and whether two importers would share it. Then replace that exported stateful object with a factory and predict what two factory calls share. Write the exact command that loads the entry in your chosen mode, including the registered .mamba loader where required. A successful compile and a successful runtime import are separate checks.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: modules

A module is one file with its own variables. Nothing inside it is visible from outside unless the file says so with `share`, and nothing from another file is visible inside it unless it asks with `grab`. `share {add, TAX}` offers two names; `grab {add} from "./math"` takes one of them. A file may also share one main thing (`share Greeter`) that another file grabs by whatever name it likes (`grab Greeter from "./greeter"`). The same words load libraries installed with npm (`grab express from "express"`) and the runtime's own (`grab {readFile} from "fs/promises"`).

> **If you already know JavaScript:** `grab`/`share` compile to `require`/`module.exports` (the default CommonJS format) or to `import`/`export` with `mamba --esm` or a `"type": "module"` package; `share X` is the default export, `share {a, b}` named exports; `import` and `export` themselves are errors with a hint; `waitForIt import("m")` is a dynamic import.

### Syntax

| Form | Meaning |
|---|---|
| `share {add, TAX}` | offer these names (named shares; any number per file) |
| `share {total: computeTotal}` | offer `computeTotal` under the name `total` |
| `share Greeter` | offer one main value (at most one per file) |
| `grab {add, TAX} from "./math"` | take named shares from a file next to this one |
| `grab {add: plus} from "./math"` | take `add`, call it `plus` here |
| `grab Greeter from "./greeter"` | take the main value |
| `grab * as math from "./math"` | take everything as one record |
| `grab "./setup"` | run a file for its effects, keep nothing |
| `grab express from "express"` | a library from `node_modules` |
| `grab {readFile} from "fs/promises"` | a module built into the runtime |
| `share {add} from "./math"` | pass a share straight through |
| `chart = waitForIt import("./chart.js")` | load a module later, only when needed |

Paths that start with `./` or `../` are files relative to the current one; bare names usually identify packages or built-in modules. `grab` lines go at the top of the file and `share` at the bottom, by convention. The compiled output is CommonJS unless the project's `package.json` says `"type": "module"` or you compile with `--esm`; the MambaScript source is the same either way.

### Examples

A project of three files:

```mamba fragment
# math.mamba
add = (a :: Number, b :: Number) :: Number -> a + b
TAX = 0.08
share {add, TAX}
```

```mamba fragment
# greeter.mamba
blueprint Greeter
  constructor: (@name) ->
  hi: -> "hi #{@name}"
share Greeter
```

```mamba fragment
# main.mamba
grab {add, TAX} from "./math"
grab Greeter from "./greeter"
grab * as math from "./math"
grab {add: plus} from "./math"

present add(1, 2), TAX, math.add(2, 2), plus 1, 1
present (make Greeter "Ava").hi()
```
Running `mamba main.mamba` prints `3 0.08 4 2` and `hi Ava`. Named shares, a main share, a whole-module record and a rename, all from two small files.

The forms in one runnable file (the runtime's own modules are always there to grab):

```mamba
grab {readFile} from "fs/promises"
grab path from "path"
grab * as os from "os"
grab {join, resolve: absolute} from "path"

present typeof readFile, typeof path.join, typeof os.platform()
present join("menu", "tea.txt"), absolute(".") is process.cwd()
```
Prints `function function string` and `menu/tea.txt true`. A named grab, a main grab, a namespace grab and a renaming grab, from three built-in modules.

```mamba
guild =
  name: "Night Owls"
  members: []
admit = (player) -> guild.members.push player
count = -> guild.members.length

share {admit, count}
share {size: count}

admit "Ava"
present module.exports.count(), module.exports.size(), Object.keys module.exports
```
Prints `1 1 [ 'admit', 'count', 'size' ]`. In a CommonJS program the shares land on `module.exports`, so a single file can show what another file would receive. `guild` itself is not shared and stays private to this file.

```mamba
grab {readFile, writeFile, unlink, mkdtemp, rmdir} from "fs/promises"
grab {join} from "path"
grab {tmpdir} from "os"

folder = waitForIt mkdtemp join(tmpdir(), "mamba-menu-")
file = join folder, "menu.json"

saveMenu = (path, menu) -> waitForIt writeFile path, JSON.stringify menu
loadMenu = (path) ->
  text = waitForIt readFile path, "utf8"
  JSON.parse text

waitForIt saveMenu file, [{item: "tea", price: 2.5}]
menu = waitForIt loadMenu file
present menu[0].item, menu.length
waitForIt unlink file
waitForIt rmdir folder
```
Prints `tea 1`. This standalone test writes and reads a private temporary file, then removes it. For a reusable module, move the file operations in the test to a separate entry point and add `share {saveMenu, loadMenu}` after the function definitions. Review how the test waits for each operation ([waitForIt](/docs/basics/waitforit/)).

### Where it breaks

**`import` and `export` are not MambaScript words.** Writing them is an error that tells you the spelling:

```text
app.mamba:1:1  SyntaxError  import is JavaScript; MambaScript spells it differently

  import is how JavaScript loads a module; MambaScript spells it grab.

  Fix: grab express from 'express' for a default export, grab {join} from 'path' for named exports, grab * as fs from 'fs' for a namespace.
```

**`grab` needs `from` unless you only want the side effects.** `grab fs` alone is an error (MS1122); write `grab fs from "fs"`. `grab "./setup"` with a quoted path and no name is the deliberate run-only form.

**Choose one main share or several named shares.** Two default shares trigger MS3003 in ES module output. In CommonJS, the second default replaces the first. To expose both names, write `share {Greeter, Menu}`. In the CommonJS example below, compare the two imports one at a time. Grabbing a named property from a default export gives `missing` if that property does not exist.

```mamba fragment
# greeter.mamba shares Greeter as its main value
grab {Greeter} from "./greeter"   # Greeter is missing: wrong shape
grab Greeter from "./greeter"     # right
```

**Grabbing destructures one level deep.** `grab {config: {port}} from "./settings"` is an error (MS3001). Grab `config`, then take `port` out on the next line.

**`grab` and `share` sit at the top level.** Inside a function or an `if` they are errors in ES-module output (MS3002). To load something only when needed, use `waitForIt import("./module.js")` inside the function instead.

**A module runs once.** The first `grab` runs the file and keeps the result; every later `grab` of the same path receives the same shared values. A counter shared from a module is one counter for the whole program, which is useful for a cache and a surprise for anything else.

**A circular dependency can expose unfinished values.** If two modules load each other, CommonJS can return a partially initialized export. ES modules can throw when code reads a binding before it is initialized. Move the shared piece into a third file both modules can load.

**The output format follows the project, not the file.** In a `"type": "module"` package the same source compiles to `import`/`export`, a top-level `waitForIt` becomes a top-level `await`, and relative paths need their extension (`grab {add} from "./math.mamba"`). The [Modules in depth](/docs/hard-parts/modules-in-depth/) page covers the loader (`node --import mambascript/esm.js`) and mixing the two systems.

### Reading laboratory: modules in depth

A *module* is a file with a boundary: everything inside is private unless the file chooses to `share` it, and another file reaches it only by name, with `grab … from`. That boundary is what lets a program grow past one file without every name colliding with every other, and it is why a well-made module can be tested, replaced and read on its own. MambaScript has one spelling for modules, `grab` and `share`, and compiles it to either of the two module systems the platform understands, CommonJS or ES modules, chosen by a flag or by the project's `package.json`. This page explains what the boundary really is, what the two systems do differently at run time, how a file is located, and how `.mamba` files get loaded without a compile step.

> **If you already know JavaScript:** `grab x from 'm'` is `require` or `import`, `share X` is `module.exports = X` or `export default X`, and `share {a, b}` is `module.exports.a = a` or `export {a, b}`; the output kind is `modules: 'esm'`, `mamba -c --esm`, or `"type": "module"`. `import`/`export` are errors with a hint (MS1124); `grab`/`share` must be top level in ES-module output (MS3002). `node --import mambascript/esm.js` is the ESM loader; `require('mambascript')` installs the `.mamba` require hook.

### Syntax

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

### Examples

```mamba
# the module pattern inside one file: a factory over hidden state is the idea a file-module makes official
makeStats = ->
  values = []
  add: (v :: Number) :: Int -> values.push v
  mean: ->
    return nothing unless values.length
    total = _.reduce values, ((sum, value) -> sum + value), 0
    total / values.length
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
exclaim = (s :: String) :: String -> s + '!'
shout = (s :: String) :: String -> exclaim s.toUpperCase()
share {greeting, shout}
```
The file exports `greeting` and `shout`; `exclaim` is a helper nobody else can see.

```mamba fragment
# main.mamba: two ways to grab, and a dynamic import for code you want loaded later
grab {greeting, shout} from './greet'
grab * as g from './greet'
present shout greeting
present g.greeting

loadChart = -> waitForIt import('./chart.js')
```
Prints `HI!` and `hi` when run next to `greet.mamba`. The extensionless imports here assume CommonJS. For the source ESM loader, change both paths to `'./greet.mamba'`. If you compile to JavaScript first, name the emitted file instead.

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
`share Router` is the file's single default; in CommonJS, putting a default after named shares would overwrite them, so the compiler rejects that order with MS3003. Pick one style per file. The two `share … from` forms re-export without grabbing first.

```mamba fragment
# a realistic one: the shape of an API project's files
# config.mamba
PORT :: Number = Number(process.env.PORT orElse 3000)
SECRET = process.env.JWT_SECRET
panic 'JWT_SECRET is required' unless SECRET exists
share {PORT, SECRET}

# models/order.mamba
struct Order
  id :: String
  total :: Int
orders = make Map
save = (order :: Order) :: Order ->
  orders.set order.id, order
  order
find = (id :: String) :: Order? -> orders.get(id) orElse nothing
share {save, find}

# controllers/orders.mamba
grab {save, find} from '../models/order'
grab {SECRET} from '../config'
create = (req, res) -> res.status(201).json save req.body
show = (req, res) ->
  order = find req.params.id
  return res.status(404).json {error: 'not found'} unless order exists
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
`config` fails fast when a secret is missing, and does so once, because a module body runs once. The in-memory `orders` map is private to its file, so the only ways to touch it are `save` and `find`, which the type annotations document. The example shows how to split files. It does not authenticate requests or validate order data. Type annotations alone cannot validate a request body.

### What the boundary is

A module is a scope, like a function, with two extras: it runs once, and it has an export surface. The first time any file grabs `./greet`, the platform loads the file, runs its body top to bottom, and remembers the result; every later grab of the same path gets that same remembered object without running the body again. That gives you a singleton for free: a module-level `make Map` or a database connection is created once per process. It also means a module's body is not a function you can call again to get a fresh copy; for that, share a factory (`makeStats`) rather than an instance.

Everything you assign at the top level of a `.mamba` file is a variable of the file, not a property of the global object. In CommonJS output the compiler wraps a non-bare program in a function to guarantee it; in ES-module output the platform guarantees it. The only way a name leaves the file is `share`.

`share X` is the file's one *default*: the whole export is `X`, and a consumer writes `grab X from './x'`. `share {a, b}` adds *named* exports, consumed with braces, `grab {a, b} from './x'`, or all at once with `grab * as x from './x'`. A file should use one of the two styles.

### CommonJS and ES modules

The two systems differ in when they load and what they hand over.

**CommonJS** (`require`) is synchronous and runs at the moment the `require` line executes. The export object is a plain object built as the module body runs: `module.exports.a = a` is a copy of the value at that moment, so a later reassignment of `a` inside the module is not seen outside (a property set on an exported object is, because the object is shared). A module can `require` conditionally or inside a function. For an explicit CommonJS target, use `.cjs` or set `"type": "commonjs"` for the package.

**ES modules** (`import`) are resolved before any code runs: the platform reads every `import` line of every file first, builds the whole graph, then runs the bodies in dependency order. Exports are *live bindings*: a consumer sees the current value of an exported variable, not a copy. `import` and `export` must be at the top level, which is why `grab` inside a function is an error in this output (MS3002), and why the compiler hoists every `grab` to the top of the file. A top-level `waitForIt` becomes a real top-level `await`, and the module's dependents wait for it. Node uses this system for `.mjs` files and for `.js` files in a package with `"type": "module"`.

The same MambaScript compiles to both; the choice is `mamba -c --esm` (or `--cjs`), `modules: 'esm'` in the API, or a `"type": "module"` in the nearest `package.json`, which `mamba file.mamba` reads for you. The one dynamic form, `waitForIt import('./chart.js')`, works in both outputs. Here `import()` returns a promise and `waitForIt` gives you the module namespace when it resolves.

### Finding and loading a module

A path starting with `./` or `../` is relative to the file doing the grabbing; the extension may be omitted in CommonJS (`./greet` finds `greet.mamba`, `greet.js` or `greet/index.*`), and should be written in full in ES-module output (`./greet.mamba`), where the platform does not guess. A bare name (`express`, `fs/promises`) is a built-in module or a package in `node_modules`, searched upward from the file's folder. A package's `main` or `exports` field says which file a bare name means.

MambaScript files are loaded in three ways:

- `mamba app.mamba` compiles and runs, and installs a hook so that every `.mamba` file the program grabs is compiled on the fly. CommonJS by default; ES modules when the package says `"type": "module"`.
- `node --import mambascript/esm.js app.mamba` runs `.mamba` files as ES modules through Node's loader hooks, with no compile step and no `mamba` command.
- `mamba -c src/*.mamba -o lib` compiles to `.js` files beside or into a folder, for publishing or for a bundler. Add `--esm` or `--cjs` to choose the output.

Under Jest, the `mambascript/jest` transform compiles each `.mamba` file as it is required, in CommonJS normally and in ES modules when Jest runs in ESM mode (`MAMBA_MODULES=esm` forces it).

### Where it breaks

**A module runs once; its top level is not a function.** State created at the top level is shared by every file that grabs the module, for the life of the process. That is what you want for a connection pool or a config object, and a trap for a test suite that expects a clean slate: share a `reset` function, or share a factory.

**`import` and `export` are not MambaScript.** They are rejected with a hint (MS1124) that says to write `grab` and `share`. `import.meta` and `require.main` are platform-specific and have no MambaScript spelling; `__dirname` and `__filename` exist in CommonJS output only.

**`grab` inside a function or an `if`.** Allowed in CommonJS output (it becomes a `require` where it stands) and an error in ES-module output (MS3002), because `import` must be static. Use `waitForIt import('./m.js')` for a module you want to load conditionally in either output.

**Two default shares, or a default after named shares.** A file has one `share X`. A `share X` written after `share {a}` would overwrite the named exports in CommonJS, so the compiler rejects that order (MS3003), and in ES-module output a second `share X` is rejected too; in CommonJS output two bare `share X` lines compile and the second silently replaces the first. Pick one style per file.

**Destructuring deeper than one level.** `grab {a: {b}} from 'm'` cannot become an `import` (MS3001). Grab `a` and destructure on the next line.

**`grab * from 'm'` needs a name.** Write `grab * as ns from 'm'` (MS3004).

**Omitted extensions in ES-module output.** `grab x from './x'` compiles to `import x from './x'`, which Node refuses to resolve as an ES module. Write `'./x.mamba'` in ESM projects; the loader compiles it.

**Reassigning a shared variable.** In CommonJS, `module.exports.count = count` copies the value at the moment of the share, so `count += 1` later in the module is not seen by consumers. Share a function that reads the variable (`read: -> count`), or share an object and mutate its properties. In ES-module output the binding is live and consumers see the change.

**Circular grabs.** When `a` grabs `b` and `b` grabs `a`, one of them receives a partially-built module (an empty exports object in CommonJS, an uninitialised binding in ESM). Move the shared piece into a third file both can grab, or grab inside the function that needs it (CommonJS) or with `import()` (either).

**Avoid naming a variable `module`.** The namespace form `module App.Models` uses that word, and CommonJS supplies a `module` object of its own. An assignment can hide or replace that object. Use `share` for exports.

### Checkpoint: module-contract

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=module-contract
# This browser-safe checkpoint verifies the state contract before files are split.
# The multi-file quest below is verified through its local entry command.
createScoreboard = ->
  score = 0
  add: (points :: Number) :: Number -> score += points
  current: -> score
first = createScoreboard()
second = createScoreboard()
first.add 10
panic 'first factory result changed' unless first.current() is 10
panic 'module factory state shared' unless second.current() is 0
award = (score :: Number, bonus :: Number) :: Number -> score + bonus
panic 'rule changed' unless award(10, 5) is 15
present 'ok: module-contract'
```

### Local loader checkpoint: two real files

The Run button above checks the factory contract without a filesystem. Verify file loading separately. Make a disposable folder with MambaScript installed as a dependency, and save the following as `math.mamba`:

```mamba
add = (left :: Number, right :: Number) :: Number -> left + right
share {add}
```

Save this second file as `main.mamba`. The explicit source extension lets the same import work through either registered loader:

```mamba
grab {add} from './math.mamba'
panic 'module result changed' unless add(20, 22) is 42
present 'ok: module-loader'
```

From that folder, run each command independently. Both must print `ok: module-loader`. If that line is missing, check the loader, imports and assertion in that order.

```bash
node -r mambascript/register main.mamba
node --import mambascript/esm.js main.mamba
```

Do not add a `.js` extension to a filename that still contains MambaScript source. If you compile ahead of time instead, use import paths that name the emitted files and run them under the matching CommonJS or ES module package mode. The loader experiment above intentionally runs the source files directly so resolution and translation are both visible.

## Where it breaks

If you load compiled CommonJS as an ES module, `require` and `module.exports` are unavailable by default. An extensionless path that resolves in CommonJS may fail under the ES module loader. A circular import can expose partially initialized state or unavailable bindings, depending on format and timing. The remedy starts with a dependency diagram and a smaller shared module, not a pile of delayed imports that conceal the cycle.

## Your turn

Create a rules.mamba file exporting one pure scoring function and a main.mamba file importing it. Run the entry and assert a known result. Add a scoreboard factory in a third file and prove that two calls create independent scores. Compile with the mode you intend to run, inspect the output’s import or require shape and execute it with the matching runtime. Record the command and expected output next to the files.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Split a copy of the arena into rules, state and interface modules. Rules receive values and return values; state owns the current game or provides a factory; interface selects elements and registers events. Choose one entry point that wires these together. Keep dependencies acyclic: the rules module must not reach into the interface to update a label. Your evidence includes the dependency diagram, one pure-rule checkpoint, two independent state instances and the actual entry command. For a Node exercise, demonstrate both the CommonJS register path and the ES module loader in separate fixtures, without mixing output modes in one directory. For the browser, load compiled JavaScript modules with a module script or use the project’s documented bundling workflow. Never point a browser script at raw .mamba and assume the Node hook is present there. Finish by running the same gameplay checks before and after the split.

## Side quests

Optional interoperability exercise. Inspect the [Decision module](/docs/fancy/decision/) and identify what its caller supplies. Compare that boundary with the view helpers you will import from Kofu in Unit 4. The course client uses Kofu directly.

Read [Modules](/docs/basics/modules/), [Modules in depth](/docs/hard-parts/modules-in-depth/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

The `module.exports` read is an explicit CommonJS output-inspection experiment: recommended source exports still use `share`. Its cumulative named-share behavior is specific to that target; use the later two-file entry command to test ESM separately. The statistics factory now returns `nothing` before division when it has no values, and its seeded `_.reduce` computes the nonempty total. Never infer that an empty mean is zero unless your domain contract says so.

Explain the difference between a module format and the source language. Point to the entry point and the owner of mutable state. State why importing a cached object can share state while calling an exported factory can create independence. Keep a two-file minimal import fixture; it will save time when the next issue is resolution rather than application logic.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
