---
title: inheritsFrom and super
section: docs
tier: basics
description: Reuse a parent blueprint’s setup, override a method and choose which arguments to forward with super.
sessions: [3.4, 3.10]
go-deeper: ["YDKJS: Objects & Classes ch3 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md", "MDN: extends — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends", "Book: 08 Object orientation"]
---
# inheritsFrom and super

Every character has health. A mage also has mana. `blueprint Mage inheritsFrom Character` lets the mage use the character’s methods, add new ones and **override** a method by defining one with the same name. Inside an override, `super` runs the parent version with the same receiver.

## When to use inheritance

Ask whether your new object could stand in for the parent. A mage can go into a party of characters and answer the same `getStatus()` call. That makes `Mage` a good candidate for inheritance. An inventory belongs to a character. Give the character an `@inventory` property to hold it. This is called **composition**.

> **Coming from JavaScript?** The compiler links prototypes. In MambaScript, `super()` inside a method calls the matching parent method **and forwards the arguments**. Inside a constructor it calls the parent constructor.

## Syntax

| Form | Meaning |
|---|---|
| `blueprint Mage inheritsFrom Character` | Make the parent’s methods and shared defaults available to a mage |
| No constructor in the child | Forward construction arguments to the parent |
| `super name, 80` in a constructor | Run the parent’s setup with these two values |
| `getStatus: -> super() + " ready"` | Extend the parent’s result |
| `takeDamage: (amount) -> super` | Forward the arguments just as `super()` would |
| `super amount / 2` | Choose a different value to send to the parent |
| `mage areYouA Character` | Check for the parent’s prototype in the chain |

## Examples

Run these examples separately. Before each `super` call, name the method you expect the parent to run and the arguments you expect it to receive.

### Set up the character before adding mana

```mamba
blueprint Character
  constructor: (@name :: String, @hp :: Number) ->
  getStatus: -> "#{@name} has #{@hp} HP"

blueprint Mage inheritsFrom Character
  constructor: (name :: String, mana :: Number = 100) ->
    super name, 80
    @mana = mana
  getStatus: -> super() + " and #{@mana} mana"

merlin = make Mage "Merlin"
present merlin.getStatus()
present merlin areYouA Mage, merlin areYouA Character
```

This prints `Merlin has 80 HP and 100 mana` and `true true`. The constructor calls `super name, 80` to put `name` and `hp` on Merlin. The override calls `super()` to get the character’s description. Both calls work on the same instance.

Try `make Mage "Merlin", 25` and predict which number changes. The second argument to `Mage` means mana. The second argument to `Character` means health. That’s why this constructor sends two explicit values to the parent. If you forward the original arguments with `super()`, that 25 will become Merlin’s health too.

### Forward the original damage or choose a new amount

```mamba
blueprint Monster
  constructor: (@hp :: Number) ->
  takeDamage: (amount :: Number) :: Number ->
    @hp = Math.max 0, @hp - amount

blueprint Boss inheritsFrom Monster
  takeDamage: (amount :: Number) :: Number ->
    super()
    @enraged = @hp < 50
    @hp

blueprint ArmoredMonster inheritsFrom Monster
  takeDamage: (amount :: Number) :: Number ->
    super amount / 2

boss = make Boss 100
guard = make ArmoredMonster 100
present boss.takeDamage 60
present boss.enraged
present guard.takeDamage 60
```

This prints `40`, `true` and `70`. Both children use the inherited setup. For these nonnegative hits the boss forwards `60`, then checks its **updated** health against a fixed threshold of 50 HP. The guard passes `30` explicitly. Bare `super` would forward the same arguments as `super()`. Empty parentheses do not discard the caller’s arguments.

Why does the boss end with `@hp`? The parent promises to return the remaining HP. Without that last line, the boss would return the value assigned to `@enraged`, a boolean. A caller expecting a number would lose the result even though the health change worked.

### Let one method work across a whole party

```mamba
blueprint Character
  constructor: (@name :: String) ->
  role: -> "traveller"
  label: -> "#{@name} the #{@role()}"

blueprint Healer inheritsFrom Character
  role: -> "healer"

blueprint Guide inheritsFrom Character

party = [make Healer("Elara"), make Guide("Bo")]
introduce = (member) -> present member.label()
introduce member forEvery member in party
```

This prints `Elara the healer` and `Bo the traveller`. Both calls find `label` on the parent prototype. Inside it, `@role()` starts the lookup on the current party member. The healer supplies a replacement, while the guide uses the inherited role.

### Check what a child gets from a static property

```mamba
blueprint Character
  @limit: 4
  @roster: []

blueprint Mage inheritsFrom Character

Character.limit = 6
Mage.roster.push "Merlin"
present Character.limit, Mage.limit
present Character.roster.length, Mage.roster is Character.roster
```

This prints `6 4` and `1 true`. When the child is defined, MambaScript copies the parent’s own enumerable static properties with string keys. Reassigning the parent’s number later leaves the copy alone. For the roster, both properties point to the same list. Adding Merlin through `Mage` changes the list you see through `Character` too.

## Where it breaks

**A custom constructor takes over setup.** Defining a child constructor switches off automatic forwarding. Call `super` yourself when you need the parent’s initialization. A parameter written as `@name` assigns the property before the first line of the constructor body. If the parent also sets `@name`, it can overwrite that value. Pass a plain parameter and assign any child-specific value after `super`.

**An override can skip a rule.** Replacing `takeDamage` completely would skip the parent’s lower bound on health. Call the parent first when later work depends on the result. Within `takeDamage` use `super()`. The default parser rejects `super.takeDamage()` with `MS1117`. To read a property of a result, call the method first, as in `super().length`.

**An inherited list is still shared.** A parent member such as `loot: []` gives every descendant access to one list. Create `@loot = []` in the parent constructor for a fresh list per monster.

**The built-in `Error` needs special care.** Calling it through `super text` leaves the instance’s message empty in MambaScript 2.0.4. Store the message yourself.

```mamba
blueprint QuestError inheritsFrom Error
  constructor: (@message :: String) ->
    @name = "QuestError"

attempt
  panic make QuestError "Quest already complete"
onFail err
  present err areYouA Error, "#{err}"
```

This prints `true QuestError: Quest already complete`. The prototype link supplies the error type and its text formatting. The constructor supplies the two properties used in that text.

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) extends a character’s status and checks a boss’s health after each hit.
- [3.10 Blueprints and @](/learn/3-10-blueprints-and/) tests constructors, overrides and statics.

## Go deeper

- [Blueprints](/docs/basics/blueprints/), [Prototypes](/docs/hard-parts/prototypes/), [Error handling design](/docs/hard-parts/error-handling-design/) and the [inheritance reference](/docs/reference/#inheritsfrom-extends-super)
- [Smooth MambaScript, chapter 8, Object orientation](/book/08-object-orientation/)
- Kyle Simpson, [You Don’t Know JS, Objects & Classes, chapter 3](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md) (CC BY-NC-ND 4.0)
- MDN on [extends](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends) and [super](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super)
