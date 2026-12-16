---
title: Regular Expressions
subtitle: /re/g, heregex with comments and interpolation
hook: "One extra word cost a player the final turn. Can you find the missing check in the replay?"
read: 55
artifact: "command-parser.mamba with a tested command grammar, a literal name check and an arena input handler"
docs:
  - /docs/hard-parts/regular-expressions/
  - /docs/fancy/heregex/
  - /docs/basics/strings/
say:
  - "A search can find a good command inside a bad one. Which characters did it leave behind?"
  - "Capture the original spelling first. Make a separate key for the game to look up."
  - "Run the same test twice on the same pattern and watch its lastIndex."
---

## The hook

> The final round goes quiet. Ember costs your last point of mana. You type `cast ember now`, expecting the arena to explain the extra word. The spell goes off. Your teammate types a clean `cast ember` twice in practice. The second attempt fails. The referee wants to see the replay.

Here’s what the first version of the replay contains. Try each short example in a fresh file or replace the contents of a scratch file as you go. Keep the checkpoint in its own file later.

```mamba
raw = 'cast ember now'
[verb, target] = raw.split ' '
present verb, target
present raw
```

You get `cast ember` and then `cast ember now`. The split worked perfectly. Destructuring asked for two values, so the third word disappeared from the fields the game used. The replay would be impossible to explain if you had saved only those two fields.

Try typing `cast`, pressing Space three times and typing `ember`. The gaps in `cast···ember` stand for spaces. Don’t type the dots. The first space ends the verb. The very next space ends an empty field, so your target is now the empty string. Two reasonable edits by a player have uncovered two different mistakes in the same line of code.

Today you’ll build a **parser**, a function that turns text into fields or explains why it couldn’t. You’ll also reproduce a second bug that makes identical commands pass and fail in turn. Both mistakes are easier to spot if you can show exactly what the game received and what it decided to keep.

## The idea

A **regular expression**, often shortened to **regex**, is a pattern for text. Imagine you’re the referee with two jobs. In the replay, find every mention of a spell. At the controls, accept one complete command. The first job rewards finding a few useful characters anywhere in a line. The second requires accounting for the entire line, even the little gap after the last word.

Write the rules before the pattern. For this round a player can type `cast` or `inspect`, followed by at least one ordinary space or tab and one target. A target consists of one or more English letters from A through Z in either case. Allow spaces and tabs at both ends. Reject every line break, even one at the end. There’s a limit of 32 UTF-16 code units in the original input. That’s the number a string’s `.length` reports. Every character we allow here costs one unit, including each space and tab.

These are choices for this game. They give us small, predictable keys for a list of skills. A player’s own name could contain accents, spaces or punctuation, so keep display names out of this rule. For the spell catalogue, you’ll test a special name containing a dot separately.

Write down your verdict on `CAST EmBer`, `inspect`, `cast ember now`, `castember` and a paste with `cast` on one line and `ember` on the next. For each rejection, point to the first broken rule. For each acceptance, write two versions of the target, one for looking it up and one for showing how the player typed it.

## The demonstration

<span id="reading-laboratory-regular-expressions"></span>

### Find a command in the replay

Start at the replay desk. Your first clue is a message that contains a perfectly good command. Can the same message serve as input to the game?

```mamba
line = 'Ava wrote cast ember now'
present /cast ember/.test line
present /^cast ember$/.test line
present /^cast ember$/.test 'cast ember'
```

You’ll see `true`, `false`, `true`. The slashes mark the edges of a pattern in your program. They say nothing about the edges of the text you’re searching. The little roof `^` and the dollar sign `$` do that job. They’re called **anchors**. Without any flags here, the first requires the beginning of the input and the second requires the end. Neither one uses up a character.

<span id="syntax"></span>

### Build the gap between two words

Build the middle one piece at a time. Put the two verbs between parentheses with a vertical bar between them, as in `(cast|inspect)`. The bar means either choice will do. Parentheses keep that choice together. Now both verbs have to obey the same rules about what comes before and after them.

Square brackets offer a different kind of choice. Each `[ \t]` takes **one** ordinary space or tab. The space immediately after the opening bracket matters. The backslash and `t` are how you write a tab visibly. The plus in `[ \t]+` asks for one or more of those characters. The star in `[ \t]*` allows zero as well. Which one belongs between the verb and the target? Cover up the gap in `cast ember` with a finger. If zero characters were allowed there, `castember` would get through.

The range `[a-z]` takes one lowercase letter. Give it a plus for a whole run of letters. Add `i` after the last slash to ignore case throughout this pattern. A letter after the closing slash is called a **flag**. You can test the complete rule now.

<span id="examples"></span>

### Judge five commands

```mamba
shape = /^[ \t]*(cast|inspect)[ \t]+([a-z]+)[ \t]*$/i
samples = ['CAST EmBer', 'inspect', 'cast ember now', 'castember', 'cast\nember']
forEvery raw in samples
  status = if shape.test raw then 'accept' otherwise 'reject'
  present status, JSON.stringify raw
```

Only the first line gets `accept`. The quotation marks in the output come from `JSON.stringify`. They’re handy when you need to see invisible characters. The last input contains a real line break, and the printed version shows it as `\n`. Read the space just before the first bracket’s backslash again if an ordinary space failed your test.

### Reading a pattern

Walk through `' CAST   EmBer '` by hand. The start anchor places you just before the leading space. The star takes that space. The first set of parentheses takes `CAST` because the flag permits capitals. The required gap takes three spaces. The second set of parentheses takes `EmBer`, the last star takes one space and the end anchor succeeds.

Now add `now` after the last space. The pattern still gets as far as the end of that space, but the end anchor can see three characters left over. No other way of dividing those characters between letters and spaces satisfies the rule. The entire attempt fails. That’s what was missing when we simply took the first two fields.

<span id="the-methods"></span>

### Keep the two captures

`test` just gave us a yes or a no. The referee also wants the two fields. Each pair of ordinary parentheses saves what it matched in a **capture**. Ask the input string for a `match` to retrieve them.

```mamba
shape = /^[ \t]*(cast|inspect)[ \t]+([a-z]+)[ \t]*$/i
forEvery raw in [' CAST   EmBer ', 'cast']
  hit = raw.match shape
  if hit?
    present JSON.stringify hit[0]
    present hit[1], hit[2]
  otherwise
    present 'no command'
```

The first two lines are `" CAST   EmBer "` and `CAST EmBer`. Slot zero holds everything the pattern matched, including padding. Slots one and two follow the opening parentheses from left to right. The capitals survived. Ignoring case changes how the engine compares letters, and the captures still contain the player’s spelling.

![](trace:commandSlots)

The last line is `no command`. A failed match returns `nothing`, which appears as `null` if you print the result directly. Testing `hit?` before indexing lets you tell the player what went wrong instead of trying to look up a field on a missing result.

### Collect every cast

The replay desk needs a list of casts. Someone adds the global flag `g` to the pattern and uses `hit[1]` again. Predict the second line here.

```mamba
log = 'cast ember, cast frost'
first = log.match /cast ([a-z]+)/
all = log.match /cast ([a-z]+)/g
present first[1]
present all[1]
hits = Array.from log.matchAll /cast ([a-z]+)/g
present _.map hits, (hit) -> hit[1]
```

You’ll get `ember`, `cast frost` and the list `[ 'ember', 'frost' ]`. With `g`, `match` collects whole matches. The second entry is a whole command. To keep the capture for each command, `matchAll` gives you an iterator of individual matches. `Array.from` collects this short replay and `_.map` takes slot one from each entry. Keep that search at the replay desk. The input handler needs only one match.

<span id="reading-laboratory-heregex"></span>

### Give each rule its own line

Your teammate wants to allow a second word in every skill name. Point to the part of the one-line pattern you would change. If it takes a few tries, give the next reader a place to leave notes. A **heregex** uses three slashes on either side so you can arrange the same pattern over several lines.

<span id="syntax-2"></span>

Between pieces, formatting spaces and line breaks disappear. Outside a character class a `#` starts a comment through the end of its line, unless it opens an interpolation like `#{name}`. Put the closing slashes on their own line after a comment. Keep the ordinary space inside `[ \t]`. That one belongs to the class and survives.

<span id="readable-alternative"></span>

```mamba
short = /^[ \t]*(cast|inspect)[ \t]+([a-z]+)[ \t]*$/i
long = ///
  ^ [ \t]*         # leading padding
  (cast|inspect)   # the two actions available this round
  [ \t]+           # at least one separator on this line
  ([a-z]+)         # one skill key
  [ \t]* $         # trailing padding and nothing else
///i
present long.source
present long.flags
present short.source is long.source
```

The first line is `^[ \t]*(cast|inspect)[ \t]+([a-z]+)[ \t]*$`, followed by `i` and `true`. The `source` property shows the pattern body. Check `flags` separately. If you dropped the final `i` while copying, the two bodies would still agree and the first mixed-case command would fail. Keep the one-word rule for this round. You now know which line to discuss when the rules change.

<span id="examples-2"></span>

### Test a two-line paste

Before changing a rule, try a small experiment that could prove the new version too generous.

```mamba
lineOnly = /// ^ cast [ \t]+ ember $ ///
anyGap = /// ^ cast \s+ ember $ ///
forEvery raw in ['cast ember', 'cast\tember', 'cast\nember']
  present JSON.stringify(raw), lineOnly.test(raw), anyGap.test raw
```

The first two rows both end in `true true`. The last ends in `false true`. The convenient shortcut `\s` includes line breaks and other whitespace. Someone pasting two lines would spend their turn under the broader rule.

<span id="where-it-breaks-2"></span>

Try dropping the brackets and writing `/// ^ cast ember $ ///`. It accepts `castember`. The single space you can see in the source helped lay out the code and then disappeared. When a space carries meaning, write `[ ]` for exactly one ordinary space. Save an example with no gap in your tests so an edit that loses this distinction has a witness.

<span id="reading-laboratory-strings"></span><span id="syntax-3"></span>

### A dot in the spell catalogue

A retired skill in the catalogue is called `a.b`. It’s a label you can look up, even though it falls outside the current command grammar. If the entire job is comparing two strings, `label is name` is enough. Suppose the catalogue also needs to embed that label inside a larger pattern. How do you carry its exact spelling across?

Double quotes put the value of `#{name}` into a string. In a heregex the same operation puts its value into a pattern. The next reader of that value is a regex engine. It gives a dot a special meaning, so a single `x` can stand where the dot was.

<span id="examples-3"></span>

```mamba
name = 'a.b'
present "skill #{name}"
present 'skill #{name}'
loose = ///^ #{name} $///
escapePattern = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
exact = ///^ #{escapePattern name} $///
present loose.source, exact.source
forEvery label in ['a.b', 'axb', 'a.b!']
  present label, loose.test(label), exact.test label
```

First you see `skill a.b` and `skill #{name}`. The single quotes kept the braces. Next come `^a.b$` and `^a\.b$`. Both patterns accept `a.b`. Only the first accepts `axb`. Both reject the extra exclamation mark because of the end anchor.

<span id="where-it-breaks-3"></span>

Take the helper apart from right to left. In a replacement string, `$&` means the entire match. The two backslashes in the source string produce one actual backslash to go in front of that match. The square brackets list special characters to find, and `g` asks `replace` to handle every occurrence. That’s how a dot becomes a literal dot even when it appears twice. This helper is for a complete literal between these anchors. Other positions, including inside a character class, have different escaping rules.

### Checkpoint: command-parser

Put the pieces in `command-parser.mamba`. Our function takes a string. An early return catches oversized input before the engine starts, and a second catches a failed match. Both give the caller a reason. On success, keep the original line in `raw` and the original target in `spelling`. The lowercase fields let the game look up `EmBer` and `ember` under one key.

Before you run it, predict what a single extra space will do to the 32-unit example. Then follow the last three tests with a pencil. One pattern object sees exactly the same command three times.

```mamba run=command-parser
commandPattern = ///
  ^ [ \t]*         # allow leading spaces and tabs
  (cast|inspect)   # capture 1, the verb
  [ \t]+           # require a gap on this line
  ([a-z]+)         # capture 2, the target
  [ \t]* $         # only spaces and tabs may follow
///i

parseCommand = (raw :: String) ->
  return {ok: no, raw, reason: 'length'} if raw.length > 32
  hit = raw.match commandPattern
  return {ok: no, raw, reason: 'shape'} unless hit?
  verb = hit[1].toLowerCase()
  target = hit[2].toLowerCase()
  {ok: yes, raw, verb, target, spelling: hit[2]}

order = parseCommand ' CAST   EmBer '
panic 'wrong fields' unless order.ok and order.verb is 'cast' and order.target is 'ember'
panic 'changed spelling' if order.spelling isnt 'EmBer'
present "accepted #{order.verb} #{order.target} (#{order.spelling})"
panic 'tab rejected' unless parseCommand('inspect\tOwl').ok

forEvery text in ['', 'cast', 'dance ember', 'cast ember now', 'cast\nember', 'cast a.b']
  result = parseCommand text
  panic 'invalid command accepted' if result.ok
  present "rejected #{JSON.stringify text} (#{result.reason})"

edge = 'cast ' + 'a'.repeat 27
panic '32 rejected' unless parseCommand(edge).ok
panic '33 accepted' if parseCommand(edge + ' ').ok
present '32 accepted, 33 rejected'

escapePattern = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
name = 'a.b'
exact = ///^ #{escapePattern name} $///
panic 'literal failed' unless exact.test 'a.b'
panic 'dot was a wildcard' if exact.test 'axb'
present 'literal a.b matched, axb rejected'

cursor = /^cast ember$/g
forEvery expected in [yes, no, yes]
  found = cursor.test 'cast ember'
  panic 'unexpected cursor result' if found isnt expected
  present "test #{found}, lastIndex #{cursor.lastIndex}"
present 'ok: command-parser'
```

![](checkpoint:command-parser)

Look for `accepted cast ember (EmBer)`, six shape rejections, a successful length check and the literal name result. The last three decisions are `true`, `false`, `true`. The final line, `ok: command-parser`, means all the assertions held, including the deliberately surprising middle result. If a `panic` stops the program, start with the input just above that check.

## Where it breaks

<span id="where-it-breaks-4"></span>

![](trace:commandCursor)

**The second player loses a turn.** A global regex has a cursor called `lastIndex`. The first `test` succeeds and moves it to 10, just beyond the final `r` in `cast ember`. The second begins at 10. There’s no way to match the start anchor there. That failure sends the cursor back to zero, ready for the third attempt. The sticky flag `y` also uses a cursor and requires a match at that exact position. For independent commands, leave both flags off.

**One good line hides a bad one.** Adding the multiline flag `m` makes the anchors work at line boundaries too. Now `/^cast ember$/m` can find a command in `'cast ember\nnow'`. A second way to lose evidence is to call `trim()` first. It removes a final newline and can bring a long input back under the limit. Give the parser the raw string. Once the parser has ruled on it, you can format the result for display.

**A legal word can still be unavailable.** Try `cast moon` while the only unlocked skill is Ember. That text follows every rule on this page. Have the game check its own catalogue, mana and turn before it acts. Keep the feedback distinct. “Try cast followed by one word” helps with `cast`. “Moon is locked” helps with `cast moon`.

## Your turn

Move away from the worked version. The arena’s practice yard uses `train` and `rest`. Write a one-line pattern for those verbs and one alphabetic target, with the same spaces and tabs rule. Translate it into a commented heregex. Write down expected outcomes before running either version. Use these cases to get started.

| Input as a string | Expected | What it tests |
|---|---|---|
| `' Train   Owl '` | accept | mixed case and padding |
| `'rest\tOwl'` | accept | a tab between fields |
| `'train'` | reject | missing target |
| `'restOwl'` | reject | missing gap |
| `'retrain Owl'` | reject | extra prefix |
| `'rest Owl now'` | reject | extra word |
| `'train Owl\n'` | reject | final line break |
| `'rest Owl2'` | reject | digit in a target |

Run each pattern against the table. Check both against the expected verdict, even when they agree with each other. Two copies of the same typo can agree on every row. On successful matches, compare both captures with the words you typed. On failures, make sure your program can reach the next row without reading a missing capture.

Now change just the catalogue label to `a+b`. Test `a+b` and `aaab`. A plus repeats the preceding piece, so the loose pattern accepts the second string. The exact pattern should accept only the first. Explain why adding the plus to the allowed command alphabet would solve a different problem.

Run your saved checkpoint with `npx mamba --strict command-parser.mamba`. For a second reading, try `npx mamba --strict --parser peg command-parser.mamba`. The accepted fields, six rejections and sequence of cursor positions should agree. If you inspect the generated JavaScript as you did last session, find the fixed command pattern and the part that constructs a regex from the escaped name.

## The quest

Bring the command parser to the browser game you built in [The Arena](/learn/3-6-the-arena/). Keep `cast` and `inspect`. You choose what those actions do. In a memory game, `inspect owl` could report whether a pair has already been found and `cast hint` could spend one of a limited supply of clues. Make sure inspection respects what the player is allowed to see.

1. **Define the contract.** Add a small table of accepted and rejected inputs to your README. Include empty input, a missing target, an unknown verb, trailing junk, a pasted line break and both sides of the length limit. Give one successful record with the original spelling and one failure with a reason. Tell a future caller which fields it can safely read after inspecting `ok`.
2. **Connect one handler.** Keep the tests in your verification file. Bring the pattern and function into the game through your usual module or build setup. Pass the untouched field value to `parseCommand` on submission. If the result fails, show a helpful message and stop. For a successful parse, check the action against the current game rules. Only then call the same game action your other controls use.
3. **Play a round with a witness.** Record the turn count and a resource such as hints or mana. Submit `cast ember now`. The message can change, but both counters should stay put. Try a valid command twice while it’s allowed and account for each change. Restart and submit once more. A doubled charge after restart is a clue that you attached a second handler.
4. **Keep the evidence.** Save the commented heregex, the separate literal name test and the three cursor results beside your fixtures. Compile and bundle the edited source for the browser as you did for your arena. Play through a win, a loss and a restart. Verify that the original controls still work alongside the new one.

### Put the player’s name in a link

Find the player card in [Routes and loaders](https://kofu.codecomeup.com/docs/routing/). The address `/players/EmBer` carries just the target. The route checks one name and passes the lowercase version to the page. Predict what will happen when you refresh the same address. Would you trust a global pattern shared by every visitor?

![](checkpoint:player)

## Side quests

- Can the replay report where every target began? Use the match objects in [Regular expressions](/docs/hard-parts/regular-expressions/) and try the `d` flag. Check the first target against the positions you count by hand.
- Could a label include a literal hash and a space? Use [Heregex](/docs/fancy/heregex/) to write a pattern for `# Ember` and test it against `#Ember`.
- Why might a single emoji use two places in a length budget? Compare `.length` with `Array.from` in [Strings](/docs/basics/strings/). Keep the arena’s narrow alphabet while you investigate.

## Before next session

Return to the referee’s replay. Explain why the extra word disappeared in the first implementation, which anchor catches it now and why a global test can change its mind. Use the actual values you printed to tell that story. Then show the case where the grammar accepts a skill that the game refuses.

Save your source, table and observed outcomes together in your learning repository. Next session you’ll move beyond the browser. Imagine the same command arriving in a request with no form to guide the player. The parser expects a string. The caller will have to establish that much before it even asks about the first letter.
