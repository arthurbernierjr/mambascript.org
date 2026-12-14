---
title: Standard library
section: docs
tier: basics
description: The underscore, a toolbox of list, record and function helpers that is there the moment a program uses it, with nothing to install.
sessions: [3.2, 3.3]
go-deeper: ["YDKJS: ES6 & Beyond ch6 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch6.md", "Underscore.js documentation — https://underscorejs.org/", "Book: 06 Functional programming"]
---
# Standard library

MambaScript ships a standard library under one name: `_` (the underscore). It holds about a hundred small functions for working with lists (`_.filter`, `_.sortBy`, `_.groupBy`, `_.uniq`), records (`_.keys`, `_.extend`, `_.cloneDeep`, `_.isEqual`) and functions (`_.memoize`, `_.once`, `_.compose`). There is nothing to install or grab: the first time a program mentions `_`, the compiler adds the line that loads it. The library is Underscore, ported to MambaScript, and its functions take the list first and the function second: `_.filter list, (n) -> n > 1`.

> **If you already know JavaScript:** `_` is Underscore (the classic 1.x API, ported to MambaScript in `src/underscore.mamba`); using it inserts `var _ = require('mambascript/stdlib')`; no global is created; it is also `MambaScript.stdlib`; `cloneDeep` is an addition that copies plain objects, arrays, dates and regexps and preserves cycles.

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

Collection walkers such as `_.each` and `_.map` pass `(value, index, list)` for arrays or `(value, key, record)` for records. Reducers instead pass `(accumulator, value, indexOrKey, collection)`; other helpers have their own signatures. Supply an explicit reducer seed. Transformations such as `_.map` build a new array but still share referenced objects, and callbacks can mutate them. `_.extend`, `_.defaults` and wrapped array mutators change their target; `_.bindAll` changes methods on its object and `_.mixin` extends the library. Check the specific operation rather than assuming immutability.

## Examples

```mamba
present _.filter [1, 2, 3, 4], (n) -> n % 2 is 0
present _.map [1, 2, 3], (n) -> n * 10
present _.reduce [1, 2, 3], ((sum, n) -> sum + n), 0
```
Prints `[ 2, 4 ]`, `[ 10, 20, 30 ]`, `6`. Mention `_` and it is there; no `grab` needed.

```mamba
players = [{name: "Bo", level: 12}, {name: "Ava", level: 3}, {name: "Cy", level: 7}]
present _.sortBy players, (p) -> p.level
present _.pluck players, "name"
present _.max(players, (p) -> p.level).name
present _.find(players, (p) -> p.level > 5).name
```
Prints the players ordered Ava, Cy, Bo; then `[ 'Bo', 'Ava', 'Cy' ]`, `Bo`, `Bo`. Sorting, plucking a member, picking the maximum by a rule and finding the first match.

```mamba
words = ["tea", "cake", "soup", "pie", "tea"]
present _.uniq words
present _.groupBy words, (w) -> w.length
present _.compact [0, 1, nothing, 2, missing, ""]
present _.flatten [1, [2, [3, [4]]]]
present _.range 1, 10, 3
```
Prints `[ 'tea', 'cake', 'soup', 'pie' ]`, `{ '3': [ 'tea', 'pie', 'tea' ], '4': [ 'cake', 'soup' ] }`, `[ 1, 2 ]`, `[ 1, 2, 3, 4 ]`, `[ 1, 4, 7 ]`. Deduplicate, group by a rule, drop the `no`-like values, flatten completely, count by threes.

```mamba
state = {player: {name: "Ava", bag: ["potion"]}}
shallow = _.clone state
deep = _.cloneDeep state
state.player.bag.push "sword"
present shallow.player.bag.length, deep.player.bag.length
present _.isEqual deep, {player: {name: "Ava", bag: ["potion"]}}
present _.extend {port: 3000}, {host: "localhost"}, {port: 8080}
present _.isEmpty([]), _.isEmpty({}), _.isEmpty("x")
```
Prints `2 1`, `true`, `{ port: 8080, host: 'localhost' }`, `true true false`. `clone` copies one level and shares the rest; `cloneDeep` recursively copies supported data and ordinary instance properties while retaining their prototype; it is not a universal copier for Maps, Sets, DOM nodes or other objects with internal runtime state; `isEqual` compares contents, which `is` never does ([Comparisons](/docs/basics/comparisons/)).

```mamba
prices = {tea: 2.5, cake: 4.75, soup: 3.2}
calls = 0
lookup = (item) ->
  calls += 1
  prices[item]
cached = _.memoize lookup
cached "tea"
cached "tea"
cached "cake"
present calls

setup = _.once -> present "database connected"
setup()
setup()

orders = [{customer: "Ava", total: 12.5}, {customer: "Bo", total: 80}, {customer: "Ava", total: 45}]
byCustomer = _.groupBy orders, (o) -> o.customer
totals = _.map byCustomer, (list, customer) -> {customer, total: _.reduce list, ((sum, o) -> sum + o.total), 0}
present _.sortBy totals, (t) -> -t.total
present _.template("<%= customer %> spent $<%= total %>")(totals[0])
```
Prints `2`, `database connected` (once), then `[ { customer: 'Bo', total: 80 }, { customer: 'Ava', total: 57.5 } ]` and `Ava spent $57.5`. `memoize` remembers answers so the same question is not asked twice; `once` guards setup code; a group-then-map-then-sort pipeline turns a flat list of orders into a ranked summary; `template` fills a string with values from a record. Compile only trusted template source. Escape interpolated data separately when rendering HTML.

## Where it breaks

**`_` is not a global.** It exists in the files that use it, loaded by a line the compiler adds. Inside a backtick JavaScript literal or a `new Function` body, `_` is not defined unless you pass it in.

**Naming a variable `_` turns off the library.** The compiler adds its line only when the program uses `_` without defining it. `_ = "skip"` (a common placeholder in destructuring) makes `_` that string for the whole file:

```mamba
_ = "skipped"
present typeof _.filter
```
Prints `undefined`. Reserve `_` for the library in every example, whether or not the current snippet calls it. Use a descriptive unused name such as `unusedItem`. The same rule applies to callback parameters, loops and error bindings. The snippet above deliberately demonstrates the failure; it is not a recommended assignment.

**The `_.map` and `_.each` callbacks receive three arguments.** `_.map list, parseInt` gives wrong answers because `parseInt` reads the second argument as a base; `_.each list, present` prints the index and the list too. Wrap: `_.map list, (s) -> parseInt s`.

**Property shortcuts depend on the helper.** `_.groupBy`, `_.indexBy` and `_.countBy` accept a property name or callback, and `_.pluck` takes a property name. `_.sortBy list, "age"` and `_.max list, "level"` are not supported: write `_.sortBy list, (p) -> p.age` and `_.max list, (p) -> p.level`. `_.max` chooses the last tied maximum in this runtime; document a different tie policy explicitly when needed. Grouping helpers use ordinary object buckets: use validated domain keys, or a Map for arbitrary untrusted keys.

**`_.last` takes no count, and `_.flatten` has no shallow option.** `_.last list, 2` gives the last item, not the last two (use `list[-2..]`); `_.flatten list, yes` flattens all the way (use `list.flat()` for one level):

```mamba
list = [1, 2, 3]
present _.last(list, 2), list[-2..]
nested = [[1, [2]], 3]
present _.flatten(nested, yes), nested.flat()
```
Prints `3 [ 2, 3 ]` and `[ 1, 2, 3 ] [ 1, [ 2 ], 3 ]`.

**`_.isEmpty nothing` is `yes`, and `_.find nothing, f` is `nothing`.** `each`, `find` and `last` tolerate a missing list rather than failing; that is convenient, but it can hide a value that should have been there.

**Prefer the standard library for data transformations.** Use `_.map`, `_.filter`, `_.pluck`, `_.sortBy`, `_.groupBy`, `_.countBy` and other supported helpers to express the operation directly. Native methods remain useful when the lesson specifically teaches them or their different behavior matters: for example, native `find` returns `missing` for no match while `_.find` returns `nothing`. A manual loop can teach an algorithm; connect it to the library helper once that idea is understood. In the interactive REPL, use `stdlib` instead of `_`, because `_` holds the last result there.

## In the course

- 3.2 Spell Crafting: Functions, Scope, Closures, and Array Methods (/learn/3-2-spell-crafting/)
- 3.3 The Proving Grounds: Destructuring, copying, counting, and three problems without a net (/learn/3-3-the-proving-grounds/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 6 "API Additions" (the built-in array methods) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch6.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- Underscore.js documentation (the API this library ports) — https://underscorejs.org/
- Smooth MambaScript: 06 Functional programming (/book/06-functional-programming/)
- Ecosystem: Standard library (/ecosystem/stdlib/); Basics: Arrays and slicing (/docs/basics/arrays-and-slicing/)
- Reference: Standard library (/docs/reference/#standard-library)
