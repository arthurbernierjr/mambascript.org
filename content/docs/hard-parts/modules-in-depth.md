---
title: Modules in depth
section: docs
tier: hard-parts
description: Predict a changing count in CommonJS and ES modules, then find out why two imports can see an old setting.
sessions: [3.17, 4.1, 4.3, 4.4, 6.1, 6.2, 6.3]
go-deeper: ["YDKJS: Scope & Closures (2nd ed.) ch8 The Module Pattern — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch8.md", "YDKJS: ES6 & Beyond (1st ed.) ch3 Organization — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: JavaScript modules — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules", "Book: 10 Modularity"]
---
# Modules in depth

One guest arrives. The gatekeeper’s clicker reads one. The sign beside it says zero. The ticket printed at opening time also says zero.

Which number needs fixing? And if all three came from the same file, how could they disagree?

[Modules](/docs/basics/modules/) shows how to pass a value between files. Now we’ll change that value while the program runs. Keep three questions in your notebook.

1. **Which copy?** Trace the request to a loaded module.
2. **When?** Circle the line that reads the number.
3. **Who owns it?** Underline the line that creates a new counter.

> **If you already know JavaScript**, watch the difference between a named CommonJS property and a live ES module binding. MambaScript 2.0.4 also emits different code for `share {count}` and `share {start: count}`. You can predict all three readings from four lines of output.

## Syntax

Use **CommonJS** for the first run. Node loads those files through `require`. For the second run use **ES modules** (ESM), where static imports connect names across files before the importing file’s statements execute.

Read the middle row here in both directions. To offer a value, put the public name on the left of the colon and your local name on the right. To receive it, do the same.

| At the gate | At the sign | Shared name |
| --- | --- | --- |
| `share {count}` | `grab {count} from './gate.mamba'` | `count` |
| `share {start: count}` | `grab {start: initial} from './gate.mamba'` | `start` |
| `share {read}` | `grab {read: current} from './gate.mamba'` | `read` |

### Read the translation

Here are the important operations. A **binding** is the connection between a name and its value. A live binding lets you read the value the name has now. A snapshot preserves the value at the time it was taken.

| MambaScript | CommonJS | ES module |
|---|---|---|
| `grab x from 'm'` | `x = require('m')` | `import x from 'm'` |
| `grab {a, b: c} from 'm'` | Read properties `a` and `b` into `a` and `c` | `import {a, b as c} from 'm'` |
| `grab * as ns from 'm'` | `ns = require('m')` | `import * as ns from 'm'` |
| `grab 'm'` | `require('m')` | `import 'm'` |
| `share x` | `module.exports = x` | `export default x` |
| `share {x}` | `module.exports.x = x` | `export {x}` |
| `share {start: count}` | `module.exports.start = count` | Assign `count` to a temporary, then export that as `start` |
| `share {x} from 'm'` | Read and assign the `x` property | `export {x} from 'm'` |
| `share * from 'm'` | `Object.assign(module.exports, require('m'))` | `export * from 'm'` |
| `waitForIt import('m')` | `await import('m')` inside an asynchronous function | `await import('m')` |

The two `share … from` forms **re-export** values. They let a caller ask one file for names defined elsewhere. They don’t give the forwarding file a local `x` to use. In ESM, `export *` also leaves out a module’s default export. Choose named exports for a group you plan to forward.

## Examples

### One count, three readings

Use Node 24 and Bash. Make a fresh practice directory outside your apps. The two folders will share an installation of MambaScript but have different package types.

```bash
mkdir gate-lab && cd gate-lab
npm init -y
npm install --save-exact mambascript@2.0.4
mkdir cjs esm
printf '{"type":"commonjs"}\n' > cjs/package.json
printf '{"type":"module"}\n' > esm/package.json
```

Save this file as `cjs/gate.mamba`. Which line lets the gatekeeper change the count? Which line makes it possible to read the count without changing it?

```mamba
count = 0
advance = -> count += 1
read = -> count
share {count, advance, read, start: count}
```

Save this one as `cjs/main.mamba`. Think of the columns as the sign, the clicker and the printed ticket. Predict each one after the guest enters.

```mamba
grab {count, advance, read, start} from './gate.mamba'
present count, read(), start
advance()
present count, read(), start
```

Copy the two sources, leaving each package’s settings intact. Run each entry in a separate process.

```bash
cp cjs/gate.mamba cjs/main.mamba esm/
MAMBA_TYPECHECK=error node --require mambascript/register cjs/main.mamba
MAMBA_TYPECHECK=error node --import mambascript/esm.js esm/main.mamba
```

| Moment | CommonJS | ES modules |
|---|---|---|
| Before the guest enters | `0 0 0` | `0 0 0` |
| After `advance()` | `0 1 0` | `1 1 0` |
| After a second `advance()` if you add one before the last line | `0 2 0` | `2 2 0` |

Only the CommonJS sign needs fixing. Try `read()` in the first column there. The second line should become `1 1 0`. A ticket printed at opening time should keep its zero. Undo the edit for the comparisons below.

### Two private histories

Sometimes the problem is the reverse. The East and West gates need separate statistics. Run this standalone example as `cjs/stats.mamba` with `npx mamba --strict cjs/stats.mamba`.

```mamba
makeStats = ->
  values :: Number[] = []
  add: (value :: Number) -> values.push value
  mean: ->
    return nothing unless values.length
    total = _.reduce values, ((sum, value) -> sum + value), 0
    total / values.length
  size: -> values.length

east = makeStats()
west = makeStats()
east.add 2
east.add 4
present east.mean(), east.size()
present west.mean() is nothing, west.size()
west.add 0
present west.mean(), west.size()
```

You get `3 2`, `true 0` and `0 1`. The total starts at zero. A mean needs at least one observation, so an empty history gives back `nothing`. The final line distinguishes an observed zero from an empty list. Change `west = makeStats()` to `west = east`. Why does West now have three observations by the end?

Restore `west = makeStats()`. To offer the factory to other files, move its definition into a new `cjs/history.mamba` and add `share {makeStats}` there. In `cjs/stats.mamba` put `grab {makeStats} from './history.mamba'` above the calls. Run it again. A single copy of the function can create as many histories as you need.

## What the boundary is

Look first for the line that creates the state. The top-level `count = 0` runs when that copy of the gate loads. The array inside `makeStats` is created every time you call the factory. Move the array above the function and the two histories will begin sharing observations. Can you predict the first line of output that will change?

The shared functions can still reach the variables around them. That’s a [closure](/docs/hard-parts/scope-and-closures/). For a smaller public interface try `share {advance, read}`. Remove the other names from the grab and ask `read()` for each current count. A caller can still admit a guest. Only the gate has direct access to its own variable.

When two callers ask for a module, Node checks its cache of loaded modules. In [CommonJS](https://nodejs.org/api/modules.html#caching), ordinary file requests use the resolved filename. [ES modules](https://nodejs.org/api/esm.html#urls) use the resolved URL. Different relative paths can lead to the same module. Two installations of the same package can lead to different copies. Starting another Node process gives you a fresh cache. If the hall needs to remember attendance after a restart, store it outside the process.

## CommonJS and ES modules

From the practice folder, print the translations of the original gate. Leave the files unchanged.

```bash
npx mamba --strict -p cjs/gate.mamba
npx mamba --strict -p esm/gate.mamba
```

Find these lines in the output. Cover the right column before you try to explain them.

| Emitted JavaScript | What changes after the first guest? |
| --- | --- |
| `module.exports.count = count;` | This property still holds the number copied at opening time. |
| `module.exports.read = read;` | The property still holds the same function. Calling it now returns one. |
| `start$ = count;` | The compiler made a temporary variable for the expression. That variable still holds zero. |
| `export { count, advance, read, start$ as start };` | The import named `count` sees one. The import named `start` sees the unchanged temporary. |

**Try an alias at the other end.** In `esm/main.mamba` change the first imported name to `count: sign` and both uses of `count` to `sign`. Run it again. The local name changed. The live connection to the original variable still works. Restore the original for the build below.

**What if the number lives inside an object?** Copying an object reference lets two callers see edits to that same object. Reassigning a local variable to a whole new object leaves anyone holding the old reference looking at the old object. Try the change from `west = makeStats()` to `west = east` again with that distinction in mind.

### Request a module later

Save this as `esm/later.mamba` beside the original gate. Run `npx mamba --strict esm/later.mamba`.

```mamba
grab {advance} from './gate.mamba'

advance()
gate = waitForIt import('./gate.mamba')
present gate.read(), gate.advance is advance
```

The answer is `1 true`. The first reading tells you the guest is already inside. The second compares the two function references. A dynamic `import()` returns a promise for the group of exported names, called a **module namespace**. Both requests reached the same gate. You can put the dynamic request inside a function when only one choice needs that module.

What if loading takes time? An ES module can use top-level `waitForIt`. Its static importers wait for it. In CommonJS output, asynchronous work can run inside a wrapper and the synchronous `require` can finish first. Share an asynchronous function and let the caller wait for its result when both formats need the same behavior.

## Finding and loading a module

Start at the file doing the asking. For `./gate.mamba`, look beside that file. For `../gate.mamba`, go up one directory. Write the extension explicitly. Node requires it for relative ESM paths. An extensionless CommonJS request can accidentally find a stale compiled file beside your source.

For `node:path`, Node supplies a built-in module. For `mambascript/register`, Node looks for an installed package and the requested entry within it. A package can limit which entries are public with its `exports` field.

| Goal | Command from the practice directory |
| --- | --- |
| Run a source entry with strict checks | `npx mamba --strict esm/main.mamba` |
| Preload the CommonJS hook | `MAMBA_TYPECHECK=error node --require mambascript/register cjs/main.mamba` |
| Use the source loader for ESM | `MAMBA_TYPECHECK=error node --import mambascript/esm.js esm/main.mamba` |
| Preview an ES target for a CommonJS source | `npx mamba --strict --esm -p cjs/gate.mamba` |

The `--import` loader uses the nearest `package.json` for each source. A type of `module` selects ESM and the default is CommonJS. For dynamic imports of raw MambaScript source, use the ESM loader. The CommonJS hook alone doesn’t cover that path. Under Jest use the [MambaScript transform](/docs/hard-parts/testing-with-jest/).

### Which value did startup see?

The hall reads settings as it loads. Let’s practice with a harmless sign instead of a credential. Put this in `cjs/notice.mamba`. The first line tells us each time the file’s top level runs.

```mamba
present 'notice loaded'
atOpen = process.env.HALL_SIGN
read = -> process.env.HALL_SIGN
share {atOpen, read}
```

In `cjs/open.mamba`, change the sign between requests for that file. This assignment lasts only for the running process.

```mamba
grab {atOpen, read} from './notice.mamba'
process.env.HALL_SIGN = 'West gate'
grab * as again from './notice.mamba'

present atOpen, again.atOpen
present read(), again.read()
present read is again.read
```

Predict how often you’ll see `notice loaded`. Supply the initial setting for just this command in Bash.

```bash
HALL_SIGN='East gate' MAMBA_TYPECHECK=error node --require mambascript/register cjs/open.mamba
```

```text
notice loaded
East gate East gate
West gate West gate
true
```

The first grab ran the file. The second reused its exports. Both readings of `atOpen` came from the same assignment. Both calls to `read()` looked up the sign after it changed. Move the assignment to the top of `open.mamba` and run again. Now which gate appears on the second line?

In [Claiming Territory](/learn/6-1-claiming-territory/), follow the CommonJS hall’s `grab 'dotenv/config'` to the grab for `accounts.mamba`. That account file captures a setting at load time, like `atOpen`. If you set it later, a check in the entry might see a new value while the account code still has the earlier one. Supply settings before loading their consumers. Keep real values out of diagnostic output.

### Build the two JavaScript files

Here the output will be JavaScript, so change the request in a **copy** of the entry to `'./gate.js'`. The compiler preserves the path you write. Start in the practice directory.

```bash
mkdir esm/src
cp esm/main.mamba esm/gate.mamba esm/src/
```

Edit `esm/src/main.mamba` as described, save it, then run these commands.

```bash
npx mamba --strict -c --esm esm/src/*.mamba -o esm/out
node esm/out/main.js
```

Expect `0 0 0` followed by `1 1 0`. Both files inherit the module type from `esm/package.json`. To compile CommonJS, use `--cjs` under a CommonJS package. Keep targets in separate batches. Without a target flag the CLI uses the first input’s package setting for the batch. The compiler options are `modules: 'esm'` and `modules: 'cjs'`.

### Who loads a file on the web?

An import in a browser starts from a URL. A relative request such as `./gate.js` resolves against the address of the importing module. The web server must return JavaScript with a [JavaScript content type](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules). Getting a successful response containing an HTML fallback page can still produce a module error.

The hall takes a different route for the browser. During the build, webpack follows the client’s imports, uses a loader to compile MambaScript and writes a JavaScript bundle. The browser asks the web server for that bundle. Installing a Node hook on the server won’t teach the browser to run a raw `.mamba` file.

## Check the files together

A ticket costs 250 cents. Someone changes the pricing function to return the text `'free'`. The function’s new return type describes it correctly. What happens to the receipt, which still expects a number?

Use `createProject` for a build tool that checks types across local CommonJS modules. In the top level of `gate-lab`, save the following as `tickets.mamba`. The strings inside the program supply both source files. You only need to save the outer program.

```mamba
grab {createProject} from 'mambascript'

project = createProject()
files = make Map()
original = "cost = (tickets :: Int) :: Int -> tickets * 250\nshare {cost}"
files.set 'price.mamba', original
files.set 'bill.mamba', "grab {cost} from './price'\ncents :: Int = cost 2\npresent cents"
present project.build(files).emitted.length

files.set 'price.mamba', "cost = (tickets :: Int) :: String -> 'free'\nshare {cost}"
attempt
  project.build files
onFail err
  present err.message.split('\n')[0]

files.set 'price.mamba', original
restored = project.build files
present restored.emitted.length, restored.output.size
```

Run `npx mamba --strict tickets.mamba`. You should see this result.

```text
2
bill.mamba:2:1  TypeError  cents is declared as Int, but this value is String
0 2
```

The first build produced two translations. The second stopped in **bill.mamba**, even though you changed **price.mamba**. The new public type forced a check of its caller. The failed attempt left the last successful build intact. Restoring the original source therefore required zero new translations and still returned two outputs. You never saw `500` because the build didn’t run the receipt.

**Try a different change.** Replace `'price.mamba', original` on the line immediately above `restored` with `'price.mamba', original.replace('250', '300')`. This keeps the public type `Int`. Predict which translation will change. Expect `1 2` on the last line. Add `present restored.emitted` to identify the file.

### Project API in 2.0.4

| Call or value | Contract |
|---|---|
| `createProject()` | Start a build session with type errors enabled. Reuse the same object to benefit from earlier builds. |
| `createProject {parser: 'peg'}` | Choose the fallback parser. Pass `'fast'` to select the default parser explicitly. |
| `createProject {typeCheck: 'off'}` | Rebuild changed sources without checking imported types. The only other supported setting is `'error'`. |
| `project.build files` | Pass the **complete** map every time. Use normalized names such as `sales/bill.mamba` and source strings. An omitted name removes that output. An import of a missing local module fails the build. |
| `result.output` | A map of all current source names to CommonJS text. Your tool can write the corresponding `.js` files while preserving the directory layout. |
| `result.emitted` | The names rebuilt by this call, including any callers that needed rechecking. |

Use extensionless relative imports such as `grab {cost} from './price'` so that Node can find the emitted `price.js` beside `bill.js`. The builder follows static local `grab` and `share … from` statements. A dynamic `import()` or a handwritten `require` does not establish that relationship. Check external packages separately.

When two files import each other, the checker treats them as a group. Declare the exported types explicitly and delay any reads that might run before a value is initialized. See the [compiler API](/docs/reference/api/) for the single-file calls and the [field guide](/docs/reference/mambascript-guide/) for a diagram of repeated builds.

## Where it breaks

**The error names a file or package.** Compare the requested path with the actual file in the importer’s directory. MambaScript keeps the path string when compiling. If you move the statistics example to ESM in version 2.0.4, Node can report a missing `mambascript/stdlib`. Inspect the automatically generated import for `_`. In the file that defines `makeStats`, add `grab helpers from 'mambascript/stdlib.js'` at the top and use `helpers.reduce` in place of `_.reduce`.

**The error names an export.** Change `count` to `total` in the two original entries, including both print lines. The CommonJS first column prints `undefined`. ESM rejects the missing name before either print runs. Restore the files. For your own code, check spelling and braces first. Use only one kind of share per file for predictable results. Two defaults trigger MS3003 in ESM. In CommonJS the second replaces the first, and a default following named shares triggers MS3003.

**The error points at the declaration.** The default parser flags JavaScript import declarations with MS1124 and a missing namespace alias with MS3004. The PEG parser can report MS1900 for either. Spell static imports and exports `grab` and `share`. Give a namespace a name with `grab * as gate` before the `from` clause. For ESM keep the pattern one level deep (MS3001) and the statement at the top level (MS3002). Use `import()` when the request depends on a decision made while running.

**A value exists only sometimes during startup.** Trace static dependencies until a file appears twice on one path. In a cycle, CommonJS can expose a partly built export and ESM can expose a value before initialization or fail on an early read. Move the common calculation to a third file both sides can use. If one side just needs to report a result, pass it a callback from the entry.

## In the course

- [3.17 Modules](/learn/3-17-modules/) uses the same two loaders to check a game.
- [4.1 The Runtime Beyond the Browser](/learn/4-1-the-runtime-beyond-the-browser/) introduces Node. [4.3 The Listening Door](/learn/4-3-the-listening-door/) and [4.4 The Counter’s Three Laws](/learn/4-4-the-counter-s-three-laws/) split a server into responsibilities.
- In [6.1 Claiming Territory](/learn/6-1-claiming-territory/), sort three startup problems. Can Node find the hook? Can the hook load the source? Did the hall reach its own settings check?
- In [6.2 The Gatekeeper](/learn/6-2-the-gatekeeper/), ask what happens to an in-memory count when the process restarts.
- In [6.3 The Teleportation Network](/learn/6-3-the-teleportation-network/), trace the hostname and path of a browser request. Which part chooses a web server? Which part helps it find the file?

## Go deeper

- Kyle Simpson, *You Don’t Know JS*, [The Module Pattern](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch8.md) and [Organization](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md), CC BY-NC-ND 4.0.
- MDN’s [JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), [Modularity](/book/10-modularity/) and the [Modules reference](/docs/reference/#modules).
- Review [Modules](/docs/basics/modules/) and [Scope and closures](/docs/hard-parts/scope-and-closures/), then inspect [Project templates](/docs/basics/project-templates/) and the [Command line](/docs/basics/command-line/).
