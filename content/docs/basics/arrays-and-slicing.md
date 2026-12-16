---
title: Arrays and slicing
section: docs
tier: basics
description: Lists of values, how to read, add, remove, search and sort them, and how to take a stretch of a list with two dots.
sessions: [3.2, 3.3, 3.9]
go-deeper: ["YDKJS: Types & Grammar ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md", "MDN: Array — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array", "Book: 04 Data structures"]
---
# Arrays and slicing

The café wants the two biggest orders and the two most recent ones. Sort the till's only list in place and you've lost the order they came in. This is where a **slice** earns its keep.

An array is an ordered list of values. Positions start at zero. Given `menu = ["tea", "cake", "soup"]`, `menu[0]` is one item and `menu[1..2]` is a fresh list of two. Negative positions in a slice count from the end.

> **If you already know JavaScript** — These are JavaScript arrays. For nonnegative integer ends, `list[a..b]` acts like `slice(a, b + 1)` and `list[a...b]` like `slice(a, b)`. The inclusive end `-1` reaches the last item. MambaScript rejects holes in array literals. `x in list` tests membership.

## Syntax

| Form | Meaning |
|---|---|
| `[1, 2, 3]`, `[]` | a list; items may also sit one per line without commas |
| `list[0]`, `list[i]`, `list[list.length - 1]`, `list.at(-1)` | one item by position, with two ways to get the last item |
| `list.length` | how many items |
| `list.push x`, `list.pop()`, `list.unshift x`, `list.shift()` | add or remove at the end or the start |
| `x in list`, `list.includes x`, `list.indexOf x` | is `x` there, and where |
| `list[a..b]`, `list[a...b]`, `list[a..]`, `list[..b]`, `list[-n..]` | a copy of a stretch (inclusive, exclusive, open, from the end) |
| `list[..]` | a copy of the whole list |
| `list.forEach f` | run a callback for its effects and return `missing` |
| `list.splice i, count, items...` | remove and insert in place |
| `list.map f`, `list.filter f`, `list.reduce f, start`, `list.find f`, `list.some f`, `list.every f` | transform, keep, fold, search, test |
| `list.sort (a, b) -> a - b`, `list.reverse()`, `list.join ", "` | order and join |
| `[a..., b...]` | join lists ([Rest and spread](/docs/basics/rest-and-spread/)) |

An array slice makes a shallow copy. Changing the new list leaves the original list intact, but both lists still refer to the same nested objects. To replace a stretch in place, use `splice`.

## Examples

### Work with either end of a queue

```mamba
menu = ["tea", "cake", "soup"]
present menu.length, menu[0], menu[menu.length - 1]
menu.push "pie"
present menu
present menu.pop(), menu.length
```
Prints `3 tea soup`, `[ 'tea', 'cake', 'soup', 'pie' ]`, `pie 3`. `push` adds at the end and `pop` removes from it.

A rush order jumps to the front. The next drink served comes off that same end. Watch which operation returns a count and which returns a drink.

```mamba
queue :: String[] = ["tea", "coffee"]
present queue.unshift "cocoa"
present queue.shift()
present queue.concat ["juice"]
present queue
```
Prints `3`, `cocoa`, `[ 'tea', 'coffee', 'juice' ]` and `[ 'tea', 'coffee' ]`. Both `push` and `unshift` return the new length. Both `pop` and `shift` remove and return one item, or give `missing` on an empty list. Use `concat` to build a separate list.

### Decide whether to include the end

```mamba
letters = ["a", "b", "c", "d", "e"]
present letters[1..3]
present letters[1...3]
present letters[2..]
present letters[-2..]
present letters[..1]
present "mamba"[1..2]
```
Prints `[ 'b', 'c', 'd' ]`, `[ 'b', 'c' ]`, `[ 'c', 'd', 'e' ]`, `[ 'd', 'e' ]`, `[ 'a', 'b' ]`, `am`. Two dots include the end position, three exclude it, an open end runs to the edge, a negative start counts from the end, and strings slice the same way.

Try a real page boundary. For two orders per page the next page starts at position 2. Three dots let one page stop just where the next one begins.

```mamba
tickets :: Number[] = [31, 32, 33, 34, 35]
present tickets[0...2], tickets[2...4]
present tickets[0..-1], tickets[0...-1]
present tickets[4..2]
```
Prints `[ 31, 32 ] [ 33, 34 ]`, `[ 31, 32, 33, 34, 35 ] [ 31, 32, 33, 34 ]` and `[]`. Ending at `-1` includes the last ticket with two dots and excludes it with three. A backwards slice is empty.

### Learn the native methods

Session 3.2 uses native methods so you can see exactly what each call gives back. For everyday queries, the [standard library](/docs/basics/standard-library/) takes the list first.

```mamba
menu = ["tea", "cake", "soup"]
present "cake" in menu, menu.includes("pie"), menu.indexOf "soup"
shout = (item :: String) :: String -> item.toUpperCase()
fourLetters = (item :: String) :: Boolean -> item.length is 4
present menu.map shout
present menu.filter fourLetters
present menu.join ", "
```
Prints `true false 2`, `[ 'TEA', 'CAKE', 'SOUP' ]`, `[ 'cake', 'soup' ]`, `tea, cake, soup`. `in` asks whether an item is present; `map`, `filter` and `join` each give a new value and leave the list alone.

A missing match gives `-1` from `indexOf` and `missing` from `find`. A match at position zero makes `if menu.indexOf "tea"` a poor test. Use `"tea" in menu` when all you need is a yes or no.

```mamba
scores :: Number[] = [72, 95, 58, 81]
add = (total :: Number, score :: Number) :: Number -> total + score
present scores.reduce add, 0
present scores.find((s) -> s > 80), scores.some((s) -> s < 60), scores.every((s) -> s >= 50)
present scores.sort((a, b) -> b - a)
present scores[0..1]
```
Prints `306`, `95 true true`, `[ 95, 81, 72, 58 ]`, `[ 95, 81 ]`. `reduce` folds a list to one value; `sort` with a comparison function orders numbers; a slice of the sorted list is the top two.

### Trace a spell query

The apprentice has ten mana and wants the damage for one cast of each affordable spell. Predict the answer for a spell costing exactly ten.

This example uses `_.pluck` from Underscore. In a CommonJS practice project, save it as `spells.mamba` and run `npx mamba --strict spells.mamba`.

```mamba commonjs
struct Spell
  name :: String
  manaCost :: Number
  damage :: Number

book :: Spell[] = [
  {name: "Spark", manaCost: 4, damage: 6}
  {name: "Storm", manaCost: 18, damage: 30}
  {name: "Frost", manaCost: 10, damage: 14}
]
canCast = (spell :: Spell) :: Boolean -> spell.manaCost <= 10
power = (spell :: Spell) :: Number -> spell.damage
add = (total :: Number, damage :: Number) :: Number -> total + damage
ready = book.filter canCast
damage = ready.map power
printed = ready.forEach (spell :: Spell) -> present spell.name
present printed
present damage, damage.reduce(add, 0), [].reduce(add, 0)
present _.pluck book, "name"
```
Prints `Spark`, `Frost`, `undefined`, `[ 6, 14 ] 20 0` and `[ 'Spark', 'Storm', 'Frost' ]`. The test checks each spell against the same budget. It spends no mana.

- `filter` asks a question per spell and keeps both passing records.
- `map` gives one result per survivor. `forEach` runs the announcements and gives back `missing`.
- `reduce` starts at zero, adds six, then fourteen. With no spells the starting value is the whole answer. An empty native `reduce` without a start throws a `TypeError`.

### Rank orders without losing the timeline

This example uses `_.filter`, `_.reduce`, `_.sortBy` and `_.pluck` from Underscore. In a CommonJS practice project, save it as `orders.mamba` and run `npx mamba --strict orders.mamba`.

```mamba commonjs
struct Order
  id :: Number
  customer :: String
  total :: Number

orders :: Order[] = [
  {id: 1, customer: "Ava", total: 12.5}
  {id: 2, customer: "Bo", total: 80}
  {id: 3, customer: "Cy", total: 45}
  {id: 4, customer: "Ava", total: 30}
]

large = (order :: Order) :: Boolean -> order.total >= 30
addOrder = (sum :: Number, order :: Order) :: Number -> sum + order.total
big = _.filter orders, large
revenue = _.reduce orders, addOrder, 0
byTotal = _.sortBy orders, (order :: Order) -> -order.total

present _.pluck big, "customer"
present "revenue $#{revenue.toFixed 2}"
present _.pluck byTotal[0..1], "id"
present _.pluck orders[-2..], "id"
present _.pluck orders, "id"
```
Prints `[ 'Bo', 'Cy', 'Ava' ]`, `revenue $167.50`, `[ 2, 3 ]`, `[ 3, 4 ]` and `[ 1, 2, 3, 4 ]`. The two biggest orders are 2 and 3. The two newest are 3 and 4. `_.sortBy` sorts a new list by an ascending key, so a negative total puts the biggest order first. The last line checks every original position.

## Where it breaks

**`sort()` with no comparison sorts as text, and it sorts in place.** `[10, 9, 1].sort()` gives `[1, 10, 9]`:

```mamba
nums = [10, 9, 1]
present nums.sort()
present nums.sort((a, b) -> a - b)
present nums
```
Prints `[ 1, 10, 9 ]`, `[ 1, 9, 10 ]`, `[ 1, 9, 10 ]`. Always pass a comparison for numbers, and sort a copy (`nums[..].sort …`) when the original order matters.

**Assigning a list to another name does not copy it.** Both names point at the same list, so a change through one shows through the other:

```mamba
menu = ["tea", "cake"]
alias = menu
alias.push "pie"
copy = menu[..]
copy.push "soup"
present menu, copy
```
Prints `[ 'tea', 'cake', 'pie' ] [ 'tea', 'cake', 'pie', 'soup' ]`. Take a slice (`menu[..]`) or spread (`[menu...]`) when you want your own copy.

**A copied array can share its contents.** Watch what happens if the kitchen corrects an order.

```mamba
orders = [{drink: "tea"}]
copy = orders[..]
copy[0].drink = "coffee"
present orders[0].drink
copy[0] = {drink: "juice"}
present orders[0].drink, copy[0].drink
```
Prints `coffee` and `coffee juice`. The first edit changed a shared record. The second replaced a slot in the copy. Callbacks passed to `filter` and `map` can also edit shared records. Keep writes out of a query when the caller needs the original data intact.

**A plain index of `-1` misses the last item.** Compare the single item with the one-item slice.

```mamba
menu = ["tea", "cake", "soup"]
present menu[-1], menu[-1..], menu[menu.length - 1], menu.at(-1)
```
Prints `undefined [ 'soup' ] soup soup`. Use `length - 1`, `.at(-1)`, or a slice.

**Use `splice` to replace several items.** Both parsers reject `list[1..2] = x`. The default parser reports MS1105. `splice` changes the list in place and returns the items it removed.

```mamba
menu = ["tea", "cake", "soup", "pie"]
removed = menu.splice 1, 2, "water"
present menu, removed
```
Prints `[ 'tea', 'water', 'pie' ] [ 'cake', 'soup' ]`. `splice start, howMany, newItems...` removes and inserts in one step.

**Array literals need a value in each position.** `[1, , 3]` is a syntax error. Write `[1, missing, 3]` to keep the middle slot. Reading past the end quietly gives `missing`.

```mamba
menu = ["tea"]
present menu[5], menu[5] exists, menu.length
```
Prints `undefined false 1`. Check `length` or `exists` before trusting a position that came from elsewhere.

**Make the callback boundary clear.** When a chain spans lines, wrap the callback in parentheses or give each step a name.

```mamba
double = (n :: Number) :: Number -> n * 2
overTwo = (n :: Number) :: Boolean -> n > 2
doubled = [1, 2, 3]
  .map(double)
  .filter(overTwo)
present doubled
```
Prints `[ 4, 6 ]`. See [Indentation](/docs/basics/indentation/) for how lines continue.

## In the course

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) — Functions, Scope, Closures, and Array Methods
- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) — Destructuring, copying, counting, and three problems without a net
- [3.9 Comprehensions, ranges and slices](/learn/3-9-comprehensions-ranges-and-slices/) — `(x forEvery x in xs when …)`, `[1..n]`, `by`, `list[1..3]`

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 2 "Values" (arrays) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Array — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array; Array.prototype.slice — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice
- Smooth MambaScript: [04 Data structures](/book/04-data-structures/)
- Fancy Stuff: [Slices](/docs/fancy/slices/)
- [Comprehensions](/docs/fancy/comprehensions/)
- The Hard Parts: [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/)
- Reference: [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions)
