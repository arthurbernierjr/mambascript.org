## Which process reads the setting?

An environment variable is a named value a process can read when it starts. In Bash you can put a setting before one command. The next command goes back to the shell’s usual settings. This makes it easy to compare two runs of the same tests.

### MAMBA_PARSER

The parser turns your source into a tree the compiler can work with. Use `fast` for the default parser. Use `peg` to compare a result with the fallback. An explicit parser choice passed to the compiler takes priority over this environment setting.

In the [testing dojo](https://codecomeup.com/learn/7-1-sparring-grounds/), keep the tests fixed and change one word.

```bash
MAMBA_PARSER=fast npm test -- --no-cache
MAMBA_PARSER=peg npm test -- --no-cache
```

Compare the names of the tests and their results. A disagreement is worth reducing to the smallest file you can reproduce it with. A passing run tells you about the files Jest loaded.

### MAMBA_MODULES

The `mambascript/jest` transformer uses Jest’s static ES module support flag to choose its output format. Leave this unset for normal use. If you’re isolating a module loading problem, try `cjs` for a CommonJS test project or `esm` for a Jest project already configured to run ES modules. This option controls the code the transformer produces. Jest still needs to know how to load that code.

Try this in the CommonJS dojo. A type error now stops compilation. If Jest says a suite failed to run, check whether it ever reached an assertion.

```bash
MAMBA_MODULES=cjs MAMBA_TYPECHECK=error npm test -- --no-cache
```

If ordinary tests pass but coverage unexpectedly reads zero, run `npm run test:coverage` in the dojo. Its `--no-cache` flag makes Jest transform the files again with the counters it needs. See [Testing with Jest](/docs/hard-parts/testing-with-jest/).

### What about my application?

In [Opening the World Gate](https://codecomeup.com/learn/6-4-opening-the-world-gate/), the compiler can read every file and the server can still refuse to start. The hall checks its own settings before connecting to the database. If you see `JWT_SECRET is required`, check how the server process loads its private settings. Keep their values out of test reports and screenshots.

[Dungeon Trials](https://codecomeup.com/learn/7-2-dungeon-trials/) deliberately rejects settings that could connect a test to a real account database. Open a clean shell for the tests and let the suite create its own database.
