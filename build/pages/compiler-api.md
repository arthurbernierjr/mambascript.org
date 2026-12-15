## Print a program without running it

Suppose the replay booth should display a nine. Did the compiler put the right number in the program? Save this as `inspect.mamba` in a Node project with `mambascript` installed. Run `npx mamba --strict inspect.mamba`.

```mamba
grab MambaScript from 'mambascript'

source = 'present 9'
code = MambaScript.cs2js source, {typeCheck: 'error', bare: yes}
present code
```

Look for `present(9)` in the output. The outer `present` printed a string of JavaScript. The nine inside that string hasn’t been announced yet. This distinction matters when you write a previewer or a build tool. Neither needs to execute the program to show its translation.

## Follow one value through the trees

An abstract syntax tree (AST) describes the pieces of a program and how they fit together. For `present 9`, the call has a name and one argument. The MambaScript tree describes what you wrote. The JavaScript tree describes what the compiler wants to run, including a definition for `present`. The printer chooses the punctuation.

```mamba
grab MambaScript from 'mambascript'

source = 'present 9'
tree = MambaScript.parse source, {filename: 'booth.mamba', typeCheck: 'error', optimise: yes}
program = MambaScript.compile tree, {bare: yes, modules: 'cjs'}
present program.type
present MambaScript.js program

result = MambaScript.jsWithSourceMap program, 'booth.mamba'
present result.code
present result.map.toString()
```

Expect `Program`, two printings of the JavaScript and a map whose `sources` list contains `booth.mamba`. A debugger uses that map to find the original source line for a position in the generated file. The API returns the pieces. Your build tool decides where to save them.

## Parsers

A parser decides which expressions belong together. When diagnosing a difference, hold the source and options constant. Give each call one parser name.

```mamba
grab MambaScript from 'mambascript'

source = 'present 9'
fastTree = MambaScript.parse source, {parser: 'fast'}
pegTree = MambaScript.parse source, {parser: 'peg'}
printTree = (tree) -> MambaScript.js MambaScript.compile tree, {bare: yes}
present printTree(fastTree) is printTree(pegTree)
```

Expect `true` for this example. Equal output for one input tells you nothing about another input. Keep the source that produced the difference. Include the version, options and both results when reporting it.

An explicit `parser` wins over `MAMBA_PARSER`. Without either, `defaultParser` is `'fast'`. The handwritten parser can name an unfinished construct in its diagnostic. The PEG fallback can give a different error message or source position. To try it once, run `npx mamba --parser peg inspect.mamba`. To see individual tokens, try `npx mambascript --tokens -i inspect.mamba`.

## Choose the boundary

| Member | Input | What you get |
|---|---|---|
| `parse` | `source, options` | A MambaScript tree. Supply `filename` for diagnostics. Use `literate` for literate input, `raw` for source information and `optimise` to request the optimisation pass. |
| `compile` | `tree, options` | A JavaScript tree. Choose `modules` as `'cjs'` or `'esm'`. Use `bare` to omit the outer wrapper. `inScope` tells the compiler about existing names. |
| `js` | `program, options` | JavaScript text. Use `format` for printer settings or `compact: yes` for compact output. |
| `jsWithSourceMap` | `program, name, options` | The generated `code` and `map` together. Supply the source filename as `name`. |
| `sourceMap` | `program, name, options` | Just the map. Call `toString()` to serialize it. |
| `cs2js` | `source, options` | JavaScript text in one call. Optimisation defaults on. Parse options go to the parser, `bare`, `stdlibPath` and `modules` go to the compiler, and `compact` goes to the printer. |
| `smoothCompile`, `esCompile` | `source, options` | Bare ES module output. Use a fresh options object because these helpers set options on it. |
| `svelteCompile` | `source, options` | Bare output with compact printing and optimisation on by default. Specify the module format separately. |
| `jsEsm` | `program` | A compatibility printer that rewrites CommonJS text. For new code choose `modules: 'esm'` when compiling the tree. |
| `compileTypedToCS` | `tree` | A legacy source printer with incomplete support for newer syntax such as `waitForIt`. Keep your original source. |
| `VERSION` | | Installed version |

If your output will run directly as an ES module in Node, check its imports. The default generated `_` import uses `mambascript/stdlib`. Node can report `ERR_MODULE_NOT_FOUND` for that extensionless path. Set `stdlibPath: 'mambascript/stdlib.js'` when compiling, or explicitly write `grab _ from 'mambascript/stdlib.js'` in your source.

## Catch a type mistake before printing

`parse` checks types by default and forwards messages to `warn`, which defaults to `console.warn`. Use `typeCheck: 'error'` to stop on a type problem or `'off'` to skip checking. Try changing `'warn'` to `'error'` here. Does the last line still run?

```mamba
grab MambaScript from 'mambascript'

report = (message) -> present message
MambaScript.parse "score :: Number = 'nine'", {filename: 'score.mamba', typeCheck: 'warn', warn: report}
present 'Reached the printer'
```

In warning mode you see the complaint and the final message. In error mode parsing throws a `MambaScript.TypeError` with `message`, `file` and an `errors` array. The shared `reporter` collects errors and warnings. Each parse clears it, so save the diagnostics you need before parsing another file. `inputSource` supplies a source label. Reserve `persistScope` for related inputs that should share type information.

## Rebuild a project

Use `createProject()` when one file imports another. Keep the session alive. Pass a complete map of source strings keyed by normalized filenames with forward slashes on every build.

```mamba
grab {createProject} from 'mambascript'

session = createProject()
files = make Map()
files.set 'score.mamba', "points = 9\nshare {points}"
files.set 'board.mamba', "grab {points} from './score'\npresent points"
first = session.build files
present first.output.size
present session.build(files).emitted.length
```

Expect two outputs on the first build and zero files emitted on the unchanged build. `output` maps source names to CommonJS text. Change an exported type and the project can recheck other files that rely on it.

## Loading and related tools

Loading `mambascript` in Node installs a CommonJS hook. `register()` requests it explicitly. Use `node -r mambascript/register` to preload the hook. It handles `.mamba`, `.kofu`, `.coffee`, `.tcoffee`, `.typed.coffee` and `.litcoffee`. Native modules use a separate loader exposed through `registerEsm()` and `mambascript/esm`.

Use `stdlib` for the collection helpers and `stdlibPath` for the package’s local library path. `MambaView` (also `BlackMamba`) renders templates. `Decision` builds elements. Their package entry points are `mambascript/stdlib`, `mambascript/mambaview` and `mambascript/decision`. For Jest, use the `mambascript/jest` transform.

For a closer look at the implementation, `parsers` exposes both engines. `FastParser` is the default engine and `Parser` loads the fallback. `Preprocessor`, `Nodes`, `Optimiser`, `Compiler` and `Diagnostics` expose internal pieces. Start with the public functions above when building an integration.
