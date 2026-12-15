---
title: Mana Basics
subtitle: Variables, Data Types, Operators, and Control Flow
hook: "Your first mana bar: where values live, the seven primitive kinds, and how a program picks a road."
read: 45
artifact: "npc-dialogue.mamba with eight player variables, a reputation ladder, a class response, three conditional expressions and dialogue tested at the reputation boundaries."
docs:
  - /docs/basics/values-and-types/
  - /docs/basics/variables-and-assignment/
  - /docs/basics/comparisons/
  - /docs/basics/if-unless-otherwise/
  - /docs/basics/consider-when/
  - /docs/basics/comments/
  - /docs/basics/while-until-loop/
  - /docs/basics/present-and-complain/
  - /docs/reference/reserved-words/
say:
  - "a name is assigned before use; indentation does not create block scope"
  - "seven primitives, everything else is an object"
  - "declarations are registered first, then the lines run"
  - "only the first true test is taken"
  - "is compares kind and value without coercion"
---

## The hook

Two adventurers arrive at the guild desk. Both carry 100 gold. One has 79 reputation points and the other has 80. Who gets the discount?

Your landing page in [2.5](/learn/2-5-the-character-sheet-forge/) changed layout when the window narrowed. The starter counter changed its label when you clicked. Today you’ll write the rule behind a change yourself. Give the receptionist a few facts about the player and she’ll choose what to say. By the end you’ll be able to explain exactly why one point makes a difference.

MambaScript 2.0 is the language you will write from here onward. It compiles to JavaScript, the language browsers execute, so your readable source can become a working browser interface or a Node.js server. The compiler is a translation step, not a second application you have to design. You write a `.mamba` file, ask the compiler to check it, and run the result. The same choices about values, branches and functions keep working when your projects grow.

To make that conversation work you’ll need four things. A variable holds the player’s reputation. Its type tells you whether you have a number or text. An operator compares the number with a threshold. Control flow picks a response from the result.

> *You respawned in a world where the walls can think. Today you learn the first four words of the language they think in.*

Warm up in `~/projects/mamba-toolcheck` from Session 1.1. Add `present "I am a wizard now"` to `hello.mamba`, save it and run the commands below in your terminal. You should see a 2.x version and the new line beside your earlier greeting.

```bash
cd ~/projects/mamba-toolcheck
npx mamba --version
npx mamba --strict hello.mamba
```

**Run** executes the saved example on this page. To try a different value, copy the MambaScript tab into a new `.mamba` file here and run it with `npx mamba --strict` followed by its filename. You can also paste it into the [playground](/examples/playground/). The browser console expects JavaScript. Try the JavaScript tab when you want to see what the compiler produces.

## The idea

There are four ideas today, and each one is small on its own. The skill is holding all four at once, so let us line them up.

**A variable is a named container for a value.** Write `hp = 100` to give a name its first value, then `hp = 75` to replace that value. MambaScript declares names for you; you do not choose `const`, `let` or `var` in your source. Use descriptive names so the reader can tell the maximum from the current amount. A name is not its value, and an assignment changes which value that name refers to.


Think of `hp` as a labeled slot. The slot can hold a different number later. Think of `party` as a slot holding a reference to an array: `party.push "Klein"` changes that array, while `party = []` points the slot at a new array. These operations are different even though both make the screen look different. If another name points at the old array, changing its contents is visible through both names; replacing one reference does not replace the other.

MambaScript names are function scoped. An assignment inside `if yes` belongs to the surrounding function or module, not to a new block scope. The compiler emits JavaScript `var` declarations for these names. That is an intentional part of MambaScript semantics, not an instruction to paste JavaScript declaration keywords into your source. Indentation organizes a branch, but indentation alone does not create a new lifetime for a variable.

The rule, then: **assign before reading, name changing values clearly, and understand the surrounding function.** A name such as `maxHp` expresses your intention, but ordinary assignment does not enforce immutability. If a boundary must reject a change, put that rule in a function and test it. Later, type annotations catch incompatible value shapes; they do not make every variable constant. Keep mutation local enough that you can explain which operation changes what.

**Values come in seven primitive kinds, and everything else is an object.** The seven are the atoms of the language.


A **string** is text in quotes. Double quotes allow interpolation; single quotes skip interpolation but still recognize escapes. A **number** holds ordinary integers and decimals. A **boolean** is `yes` or `no`. **missing** is the absence of a supplied value, also what an absent property produces. **nothing** is an intentional empty value. A **symbol** makes a unique key, and a **bigint** holds integers beyond ordinary exact-number limits. Those are the seven primitive kinds. Arrays, functions and ordinary records are objects, though `typeof` gives functions their own label.

The `typeof` operator reports runtime kind using JavaScript labels: `"string"`, `"number"`, `"boolean"`, `"undefined"`, `"symbol"` and `"bigint"`. It reports `"object"` for `nothing`, a historical runtime behavior you should recognize rather than imitate. Test intentional emptiness with `value is nothing`. An array also reports `"object"`; use `Array.isArray value` when your question is specifically whether the value is an array.

**Hoisting registers names before their assignments run.** You can understand the generated function in two stages: its local names exist first, then source statements assign values in order. This is a model for reading the output, not a claim that source lines literally move or that every engine implements execution in two physical passes. The distinction matters because a name can exist while its value is still `missing`.


In the generated JavaScript, the declaration of `ghost` exists before `ghost = "boo"` executes. Reading it early produces `missing`. A function assigned with `cast = -> "fireball"` follows the same rule: its name exists early, but its function value arrives only when that assignment runs. Calling it before then fails because `missing` is not callable. There is no `let` or `const` temporal dead zone to rely on. Place functions above their first execution and put data initialization before the operations that consume it.

The useful habit is explicit ordering. A compiler can make declaration syntax shorter without making time disappear. If a program reads a value too early, repair the order or pass the dependency as an argument. Do not add more truthy defaults until a bug stops appearing; that merely turns a missing initialization into an unexplained fallback.

**Control flow is a road with gates.** Read top to bottom until an `if`, `unless` or `consider` chooses a path. The one-line form `if ready then "go" otherwise "wait"` also produces a value. Falsy values include `no`, zero (including negative zero and BigInt zero), the empty string, `nothing`, `missing` and `NaN`. Nonempty strings, arrays and objects are truthy. `"0"` is not numeric zero; it is a string containing a character. Ask whether a value exists with `value exists` when zero or an empty string should remain valid.

> **Say:** "Assign before use. Seven primitive kinds, and objects beyond them. Functions create scope; branches select work. is compares without coercion. Convert input on purpose, then check the result."

## The demonstration

For each of the first four examples, predict one line of output before you press **Run**. The fifth is a template for your calculator. In the code, `:: String` means text, `:: Number` means a number and `:: Boolean` means `yes` or `no`. These annotations help the compiler check values. They don’t convert them. The runtime prints `yes` as `true`, `no` as `false` and `missing` as `undefined`.

### 1. Containers, kinds, and interpolation

Check all seven primitive kinds with `typeof`, then use the player’s name, health and status in interpolated strings.

```mamba run=mana
playerName :: String = "Kirito"
maxHP :: Number = 100
isAlive :: Boolean = yes
inventory = nothing
questLog = missing
present typeof playerName, typeof maxHP, typeof isAlive
present typeof inventory, "<- nothing reports as object"
present typeof questLog
present typeof 10n, typeof Symbol "id"
playerName = "Asuna"
maxHP = 200
party = ["Asuna"]
party.push "Klein"
present party
damage = 25
currentHP = Math.max 0, maxHP - damage
isAlive = currentHP > 0
present "Hello, " + playerName + "! You have " + maxHP + " HP."
present "Hello, #{playerName}! You have #{maxHP} HP."
present "#{playerName} took #{damage} damage! HP: #{currentHP}"
present "\n  Name:   #{playerName}\n  HP:     #{currentHP}/#{maxHP}\n  Status: #{if isAlive then "Alive" otherwise "Dead"}"
present "ok: mana"
```

![](checkpoint:mana)

The two greetings agree. Double quotes let you insert a value or calculation with `#{...}`. Single quotes leave that text alone. The `+` version shows how easy it is to lose track of spaces. Use interpolation for your own dialogue.

The sheet should show `175/200`. The first number changes when the player takes damage. The second is the maximum, which we raised to 200 before the hit. `Math.max 0, maxHP - damage` picks the larger of zero and the remaining health. Predict the status for `damage = 250`, then try it in a copy. What would happen if you printed `maxHP` in both places?

### 2. Two passes, watched live

Predict what happens when you read a name and call a function before their assignments run. Read `cast = -> "fireball"` as “store a function that gives back the word fireball”. The parentheses in `cast()` ask it to run. The `attempt` and `onFail` lines let us catch an error and print its name. The two `panic` lines stop the program only if a check fails.

```mamba run=hoisting
present "ghost before assignment:", ghost
ghost = "boo"
attempt
  cast()
onFail error
  present "early call:", error.constructor.name
cast = -> "fireball"
present cast()
if yes
  potion = "minor healing"
  gold = 50
panic "potion should be visible after the branch" unless potion is "minor healing"
panic "gold should be visible after the branch" unless gold is 50
present "ok: hoisting"
```

`ghost` reads as `missing` before assignment. The early call to `cast` throws a TypeError, which the example catches so you can keep reading its output. After `cast` is assigned a function, the same call returns `"fireball"`. Both `potion` and `gold` remain visible after the `if` because the branch did not introduce a function. This behavior is why every later closure lesson asks you to identify the function boundary rather than count indentation levels.

### 3. Operators, and what they hand back

Follow `gold` from 50 through the three updates. `gold += 10` is short for `gold = gold + 10`. The other updates subtract and multiply. The `%` operator gives the remainder after division, so an integer is even when its remainder after division by two is zero. `**` raises a number to a power. Predict the final gold total.

```mamba run=operators
hp = 100
damage = 30
present "remaining", hp - damage
present "critical", damage * 2
present "even?", hp % 2 is 0
present "squared", damage ** 2
present "7 / 2 =", 7 / 2, "| 7 % 2 =", 7 % 2, "| 0.1 + 0.2 =", 0.1 + 0.2
gold = 50
gold += 10
gold -= 5
gold *= 2
present "gold", gold
present 5 is 5, 5 is "5", 5 isnt "5"
present 3 > 2, 2 >= 2, "b" > "a"
hasKey = yes
doorOpen = no
present hasKey and doorOpen, hasKey or doorOpen, not doorOpen
present "potion" or "nothing", 0 or "fallback", "" and "never reached"
present nothing orElse "default", 0 orElse "default"
present "ok: operators"
```

Two lines deserve a pause. `0.1 + 0.2` is not exactly `0.3`, because ordinary numbers use binary floating-point representation. Represent money in integer minor units when that fits the application, and read the precision reference before doing measurement work. Also notice what `or` and `and` return: one of their operands, not a newly manufactured boolean. `0 or "fallback"` chooses the fallback. `0 orElse "fallback"` preserves zero because `orElse` replaces only `nothing` or `missing`. Choose a default according to the absence your application actually means.

### 4. The road, and the three ways to build a gate

Start with `hpReport`. The name inside parentheses is the value the function receives. The arrow starts the steps that choose its answer. Ignore the loops for now and trace just one input. Which branch receives exactly 50 HP? Then compare `if` for thresholds, `consider` for exact matches and a one-line `if` for a short choice.


```mamba run=quest
hpReport = (playerHP :: Number) :: String ->
  if playerHP > 50
    "You are healthy!"
  otherwise if playerHP > 20
    "You are wounded. Find a potion!"
  otherwise if playerHP > 0
    "CRITICAL HP! Run away!"
  otherwise
    "Game Over."

printHealth = (hp :: Number) :: () -> present hp, "->", hpReport hp
printHealth hp forEvery hp in [75, 40, 5, 0]

username = ""
present if username then "Welcome, #{username}!" otherwise 'Please enter a username.  ("" is falsy)'

samples = [["0", 0], ['"0"', "0"], ['""', ""], ["[]", []], ["nothing", nothing], ["NaN", NaN]]
printTruthiness = ([label, value]) -> present label.padEnd(7), "counts as", Boolean value
printTruthiness sample forEvery sample in samples

weaponBonus = (weapon :: String) :: String ->
  consider weapon
    when "sword" then "Attack +10"
    when "bow" then "Attack +7, Range +5"
    when "staff" then "Attack +3, Magic +15"
    otherwise "No weapon equipped."
present weaponBonus("sword"), "|", weaponBonus("staff"), "|", weaponBonus "spoon"

rarityLabel = (stars :: Int) :: String ->
  consider stars
    when 3 then "LEGENDARY "
    when 2 then "RARE "
    when 1 then "COMMON"
    otherwise "junk"
present "3 stars selects ->", rarityLabel(3), "| 1 star ->", rarityLabel 1

level = 25
rank = if level >= 50 then "Elite" otherwise "Novice"
currentHP = 0
status = if currentHP > 0 then "alive" otherwise "dead"
present rank, "| Player is #{status}"

describeClass = (playerClass :: String, level :: Number) :: String ->
  tier = if level >= 30 then "veteran" otherwise if level >= 10 then "journeyman" otherwise "rookie"
  stats = consider playerClass
    when "warrior"
      hp: 150
      atk: 20
      mp: 0
    when "mage"
      hp: 80
      atk: 35
      mp: 100
    when "healer"
      hp: 90
      atk: 15
      mp: 120
    otherwise
      nothing
  return "Unknown class \"#{playerClass}\". Pick warrior, mage or healer." unless stats exists
  mana = if stats.mp then " · MP #{stats.mp}" otherwise ""
  "#{tier} #{playerClass}: HP #{stats.hp} · ATK #{stats.atk}#{mana}"
present describeClass "mage", 35
present describeClass "warrior", 3
present describeClass "bard", 12
present "ok: quest"
```

At 50 the first test fails because it asks for more than 50. The next test succeeds, so the answer is “You are wounded. Find a potion!” The `forEvery` line runs this rule on 75, 40, 5 and 0. Try adding 50 and 20 to that list in your copy. What changes if you put `> 0` first?

The second loop prints a label beside each truthiness test. The string `"0"` counts as true because it contains a character, even though converting it with `Number` would give zero. Decide what input means before testing it.

The `rarityLabel` function demonstrates that `consider` selects a case without falling into later cases. A rating of three stars selects LEGENDARY; it does not append RARE and COMMON. If your domain really needs all lower rewards too, express that rule separately with a range or ordered tests. The class selector chooses one statistics record, then formats it. The unknown-class branch returns early, so a missing record cannot reach property access. Each tool has a reason: threshold ladder, exact category match, small conditional value.

> **Note:** An if expression that nests more than once, like `tier` above, is at the edge of readable. Two levels is the limit; past that, write an `if` chain and let it breathe.

### 5. A character sheet, written the clean way

Use this shape for the first exercise. Assign the values, calculate the result and print the sheet once. The `\n` characters start new lines in the output.

```mamba
name = "Kirito"
level = 12
baseAttack = 40
baseDefense = 25
weapon = "Elucidator"
weaponBonus = 15
totalAttack = baseAttack + weaponBonus
powerLevel = (totalAttack + baseDefense) * level
isEvenLevel = level % 2 is 0
present "\n=== CHARACTER SHEET ===\nName:         #{name}\nLevel:        #{level} (#{if isEvenLevel then "even" otherwise "odd"})\nWeapon:       #{weapon} (+#{weaponBonus})\nTotal Attack: #{totalAttack}\nDefense:      #{baseDefense}\nPower Level:  #{powerLevel}\n======================="
```

Trace `40 + 15` to get 55 total attack. Add 25 defense and multiply by 12 to get 960 power. Which two parts of the sheet will change along with the level if you raise it to 13?

## Where it breaks

**Strict equality does not guess for you.**

Use `is` and `isnt` to compare without conversion. A number and a string containing the same digits have different types, so `5 is "5"` prints `false`. Predict whether adding 10 to `"50"` will also keep the two types apart.


```mamba run=coercion
present 5 is "5", "" is no, 0 is "0", nothing is missing
rawGold = "50"
present "before conversion:", rawGold + 10
convertedGold = Number rawGold
panic "conversion failed" if Number.isNaN convertedGold
panic "wrong total" unless convertedGold + 10 is 60
present "right total:", convertedGold + 10
present Number("42"), Number(""), Number.isNaN Number "abc"
present String(42), Boolean(""), Boolean "0"
present "ok: coercion"
```

![](checkpoint:coercion)

The first four results are all `false`. Even `nothing` and `missing` are different. To ask whether a value is present, use `value exists`. It accepts zero, an empty label and `no`. It rejects both `nothing` and `missing`.

The arithmetic examples expose a separate boundary. `+` adds numbers and joins strings, so a form value such as `"50"` followed by `+ 10` becomes text `"5010"`. Convert with `Number` first when you intend arithmetic. Check `Number.isNaN` on the converted result and decide what an empty field means before converting, since `Number ""` produces zero. Conversion should happen at the input boundary, with a clear error if the value cannot represent the information your program needs.

That gives you the two-line rule for the week:

- **Use strict comparisons.** `is` and `isnt` compare without converting the operands.
- **Convert on purpose.** Use `Number x`, `String x` or `Boolean x`. Check `Number.isNaN` on the result when converting unfamiliar numeric input.

> **Note:** Treat input conversion as a gatekeeper. The gatekeeper checks the visitor once; the rest of the program can then use the promised kind of value.

## Your turn

Two short builds before the quest. Keep the Run output open beside you; every operator you need is in it.

**First, the folder (5 minutes).** Keep Sessions 3.1 through 3.5 in one new repository. You’ll start a separate one for the game in 3.6. Run this setup once in your terminal.

```bash
mkdir -p ~/projects/mamba-fundamentals
cd ~/projects/mamba-fundamentals
git init -b main
npm init -y
printf 'node_modules/\n' >> .gitignore
npm install mambascript@2
npx mamba --version
git status
code .
```

Check that you’re on `main`, that the compiler reports 2.x and that Git sees `.gitignore`, `package.json` and `package-lock.json`. If `node_modules/` appears in the list of untracked files, fix the ignore rule before staging.

As in [Guild Sync](/learn/1-4-guild-sync/), check `git config user.name` and `git config user.email` for your chosen name and no-reply address. In GitHub’s browser interface, create an empty `mamba-fundamentals` repository. Keep it private while you practise if you wish. Leave README, licence and ignore options blank. Replace `YOU` with your username in `git remote add origin git@github.com:YOU/mamba-fundamentals.git`. If you prefer the authenticated GitHub CLI, use `gh repo create mamba-fundamentals --private --source=. --remote=origin` instead of the browser and remote command. Check `git remote -v`. Run the rest of today’s commands from `~/projects/mamba-fundamentals`.

**1. The Adventurer’s Calculator (15 minutes).** Create `calculator.mamba` with `name`, `level`, `baseAttack`, `baseDefense`, `weapon` and `weaponBonus`. Calculate `totalAttack = baseAttack + weaponBonus` and `powerLevel = (totalAttack + baseDefense) * level`. Use the remainder operator to label the level even or odd. Print the sheet with one interpolated string and run `npx mamba --strict calculator.mamba`. With the demo’s stats, level 12 gives 960 and “even”. Level 13 should give 1040 and “odd”. If 40 and 15 turn into 4015, check for a number in quotes.

**2. The Quest Decision Engine (20 minutes).** In `quest.mamba` assign `playerLevel`, `hasGuildCard`, `questRank` and `playerGold`. Use an `if / otherwise if / otherwise` chain to set `canAccept` based on rank. S requires level 50 or higher and a guild card. A requires level 30 or higher and a card. B needs level 15, C needs level 5 and D is open to anyone. Keep the fee separate from this eligibility check.

Assign a description with `description = consider questRank`, placing your `when` cases on indented lines below it. Use an `if` expression to decide whether the player can pay the 100-gold fee. Print the description, eligibility and affordability in one interpolated line. Run `npx mamba --strict quest.mamba` after each change.

Try rank A at level 30 with a card and 100 gold. Both checks should pass. Remove the card and only eligibility should fail. Restore the card and drop the balance to 99. Can you tell from the output which rule is keeping the player at the desk?

> **Tip:** Start with a working `if` and an `otherwise` fallback. Add one `otherwise if` branch at a time above the fallback and run the file after each change. A chain you build in that order never has a hole in it.

## The quest

> *The guild receptionist eyes you warily as you approach the counter. "State your name, class, and business," she says, pulling out a thick ledger. Depending on who you are and what you have done, this conversation could go very differently.*

**The NPC Dialogue System.** Create `npc-dialogue.mamba` and give the receptionist a mind.

1. Declare at least eight variables for the player: `name`, `level`, `playerClass`, `gold`, `hp`, `maxHP`, `reputation`, `hasMagic`. Assign each before reading it; mark in a comment which values your dialogue changes.
2. Build the reputation ladder. At 80 or above, she is friendly and offers a discount. From 40 to 79, she is neutral and businesslike. Below 40, she is hostile and charges double. If the player has no gold at all, she says something funny, whatever the reputation.
3. Add a `consider` on `playerClass` that changes how she reacts: a mage gets offered scrolls, a warrior gets pointed at the bounty board, and so on, with an `otherwise` branch for classes she has never heard of.
4. Use at least three if expressions somewhere in the dialogue, for example the health remark (`if hp < maxHP / 2 then "You look terrible." otherwise "You look well."`).
5. Every string the receptionist says is an interpolated string. No `+` between strings anywhere in the file.
6. Leave at least three comments that explain a decision, not a line: *why* the ladder is ordered the way it is, not *what* an `if` does.

Run `npx mamba --strict npc-dialogue.mamba` with a fixed class and 100 gold. Try reputation 39, 40, 79 and 80 in that order. Expect double price, regular price, regular price and a discount. Now leave reputation at 80 and set gold to zero. The joke should win. If she still offers the discount, check which condition runs first. Try an unknown class with some gold to reach the fallback. Keep the inputs and observed replies in comments beginning with `#`.

Stage the project files with `git add .gitignore package.json package-lock.json calculator.mamba quest.mamba npc-dialogue.mamba`. Read `git status` and `git diff --staged`. Check for private details, including the author field that `npm init` may have filled in. Correct and stage any changes before you commit. When the six files are ready, run `git commit -m "Build the calculator, quest check and NPC dialogue"` and `git push -u origin main`.

For a stretch, give a lucky discount to players whose positive gold balance is divisible by seven. Can you keep the zero-gold joke? Then try a second receptionist or a mood that changes with the time of day.

## Side quests

Pick a question below and follow its reference link. Keep your experiment beside the dialogue file.

### Explain a rule in a comment

Comments begin with `#`; a block comment uses `###` on its own opening and closing lines. Add a reason above your reputation boundary, then change the boundary and update the reason. Compile before and after: comments should improve the human explanation without changing the result. Do not paste private notes into source that will be published. Read [explain a rule in a comment](/docs/basics/comments/) and save the result with this session’s artifact.

### Make repetition terminate

Give the NPC three attempts to offer a quest. Write one version with `while`, then one with `until` expressing the opposite stopping condition. Predict the attempt count when it starts at zero and when it starts at the limit. Explain which assignment moves the loop toward termination; a condition that never changes is a frozen conversation. Read [make repetition terminate](/docs/basics/while-until-loop/) and save the result with this session’s artifact.

### Separate answers from diagnostics

Use `present` for the NPC dialogue and `complain` for a rejected input explanation. These write to ordinary output and diagnostic output respectively; neither is the value returned by your dialogue rule. Capture them separately in a terminal experiment and confirm that a caller can consume the dialogue without parsing the diagnostic text. Read [separate answers from diagnostics](/docs/basics/present-and-complain/) and save the result with this session’s artifact.

### Choose names the parser can read

Review the reserved-word reference before naming a new variable. Pick three descriptive names for a player state and explain why a control word would be ambiguous there. A reserved word used as an object member does not grant permission to use it as a standalone binding. Keep this distinction in your naming notes. Read [choose names the parser can read](/docs/reference/reserved-words/) and save the result with this session’s artifact.

## Before next session

A type annotation such as `playerName :: String` states the kind of value the binding holds; `maxHP :: Number` accepts numbers and `isAlive :: Boolean` accepts `yes` or `no`. The function examples add parameter and result notes in the same way. These notes disappear during compilation. They help the compiler check your program; they do not convert input text into numbers.

Three things, in this order.

First, finish the NPC Dialogue System if it did not get done in the session. It is the artifact for this session, and Session 3.2 assumes you can write a branching chain without looking one up.

Second, reread [Values and types](/docs/basics/values-and-types/) and [Variables and assignment](/docs/basics/variables-and-assignment/). Trace one name from its first assignment through the branches that change it. Explain why a branch does not create a separate scope and why reading a function name before its assignment does not make the function ready.

Third, make five conversion experiments in a `.mamba` file or this site’s playground. Write the expected type and value before running each. Compare `Number "3"`, `Number ""`, `Number "three"`, `Boolean "0"` and a case of your own. When a prediction is wrong, explain the conversion rule, not merely the printed answer. Keep these predictions beside the NPC dialogue as evidence of what you learned.

In [3.2, Spell Crafting](/learn/3-2-spell-crafting/) you’ll give a second character the same reputation rule without copying the ladder. Keep your four boundary cases handy. Will the new version give the same replies?

> **Say:** "Assign before use. Seven primitive kinds, and objects beyond them. Functions create scope; branches select work. is compares without coercion. Convert input on purpose, then check the result."

Say it once more without reading it. If it comes out in your own words, your mana bar is full.
