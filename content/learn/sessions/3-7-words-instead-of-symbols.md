---
title: Words Instead of Symbols
subtitle: is, isnt, and, or, not, has, yes, no, nothing, missing, make, areYouA
hook: "The symbols you learned to squint at become words you can say out loud; equality checks are strict and the program reads like a sentence."
read: 55
artifact: "gatekeeper.mamba: a rule engine with a truth table and explicit absence handling"
docs:
  - /docs/basics/words-instead-of-symbols/
  - /docs/basics/comparisons/
  - /docs/basics/booleans/
say:
  - "Separate three questions before choosing a word."
  - "Strict equality, truthiness and absence are separate tests; zero is a present value even when it is false in a condition."
---

## The hook

The arena guard has a perfectly clear rule: a living adventurer with a ticket may enter, unless the arena is closed. Your first version turned that sentence into punctuation you had to decode twice. Today you keep the sentence visible. This is not permission to stop reasoning about precedence or values. It is a chance to make those decisions readable enough that the next person can audit them. Your browser game already contains these gates; you will extract one and prove every combination instead of clicking until it seems plausible.

## The idea

Separate three questions before choosing a word. Equality asks whether two values are the same kind and value. Truthiness asks whether one value takes the true branch. Existence asks whether a value is neither nothing nor missing. A score of zero answers those questions differently. The guard also needs to distinguish membership in an array from the presence of an object property. Read each predicate aloud with its operands named, then write a counterexample that would make the predicate false. That counterexample is what stops readable code from becoming merely reassuring prose.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Predict all eight combinations of alive, ticket and closed. Then predict what changes if ticket is the empty string instead of no, and why a ticket identifier should be converted to a boolean deliberately. For absence, compare a saved score of zero, an absent score and a saved false flag. The correct fallback preserves the first and third values. Do not run until you have written the expected results in a three-column table: input, chosen rule, answer.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: words instead of symbols

MambaScript was built so that a program can be read out loud. Where most languages reach for punctuation (`===`, `&&`, `!`, `new`, `null`), MambaScript has a word: `is`, `and`, `not`, `make`, `nothing`. The words are not abbreviations; they were chosen to be remembered. The symbols still compile, but the words are the language, and the [style guide](/docs/reference/style-guide/) asks for them everywhere.

> **If you already know JavaScript:** every row in the table compiles to the JavaScript in its right-hand column; `is` is always `===` (there is no loose `==`), `in` is array membership rather than key membership, and `of`/`has` are JavaScript's `in`.

### Syntax

| MambaScript | Means | JavaScript it becomes |
|---|---|---|
| `a is b` | same value | `a === b` |
| `a isnt b`, `a aint b` | different value | `a !== b` |
| `a and b`, `a also b` | both | `a && b` |
| `a or b` | either | `a \|\| b` |
| `not a` | the opposite | `!a` |
| `yes`, `on` / `no`, `off` | the two answers | `true` / `false` |
| `nothing` / `missing` | no value, on purpose / not yet | `null` / `undefined` |
| `x exists`, `x?` | neither `nothing` nor `missing` | `x != null` |
| `a orElse b`, `a ? b` | `a`, or `b` when `a` does not exist | `a != null ? a : b` |
| `make Player "Ava"` | build from a blueprint | `new Player('Ava')` |
| `p areYouA Player` | was it built from this blueprint | `p instanceof Player` |
| `x in list` | is `x` one of the items | membership test |
| `"key" of record`, `record has "key"` | does the record have this key | `'key' in record` |
| `thanos record.key` | remove a key | `delete record.key` |
| `typeof x` | the type name | `typeof x` |
| `blueprint`, `inheritsFrom`, `@` | class, extends, this | [Blueprints](/docs/basics/blueprints/) |
| `forEvery`, `bail`, `keepGoing`, `loop`, `until` | loops | [forEvery](/docs/basics/forevery/), [while, until, loop](/docs/basics/while-until-loop/) |
| `if`, `unless`, `otherwise`, `consider`, `when` | choices | [if](/docs/basics/if-unless-otherwise/), [consider](/docs/basics/consider-when/) |
| `attempt`, `onFail`, `regardless`, `panic` | errors | [attempt / onFail](/docs/basics/attempt-onfail/) |
| `waitForIt`, `waitForAll` | waiting for slow work | [waitForIt](/docs/basics/waitforit/) |
| `grab`, `share` | modules | [Modules](/docs/basics/modules/) |
| `present`, `complain` | print, warn | [present and complain](/docs/basics/present-and-complain/) |

Many of these words are reserved. Others depend on context. For example, `from` introduces a source in `grab` or `forEvery … from`. Leave the built-in names `present` and `complain` available for output even though you can reassign them.

### Examples

```mamba
hp = 0
present hp is 0, hp isnt 0, hp aint 0
# isnt is the preferred spelling; aint is its equivalent version 2 alias.
present hp is 0 and not (hp > 10)
present nothing exists, 5 exists
```
Prints `true false false`, `true`, `false true`. Read it aloud: "hp is zero and not hp greater than ten".

```mamba
blueprint Player
  constructor: (@name) ->

ava = make Player "Ava"
present ava areYouA Player
present ava.name, typeof ava
```
Prints `true` and `Ava object`. `make` builds a value from a blueprint; `areYouA` asks where a value came from.

```mamba
menu = ["tea", "cake", "soup"]
prices =
  tea: 2
  cake: 4
present "cake" in menu, "pie" in menu
present "cake" of prices, prices has "soup"
thanos prices.cake
present prices has "cake", prices
```
Prints `true false`, `true false`, `false { tea: 2 }`. `in` looks through a list's items; `of` and `has` look at a record's keys; `thanos` snaps a key out of existence.

```mamba
settings =
  theme: nothing
  volume: 0
theme = settings.theme orElse "dark"
volume = settings.volume orElse 10
present theme, volume
present settings.volume or 10
```
Prints `dark 0` and then `10`. `orElse` only steps in for `nothing` and `missing`, so the real volume of `0` survives; `or` would have replaced it.

```mamba
blueprint Guild
  constructor: (@name, @members = []) ->
  admit: (player) ->
    unless player exists
      complain "nobody to admit"
      return @
    if player.name in @members
      present "#{player.name} is already in #{@name}"
    otherwise
      @members.push player.name
      present "#{player.name} joined #{@name}"
    @
owls = make Guild "Night Owls"
owls.admit {name: "Ava"}
owls.admit {name: "Ava"}
owls.admit nothing
present owls.members, owls.members.length is 1
```
Prints `Ava joined Night Owls`, `Ava is already in Night Owls`, a warning `nobody to admit`, then `[ 'Ava' ] true`. Every operator in it is a word, and the method reads like the rule it enforces.

### Where it breaks

**`in` is for lists; `of` and `has` are for records.** Writing `"tea" in prices` searches `prices` as a list. To check for a key, try these forms.

```mamba
prices =
  tea: 2
present "tea" of prices, prices has "tea"
present "tea" in Object.keys prices
present 2 in Object.values prices
```
Prints `true true`, `true`, `true`. If you want "is this key in the record", write `of` or `has`.

**`is` is always exact.** There is no loose comparison in MambaScript: `"1" is 1` is `no`, and the symbol `==` also compiles to the exact test. Convert first when the types differ (see [Comparisons](/docs/basics/comparisons/)).

**`not` binds tightly.** `not a is b` means `(not a) is b`, which compares a boolean to `b`. Put parentheses around the comparison, or use `isnt`:

```mamba
a = 5
b = 6
present not a is b
present not (a is b)
present a isnt b
```
Prints `false`, `true`, `true`. The first line asks whether `false` equals `6`.

**Reserved words cannot be reused as names.** `make = 1`, `share = x` and `bail = yes` stop the compiler. Pick another name; the [reserved words](/docs/reference/reserved-words/) page lists all of them.

**`thanos` works on keys, not on variables.** Applying `thanos` to a variable can generate invalid strict-mode JavaScript. To clear the binding, assign `nothing` to it. Use `thanos record.key` or `thanos record[key]` to remove a key.

### Reading laboratory: comparisons

A comparison asks a question about two values and answers `yes` or `no`. `is` asks whether they are the same value; `isnt` asks whether they differ; `<`, `>`, `<=`, `>=` compare sizes. MambaScript has one rule that saves a lot of grief: `is` never guesses. `"1" is 1` is `no`, because a piece of text and a number are different values, however alike they look. A range check can be written the way it is spoken: `1 <= level <= 10`.

> **If you already know JavaScript:** `is`/`isnt` are `===`/`!==`; the legacy `==` spelling also compiles to strict equality; `a < b < c` becomes `a < b && b < c` with `b` evaluated once; `x exists` is `x != null` (with a `typeof` guard for undeclared names); `a orElse b` is `a != null ? a : b`.

### Syntax

| Form | Question |
|---|---|
| `a is b` | the same value (for lists and records: the same one, not a copy) |
| `a isnt b`, `a aint b` | a different value |
| `a < b`, `a > b`, `a <= b`, `a >= b` | smaller, bigger, or equal |
| `low <= x <= high` | both at once; `x` is evaluated once |
| `x exists`, `x?` | `x` is neither `nothing` nor `missing` |
| `a orElse b`, `a ? b` | `a` when it exists, otherwise `b` |
| `x in list` | `x` is one of the items |
| `record has "key"`, `"key" of record` | the record has that key |
| `x areYouA Blueprint` | `x` was built from that blueprint |

Comparisons bind looser than arithmetic (`a + 1 is b` compares the sum) and tighter than `and`/`or` (`a is 1 or b is 2` reads as two tests). When in doubt, add parentheses.

### Examples

```mamba
level = 7
present level is 7, level isnt 7
present level > 5, level <= 7
present level is "7"
```
Prints `true false`, `true true`, `false`. The last line is the rule in action: the text `"7"` is not the number `7`.

```mamba
level = 7
present 1 <= level <= 10
present 10 < level < 20
present 1 <= level < 5 or level > 6
```
Prints `true`, `false`, `true`. A chained comparison reads as "between"; the middle value is looked at once even when it is a call.

```mamba
settings =
  theme: nothing
  volume: 0
present settings.theme exists, settings.volume exists, settings.font exists
present settings.theme orElse "dark"
present settings.volume orElse 10
present settings.font orElse "mono"
```
Prints `false true false`, `dark`, `0`, `mono`. `exists` and `orElse` only care about `nothing` and `missing`; a real `0` is kept.

```mamba
rank = (score :: Number) :: String ->
  if score >= 90 then "gold"
  otherwise if 70 <= score < 90 then "silver"
  otherwise if 50 <= score < 70 then "bronze"
  otherwise "none"

present rank(95), rank(70), rank(69), rank 10
```
Prints `gold silver bronze none`. Each test reads as the band it describes. Parentheses close the first three calls so each result reaches `present` as a separate argument.

```mamba
players = [
  {name: "Ava", level: 7, guild: "Night Owls"}
  {name: "Bo", level: 12, guild: nothing}
  {name: "Cy", level: 3, guild: "Night Owls"}
]

eligible = (player, minLevel) ->
  player.level >= minLevel and player.guild exists

forEvery player in players
  guild = player.guild orElse "no guild"
  status = if eligible player, 5 then "eligible" otherwise "not yet"
  present "#{player.name} (#{guild}): #{status}"

present players[0] is players[0], players[0] is {name: "Ava", level: 7, guild: "Night Owls"}
```
Prints `Ava (Night Owls): eligible`, `Bo (no guild): not yet`, `Cy (Night Owls): not yet`, then `true false`. The last line shows that a record is only `is`-equal to itself, never to a look-alike.

### Where it breaks

**`is` compares values for numbers, text and booleans, but identity for lists and records.** Two lists built separately are never `is`-equal, even with the same contents:

```mamba
present [1, 2] is [1, 2]
present "ab" is "a" + "b"
a = [1, 2]
b = a
present a is b
present _.isEqual [1, 2], [1, 2]
```
Prints `false`, `true`, `true`, `true`. To compare contents, compare the individual parts or use `_.isEqual` from the [standard library](/docs/basics/standard-library/).

**There is no loose comparison.** If you have seen another language answer `yes` to `"1" == 1`, forget it here: `==` compiles to the exact test. Convert first:

```mamba
input = "7"
present input is 7
present Number(input) is 7
present String(7) is input
```
Prints `false`, `true`, `true`.

**`NaN` is not equal to anything, including itself.** Use `Number.isNaN`:

```mamba
bad = Number "seven"
present bad is NaN
present Number.isNaN bad
```
Prints `false` then `true`.

**`exists` and `or` answer different questions.** `or` treats `0`, `""` and `no` as absent too:

```mamba
volume = 0
present volume or 10
present volume orElse 10
present volume exists
```
Prints `10`, `0`, `true`. For "was a value given?", use `exists` and `orElse`; for "is it a `yes`-like value?", use `or`.

**A chain with `is` compares neighbours, not all three.** `a is b is c` means `a is b and b is c`, which is what you want; but `a < b > c` means `a < b and b > c`, which says nothing about `a` and `c`. Mixed chains belong in the [Fancy tier](/docs/fancy/chained-comparisons/) with a comment above them.

**A record and a list each have their own membership word.** `"tea" in prices` asks whether `"tea"` is an item of `prices`; for a record's keys the question is `prices has "tea"`. Mixing them up gives a quiet `no`, not an error. See [Words instead of symbols](/docs/basics/words-instead-of-symbols/).

### Reading laboratory: booleans

A boolean is an answer to a yes-or-no question, and MambaScript spells the two answers `yes` and `no`. Comparisons produce them (`hp > 0` is `yes` or `no`), `if` and `while` consume them, and three words combine them: `and`, `or` and `not`. For switches that are turned on or off, `on` and `off` are the same two values with friendlier names.

> **If you already know JavaScript:** `yes`/`on`/`true` compile to `true`, `no`/`off`/`false` to `false`; `and`/`or`/`not` are `&&`/`||`/`!` with the same short-circuit and operand-returning behaviour; truthiness is JavaScript's.

### Syntax

| Form | Meaning |
|---|---|
| `yes`, `on`, `true` | the positive answer |
| `no`, `off`, `false` | the negative answer |
| `a and b` (also `a also b`) | returns the first falsy operand or the last operand if both are truthy |
| `a or b` | returns the first truthy operand or the last operand if both are falsy |
| `not a` | the opposite answer |
| `not not a`, `Boolean(a)` | turn any value into a plain `yes` or `no` |
| `flag and= other`, `flag or= other` | update a flag in place |

When a value that is not a boolean is used as a question, the ordinary falsy values are `no`, numeric zero (including `-0`), BigInt zero `0n`, `""` (empty text), `nothing`, `missing` and `NaN`. Everything else counts as `yes`, including an empty list and the text `"0"`. Use `and`, `or`, `not` in prose-shaped code; the symbols `&&`, `||`, `!` compile to the same thing but the [style guide](/docs/reference/style-guide/) asks for the words.

### Examples

```mamba
present yes, no, on, off
present typeof yes
present not yes, not no
```
Prints `true false true false`, `boolean`, `false true`. The words are two values with several names; the compiled output always says `true` and `false`.

```mamba
hp = 40
hasPotion = yes
present hp > 0, hp > 50
present hp > 0 and hasPotion
present hp > 50 or hasPotion
present not hasPotion
```
Prints `true false`, `true`, `true`, `false`. Comparisons make booleans; `and`, `or`, `not` combine them.

```mamba
lights = off
lights = not lights
present lights
doorOpen = no
alarmOn = yes
present "safe" if doorOpen is no and alarmOn is yes
```
Prints `true` and then `safe`. `on`/`off` read well for switches; `not` flips one.

```mamba
canEnter = (player) ->
  player.level >= 5 and player.hp > 0 and not player.banned

present canEnter {level: 7, hp: 10, banned: no}
present canEnter {level: 7, hp: 0, banned: no}
present canEnter {level: 7, hp: 10, banned: yes}
```
Prints `true`, `false`, `false`. A function that answers a question should return a boolean and be named like a question (`canEnter`, `isEmpty`, `hasPaid`).

```mamba
orders = [
  {id: 1, paid: yes, shipped: no, items: ["tea"]}
  {id: 2, paid: no, shipped: no, items: []}
  {id: 3, paid: yes, shipped: yes, items: ["cake", "soup"]}
]

ready = (order) -> order.paid and not order.shipped and order.items.length > 0

forEvery order in orders
  status = if ready order then "ready to ship" otherwise "waiting"
  present "order #{order.id}: #{status}"

present "all paid" if _.every orders, (order) -> order.paid
present "some shipped" if _.some orders, (order) -> order.shipped
```
Prints `order 1: ready to ship`, `order 2: waiting`, `order 3: waiting`, then `some shipped` (not `all paid`, because order 2 is unpaid). `every` and `some` ask a question of a whole list.

### Where it breaks

**`and` and `or` return one of their operands, not a plain `yes` or `no`.** `1 and 2` is `2`; `0 or "fallback"` is `"fallback"`. That makes `or` a handy default, but if you need a real boolean, say so:

```mamba
present 1 and 2, 0 or "fallback", nothing or 0
present not not (1 and 2)
present Boolean 0 or "fallback"
```
Prints `2 fallback 0`, `true`, `true`. For "use this unless it is `nothing` or `missing`", prefer `orElse` (see [Comparisons](/docs/basics/comparisons/)): `or` would also replace `0` and `""`.

**Check all seven falsy cases below, including BigInt zero.** An empty list, an empty record and the text `"0"` all count as `yes`:

```mamba
printNoLike = (value) -> present "no-like"
printNoLike value forEvery value in [0, "", nothing, missing, NaN, no, 0n] when not value
present not not [], not not {}, not not "0", not not "no"
```
Prints `no-like` seven times, then `true true true true`. To test whether a list is empty, ask `list.length is 0`; to test for an empty record, ask `Object.keys(record).length is 0`.

**`0` and `""` are real values that happen to be `no`-like.** `if quantity` skips a quantity of zero, which may be exactly the order you wanted to see:

```mamba
quantity = 0
present "has quantity" if quantity
present "has quantity" if quantity exists
present "has quantity" unless quantity is missing
```
Prints `has quantity` twice (from the second and third lines). When the question is "was a value given?", ask `exists`; when it is "is this value non-zero?", ask `quantity isnt 0`.

**`is yes` is not the same as "truthy".** `1 is yes` is `no`, because `is` compares exact values:

```mamba
present 1 is yes, not not 1
flag = "yes"
present flag is yes, flag is "yes"
```
Prints `false true` and `false true`. Compare booleans to booleans, and write `if flag` rather than `if flag is yes` when `flag` is already a boolean.

### Checkpoint: word-gates

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=word-gates
canEnter = (alive :: Boolean, ticket :: Boolean, closed :: Boolean) :: Boolean -> alive and ticket and not closed
forEvery alive in [no, yes]
  forEvery ticket in [no, yes]
    forEvery closed in [no, yes]
      expected = _.isEqual [alive, ticket, closed], [yes, yes, no]
      panic "gate mismatch" unless canEnter(alive, ticket, closed) is expected
score = 0
panic "zero was replaced" unless (score orElse 99) is 0
record =
  enabled: no
panic "present false disappeared" unless record has 'enabled'
panic "comparison coerced" if 7 is "7"
present 'ok: word-gates'
```

## Where it breaks

A word operator can still be used for the wrong question. Choosing a fallback with `or` also replaces zero and empty text. Checking a property with `has` says that the key exists on the object or its prototype; it does not certify the value or promise that the property is owned directly. An inherited access property should not become authorization. Use an explicit own-property check when ownership is part of your contract, and validate the value separately.

## Your turn

Build `canEnter alive, ticket, closed` and exercise the complete truth table. Then build `scoreLabel score`, where missing becomes “not played”, zero becomes “zero points” and positive values become a points sentence. Use no numeric strings inside the core calculation. At the boundary, convert a string deliberately and reject a failed conversion. Add a property-presence example with a present false value so your tests cannot accidentally treat false as an absent field.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

The guild wants a gatekeeper that explains refusals. Create a record for each fictional adventurer with alive, ticket, level and suspended fields. Evaluate the rules in a documented order: suspended first, then alive, then ticket, then minimum level. Return a record with allowed and reason rather than printing inside the decision function. Print the explanation only at the boundary. Test an adventurer who violates two rules so the priority is visible. Test exact minimum level, one below it and a missing level. Decide which missing inputs are invalid rather than quietly guessing. A second function should summarize the allowed names without modifying the input records. Your evidence includes the full truth table, a refusal-priority test, one explicit absence test and the original records after the summary. Finish by replacing one matching condition in your arena game with the extracted function. The game must behave identically, and its caller must not need to know how the words compile.

## Side quests

Read [Words instead of symbols](/docs/basics/words-instead-of-symbols/), [Comparisons](/docs/basics/comparisons/), [Booleans](/docs/basics/booleans/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

Prefer `isnt` in new code. `aint` is the equivalent version 2 inequality alias, demonstrated in the first panel so that you can read either form. `_.isEqual` compares the contents of these plain lists; `is` compares their identity. JSON serialization is not a general equality test because it can lose values and depends on the serialized representation.

Explain, without looking, why no, zero and missing are three different stored answers. Show one comparison that returns no because the kinds differ. Show one property that exists while its value is no. Keep gatekeeper.mamba and your truth table together; the next workshop will change the shape of its branches while preserving their answers.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
