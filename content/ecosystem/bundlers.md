---
title: Bundlers, loaders and test runners
section: ecosystem
description: Follow a MambaScript file through webpack, choose a Node module hook or teach Jest how to run a MambaScript test.
---

# Bundlers, loaders and test runners

Start with the program opening your `.mamba` file. A webpack build needs a way to turn that file into a JavaScript module. Node can compile it when the module loads. Jest can compile it just before a test runs. Each tool has its own place to connect the compiler.

| What are you running? | Where to look |
|---|---|
| [Kofu starter](/ecosystem/kofujs/) | `npm run dev` runs the Kofu CLI. The starter includes its build setup. |
| [Quest board](/learn/4-10-the-illusionist-s-primer/) | webpack calls the loader compiled from `tools/mamba-loader.mamba`. |
| [MambaScript full-stack starter](/docs/basics/project-templates/) | webpack calls the supplied `tools/mamba-loader.js`. |
| CommonJS program in Node | Preload `mambascript/register`. |
| ES module program in Node | Preload `mambascript/esm.js` and check the package type. |
| MambaScript tests in Jest | Set the transform to `mambascript/jest`. |

For a quick experiment, use Node.js 24. If you’re working in a course project, keep its dependencies and scripts. For the Node and Jest exercises below, start in an empty folder with `npm init -y` and `npm install mambascript`.

## webpack

What happens when the board’s entry file asks for `'./App'`? A **bundler** follows imports and assembles the code a browser needs. webpack checks the extensions in `resolve.extensions`, finds `App.mamba` and looks through its rules. The matching rule points to a **loader**, a function that converts one file at a time.

Here’s the loader from the [quest board demonstration](/learn/4-10-the-illusionist-s-primer/#the-demonstration). Save it in `tools/mamba-loader.mamba` if you’re following that setup.

```mamba
grab MambaScript from 'mambascript'
share (source) ->
  MambaScript.cs2js source, {
    bare: yes
    modules: 'esm'
    typeCheck: 'error'
    filename: @resourcePath
  }
```

The plain arrow lets webpack supply the receiver. Its `@resourcePath` gives the compiler the name of the file being converted. The output keeps ES module imports visible to webpack. `typeCheck: 'error'` stops the build on a type error.

The board’s `npm run prepare:webpack` compiles both the configuration and this loader before webpack starts. Look in `.build/tools` for `mamba-loader.js`. In `webpack.config.mamba`, find that same path under `module.rules`. Run `npm run build` and open `dist/index.html` in your editor. The script tag points to `app.js`. That’s the browser’s entry to the finished bundle.

The [create-mamba-app](/ecosystem/create-mamba-app/) full-stack template and [MambaScript Cafe](/examples/mambascript-cafe/) each include a local JavaScript loader. Keep the supplied file with its configuration. You don’t need to install a package named `mamba-loader`.

These two loaders accept `parser` (`fast` or `peg`) and `typeCheck` as rule options. The template defaults to type errors stopping the build. The Cafe defaults to warnings. When source maps are enabled, their loaders include the original source in the map so development tools can show you the line you wrote. The shorter board loader above returns just the generated code.

## Node with CommonJS

Create `app.mamba` in your practice folder.

```mamba
title = 'Copy the roster'
present "Open quest: #{title}"
```

Run these commands from the directory containing `package.json`.

```bash
npx mamba --strict app.mamba
node -r mambascript/register app.mamba
```

Both should print `Open quest: Copy the roster`. The first uses the compiler’s command line. The second tells Node to load the CommonJS hook before opening the entry file. This is useful when a Node program loads more MambaScript files through `require`. Use [Modules](/docs/basics/modules/) to try your own `grab` and `share`.

## Node with ES modules

Keep the first exercise intact. In the same practice folder make a separate `esm` directory. Give it its own `package.json` containing `{"type":"module"}`. Copy `app.mamba` into that directory and run the following from the parent.

```bash
node --import mambascript/esm.js esm/app.mamba
npx mamba --strict --esm -p esm/app.mamba
```

The first command runs the source. The second prints the JavaScript the compiler would produce. The loader checks the nearest `package.json` for each file to choose its module format. For a relative ES module import, write the complete path including the file extension. The [modules guide](/docs/hard-parts/modules-in-depth/) shows how to change those paths when you build a directory of JavaScript files.

## Jest

From the practice folder, pin the two packages that match file paths and install Jest.

```bash
npm pkg set overrides.glob=14.0.6 overrides.minimatch=11.0.13
npm install --save-dev --save-exact jest@30.5.2
```

In the practice folder’s root `package.json`, set the `test` script and add the `jest` property shown below. Keep the other properties and any other scripts.

```json config
{
  "scripts": { "test": "jest" },
  "jest": {
    "testEnvironment": "node",
    "moduleFileExtensions": ["mamba", "js", "json"],
    "transform": { "\\.mamba$": "mambascript/jest" },
    "testMatch": ["<rootDir>/tdd/**/*.spec.mamba"]
  }
}
```

Create `tdd/board.spec.mamba`.

```mamba
it 'counts only open quests', ->
  quests = [{done: no}, {done: yes}]
  open = _.filter quests, (quest) -> not quest.done
  expect(open.length).toBe 1
```

Run `npm test -- --runInBand`. Change the expected number to two, run again and read the failure. Restore one. `testMatch` chooses the test file. `transform` tells Jest how to compile it. This setup uses CommonJS. [Testing with Jest](/docs/hard-parts/testing-with-jest/) covers strict checking and running the suite with each parser.

## Vite status

These examples supply build commands for webpack and the Kofu CLI. They don’t include a Vite plugin. For a different bundler, one option is to compile the source to JavaScript first and point the bundler at that output. Check the import paths in the generated files before running the build.

## When a build fails

- **A file or loader is missing.** Start at the configuration’s entry path. Check the extension list, the matching rule and the loader’s actual filename. In the quest board, rerun `npm run prepare:webpack` if `.build` is missing.
- **The compiler names a source line.** Try `npx mamba --strict -p src/App.mamba` from the board project. This checks and prints the module without running browser code in Node. Use the [error guide](/docs/reference/errors/) to interpret a diagnostic.
- **The build passes but the page is empty.** Inspect the generated HTML and the request for the script in the Network panel. If the script loaded, check the first browser error and compare the id in the page with the one the mount call looks up.
