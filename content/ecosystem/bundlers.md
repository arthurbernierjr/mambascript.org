---
title: Bundlers, loaders and test runners
section: ecosystem
description: Use the working webpack loader, the Node require hook, the ES-module loader and the Jest transform with MambaScript 2.0.
---
# Bundlers, loaders and test runners

A `.mamba` file becomes JavaScript before a browser runs it. Choose the integration that matches
where your program runs. Node hooks compile when a module loads; webpack compiles during a bundle;
Jest compiles before a test executes.

| Your project | Integration | Working reference |
|---|---|---|
| Browser application with webpack | `tools/mamba-loader.js` | [MambaScript Cafe](/examples/mambascript-cafe/) |
| Node CommonJS application | `mambascript/register` | The compiler's require hook |
| Node ES-module application | `mambascript/esm.js` | The compiler's ESM hooks |
| Jest test suite | `mambascript/jest` | [Testing with Jest](/ecosystem/jest/) |

## webpack

The full-stack template from [create-mamba-app](/ecosystem/create-mamba-app/) includes the loader
used by MambaScript Cafe. Its source is `tools/mamba-loader.js` in the Cafe repository; it is a
local loader file, not a separately published `mamba-loader` dependency. Keep that file alongside
your webpack configuration, or start with the full-stack template that already includes it.

The loader parses MambaScript, emits ES modules, and returns a source map with the original source
embedded. Type checking warns by default. Use `typeCheck: 'error'` to reject type errors during
bundling. The `parser` option selects `fast` or `peg`. These are the options the current loader
reads; it does not forward arbitrary compiler options.

This is the MambaScript rule to merge into a webpack configuration:

```javascript config
const path = require('path');

module.exports = {
  mode: 'development',
  entry: './src/index.mamba',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'app.js',
  },
  devtool: 'source-map',
  resolve: { extensions: ['.mamba', '.js'] },
  module: {
    rules: [{
      test: /\.mamba$/,
      exclude: /node_modules/,
      use: [{
        loader: path.resolve(__dirname, 'tools/mamba-loader.js'),
        options: { typeCheck: 'error', parser: 'fast' },
      }],
    }],
  },
};
```

The Cafe's full configuration also handles SCSS modules, HTML and shared chunks. The MambaScript
loader compiles the language; those other loaders handle their own file types. See the Cafe's
build guide for the complete application.

## Node with CommonJS

Install MambaScript in your project, then preload its require hook:

```bash config
npm install mambascript
node -r mambascript/register app.mamba
```

A JavaScript entry can install the same hook before requiring a MambaScript module:

```javascript config
require('mambascript/register');
const app = require('./app.mamba');
```

The hook handles `.mamba` modules loaded by `require`. The ordinary `mamba app.mamba` command is
also available. Use [Modules](/docs/basics/modules/) for `grab` and `share` examples.

## Node with ES modules

For a project using native ES modules, preload the ESM loader instead:

```bash config
node --import mambascript/esm.js app.mamba
```

The loader uses Node's synchronous hook API where available and its asynchronous registration API
otherwise. Use a Node release that supports `--import` and module-hook registration. A package
with `"type": "module"` also tells the `mamba` CLI to select ES-module output. To emit JavaScript
explicitly, use `mamba -c --esm app.mamba`.

CommonJS and ES modules have different exports and resolution rules. Keep a project's module
choice consistent; the [modules reference](/docs/hard-parts/modules-in-depth/) explains the output.

## Jest

Use the shipped transform; no Babel step is needed for `.mamba` tests. In `package.json`:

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

Install Jest as a development dependency and MambaScript as the compiler dependency. Run `npm test`.
The transform compiles test files as CommonJS for Jest. The [Jest page](/ecosystem/jest/) gives the
full setup and the parser and type-checking environment switches.

## Vite status

There is no implemented Vite integration in these reference projects. The proposed
The [Kofu preview](/ecosystem/kofujs/) includes its own build command. You can complete the Kofu lessons without a Vite plugin.
Use the working webpack template today, or compile browser scripts to JavaScript before another
bundler consumes them. A `.mamba` suffix alone does not teach a bundler how to compile the file.

## When a build fails

First run the failing file through `mamba` with `--strict`. A language diagnostic should be fixed
in the source; a missing loader path or unresolved import belongs to the bundler configuration.
Keep the original filename and source map so browser errors point back to the `.mamba` file.
Use [Error messages](/docs/reference/errors/) to interpret a compiler code.
