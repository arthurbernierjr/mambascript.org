---
title: Objects
section: docs
tier: basics
description: Build a quest card, read and change named fields, test for a missing field and make a copy that can change independently.
sessions: [3.3, 3.4, 4.4, 4.5, 4.14]
go-deeper: ["YDKJS: Objects & Classes ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch1.md", "MDN: Working with objects — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects", "Book: 04 Data structures"]
---
# Objects

A quest pays 12 coins. A week later someone adds four experience points to the reward. If all you see is `[12, 4]`, which number is the money?

An **object** groups values under names. Each field, also called a **property** or **member**, has a key and a value. In `{coins: 12, points: 4}` the key `coins` names the value `12`. A field can hold another object.

```mamba
quest =
  title: 'Find the bell'
  reward: {coins: 12, points: 4}

present quest.title
present quest.reward.coins
```

This prints `Find the bell` and `12`. Start with `quest`. The first dot in `quest.reward.coins` takes you to the reward object. The second dot selects a number inside it. Change the order of the reward fields. Which line of output changes?

> **If you already know JavaScript**, indented records and brace literals both produce ordinary objects. `thanos` performs `delete`. Both `has` and `of` test property membership including the prototype chain. Record spread uses `Object.assign` with a fresh target.

## Syntax

| Write this | What it does |
|---|---|
| `reward = {coins: 12, points: 4}` | Put a short record on one line. |
| `quest =` followed by indented fields | Build a record across several lines. |
| `{title, reward}` | Use the variables as the values of same-named keys. |
| `quest.title` or `quest['title']` | Read a known field. |
| `quest[key]` | Use the current value of `key` as the field name. |
| `quest.status = 'open'` | Add or replace a field. |
| `thanos quest.status` | Remove an ordinary field from this record. |
| `quest has 'status'` or `'status' of quest` | Ask if the property exists here or through inheritance. |
| `Object.hasOwn quest, 'status'` | Ask whether the property belongs to the record itself. |
| `forEvery own key, value of quest` | Visit this record’s own enumerable string keys and values. |
| `{quest..., status: 'done'}` | Make a [shallow copy](/docs/basics/rest-and-spread/) and replace the status. |
| `{title, reward} = quest` | Use [destructuring](/docs/basics/destructuring/) to read two fields into variables. |

## Examples

Run each block on its own. For a local experiment, save one block as `card.mamba` in a project with MambaScript installed and run `npx mamba --strict card.mamba`.

### Let a reader choose a field

```mamba
title = 'Find the bell'
reward = {coins: 12, points: 4}
quest = {title, reward}
key :: String = 'points'

present quest.reward.key
present quest.reward[key]
quest.reward[key] += 2
quest.status = 'open'
present quest.reward.points, quest.status
```

Expect `undefined`, then `4`, then `6 open`. The first line of output comes from looking for a property literally named `key`. JavaScript displays MambaScript’s `missing` value as `undefined` here. Brackets read the variable, so both the lookup and the change select `points`.

**Try it.** Change only `'points'` to `'coins'` on the assignment to `key`. Predict the final output. The last line still asks for points by name. Print the entire reward to find the new coin count. To choose a name while creating a record, use a [computed key](/docs/fancy/computed-keys/) such as `{[key]: 12}`.

### Tell a missing field from a zero reward

```mamba
reward = {coins: 0, points: missing}
present reward has 'coins', reward.coins exists
present reward has 'points', reward.points exists
present reward.coins orElse 10

thanos reward.points
present reward has 'points', reward.points exists
present reward.bonus?.coins
```

The first line prints `true true`. Zero is a real value. The second prints `true false`. The field exists, but its value is `missing`. The fallback on the next line prints `0` because `orElse` keeps zero. After removal you get `false false`. Both `missing` and `nothing` fail an `exists` test.

There’s no bonus object here. Reading `reward.bonus.coins` would try to look inside `missing` and fail. The [soak](/docs/fancy/soak-chains/) in `reward.bonus?.coins` stops the lookup early and the final line prints `undefined`.

### Print a receipt and send the same data as text

```mamba
reward = {coins: 12, points: 4}
forEvery own key, amount of reward
  present "#{key} pays #{amount}"

present Object.keys reward
present Object.values reward
present Object.entries reward

wire = JSON.stringify reward
restored = JSON.parse wire
present wire
present restored.coins, restored is reward
```

The [loop](/docs/basics/forevery/) prints `coins pays 12` and `points pays 4`. The next three lines show the names, the amounts and pairs such as `[ 'coins', 12 ]`. Each of these helpers looks at enumerable string properties belonging to the object itself.

The text `{"coins":12,"points":4}` is JSON. Parsing it produces a new object, so the final line prints `12 false`. Try adding `note: missing` to the record and compare the keys with the JSON. An object field set to `missing` disappears during serialization. Use `note: nothing` to keep the key with a JSON value of `null`.

### Leave a quest unassigned

The clerk wants to list jobs nobody has claimed. Does a blank space for a name count as an assignment? Try three ways to leave a card unassigned. Look for the key before you check its value.

```mamba
bell = {title: 'Bell'}
water = {title: 'Water', hero: missing}
lamps = {title: 'Lamps', hero: nothing}

forEvery card in [bell, water, lamps]
  ownHero = Object.hasOwn card, 'hero'
  present card.title, ownHero, card.hero exists
  present JSON.stringify card
```

Expect `Bell false false`, `Water true false` and `Lamps true false` on the three title lines. Only the lamps card keeps a `hero` field in the JSON. Its value is `null`. Which two cards look the same to someone checking for that key after parsing the text?

Assign the bell to Ada with `bell.hero = 'Ada'` before the loop. Predict both flags. Now free the card again with `thanos bell.hero`. Compare that with assigning `missing`. If another program needs the field to be absent, omitting it makes your intention clear even before serialization.

### Is the member a name, an id or a record?

The Night Watch stores Mara’s id on its roster. A reader wants to see her name. Before you run this block, point at each place where you expect to find `'a1'` in the output.

```mamba
people = {a1: {_id: 'a1', name: 'Mara'}}
oath = {member: 'a1', role: 'scout'}
view = {oath..., member: people[oath.member]}

present oath.member, view.member.name
present JSON.stringify view
present oath.member, view.member._id
```

The first line prints `a1 Mara`. The brackets look up `'a1'` in `people`. The copy gets that whole record in its `member` field. The JSON includes both `"_id":"a1"` and `"name":"Mara"`. The last line prints `a1 a1`. You can follow the id back to the same person from either representation.

Now try `oath = {member: 'a2', role: 'scout'}` and use `view.member?.name` on the first line and `view.member?._id` on the last. Why does `member` disappear from the JSON? Put `orElse nothing` after the lookup inside the copy to keep the field as `null`. That’s the shape a reader of [Blood Oaths](/learn/4-14-blood-oaths/) can receive when the person is gone.

### Give the record a method

```mamba
purse =
  coins: 0
  deposit: (amount :: Number) ->
    @coins += amount
    @
  describe: -> "Balance is #{@coins} coins"

purse.deposit(12).deposit 3
present purse.describe()
```

A **method** is a function stored on an object. In `purse.deposit(12)` the object receiving the call is `purse`. The `@` inside this ordinary arrow function refers to that receiver. Returning `@` lets the second deposit run on the same purse. The result is `Balance is 15 coins`. What would the first call return if the method ended at the addition? Try it with just the first deposit and print its result.

Read [this and the receiver](/docs/hard-parts/this/) before passing a method around on its own. For many purses with the same behavior, see [Blueprints](/docs/basics/blueprints/).

## Where it breaks

### The copy changed the original

Predict which title and which amount the clerk will see after editing a draft.

```mamba
quest = {title: 'Bell', reward: {coins: 12}}
alias = quest
alias.title = 'Clock'
draft = {quest..., title: 'Drum'}
draft.reward.coins = 30
present quest.title, quest.reward.coins
present draft is quest, draft.reward is quest.reward
```

You’ll see `Clock 30` and `false true`. Assignment gave one object a second name. Spreading made a new outer object. Both records still refer to the same reward. To give the draft its own reward, copy that level too.

```mamba
quest = {title: 'Bell', reward: {coins: 12}}
draft = {quest..., reward: {quest.reward...}}
draft.reward.coins = 30
present quest.reward.coins, draft.reward.coins
```

Now the amounts are `12 30`. Copy each level you intend to edit. The [standard library](/docs/basics/standard-library/) also offers `_.cloneDeep` for nested data.

### A field appears even though you never wrote it

```mamba
quest = {title: 'Bell'}
present quest has 'toString'
present Object.hasOwn quest, 'toString'
present Object.keys quest
```

Expect `true`, `false` and `[ 'title' ]`. Ordinary objects inherit a `toString` method from a [prototype](/docs/hard-parts/prototypes/). Use [Object.hasOwn](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn) when you need to know what fields arrived on the record itself. A plain `forEvery key, value of quest` can include inherited enumerable fields. Use `own` to limit that walk to the record.

### The function got two arguments

```mamba
show = (args...) -> present args.length
show title: 'Bell',
  coins: 12
show {title: 'Bell', coins: 12}
```

The first call prints `2`. The comma after the first line separates two arguments here. The second prints `1`. Follow the [style guide](/docs/reference/style-guide/) and use braces around a record passed to a call. MambaScript 2.0.3 also accepts `quest = title: 'Bell'`. Braces make an inline record easier to spot.

### Two different keys collide

```mamba
board = {}
board[1] = 'Bell'
board['1'] = 'Clock'
present board[1], Object.keys board

entries = make Map
entries.set 1, 'Bell'
entries.set '1', 'Clock'
present entries.get(1), entries.get('1'), entries.size
```

The object prints `Clock [ '1' ]`. An object property key is a string or a symbol. A number becomes text here. A `Map` can keep the number and the string separate, so you see `Bell Clock 2`.

### A frozen card still has a changing reward

```mamba
quest = Object.freeze {title: 'Bell', reward: {coins: 12}}
quest.reward.coins = 30
present Object.isFrozen(quest), Object.isFrozen(quest.reward)
present quest.reward.coins
```

This prints `true false` and `30`. [Object.freeze](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) protects the outer object’s own fields. The nested reward remains mutable. Assigning a new title directly can fail silently in non-strict JavaScript or throw in strict mode, including ES modules. The compiler’s `--strict` flag checks types. JavaScript’s runtime strict mode is a separate setting.

For a calculated value, use a method such as `describe` above. MambaScript 2.0.3 doesn’t provide getter and setter declarations or `#private` members. A leading underscore is a convention that leaves the field accessible.

## In the course

- Practice copying and counting in [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/).
- Give several characters shared behavior in [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/).
- Protect a stored quest from edits to its returned copy in [4.4 The Counter’s Three Laws](/learn/4-4-the-counter-s-three-laws/).
- Test how an index treats an unassigned card in [4.5 The Vault](/learn/4-5-the-vault/).
- Follow an id from a stored membership to a name in [4.14 Blood Oaths](/learn/4-14-blood-oaths/).

## Go deeper

- Kyle Simpson, *You Don’t Know JS*, [Objects & Classes, chapter 1, Object Foundations](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch1.md), CC BY-NC-ND 4.0.
- MDN’s [Working with objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects) covers property access and methods.
- Continue with [Data structures](/book/04-data-structures/) or look up [Values](/docs/reference/#values) and [Object rest and spread](/docs/reference/#object-rest-and-spread).
