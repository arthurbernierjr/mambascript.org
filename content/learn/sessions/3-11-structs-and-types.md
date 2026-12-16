---
title: Structs and Types
subtitle: struct, :: annotations, nullable, arrays, function types, --strict and the warnings
hook: "Say what shape a value has and let the compiler tell you, in a sentence with a fix, where you broke the promise."
read: 55
artifact: "typed-scoreboard.mamba: shape contracts plus runtime boundary validation"
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/reference/errors/
say:
  - "A struct names a record shape; an annotation says what a value or function is expected to provide."
  - "A type annotation checks a declared relationship; runtime validation still decides whether external input is acceptable."
---

## The hook

Bron finished the dungeon with ten points. Cy earned seven. The winner gets a crown and the team gets a coin for each point. You load the saved game, check both names and both scores, and hit **Pay team**. Out come 107 coins.

The players would like to run another round before you fix it.

```mamba
bron = JSON.parse '{"name":"Bron","score":"10"}'
cy = JSON.parse '{"name":"Cy","score":7}'
present "#{bron.name}: #{bron.score}"
present "#{cy.name}: #{cy.score}"
present "Coins: #{bron.score + cy.score}"
present typeof bron.score, typeof cy.score
```

The two labels look perfectly reasonable. The last line prints `string number`. When one side of `+` is text, these values join as text. Reverse the order of the players and predict the payout. Try it. Now take the quotes off the ten **inside** the saved record and repeat both orders.

By the end of this session you’ll have a scoreboard that refuses the bad save, says which player needs attention and leaves the last good scores on screen. You’ll also make a deliberate mistake in your own source and learn to spot it before the first coin drops.

## The idea

Think about when you learn each score. You wrote Cy’s score in a test file yesterday. Your compiler gets to see that file. Bron might send his save next Tuesday, long after you’ve shipped the game. Your running program gets to see that save. You need a way to ask the same question at both times.

A **type annotation** gives the compiler an expectation. Read `score :: Number` out loud as “score should be a number.” A **struct** gives a group of expectations a name. Write `ScoreEntry` once and you can talk about one player, a list of players, or a function that turns a player into a line of text. MambaScript removes the type information as it generates JavaScript.

A **validator** is an ordinary function you write. It runs whenever you call it, so it can inspect the values that actually arrive. Pick a rule for your game. Here scores may include fractions, must be finite and can never go below zero. Even if you knew for certain you’d receive a number, you’d still need to enforce that last rule. A perfectly good number can make a lousy score.

### Place your bets

Before you run the next examples, make two columns in your notes. Label them **Will strict mode let this run?** and **Would I pay the team?** Give each of these cases a row.

- Your source says `score :: Number = "10"`.
- Your source says `score :: Number = -2`.
- Your source says `score :: Number = JSON.parse '"10"'`.
- Your source says `score :: Number = 0`.

For the third row, trace the two sets of quotes with your finger. The outside single quotes delimit a MambaScript string. The inside double quotes are part of the JSON that the parser receives. Take a guess even if that distinction feels slippery. We’re going to test it in isolation.

One more prediction. Sketch the signature of `totalScore`. If you receive a whole list of players and pay one amount, which end of the signature needs square brackets? Keep that sketch beside you as we build the calculation.

## The demonstration

Use a scratch file for each example. Run it with `npx mamba --strict scratch.mamba`. Later you’ll assemble the pieces in `typed-scoreboard.mamba`. The checkpoint stands on its own, so you can also run it here in the lesson.

### 1. Give the formatter one job

```mamba
struct ScoreEntry
  name :: String
  score :: Number

formatEntry = (entry :: ScoreEntry) :: String ->
  "#{entry.name}: #{entry.score}"

aria :: ScoreEntry =
  name: 'Aria'
  score: 0

present formatEntry aria
present formatEntry {name: 'Bron', score: 10}
```

The first three lines describe the fields a player needs. The blank line is a good place to pause. How many players exist so far? Zero. The first actual player appears at `aria`. The second is a short record passed directly to the formatter. Both records fit because they supply the right fields with the right types. You don’t have to call a constructor.

Inside the parentheses, `entry :: ScoreEntry` tells the checker what the formatter can expect from its caller. After the parentheses, `:: String` tells the caller what the formatter promises in return. The last expression builds that string. The two lines of output should be `Aria: 0` and `Bron: 10`.

In the second call, change `score: 10` to `score: "10"`. Run the whole file again in strict mode. Did Aria get a line this time? A mismatch anywhere in this example stops compilation before even the first `present` runs. Repair the score, then try changing the formatter’s last expression to `entry.score`. Which promise did you break this time? Restore the text before moving on.

### 2. Read a diagnostic all the way down

Put exactly one line in a new file named `bad.mamba`. Type `score :: Number = "10"` and save it. Run `npx mamba --strict bad.mamba`. Here are the parts to locate in your terminal.

```text
bad.mamba:1:1  TypeError  score is declared as Number, but this value is String

> 1 | score :: Number = "10"
    | ^^^^^^^^^^^^^^^^^^^^^^

  score :: Number means every value assigned to score must be Number. The value on this line is String.

  Fix: make the value Number, or change the annotation to score :: String if String is what you meant.

  See https://mambascript.org/docs/reference/errors#ms2001
```

The first two numbers after the file name point to line one, column one. The underline covers the assignment. The final link ends in `#ms2001`. That’s where to find the diagnostic code, MS2001, even when the headline just says TypeError. You can also run `npx mamba --strict --json bad.mamba` and read the `code` field directly.

The compiler offers two plausible repairs because it doesn’t know your game. A jersey number like `"007"` could reasonably stay a string. Here we add scores, so take the quotes off the ten. Before you do, append `present score` on a second line and run `npx mamba bad.mamba` without the flag. The default mode warns and then prints `10`. Switch back to strict mode and the warning becomes a build failure. Now make the repair and run again.

### 3. Pay the team once

```mamba
struct ScoreEntry
  name :: String
  score :: Number

addScore = (sum :: Number, entry :: ScoreEntry) :: Number ->
  sum + entry.score

totalScore = (entries :: ScoreEntry[]) :: Number ->
  _.reduce entries, addScore, 0

players :: ScoreEntry[] = [
  {name: 'Aria', score: 0}
  {name: 'Bron', score: 10}
  {name: 'Cy', score: 7}
]

present totalScore players
present totalScore []
```

Compare the function with your sketch. The brackets sit on the input. Each step takes the amount so far and one entry, then hands the next step a new amount. If you wanted to describe the callback itself, you could write its type as `(Number, ScoreEntry) -> Number`. The word after the arrow describes what comes back. In the function definition above, the expression after the arrow actually does the work.

Trace the money with three coins on paper. The running total starts at zero. Aria leaves it at zero, Bron takes it to ten and Cy takes it to seventeen. Cross everyone off the list. With nobody to visit, the starting value is the final answer. That explains the two lines of output, `17` and `0`.

Try a function type on a variable. Here’s a tiny way to give the announcer a choice of voice without changing any scores.

```mamba
announce :: (String, Number) -> String = (name, score) ->
  "#{name} earned #{score} points!"
present announce 'Cy', 7
```

Swap the two arguments in the call. Read the disagreement, put them back, then change the sentence to something your arena announcer would actually shout. Keep the result a string. The caller gets the same kind of answer in every voice.

### 4. Let a player be absent

```mamba
struct ScoreEntry
  name :: String
  score :: Number

scoreFor = (entries :: ScoreEntry[], name :: String) :: Number? ->
  player = _.find entries, (entry) -> entry.name is name
  return nothing unless player?
  player.score

players :: ScoreEntry[] = [{name: 'Aria', score: 0}]
forEvery name in ['Aria', 'Ghost']
  points = scoreFor players, name
  label = if points? then points otherwise 'no entry'
  present name, label
```

The question mark on `Number?` belongs to the type. A nullable number can hold a number, `nothing` or `missing`. This lookup deliberately returns `nothing` when it cannot find a player. The question mark on `points?` is a test that runs. It answers yes for zero. Aria gets `0` and Ghost gets `no entry`.

Replace `points?` with `points` for one run. Both players disappear into the same category because zero counts as false in a condition. Put the question mark back. If your arena awards a participation badge to anyone who entered, which player should get one?

### 5. See what slips through

```mamba
score :: Number = JSON.parse '"10"'
present typeof score
present score + 7
```

Strict mode lets this one run. You’ll see `string` and `107`. The checker treats the result of this call as `Any`, a type that can pass through the assignment. The JavaScript that runs still receives the original string. To inspect it, use `npx mamba --strict -p scratch.mamba` and find the line containing `JSON.parse`. Look for anything on that line that would turn the result into a number or reject a string.

Try the second and fourth rows from your notes too. Both numeric literals fit the annotation. Only zero qualifies for this arena. That leaves us with two jobs at the entrance to the scoreboard. Inspect the shape of each record, then enforce the scoring rules.

![](trace:scores)

### Checkpoint: typed-scoreboard

Predict the exact lines that should appear for Aria and Bron. This program receives two separate saves. It can report each one independently. In the quest, a whole team arrives in one save and you’ll have to decide whether to replace the board at all.

```mamba run=typed-scoreboard
struct ScoreEntry
  name :: String
  score :: Number

formatEntry = (entry :: ScoreEntry) :: String -> "#{entry.name}: #{entry.score}"

problem = (entry) :: String? ->
  return 'expected a record' unless entry?
  return 'expected a record' if typeof entry isnt 'object' or Array.isArray entry
  return 'name must be text' if typeof entry.name isnt 'string'
  return 'score is missing' unless entry has 'score'
  return 'score must be a number' if typeof entry.score isnt 'number'
  return 'score must be finite' unless Number.isFinite entry.score
  return 'score must be at least zero' if entry.score < 0
  nothing

aria = JSON.parse '{"name":"Aria","score":0}'
bron = JSON.parse '{"name":"Bron","score":"10"}'
panic 'zero rejected' if problem(aria)?
panic 'format failed' unless formatEntry(aria) is 'Aria: 0'
panic 'string score accepted' unless problem(bron) is 'score must be a number'
panic 'null accepted' unless problem(nothing) is 'expected a record'
panic 'array accepted' unless problem([]) is 'expected a record'
panic 'number accepted' unless problem(7) is 'expected a record'
panic 'bad name accepted' unless problem({name: 7, score: 0}) is 'name must be text'
panic 'missing score accepted' unless problem({name: 'Cy'}) is 'score is missing'
panic 'infinity accepted' unless problem({name: 'Cy', score: Infinity}) is 'score must be finite'
panic 'negative accepted' unless problem({name: 'Cy', score: -1}) is 'score must be at least zero'

present "Accepted | #{formatEntry aria}"
present "Rejected | Bron: #{problem bron}"
present 'ok: typed-scoreboard'
```

![](checkpoint:typed-scoreboard)

Read the early returns from top to bottom. A save containing `null` becomes `nothing`, so the very first check stops us before we try to read a field. Arrays also count as objects in JavaScript, which explains the separate array test. Once we can safely inspect fields, we ask whether the record has a score. A score of zero passes that test.

Why bother with the finite check? Try `JSON.parse '1e400'` in a scratch file and print the result. That number is too large to represent as a finite JavaScript number. The team definitely doesn’t get that many coins.

## Where it breaks

**The wrong guard can hide two different bugs.** Try testing `entry.score` for truth. Zero will look absent and the string `"10"` will look fine. Test whether the field exists, then test its kind. A message that says “score is missing” sends you hunting for a missing key. “Score must be a number” sends you hunting for stray quotes.

**A guard protects the running program.** The current checker still sees a value declared as `Number?` as nullable inside `if points?`. This is called a lack of *type narrowing*. Try declaring `points :: Number? = 0` and putting `amount :: Number = points` inside that guard. Strict mode reports MS2001. For a display, choose the text to show in each branch as we did for Ghost. For a payout, calculate from the complete, validated list.

**A filtered loop can quietly lose a teammate.** Printing just the players with positive scores makes a reasonable highlight reel. Importing just the players who pass validation would let a damaged save replace the previous board with half a team. Stop on the first invalid row and keep the original board intact.

## Your turn

Close the demonstration and build `typed-scoreboard.mamba` from your notes. Start with `ScoreEntry`, a typed formatter and a typed total function. Use `panic` checks for an empty list, one zero and two positive scores. Give the two positive players different scores so a function that doubles the first score can’t pass. Run `npx mamba --strict typed-scoreboard.mamba`.

Add a lookup for Aria and Ghost. Prove the answers differ even when Aria finishes with zero. Then build a validator that can explain which field failed. Test it with one changed field at a time. Try a number as the name, a missing score, a quoted score and a negative score. Which of those records would satisfy the struct if written as a literal?

For a victory announcement, use a filtered loop to print a line for each player who earned points. Check the original list afterwards. Aria should still have her place on the full board. Keep the announcement separate from your import decision.

## The quest

### Rescue the last good save

Work on a copy of your arena scoreboard. For a solo game, add a separate practice board beside it. Use the team below as fictional players and keep their imported scores separate from the real game. Give it an import function that accepts a JSON string. Here’s the team the judges will use for the first round.

```json
[{"name":"Aria","score":0},{"name":"Bron","score":10},{"name":"Cy","score":7}]
```

**Parse the save.** Put just the `JSON.parse` call under `attempt`. In `onFail`, return a record with `ok: no`, `kind: 'parse'` and a reason. If the text parses but the result is a single record instead of a list, return a shape failure. Neither case has a player index yet. Keep calculations outside the handler so a bug in your arithmetic won’t get blamed on the file.

**Check every row.** Use `forEvery entry, index in entries` so you can tell the judges exactly where to look. Return the first failure with `ok: no`, its kind, the zero-based index and a reason. Use `shape` for a missing or wrongly typed field and `domain` for a numeric score the game forbids. Keep quoted numbers as evidence. Converting them or filling in missing scores would hide a broken save.

**Calculate and commit.** Once every entry passes, call the typed functions. Return a success record with `ok: yes` and a board containing the total, the highest score and the display lines. For an empty list, return total zero, highest `nothing` and no lines. A player who scores zero can still have the highest score, so check list length before finding the maximum. Update the arena’s state and render the new board only on success. On failure, show the reason separately.

![](trace:scoreboard)

### Make the judges try to break it

Start each failure test with the good team on screen. Adjust one thing in the saved text, run the import and compare the displayed names and numbers with the original. Check the stored board too. A stale display can make a broken update look safe until the next render.

| Input | Expected decision |
|---|---|
| The judges’ team | Total 17, highest 10, three lines in input order |
| `[]` | Accept an empty board |
| Just `[` | Parse failure |
| One record without the surrounding brackets | Shape failure for the whole save |
| Delete Bron’s score field and its preceding comma | Shape failure at index 1, missing score |
| Quote Bron’s ten | Shape failure at index 1, wrong kind of score |
| Change Cy’s seven to `-7` | Domain failure at index 2 |

That last row matters. Two players have already passed when Cy’s score fails. If you see only Aria and Bron on screen, find the first line that changes arena state and move it past the validation loop.

Save one more piece of evidence. In a disposable copy of your source, introduce an incompatible annotated assignment. Record its code, location and suggested repair. Fix it and rerun in strict mode. Explain why that mistake stopped the build while the quoted ten in a save needed your own check.

## Side quests

- Open [Structs and types](/docs/basics/structs-and-types/) and find the café example. Give the cake an extra field, then leave out its price. Which change breaks the formatter’s contract?
- In [Types in depth](/docs/hard-parts/types-in-depth/), find the order summary. Predict the total for an empty list and try reading `report.total` instead of `report.cents`. How does that message differ from a bad assignment?
- Look up your code in the [error reference](/docs/reference/errors/). Compare the short catalogue entry with the actual message from your file. Underline the part of the suggested fix that makes sense for a payout.

### Where you’ll use this in Kofu

A registration form needs a name. A player sends three spaces. The value is a string, so which other rule does the server need? Follow the two buttons in [Kofu’s server functions guide](https://kofu.codecomeup.com/docs/actions/).

![](checkpoint:spaces)

Compare that with a score of zero. The question in both cases is what counts as a valid entry for this particular field.

## Before next session

Keep the working source, your predictions and the judges’ results together in your learning repository. Include the failed diagnostic in your notes and commit the repaired source. If you inspected the generated JavaScript, label it clearly so tomorrow you edit the right file.

Give a teammate a one-minute tour. Show them where a typo in your code gets caught, where Bron’s quoted score gets rejected and where a good board finally replaces the old one. Next session the scores might arrive after a wait. What still has to happen between receiving the response and paying the team?
