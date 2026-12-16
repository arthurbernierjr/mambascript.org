---
title: Standard library
section: docs
tier: basics
description: The underscore, a toolbox of list, record and function helpers that is there the moment a program uses it, with nothing to install.
sessions: [3.2, 3.3, 9.4, 12.5]
go-deeper: ["YDKJS: ES6 & Beyond ch6 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch6.md", "Underscore.js documentation — https://underscorejs.org/", "Book: 06 Functional programming"]
---
# Standard library

Which spells can I afford? Who has the highest level? How many orders came from each customer? MambaScript ships helpers for all three questions under one name, `_` (underscore).

Start with the **shape of the answer**. Use `_.filter` to keep a list of matches, `_.find` for the first match, `_.pluck` for one field from each record, `_.max` for a winner and `_.countBy` for a count per group. Pass the collection first.

> **If you already know JavaScript** — This is MambaScript's port of Underscore with additions such as `_.cloneDeep`. In a CommonJS file, using `_` without defining it brings in `mambascript/stdlib`. A browser bundle needs that dependency too. In the interactive REPL, use `stdlib` because `_` holds the last result there.

Try one example at a time in the [playground](/examples/playground/) or save it as `spells.mamba` in a CommonJS project with MambaScript 2.0.4 installed. Run `npx mamba --strict spells.mamba`.

**Using ES modules?** If your package declares `"type": "module"`, put `grab _ from 'mambascript/stdlib.js'` on the first line. Node needs the file extension here. [Modules in depth](/docs/hard-parts/modules-in-depth/) shows how to inspect that import.

## Syntax

| Group | Functions |
|---|---|
| Walk and transform a list | `_.each list, f`, `_.map list, f`, `_.reduce list, f, start`, `_.reduceRight` |
| Pick from a list | `_.filter` / `_.select`, `_.reject`, `_.find` / `_.detect`, `_.first list, n`, `_.last list`, `_.rest list, n`, `_.compact`, `_.uniq`, `_.without list, values...` |
| Ask about a list | `_.include` / `_.contains`, `_.some` / `_.any`, `_.every` / `_.all`, `_.size`, `_.indexOf`, `_.lastIndexOf`, `_.sortedIndex` |
| Arrange a list | `_.sortBy list, f`, `_.groupBy list, f`, `_.max list, f`, `_.min list, f`, `_.indexBy`, `_.countBy`, `_.flatten`, `_.zip`, `_.intersect`, `_.range start, end, step` |
| Records | `_.keys`, `_.values`, `_.extend target, sources...`, `_.defaults target, sources...`, `_.clone`, `_.cloneDeep`, `_.isEqual`, `_.isEmpty`, `_.functions`, `_.tap` |
| Kind checks | `_.isArray`, `_.isString`, `_.isNumber`, `_.isBoolean`, `_.isFunction`, `_.isDate`, `_.isRegExp`, `_.isNaN`, `_.isNull`, `_.isUndefined`, `_.isElement`, `_.isArguments` |
| Functions | `_.memoize f`, `_.once f`, `_.compose f, g`, `_.bind f, context`, `_.bindAll`, `_.wrap`, `_.delay f, ms`, `_.defer f` |
| Odds and ends | `_.pluck list, "key"`, `_.invoke list, "method"`, `_.times n, f`, `_.uniqueId prefix`, `_.identity`, `_.template text`, `_(list).chain()…value()` |

An array callback for `_.map` or `_.each` receives `(value, index, list)`. For a record it receives `(value, key, record)`. A reducer gets the accumulated answer first. Give it an explicit starting value.

## Examples

### Compare two spell filters

The librarian asks for every spell that costs **at most** ten mana. A predicate is a function that answers a yes-or-no question. Here both filters get the very same predicate, so you can compare the two call styles.

```mamba
struct Spell
  name :: String
  manaCost :: Number

book :: Spell[] = [
  {name: "Spark", manaCost: 4}
  {name: "Storm", manaCost: 18}
  {name: "Frost", manaCost: 10}
]

compareFilters = (spells :: Spell[], mana :: Number) :: String[] ->
  affordable = (spell :: Spell) :: Boolean -> spell.manaCost <= mana
  before = _.cloneDeep spells
  fromArray = spells.filter affordable
  fromLibrary = _.filter spells, affordable
  panic "different spells" unless _.isEqual fromArray, fromLibrary
  panic "book changed" unless _.isEqual before, spells
  _.pluck fromLibrary, "name"

present compareFilters [], 10
present compareFilters book, 4
present compareFilters book, 10
present _.pluck book, "name"
```
Prints `[]`, `[ 'Spark' ]`, `[ 'Spark', 'Frost' ]` and `[ 'Spark', 'Storm', 'Frost' ]`. The empty book, one match and several matches cover the side quest in 3.2. The checks compare the complete records in order before extracting the names. A length check alone would miss two swapped spells.

Try changing `<=` to `<`. Both filters still agree, but the four-mana spell disappears from the second answer. That is why you predict the expected names as well as comparing implementations.

### Turn a list into one answer

```mamba
double = (n :: Number) :: Number -> n * 2
add = (total :: Number, n :: Number) :: Number -> total + n
costs :: Number[] = [2, 3, 4]
doubled = _.map costs, double
present doubled
present _.reduce doubled, add, 0
present _.reduce [], add, 0
```
Prints `[ 4, 6, 8 ]`, `18` and `0`. `_.map` gives one new value per item. `_.reduce` carries the answer forward from 0 to 4 to 10 to 18. With no items the starting value is already the answer. In this library omitting the start passes `missing` into the first step. Adding a number to it gives `NaN`.

### Pick the first match, a winner or a ranking

```mamba
struct Player
  name :: String
  level :: Number

players :: Player[] = [
  {name: "Bo", level: 12}
  {name: "Ava", level: 3}
  {name: "Cy", level: 12}
]
levelOf = (player :: Player) :: Number -> player.level
champion = (roster :: Player[]) ->
  return nothing unless roster.length
  _.max roster, levelOf

ranked = _.sortBy players, levelOf
present _.pluck ranked, "name"
present _.pluck players, "name"
present _.find(players, (player :: Player) -> player.level > 5).name
present champion(players).name, champion([])
```
Prints `[ 'Ava', 'Bo', 'Cy' ]`, `[ 'Bo', 'Ava', 'Cy' ]`, `Bo` and `Cy null`. `_.find` stops at the first player who passes. `_.max` picks the **last** tied maximum here. The empty roster guard gives callers `nothing`, printed as `null`. Check a result with `exists` before reading `.name` if a match is uncertain.

### Group records or count them

```mamba
struct Order
  customer :: String
  total :: Number

orders :: Order[] = [
  {customer: "Ava", total: 12.5}
  {customer: "Bo", total: 80}
  {customer: "Ava", total: 45}
]
byCustomer = _.groupBy orders, "customer"
present _.pluck byCustomer.Ava, "total"
present _.countBy orders, "customer"
latest = _.indexBy orders, "customer"
present latest.Ava.total

addOrder = (sum :: Number, order :: Order) :: Number -> sum + order.total
summarize = (list :: Order[], customer :: String) ->
  customer: customer
  total: _.reduce list, addOrder, 0
totals = _.map byCustomer, summarize
ranked = _.sortBy totals, (row) -> -row.total
present ranked
```
Prints `[ 12.5, 45 ]`, `{ Ava: 2, Bo: 1 }`, `45` and `[ { customer: 'Bo', total: 80 }, { customer: 'Ava', total: 57.5 } ]`. Keep the whole bucket with `_.groupBy`, just its size with `_.countBy`, or the last record for a repeated key with `_.indexBy`. Here the input is oldest first. The callback to `_.map` receives each bucket and its customer name. The negative key sorts highest totals first.

### Clean up a list

```mamba
words = ["tea", "cake", "soup", "pie", "tea"]
present _.uniq words
present _.groupBy words, (w) -> w.length
present _.compact [0, 1, nothing, 2, missing, ""]
present _.flatten [1, [2, [3, [4]]]]
present _.range 1, 10, 3
```
Prints `[ 'tea', 'cake', 'soup', 'pie' ]`, `{ '3': [ 'tea', 'pie', 'tea' ], '4': [ 'cake', 'soup' ] }`, `[ 1, 2 ]`, `[ 1, 2, 3, 4 ]`, `[ 1, 4, 7 ]`. Deduplicate, group by a rule, drop the `no`-like values, flatten completely, count by threes.

Be careful with `_.compact`. A free spell really does cost zero. To keep it while removing absent prices, use `_.filter costs, (cost) -> cost exists`.

### Keep a snapshot before an edit

```mamba
state = {player: {name: "Ava", bag: ["potion"]}}
shallow = _.clone state
deep = _.cloneDeep state
state.player.bag.push "sword"
present shallow.player.bag.length, deep.player.bag.length
present _.isEqual deep, {player: {name: "Ava", bag: ["potion"]}}
settings = {theme: "day", title: nothing}
_.defaults settings, {theme: "night", title: "Guild", volume: 5}
present settings
_.extend settings, {theme: "night"}
present settings.theme
present _.isEmpty([]), _.isEmpty({}), _.isEmpty("x")
```
Prints `2 1`, `true`, `{ theme: 'day', title: null, volume: 5 }`, `night` and `true true false`. `_.clone` shares the nested bag. `_.cloneDeep` copies these records and arrays recursively. Use it for plain data. Maps, Sets and DOM nodes need their own copying rules. `_.isEqual` compares the contents here, while `is` checks object identity.

Both `_.defaults` and `_.extend` change the first record. `_.defaults` fills only `missing` properties, so the explicit `nothing` survives. `_.extend` overwrites the theme. Pass `{}` first to merge into a fresh record.

### Avoid repeating work

```mamba
calls = 0
price = (level :: Number) :: Number ->
  calls += 1
  level * level
cached = _.memoize price
present cached(3), cached(3), cached(4), calls

openBook = _.once ->
  present "opening book"
  "ready"
present openBook()
present openBook()
```
Prints `9 9 16 2`, then `opening book` once and `ready` twice. Use `_.memoize` for a repeatable calculation. The default cache key comes from the first argument. Supply a second function that builds a distinct key if more inputs matter. Use `_.once` when every caller should reuse the first result.

### Does the first round start at one?

The function you pass to `_.times` gets a zero-based index. For the notebook in [Trial of Patience](/learn/9-4-trial-of-patience/), keep the index for the computer and put the round number beside it for your partner.

```mamba
printRound = (index :: Int) -> present index, index + 1
_.times 3, printRound
```

Read the pairs downward. You should see `0 1`, `1 2` and `2 3`. The helper controls how many calls you make. It makes no promise about the number of different inputs your generator will produce.

## Where it breaks

**Reserve `_` for the library.** Assigning to `_` in the file or using it as a parameter can hide the helper you wanted. Pick a descriptive name such as `unusedItem`. Compile a file containing `present _.first [3, 4]` with `mamba --strict --cjs -p file.mamba` and look for `require('mambascript/stdlib')`. That binding belongs to the module.

**Keep template source trusted.** `_.template` compiles its template text. Keep that text in your own program and pass values separately. Interpolation with `<%= … %>` does not escape HTML.

**A callback can receive more inputs than you intended.** Watch what happens when the array index becomes the number base.

```mamba
text = ["10", "11", "12"]
present _.map text, parseInt
decimal = (digits :: String) :: Number -> parseInt digits, 10
present _.map text, decimal
```
Prints `[ 10, NaN, 1 ]` and `[ 10, 11, 12 ]`. At index 1 the base would be 1, which is invalid. At index 2 the parser reads the first binary digit and stops at `2`. The wrapper fixes the base at ten.

**Property shortcuts depend on the helper.** Use a field name with `_.pluck`, `_.groupBy`, `_.indexBy` or `_.countBy`. Pass a function such as `levelOf` to `_.sortBy` and `_.max`. The grouping helpers return records, so the number `1` and the string `"1"` share a key. Use a Map when key types must stay distinct.

**`_.last` takes no count, and `_.flatten` has no shallow option.** `_.last list, 2` gives the last item, not the last two (use `list[-2..]`); `_.flatten list, yes` flattens all the way (use `list.flat()` for one level):

```mamba
list = [1, 2, 3]
present _.last(list, 2), list[-2..]
nested = [[1, [2]], 3]
present _.flatten(nested, yes), nested.flat()
```
Prints `3 [ 2, 3 ]` and `[ 1, 2, 3 ] [ 1, [ 2 ], 3 ]`.

**Check the value a search returns.** A missed search and a successful search for zero both fail a truthiness check.

```mamba
costs = [0, 4]
free = (cost :: Number) :: Boolean -> cost is 0
expensive = (cost :: Number) :: Boolean -> cost > 10
match = _.find costs, free
present match, match exists
present costs.find(expensive), _.find(costs, expensive)
present _.isEmpty(nothing), _.find(nothing, free)
```
Prints `0 true`, `undefined null` and `true null`. Native `find` gives `missing` on a miss. The library gives `nothing`. Both fail `exists` and zero passes it. Validate required lists before processing them because some helpers tolerate absent input.

## Which rows earned full credit?

You want to see the rows that earned full credit, then put a count in a short report. Start with a tiny rehearsal. Predict whether the two matching marks will collapse into one.

```mamba
marks = ['shown', 'partial', 'shown', 'missing']
complete = (mark) -> mark is 'shown'
present _.filter marks, complete
present _.reduce marks, ((count, mark) -> if complete(mark) then count + 1 otherwise count), 0
```

The first line contains two copies of `shown`. `_.filter` keeps each match in its original position relative to the others. The second line is `2`. `_.reduce` starts at zero, adds one for each match and passes the running count to the next call. Try an empty list. You’ll get an empty list and zero. When you need the row names for a review, keep the entries. When you only need a total, carry a number.

## In the course

- [12.5 Coronation Day](/learn/12-5-coronation-day/) scores ten pieces of evidence.

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) passes functions into array methods.
- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) puts copying and counting to work.

## Go deeper

- [API Additions](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch6.md) covers built-in array methods in *You Don't Know JS* by Kyle Simpson (CC BY-NC-ND 4.0).
- [Underscore.js](https://underscorejs.org/) documents the original API.
- [Functional programming](/book/06-functional-programming/) puts helpers together in a longer program.
- Compare the [library overview](/ecosystem/stdlib/) with [arrays and slicing](/docs/basics/arrays-and-slicing/).
- Look up a helper in the [standard library reference](/docs/reference/#standard-library).
