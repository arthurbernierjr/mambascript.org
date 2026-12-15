---
title: Modules
subtitle: grab, share, CommonJS and ES modules, the loader, import()
hook: "East scores ten. West hasn’t played yet. Who put ten points on both boards?"
read: 55
artifact: "arena-modules: separate rules and interface modules with a checked entry point"
docs:
  - /docs/basics/modules/
  - /docs/fancy/decision/
  - /docs/hard-parts/modules-in-depth/
say:
  - "I can follow a grab to the file that shares the name."
  - "I can share one factory and call it twice to give two games independent scores."
---

## The hook

The East crowd goes wild. Ten points on the first play! Across the arena, the West captain raises a hand. “Thanks for the points. Can we keep them?”

You check the buttons. Only the East button got pressed. You check the rule. Ten points plus zero really does give ten. Then you spot these two lines in the file that starts the game.

```mamba fragment
grab {board: east} from './scoreboard.mamba'
grab {board: west} from './scoreboard.mamba'
```

Put a coin down for every scoreboard you think those lines create. Look at the names on the left. Look at the filenames on the right. What would you need to see inside that other file to settle the bet?

Keep the coins handy. You’ll build the smallest version of this game that can reproduce the captain’s complaint. By the end, you’ll be able to change how a board keeps score without opening the file that handles a click.

## The idea

A **module** is a file with its own scope and a choice of what to offer other files. A name like `score` can stay inside. A function like `award` can cross the boundary. The file that defines it writes `share {award}`. A file that wants to use it writes `grab {award} from './rules.mamba'`. People call these two actions **exporting** and **importing**. The braces say you’re asking for a particular name.

An **entry point** is the file you ask to start the program. We’ll call ours `main.mamba`. Draw an arrow from `main` to `rules` and read it aloud as “main needs rules.” We call `rules` a **dependency** of `main`. Try reading it backwards. Does adding two numbers require you to know which button somebody pressed?

Here’s a second question for the drawing. If ten people ask for the scoring rule, how many games have started? You can give everybody the same function without starting a single game. In [Scope and closures](/learn/3-13-scope-and-closures/) you made a fresh count by calling a factory. We’ll make the call that starts each game just as easy to find.

## The demonstration

### Set up two small arenas

Use a terminal with Node and npm. These commands use a shell such as Bash and a new folder beside your game. You’ll get two copies of a tiny program and a single local installation of MambaScript. The **Run** button later in the lesson checks the scoring logic even if you’re reading on a device without a terminal.

```bash
mkdir arena-modules && cd arena-modules
npm init -y
npm install mambascript@2
mkdir cjs esm
printf '{"type":"commonjs"}\n' > cjs/package.json
printf '{"type":"module"}\n' > esm/package.json
```

Stay in `arena-modules` for the terminal commands until the browser quest. Leave the two small `package.json` files in place. They tell the tools which set of JavaScript module rules applies in each folder. You’ll compare the results in a moment.

<span id="reading-laboratory-modules"></span><span id="syntax"></span><span id="examples"></span>

### Local loader checkpoint: two real files

Save this in `cjs/rules.mamba`. A scoring play earns a bonus. A missed turn earns zero. A **pure rule** takes the numbers you give it and returns an answer without changing anything outside the call. You can try the missed turn a hundred times without taking points away from a player.

```mamba
award = (score :: Number, bonus :: Number) :: Number -> score + bonus
share {award}
```

Save the next file in `cjs/main.mamba`. Start reading at the first check. Which number is the old score? Which one came from the last play? Work out what the second check can catch that the first would miss.

```mamba
grab {award} from './rules.mamba'

panic 'award' unless award(10, 5) is 15
panic 'zero' if award(10, 0) isnt 10
present "typeof require = #{typeof require}"
present 'ok: module-loader'
```

Suppose a designer quietly changes the rule to award at least one point on every turn. The first check would still pass. The second would stop the program with `zero`. Keep that test on hand when you move the rule into a bigger game.

Copy just the two source files. A **loader** finds a file and prepares it to run. A hook gives Node extra instructions for handling a file type. Run the first pair with the CommonJS hook, then the second pair with the other loader.

```bash
cp cjs/rules.mamba cjs/main.mamba esm/
node -r mambascript/register cjs/main.mamba
node --import mambascript/esm.js esm/main.mamba
```

| Entry | First line | Last line |
|---|---|---|
| `cjs/main.mamba` | `typeof require = function` | `ok: module-loader` |
| `esm/main.mamba` | `typeof require = undefined` | `ok: module-loader` |

The last line answers “Did the scoring rule work?” The first line gives us evidence about the environment. Node provides a local function called `require` to a CommonJS file. In an ordinary ES module that name is absent. Asking for its type lets us observe the difference without trying to call a missing function. Once you’ve compared the two runs, you can leave that line out of your game.

### CommonJS and ES modules

MambaScript translates your program to JavaScript. **CommonJS** and **ES modules** (ESM for short) are two ways that JavaScript files can work together. An identical `grab` in the two source files turns into different instructions. Print the JavaScript for each entry with `-p`. You can also run the sources directly with the MambaScript command.

```bash
npx mamba --strict -p cjs/main.mamba
npx mamba --strict -p esm/main.mamba
npx mamba --strict cjs/main.mamba
npx mamba --strict esm/main.mamba
```

Find `require('./rules.mamba')` in the CommonJS output. At that line the program loads the file and reads its `award` property. In the ES module output look for `import { award }` near the top. The loader connects the names before it runs the body of the entry file. In both runs the rule is ready by the time you reach the checks.

Try aiming the `node --import` command above at **`cjs/main.mamba`**. Which first line do you get? The loader checks the nearest `package.json` for each source file. Here that file still asks for CommonJS. This explains why it was worth making two directories. You could have seen two successful runs of the same format.

### Finding and loading a module

Point at the dot in `'./rules.mamba'`. It means “start beside the file asking for this.” Your terminal is in `arena-modules`, yet the two entries find two different rule files. To prove it, change the expression in the CommonJS copy to `score + bonus + 1`. Run both entries again. Only the CommonJS check should fail. Restore the rule.

A path starting with `../` goes up one folder from the importing file. A name like `'mambascript/decision.js'` asks for part of an installed package. The `node:` prefix in `'node:path'` marks a module supplied by Node. You’ll meet all three styles as soon as you start reading larger programs.

For the next experiment, keep `esm` as the working two-file example you can return to. Work in `cjs` only. This way you can always ask a known good pair of files whether your tools are still working.

<span id="reading-laboratory-modules-in-depth"></span><span id="syntax-2"></span><span id="examples-2"></span>

### What the boundary is

Make `cjs/scoreboard.mamba`. Read from the bottom up first. Put your finger on the line that creates a board. Count how often you’d need to run that line to give each captain a private score.

```mamba
grab {award} from './rules.mamba'

createScoreboard = ->
  score = 0
  add: (bonus :: Number) :: Number -> score = award score, bonus
  current: -> score

board = createScoreboard()
present 'Board ready'
share {board}
```

The two methods close over the same local `score`. Calling `add` asks the rule for the new number and saves it. The assignment gives that number back as the method’s last expression. Calling `current` reads the number without changing it. The file keeps the factory to itself and offers the board it has already made.

Save the two-file test by renaming `cjs/main.mamba` to `cjs/check.mamba`. Put this version of `main.mamba` in its place. Predict the number of times you’ll see `Board ready`, then run `npx mamba --strict cjs/main.mamba`.

```mamba
grab {board: east} from './scoreboard.mamba'
grab {board: west} from './scoreboard.mamba'

east.add 10
present east.current(), west.current()
present east is west
```

You see `Board ready` once, then `10 10` and `true`. On the first request Node runs the module and keeps its exports in a **cache**. The second request resolves to the same file in the same run and gets the same board. The colon gives you a local name for the thing you grabbed. Both names reach one object. Settle the bet with one coin.

Change the last play to `west.add 7` in place of `east.add 10`. The two sevens rule out a stuck East button. Run the same command again. Why do you get sevens instead of fourteens? Each terminal command starts a fresh Node process with its own cache.

### Give the captains their boards

In `cjs/scoreboard.mamba`, replace the last three lines starting at `board =` with the single line `share {createScoreboard}`. Leave the rule import and the whole factory in place. Now replace `cjs/main.mamba` with the following program.

```mamba
grab {createScoreboard} from './scoreboard.mamba'

east = createScoreboard()
west = createScoreboard()
east.add 10
present east.current(), west.current()
present east is west

west.add 7
panic 'East changed' if east.current() isnt 10
panic 'West score' unless west.current() is 7
present east.current(), west.current()
```

Run the entry again. You should get `10 0`, `false` and `10 7`. Follow each call with a coin. You loaded the module once. Which lines put two coins on the table?

![](trace:moduleBoards)

Put yourself in the announcer’s seat. You want the East display and the announcer to agree every time somebody scores. Would you send the announcer `east` or call `createScoreboard()` a third time? Try both by assigning the result to `booth` just before the first play. Add `present booth.current()` at the bottom. Keep the version that lets the announcer see ten. The next time somebody asks whether to share a board, ask which two people should always see the same number.

### Open the replay desk on demand

The teams want to know where to find a replay. Only the replay desk needs the path helper. Save this separate experiment as `esm/replay.mamba` and run `npx mamba --strict esm/replay.mamba`.

```mamba
clipName = (round :: Number) ->
  paths = waitForIt import('node:path')
  paths.posix.join 'replays', "round-#{round}.txt"

present 'Replay desk open'
present waitForIt clipName 2
```

Expect `Replay desk open` followed by `replays/round-2.txt`. The `posix` helper joins the pieces with a forward slash on every platform. We’ve made a filename. No file has been written.

A call to `import()` starts a **dynamic import** and gives back a promise. As in [waitForIt](/docs/basics/waitforit/), the first wait gets us the result we need, here a collection of the module’s exports called a **namespace**. The second wait gets the filename from the asynchronous function. Remove the last line and ask yourself which request the program can now skip. A top-level `grab` would still ask for its dependency when the file loads.

### Checkpoint: module-contract

This version fits on the page so you can press **Run**. It keeps the shared board as a comparison. In the independent game, East earns ten, misses a turn, then earns five. The replay lists only turns that added points. West plays once. Predict the two numbers on each line before you run it.

```mamba run=module-contract
award = (score :: Number, bonus :: Number) :: Number -> score + bonus
createScoreboard = ->
  score = 0
  add: (bonus :: Number) :: Number -> score = award score, bonus
  current: -> score

panic 'award' unless award(10, 5) is 15
panic 'zero' if award(10, 0) isnt 10

shared = createScoreboard()
copy = shared
shared.add 10
panic 'alias' unless copy.current() is 10

east = createScoreboard()
west = createScoreboard()
bonuses = (bonus forEvery bonus in [10, 0, 5] when bonus isnt 0)
rounds = _.map bonuses, (bonus) -> east.add bonus
panic 'East rounds' unless rounds.join(' ') is '10 15'
start = west.current()
panic 'West received East points' if start isnt 0
west.add 7
panic 'West score' unless west.current() is 7
panic 'East changed' if east.current() isnt 15

present "Shared | #{shared.current()} #{copy.current()}"
present "East | #{rounds.join ' '}"
present "West | #{start} #{west.current()}"
present 'ok: module-contract'
```

![](checkpoint:module-contract)

Follow `bonuses` into `_.map`. Each call changes the board once and returns the running total for that turn. Change `west = createScoreboard()` to `west = east` in a scratch copy. Which check catches the mistake before West even gets to play? Put the second call back. The checks here cover the scoring contract. Keep the local two-file test for questions about paths and loading.

## Where it breaks

<span id="where-it-breaks-2"></span><span id="where-it-breaks-3"></span>

**You never see the first line.** Temporarily shorten the path in `esm/main.mamba` to `'./rules'`. Print the compiled file, then run the source. The compiler can translate that line perfectly. Node’s ES module resolver still needs the full filename. Restore the extension. If the error names `mambascript` itself, check that you installed the package in the parent folder and started the command there.

**The missing file is the standard library.** With MambaScript 2.0.3, a program that uses `_` can compile to an ES module that asks Node for `mambascript/stdlib`. If Node reports that it can’t find that path, put `grab _ from 'mambascript/stdlib.js'` at the top of the source file that uses it. Compile again and inspect the import. The explicit file extension matters when Node runs the generated ES module directly.

**The file exists, but the function is missing.** Compare `cjs/check.mamba` and `esm/main.mamba`. In each, try asking for `{bonus}` in place of `{award}` and call `bonus` in both checks. CommonJS can give you a missing property and fail at the call. ES modules can reject the requested name before the checks run. If you meant to call the same rule by a new name, write `grab {award: bonus} from './rules.mamba'`. A file offering one main value with `share award` would instead need `grab bonus from './rules.mamba'` without braces. Restore both files before moving on.

**The game works until you move the display.** Suppose the display grabs the scoreboard, the scoreboard grabs the rules and the rules grab the display to announce a win. Trace the arrows until you get back to where you started. That’s a **cycle**. A module may try to use a value another file hasn’t finished setting up. Have the rule return the result and let the display decide what to say.

## Your turn

Start a fresh pair of folders called `build-cjs` and `build-esm` inside `arena-modules`. Copy the matching `package.json` into each one. This time you’ll run JavaScript you’ve compiled ahead of time. Keep the source examples from the demonstration intact.

In `build-cjs`, write `rules.mamba` and a small `main.mamba` yourself. Start with a known score and check a zero bonus as well. Use `'./rules.js'` in the grab because that’s the file you’re about to produce. Add `scoreboard.mamba` with a factory and let the entry create two boards. Point every local grab at the corresponding `.js` file. Have East earn four twice and West earn six once. Check both results, then print `East 8 | West 6`. Copy the three sources to `build-esm`.

```bash
npx mamba --strict -c --cjs build-cjs/*.mamba -o build-cjs/out
node build-cjs/out/main.js
npx mamba --strict -c --esm build-esm/*.mamba -o build-esm/out
node build-esm/out/main.js
```

Open each generated `main.js` and find the request for the scoreboard. Follow it on disk from that entry’s folder. Your answer should end inside the same `out` directory. If an old source path survived, correct the grab in the source and rebuild. Now try a missed turn in place of East’s second four. Predict which check will stop your program. Update the expected score and the printed line, and rerun the build before testing again.

## The quest

### Give your game one entrance

Make a working copy of [your arena](/learn/3-6-the-arena/). Play one short sequence you can repeat and write down what you see after each action. Include a scoring play, a play that earns nothing and a restart. If the game uses a timer, try restarting while an old turn is still waiting to finish. Use these same actions after the split.

Draw the files below. Each arrow stands for a `grab`. Start at `main` and follow the two requests. One goes straight to `interface`. The other goes to `scoreboard`, which makes its own request for `rules`. A function call can hand a board to another file without adding an arrow back.

![](trace:moduleGraph)

| File | What it offers | What it needs from another game file |
|---|---|---|
| `rules.mamba` | `award`, a pure calculation | Nothing |
| `scoreboard.mamba` | `createScoreboard`, which starts a game | `award` |
| `interface.mamba` | `mount`, which connects controls and paints the screen | Nothing. It receives a board as an argument. |
| `main.mamba` | Starts the game | `createScoreboard` and `mount` |

Adapt the names to your game if you track pairs or lives. Move one responsibility at a time. Run the pure rule check and prove two games can advance independently before connecting a single button. In the interface, select the elements inside `mount`. Register each handler once. On a click, ask the board to update, then read it to paint the result. Your entry can finish with `board = createScoreboard()` and `mount board`.

Use the bundle workflow from the original arena. Keep the four sources together in the game folder with local grabs ending in `.js`. Run these commands **from that game folder** with MambaScript and esbuild installed there.

```bash
npx mamba --strict -c --cjs rules.mamba scoreboard.mamba interface.mamba main.mamba -o out
npx esbuild out/main.js --bundle --platform=browser --outfile=app.bundle.js
```

Only run the second command after the first succeeds. Keep the page’s `<script src="./app.bundle.js" defer></script>`. Serve the page in your usual local preview and repeat your sequence. If you use native browser modules instead, compile to ESM, serve the generated files with browser-resolvable imports and use a module script for the entry. The browser has no Node hook for raw MambaScript.

After two restarts, score once. If you earn three times the points, check how many times you registered the handler. A restart should reset game state without wiring the same button again. Compare your before and after notes, including a win and a loss. Keep the dependency drawing, the rule and independence tests, both Node loader commands with their output and the command that built the game you played.

### One page, two entry points

Try the gate counter in [Kofu’s Hydration guide](https://kofu.codecomeup.com/docs/hydration/). On paper, start one line at `main.mamba` and another at `client.mamba`. Follow the imports through the routes to `Home` and finally to `rules`. Which files did you write only once? Which of them need to work in both environments?

Read the document response in the browser’s Network panel. Find the counter before you touch the button. Click **Admit one** and compare the page with the response you saved.

![](checkpoint:hydrate)

The server supplied the first view. The browser’s copy of the program handled the click. Both can import the same rule without sharing a live count. Reload the page to test that claim. Where would you put the count if somebody at a different gate needed to see it too?

## Side quests

- Try the rename in [Modules](/docs/basics/modules/). Which name does the caller get to choose? Which one has to match the file?
- In [Modules in depth](/docs/hard-parts/modules-in-depth/), predict which of three readings changes when the count advances. Can you make both formats agree by asking a function for the latest number?
- For optional interoperability practice, inspect [Decision](/docs/fancy/decision/). Find the two functions its caller supplies. Who creates an element and who puts it on screen? The course uses Kofu directly in Unit 4.

## Before next session

Commit your source, checks and rehearsal notes to your learning repository. Save the two-file examples where you can run them again. Point to the line that lets the announcer share East’s score and the line that keeps West independent.

Keep one generated entry handy for [the next session](/learn/3-18-reading-your-compiled-javascript/). You’ve already found the JavaScript behind a grab. Can you also find the exact line where an East play changes the score?
