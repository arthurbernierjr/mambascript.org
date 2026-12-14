---
title: Modules
section: docs
tier: basics
description: Splitting a program across files, sharing what a file offers and grabbing what it needs, in a way that works with both module systems.
sessions: [3.17, 4.1]
go-deeper: ["YDKJS: ES6 & Beyond ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules", "Book: 10 Modularity"]
---
# Modules

A module is one file with its own variables. Nothing inside it is visible from outside unless the file says so with `share`, and nothing from another file is visible inside it unless it asks with `grab`. `share {add, TAX}` offers two names; `grab {add} from "./math"` takes one of them. A file may also share one main thing (`share Greeter`) that another file grabs by whatever name it likes (`grab Greeter from "./greeter"`). The same words load libraries installed with npm (`grab express from "express"`) and the runtime's own (`grab {readFile} from "fs/promises"`).

> **If you already know JavaScript:** `grab`/`share` compile to `require`/`module.exports` (the default CommonJS format) or to `import`/`export` with `mamba --esm` or a `"type": "module"` package; `share X` is the default export, `share {a, b}` named exports; `import` and `export` themselves are errors with a hint; `waitForIt import("m")` is a dynamic import.

## Syntax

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
| `chart = waitForIt import("./chart.mamba")` | load a module later, only when needed |

Paths that start with `./` or `../` are files relative to the current one; bare names are packages. `grab` lines go at the top of the file and `share` at the bottom, by convention. The compiled output is CommonJS unless the project's `package.json` says `"type": "module"` or you compile with `--esm`; the MambaScript source is the same either way.

## Examples

A project of three files:

```mamba fragment
# math.mamba
add = (a, b) -> a + b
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

present add(1, 2), TAX, math.add(2, 2), plus(1, 1)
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
guild = {name: "Night Owls", members: []}
admit = (player) -> guild.members.push player
count = -> guild.members.length

share {admit, count}
share {size: count}

admit "Ava"
present module.exports.count(), module.exports.size(), Object.keys module.exports
```
Prints `1 1 [ 'admit', 'count', 'size' ]`. In a CommonJS program the shares land on `module.exports`, so a single file can show what another file would receive. `guild` itself is not shared and stays private to this file.

```mamba
grab {readFile, writeFile, unlink} from "fs/promises"
grab {join} from "path"
grab {tmpdir} from "os"

file = join tmpdir(), "mamba-menu-#{process.pid}.json"

saveMenu = (menu) -> waitForIt writeFile file, JSON.stringify menu
loadMenu = ->
  text = waitForIt readFile file, "utf8"
  JSON.parse text

waitForIt saveMenu [{item: "tea", price: 2.5}]
menu = waitForIt loadMenu()
present menu[0].item, menu.length
waitForIt unlink file
share {saveMenu, loadMenu}
```
Prints `tea 1`. The shape of a real module: `grab` at the top, functions in the middle, `share` at the bottom, and `waitForIt` where the work is slow ([waitForIt](/docs/basics/waitforit/)).

## Where it breaks

**`import` and `export` are not MambaScript words.** Writing them is an error that tells you the spelling:

```text
app.mamba:1:1  SyntaxError  import is JavaScript; MambaScript spells it differently

  import is how JavaScript loads a module; MambaScript spells it grab.

  Fix: grab express from 'express' for a default export, grab {join} from 'path' for named exports, grab * as fs from 'fs' for a namespace.
```

**`grab` needs `from` unless you only want the side effects.** `grab fs` alone is an error (MS1122); write `grab fs from "fs"`. `grab "./setup"` with a quoted path and no name is the deliberate run-only form.

**One main share per file, and named shares are not a main share.** `share Greeter` and `share Menu` in one file is an error (MS3003): a file has one main value. If a file offers several things, share them by name, `share {Greeter, Menu}`, and grab them with braces. In this CommonJS example, a named grab looks for a property on the main value and gets `missing`. ES modules can reject the missing export before execution:

```mamba fragment
# greeter.mamba shares Greeter as its main value
grab {Greeter} from "./greeter"   # Greeter is missing: wrong shape
grab Greeter from "./greeter"     # right
```

**Grabbing destructures one level deep.** `grab {config: {port}} from "./settings"` is an error (MS3001). Grab `config`, then take `port` out on the next line.

**`grab` and `share` sit at the top level.** Inside a function or an `if` they are errors in ES-module output (MS3002). To load something only when needed, use `waitForIt import("./module")` inside the function instead.

**A module runs once.** The first `grab` runs the file and keeps the result; every later `grab` of the same path receives the same shared values. A counter shared from a module is one counter for the whole program, which is useful for a cache and a surprise for anything else.

**A circular dependency can expose unfinished values.** If two modules load each other, CommonJS can return a partially initialized export. ES modules can throw when code reads a binding before it is initialized. Move the shared piece into a third file both modules can load.

**The output format follows the project, not the file.** In a `"type": "module"` package the same source compiles to `import`/`export`, a top-level `waitForIt` becomes a top-level `await`, and relative paths need their extension (`grab {add} from "./math.mamba"`). The [Modules in depth](/docs/hard-parts/modules-in-depth/) page covers the loader (`node --import mambascript/esm.js`) and mixing the two systems.

## In the course

- 3.17 Modules: `grab`/`share`, CommonJS and ES modules, the loader, `import()` (/learn/3-17-modules/)
- 4.1 The Runtime Beyond the Browser: What Node.js is, and what Express is (/learn/4-1-the-runtime-beyond-the-browser/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 3 "Organization" (modules) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- Smooth MambaScript: 10 Modularity (/book/10-modularity/)
- The Hard Parts: Modules in depth (/docs/hard-parts/modules-in-depth/); Ecosystem: Bundlers (/ecosystem/bundlers/)
- Reference: Modules (/docs/reference/#modules)
