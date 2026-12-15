---
title: Blueprints and @
subtitle: blueprint, constructor: (@x) ->, inheritsFrom, super, statics
hook: "Five hundred knights from one blueprint, with @ for the knight in hand and inheritsFrom for the kind of knight it is."
read: 55
artifact: "arena-actors.mamba: independently tested blueprints, inheritance and static factories"
docs:
  - /docs/basics/blueprints/
  - /docs/basics/inheritsfrom-and-super/
  - /docs/fancy/blueprint-bodies/
say:
  - "A constructor should leave every new actor ready to use."
  - "An ordinary method receives its object at the call site; a bound method keeps the receiver captured when it was created."
---

## The hook

The arena has sold five hundred tickets. You promised five hundred knights. You have one knight, Aria, and a very bad idea.

```mamba
aria = {name: 'Aria', hp: 20}
bron = aria
bron.name = 'Bron'
aria.hp -= 8
present aria.name, bron.hp
present aria is bron
```

What should the announcer call the first knight? How much health should the second knight have? Write down both answers before running the code.

If you wanted `Aria 20`, the actual `Bron 12` is bad news. The last line prints `true`. You gave one object two names. Renaming Bron also renamed Aria. A hit on Aria came out of Bron’s health. The other 498 knights have wisely decided to stay home.

In [Objects and Orcs](/learn/3-4-objects-and-orcs/) you built a monster manual. Today you’ll take one family out of that manual and test it in a smaller arena. Can you share a rule for losing health while keeping each actor’s health separate? Can an armored knight change the amount of damage without having to know how the whole battle works?

Use `~/projects/mamba-fundamentals` from the earlier sessions. For each short example, replace the contents of a scratch file called `practice.mamba` and run `npx mamba --strict practice.mamba`. Each example starts fresh. The **Run** button at the checkpoint lets you test the larger example here. Save `arena-actors.mamba` for your own work.

## The idea

A **blueprint** gives you a way to build objects that follow the same rules. An **instance** is one object built from that blueprint. Each time you write `make Actor 'Aria'`, you ask for a fresh actor, even if you’ve used that name before.

A **constructor** sets up the new instance. A **method** is a function you call on an object. For an ordinary method call such as `aria.damage 8`, the object to the left of the dot is the **receiver**. Inside that method, `@` stands for Aria. When you call `bron.damage 8`, the same method gets Bron as its receiver.

Think back to the round planner. A list tells you which actors take a turn. Now you need to know where to look for the data and the rules when an actor’s turn comes up.

| Question | Where to look | What you’ll write |
| --- | --- | --- |
| How much health does Aria have right now? | Aria’s own properties | `aria.hp` |
| What rule do all ordinary actors follow when hit? | The prototype, an object they share | `damage: (amount) -> …` |
| How do I get a fresh training partner before I have an actor? | A static method on the blueprint itself | `Actor.training()` |

A method on the prototype can read a property on an instance. That’s the trick that lets five hundred knights share one function and keep five hundred separate health totals. When you see `@`, pause and name the object it means on **this call**.

## The demonstration

### Build two actors

Predict three things. After Aria takes eight damage, what will each actor’s HP be? Will the two actors compare equal with `is`? Will their two `damage` properties compare equal? Keep your guesses next to the output.

```mamba
blueprint Actor
  constructor: (@name :: String, @hp :: Number = 20) ->
  damage: (amount :: Number) :: Number ->
    @hp = Math.max 0, @hp - amount
  status: -> "#{@name} #{@hp} HP"

aria = make Actor 'Aria'
bron = make Actor 'Bron'
remaining = aria.damage 8
present remaining, bron.hp
present aria is bron, aria.damage is bron.damage
present Object.hasOwn(aria, 'hp'), Object.hasOwn(aria, 'damage')
present aria.status(), bron.status()
```

Read that empty-looking constructor again. The parameter `@name` accepts the first argument and stores it on the new actor as `@name`. The second parameter does the same for `@hp`, with a default of 20. Pass `make Actor 'Bron', 0` and Bron starts at zero. The default leaves a supplied zero alone.

The `:: String` and `:: Number` labels tell the type checker what values you expect. After the closing parenthesis in `damage`, `:: Number` tells it what the method should return. Here the last expression assigns the new HP and gives that number back to the caller. We’ll use nonnegative amounts in this example.

Follow the four lines of output.

1. `12 20` tells you what Aria’s call returned and what Bron still owns. The expression `Math.max 0, @hp - amount` chooses the larger of zero and the remaining health.
2. `false true` means the instances differ and the function is shared. Leave off the parentheses when comparing functions. With parentheses you’d be calling them and comparing their results.
3. `true false` is about **ownership**. `Object.hasOwn` checks only Aria’s own properties. When a normal read of `aria.damage` misses there, the search continues on the prototype, where it finds the function.
4. `Aria 12 HP Bron 20 HP` shows the same `status` method reading two sets of properties. Both actors are ready for the announcer as soon as they’re built.

Change only the hit to 30. Predict the first and last lines, then run again. If you see a negative number, check which two values you handed to `Math.max`.

### Put the training partner on the schedule

The arena needs a volunteer willing to start every practice bout at 10 HP. Patches has agreed, provided each bout begins with a fresh Patches.

```mamba
blueprint Actor
  constructor: (@name :: String, @hp :: Number = 20) ->
  @training: -> make Actor 'Patches', 10

first = Actor.training()
second = Actor.training()
first.hp = 1
present first.name, first.hp, second.hp
present first isnt second, second areYouA Actor
present first.training is missing
```

You should get `Patches 1 10`, `true true` and `true`. The `@` at the start of the member declaration `@training:` puts a **static method** on `Actor`. You can call it before you have an instance. A function that makes and returns an object is a **factory**. This one chooses two arguments and lets the constructor do its usual job.

The last line asks whether the factory is available on Patches. A lookup on an actor searches the instance and its prototype chain. The static method lives on the constructor function. Call `Actor.training()` whenever you need another volunteer.

### Let the parent write half the announcement

An **override** is a method in a child blueprint that takes the place of one with the same name in its parent. Aria needs a scouting badge on the end of her status. Before running this, sketch the text you expect the parent to supply and circle what the child adds.

```mamba
blueprint Actor
  constructor: (@name :: String, @hp :: Number = 20) ->
  status: -> "#{@name} #{@hp} HP"

blueprint Scout inheritsFrom Actor
  status: -> super() + ' (scout)'

aria = make Scout 'Aria', 12
present aria.status()
present aria areYouA Scout, aria areYouA Actor
```

The output is `Aria 12 HP (scout)` and `true true`. With no constructor of its own, `Scout` passes the construction arguments along to `Actor`. The call to `aria.status()` finds the scout version first. Inside it, `super()` calls the parent’s `status` with Aria as the receiver. The parent returns `Aria 12 HP`. The scout appends the badge once.

Now change the parent to include the word “remaining” after HP. Run the example again without touching the scout. Which line of the new announcement did you have to maintain in two places?

### Checkpoint: actor-blueprints

An armored actor introduces a second use of `super`. This time you want to change an argument **before** the parent gets it. A hit of eight meets three points of armor. Write three numbers on paper for the incoming hit, the amount reaching the parent and Aria’s remaining HP.

Read the two `super` lines aloud. In the constructor, what does the parent receive as its second argument? In `damage`, what happens if the armor absorbs the whole hit? Then press **Run**.

```mamba run=actor-blueprints
blueprint Actor
  constructor: (@name :: String, @hp :: Number = 20) ->
  damage: (amount :: Number) :: Number ->
    @hp = Math.max 0, @hp - amount
  status: -> "#{@name} #{@hp} HP"
  @training: -> make Actor 'Patches', 10

blueprint ArmoredActor inheritsFrom Actor
  constructor: (name :: String, @armor :: Number = 3) ->
    super name, 20
  damage: (amount :: Number) :: Number ->
    effective = Math.max 0, amount - @armor
    super effective

aria = make ArmoredActor 'Aria'
bron = make ArmoredActor 'Bron'
partner = Actor.training()
remaining = aria.damage 8
panic 'expected 15 HP after armor' unless remaining is 15 and aria.hp is 15
panic 'Bron took the hit too' unless bron.hp is 20
panic 'status should be shared' unless aria.status is bron.status
panic 'check the training partner' unless partner.status() is 'Patches 10 HP'
present aria.status(), 'after a hit of 8'
present bron.status(), 'on the bench'
present partner.status(), 'in training'
panic 'armor healed Aria' unless aria.damage(2) is 15 and aria.hp is 15
panic 'HP fell below zero' unless aria.damage(99) is 0 and aria.hp is 0
present aria.status(), 'after a hit of 99'
present 'ok: actor-blueprints'
```

![](checkpoint:actor-blueprints)

![](trace:armor)

Patches starts at 10 because the training factory supplies its own starting value. The final hit drops Aria to zero. Each `panic` stops the run if its check fails. The final line tells you the program got past every check.

The parent’s second constructor parameter means HP. The child’s second parameter means armor. Writing `super name, 20` makes that translation explicit. In the other method, `super effective` sends the reduced hit to the parent’s `damage`. Its result travels straight back to the caller. The child can leave the rule about minimum HP in one place.

## Where it breaks

### A hit that heals

In a scratch copy of the checkpoint, replace `Math.max 0, amount - @armor` with `amount - @armor`. Run it. Which check stops the fight? Two minus three gives negative one. Subtracting negative one from 15 raises Aria to 16. Restore the lower bound. Now replace `super effective` with `super()`. Predict what happens to the first hit.

In MambaScript both `super` and `super()` forward the original arguments. That sends all eight points through. The parent leaves Aria at 12. Use `super effective` to send the five you calculated. Restore it before going on.

### A potion that appears in every bag

Two separate actors can still share the wrong thing. Guess how many potions Bron can see through each property after Aria packs one.

```mamba
blueprint Pack
  shared: []
  constructor: -> @items = []

aria = make Pack
bron = make Pack
aria.shared.push 'potion'
aria.items.push 'potion'
present bron.shared.length, bron.items.length
present aria.shared is bron.shared, aria.items is bron.items
```

![](trace:packs)

The answer is `1 0` and `true false`. The blueprint body creates the list in `shared: []` once when the definition runs. Both packs find that list on the prototype. Calling `push` changes the existing list. The line `@items = []` runs at each construction, so it makes two lists. Keep this experiment handy for the inventory in your quest.

### The wrong name on the scoreboard

The announcer borrows a method from Aria. Who gets introduced?

```mamba
blueprint Knight
  constructor: (@name :: String) ->
  introduce: -> "Welcome #{@name}"
  wave: => "#{@name} waves"

aria = make Knight 'Aria'
host = {name: 'Patches', introduce: aria.introduce, wave: aria.wave}
present host.introduce()
present host.wave()
announce = aria.introduce.bind aria
present announce()
```

You get `Welcome Patches`, `Aria waves` and `Welcome Aria`. The ordinary method follows the call through `host`. The bound method written with `=>` keeps Aria. You can also bind a single ordinary method when you hand it off, as the last two lines show.

If you save `announce = aria.introduce` and then call `announce()`, you lose the original receiver. Reading `@name` can throw in strict JavaScript or pick up a global value in a non-strict script. MambaScript’s `--strict` checks types. The JavaScript runtime decides what happens on a bare call. See [The @ rules](/docs/hard-parts/this/) for more receiver experiments.

## Your turn

Close the checkpoint and start `arena-actors.mamba`. Rebuild the base `Actor` and its armored child from the rules below. Run `npx mamba --strict arena-actors.mamba` after each pass. If you get stuck, uncover just the method you need, then close the example and write it from memory.

1. Give every actor a name and 20 starting HP. Write `damage` and `status`. Make damage return the remaining HP and check that the actor stores that same number. Add a static `training` factory that creates a named actor with 10 HP. Make two training partners and prove the second begins fresh after you hit the first.
2. Add `ArmoredActor`. Let the caller choose the defense value, stored as `@armor`. Make two armored actors with **four** points each. Apply the hits in the table to the first actor in order. Check the second actor after every hit.
3. Extend `status` in the child. Ask the parent for its text and append the armor value. Check the entire line so you’ll catch a duplicated name or a missing suffix. Compare the two armored actors’ `status` functions with `is`.

| Incoming hit | Amount sent to the parent | First actor’s HP | Second actor’s HP |
| --- | --- | --- | --- |
| 9 | 5 | 15 | 20 |
| 4 | 0 | 15 | 20 |
| 2 | 0 | 15 | 20 |
| 99 | 95 | 0 | 20 |

Now change the defense to zero. Predict the first row again and rerun with fresh actors. Keep a check for this case. Zero is a perfectly good armor value for a knight who left the house in a bathrobe.

## The quest

**The arena trials.** Take one branch of your monster manual and adapt it to the rules below. If you’re starting here, use a slime called Gloop. Keep the work in `arena-actors.mamba`. You can leave your original manual untouched. Run the file after each step so you know which change caused a surprise.

1. **Finish the base actor.** Store `name`, `maxHp` and `hp`. Set current HP to the maximum at construction. Keep 20 as the default maximum. Make `Actor.training()` build Patches with a maximum of 10 through the same constructor. Implement `heal` alongside `damage`. Both accept nonnegative amounts and return current HP. Health stays between zero and the maximum. For this trial even a defeated actor can heal.
2. **Give the second child one trick.** Keep your armored actor. Give the slime one dodge per instance. The first positive hit uses the dodge and returns unchanged HP. After that the parent handles damage. A hit of zero costs no dodge. Make a second slime and prove it still has its turn to dodge.
3. **Write one battle.** Have `battle` take an actor, print its starting `status()`, apply two hits of eight and heal four. Return a list of the three HP results. Use only methods that every actor offers. If the battle has to ask whether it got a slime, move the special rule into the slime. Compare each returned list to the expected list with `_.isEqual`. Two separately created lists with the same numbers would fail a comparison with `is`.
4. **Test the edges separately.** Hit an armored actor for 99 and check both its return value and stored HP. Heal it by 99 and verify both again. Do the same with Patches. You should see two different ceilings. Keep your earlier checks for independent actors and the parent’s contribution to the child’s status.
5. **Pack for the journey.** Write a separate `Inventory` blueprint with an item list, `add` and `size`. Have the actor constructor create `@inventory = make Inventory`. Pack one potion for Aria. Prove Bron still has an empty inventory. Explain why an armored actor **is an** actor and an actor **has an** inventory. What would `battle` do if someone handed it a bag?

Use fresh actors for these three runs. Read across one row at a time and account for every change before checking your program.

| Actor | Start | First hit | Second hit | Heal |
| --- | --- | --- | --- | --- |
| Patches | 10 | 2 | 0 | 4 |
| Aria with 3 armor | 20 | 15 | 10 | 14 |
| Gloop with 1 dodge | 20 | 20 | 12 | 16 |

## Side quests

- Can you tell which properties a player owns without reading the constructor? Try the bag example in [Blueprints](/docs/basics/blueprints/) and predict each `Object.hasOwn` result.
- Does changing a static value on the parent change the child’s copy? Run the limit experiment in [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/).
- When does a line in a blueprint body run? Move the first `present` in the timing example in [Blueprint bodies](/docs/fancy/blueprint-bodies/) into the constructor and predict the order again. The optional [prototype patching](/docs/fancy/prototype-patching/) page explains how to reach the shared object directly.

### Where you’ll use this in Kofu

Trade the arena for a concert hall. Two doors use the same counter blueprint. Click the plus button at Door A twice and the one at Door B once. If both counters shared a number, what would each display?

![](checkpoint:doors)

Find `@state.count` in [Kofu’s counter example](https://kofu.codecomeup.com/docs/components/). Which part of that expression tells the method whose number to change?

## Before next session

Draw three boxes labeled **instance**, **prototype** and **constructor**. Place Aria’s current HP, the ordinary damage method and the training factory in their boxes. Trace one hit aloud from the child’s method to the parent and back. Explain why the parent still updates Aria’s health.

Save your predictions, the first failure you investigated and the passing battle results alongside `arena-actors.mamba`. Commit the source and notes in your learning repository. Keep any generated JavaScript separate so you know which file to edit.

In [Structs and Types](/learn/3-11-structs-and-types/) you’ll give a scoreboard a precise description of the records it expects. Bring one question from today. If a saved actor claims to have `"twenty"` HP, where should your program catch it?
