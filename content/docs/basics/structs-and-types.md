---
title: Structs and types
section: docs
tier: basics
description: Use type annotations and structs to catch a missing field before a program runs. Learn where to check incoming data yourself.
sessions: [3.11, 4.6, 8.1, 8.2, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6]
go-deeper: ["YDKJS: Types & Grammar ch1 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md", "TypeScript handbook: Everyday types — https://www.typescriptlang.org/docs/handbook/2/everyday-types.html", "Book: A1 Language extras"]
---
# Structs and types

The café menu is ready to print. The tea has a name and a price. The cake has a name and a note saying it serves eight. What should the printer put after the dollar sign?

A **type** tells you what kind of value you can work with. You can do arithmetic with a number. You can trim spaces from a string. A **struct** lets you name a group of fields and give each one a type. If the printer needs a name and a numeric price, we can say so once, right where we define a menu item.

The compiler checks what it can learn from the source. Sometimes it can work out a type on its own. Sometimes it needs a hint from you. Writing `price :: Float` is an **annotation**. Read it aloud as “price can hold a number with a fractional part.” It doesn’t turn the text `'2.50'` into the number `2.50`.

## Syntax

| What you want to describe | What to write |
|---|---|
| A whole number you’ll assign later | `count :: Int` |
| A whole number with a starting value | `count :: Int = 3` |
| Text that may also be `nothing` or `missing` | `label :: String?` |
| A list of strings | `names :: String[]` |
| The inputs to a function | `(name :: String, count :: Int) -> …` |
| The value a function returns | `(name :: String) :: String -> …` |
| The type of a whole function | `add :: (Int, Int) -> Int` or `add :: Int * Int -> Int` |
| A named record shape | `struct Item` with indented lines such as `name :: String` |
| A shape with extra fields | `struct Special implements Item` with the new fields indented |
| A blueprint that promises particular members | `blueprint Pixel implements Point` |
| A shape you can use with different types | `struct Box<T>` with an indented `value :: T`, used as `Box<Int>` |

Keep spaces around `::` for a type annotation. Without the spaces, `a::b` reaches a prototype. The built-in types include `Any`, `String`, `Int`, `Float`, `Number`, `Boolean`, `BigInt`, `Object`, `Null`, `Undefined` and `Void`.

| Type checking | Command in a project with MambaScript installed | What a type mismatch does |
|---|---|---|
| Warn by default | `npx mamba app.mamba` | Prints a warning and allows the program to run |
| Stop on an error | `npx mamba --strict app.mamba` | Stops compilation with exit code 1 |
| Skip type checking | `npx mamba --no-typecheck app.mamba` | Still checks the syntax |

When Node loads MambaScript through the `require` hook, `MAMBA_TYPECHECK` sets its default to `warn`, `error` or `off`. Use the command flags above when running a file directly. Choose strict mode for the examples below so a mistake stops at the line the checker found.

## Examples

Save one block at a time as `app.mamba`. Run `npx mamba --strict app.mamba`. Each block stands on its own.

### Print two menu items

Before you run this, find the two places that supply a price. Which value will need a trailing zero on the menu?

```mamba
struct Item
  name :: String
  price :: Float

tea :: Item =
  name: 'tea'
  price: 2.5

describe = (item :: Item) :: String ->
  "#{item.name} costs $#{item.price.toFixed 2}"

present describe tea
present describe {name: 'cake', price: 4.75}
```

Expect `tea costs $2.50` and `cake costs $4.75`. The first three lines describe a shape. The indented values under `tea` make one actual record. You can make another right in a call, as the cake line does. The printer gets an `Item` and gives back a `String`. The call to `toFixed` supplies the two decimal places.

Try adding `, slices: 8` inside the cake’s braces. Both lines still print. The printer has every field it needs. Keep the slices and remove the price. Read the shape in the diagnostic and compare it with the two lines under `struct Item`. Which field would you add back? Would changing the number of slices help?

### Which mistakes can a type catch?

In [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) a tutor describes sending a second text. Our fictional practice log has a report on row 4. On row 7 we suggest a statement link. That’s our interpretation. Which of these four calls should make you suspicious?

```mamba
struct Note
  row :: Int
  kind :: String

label = (note :: Note) :: String ->
  return 'Check the row' unless note.row > 0
  return 'Check the label' unless note.kind in ['report', 'observation', 'interpretation']
  "#{note.row} / #{note.kind}"

present label {row: 4, kind: 'report'}
present label {row: 0, kind: 'report'}
present label {row: 7, kind: 'guess'}
present label {row: 7, kind: 'report'}
```

All four calls pass strict checking. Read each result as a separate test.

| Result | Who can catch the mistake? |
| --- | --- |
| `4 / report` | That matches the log. Remove `kind` from the first call and the compiler can flag the missing field. |
| `Check the row` | Zero is an integer. Our first guard knows the log starts at 1. |
| `Check the label` | `'guess'` is a string. Our second guard checks which strings we use in this log. |
| `7 / report` | Both guards pass. Only a comparison with the source tells us the tutor never asked for a link. |

Repair the last call by changing its label to `'interpretation'`. Try row 8. What extra information would the function need to know whether that row even exists?

### Describe a result a tester can see

In [The Quest Board](/learn/8-2-the-quest-board/) a tutor opens a list called **Needs checking**. We want two people testing the list to agree on whether it worked. A good acceptance example tells both testers where to start, what to do and what to look for. Which of the three results below could you use to check the screen?

```mamba
struct Example
  given :: String
  whenText :: String
  thenText :: String

describe = (example :: Example) :: String ->
  return 'Missing result' unless example.thenText.trim().length > 0
  "Given #{example.given}, when #{example.whenText}, then #{example.thenText}."

empty :: Example =
  given: 'all my lessons are marked paid'
  whenText: 'I open Needs checking'
  thenText: 'I see All checked'

present describe empty
empty.thenText = '   '
present describe empty
empty.thenText = 'it works'
present describe empty
```

```text
Given all my lessons are marked paid, when I open Needs checking, then I see All checked.
Missing result
Given all my lessons are marked paid, when I open Needs checking, then it works.
```

Three spaces count as a string. The guard calls `trim()` to remove spaces at both ends before checking the length. “It works” gets past that check. Would an empty screen pass? One tester could say yes and another no. The first example gives both of them the same words to look for.

Delete the indented `thenText: 'I see All checked'` line from the record under `empty`. In strict mode the checker stops at the assignment to `empty`. Which two fields did it find? Restore the third. Now try a failed load. Change the starting condition to “the lesson service is offline” and supply a result that can’t be mistaken for an empty list. One possibility is “I see Couldn’t load lessons and a Retry button.” A type can help you remember to write that result. You’ll still have to run the test to see whether the screen delivers it.

### Count cups and add a bill

```mamba
cups :: Int = 2
prices :: Int[] = [250, 475]
add :: (Int, Int) -> Int = (a, b) -> a + b
present cups, prices.length
present add prices[0], prices[1]
```

Expect `2 2` and `725`. These prices are in whole cents. The brackets on `Int[]` describe every member of the list. The brackets in `prices[0]` select the first member. Read the part before the equals sign on the third line as “add takes two integers and returns an integer.”

Change just `475` to `'475'`. The checker points to a list of mixed values. How could you repair the list and still add the two prices as numbers?

### Leave a label blank

```mamba
label :: String? = nothing
present label exists
label = 'mint'
present label exists
present label

count :: Int = 2
total :: Float = count * 2.5
present total

anything :: Any = 1
anything = 'two'
present anything
```

Expect `false`, `true`, `mint`, `5` and `two`. The question mark lets the label start empty. Try starting it with `missing` instead. The test with `exists` handles both cases. A `Float` can hold a whole result like 5. And `Any` lets the last variable take two different kinds of value. How much can a caller safely assume about that last one?

### Decide what counts as a point

Imagine putting the café on a map. A point on the screen gives you two coordinates. A point on a building can also tell you its height. Which two numbers does a flat map need?

```mamba
struct Point
  x :: Number
  y :: Number

struct Point3 implements Point
  z :: Number

blueprint Pixel implements Point
  x :: Number
  y :: Number
  constructor: (@x, @y) ->

distance = (a :: Point, b :: Point) :: Number ->
  Math.sqrt (a.x - b.x) ** 2 + (a.y - b.y) ** 2

origin :: Point = {x: 0, y: 0}
roof :: Point3 = {x: 3, y: 4, z: 12}
pixel = make Pixel 6, 8
present distance(origin, roof), distance(origin, pixel)
```

Expect `5 10`. The calculation uses the two sides of a right triangle to find the length of the diagonal. Try changing the height to 99. The result stays the same. `Point3` extends the shape with a third field. The `Pixel` blueprint promises to supply the members of `Point` on its instances. Both can go into `distance` because each supplies `x` and `y`.

### Use a shape twice

```mamba
struct Box<T>
  value :: T

ticket :: Box<Int> = {value: 42}
drink :: Box<String> = {value: 'mint'}
present ticket.value, drink.value
```

Expect `42 mint`. A **generic** uses a placeholder like `T`. At the first use, put `Int` wherever you see `T`. At the second, put `String` there. Try swapping just the two records on the right. Which promises have you broken?

### Do we have a day to count?

The quartermaster asks how many marks you earned on the first day. Would you give the same answer for an empty record and a record that starts with zero?

```mamba
firstDay = (marks :: Int[]) :: Int? ->
  return nothing unless marks.length
  marks[0]

showDay = (marks :: Int[]) ->
  first = firstDay marks
  if first exists then present "Day one · #{first}" otherwise present 'No days recorded'

showDay []
showDay [0, 7]
showDay [7]
```

The three lines should read `No days recorded`, `Day one · 0` and `Day one · 7`. An array type describes its entries. It says nothing about how many you have. A nullable result gives the caller a way to handle an empty record.

Replace `if first exists` with `if first`. Which two inputs now print the same answer? Try `[-3, 7]` after restoring the check. The minus sign is legal for an integer. An algorithm that needs nonnegative marks has another condition to check.

## Where it breaks

### The program ran after an error message

In a disposable `app.mamba`, put `age :: Int = 'thirty'` on line one and `present age` on line two. Run `npx mamba app.mamba` with the default settings. Find these lines in the output.

```text
app.mamba:1:1  TypeError  age is declared as Int, but this value is String

> 1 | age :: Int = 'thirty'
    | ^^^^^^^^^^^^^^^^^^^^^
  2 | present age
```

You’ll also see `thirty`. Now run `npx mamba --strict app.mamba`. The diagnostic still includes the source lines, but the program never gets to print the value. See [MS2001](/docs/reference/errors/#ms2001). If you want to do arithmetic with the age, repair the value with `age :: Int = 30`.

- **Fractions.** The checker accepts `f :: Float = 1` and rejects `i :: Int = 1.5`. An `Int` also fits a `Number`.
- **Empty values.** `x :: String = nothing` gives a mismatch with `Null`. Use `String?` if the value really can be absent.
- **A second declaration.** After `n :: Int = 1`, assign `n = 2`. Writing `n = 'x'` gives a type mismatch. Writing `n :: String = 'x'` declares a conflicting type and gives [MS2002](/docs/reference/errors/#ms2002).

### A price slipped through strict mode

What does `typeof` tell you about the price below? Check the quotation marks **inside** the JSON.

```mamba
price :: Float = JSON.parse '"2.50"'
present typeof price

forEvery line in ['{"name":"tea","price":"2.50"}', '{"name":"tea","price":2.50}']
  item = JSON.parse line
  unless typeof item?.name is 'string' and Number.isFinite item.price
    present 'Check the menu item'
    keepGoing
  present item.name, item.price.toFixed 2
```

Expect `string`, `Check the menu item` and `tea 2.50`. The checker treats the parse result as `Any`. The annotation disappears from the generated JavaScript. The loop checks each real record for a text name and a finite numeric price before formatting. Both lines contain valid JSON. Broken JSON would need its own [error handler](/docs/basics/attempt-onfail/).

### My function has a type but I can’t call it

A type describes an operation. You still supply its body. This form works with both parsers.

```mamba
first<T> :: T[] -> T
first = (items) -> items[0]
present first [3, 5]
```

Expect `3`. The second line creates the function. What would you get from an empty list? Run `present first []` to check. You’ll get `undefined`. The array type lets an empty list through, so the declared return type promises too much for that case. See [Generics at call sites](/docs/fancy/generics-at-call-sites/).

## In the course

- [3.11 Structs and types](/learn/3-11-structs-and-types/) uses strict checking on a scoreboard.
- [4.6 The Vault Keeper](/learn/4-6-the-vault-keeper/) checks fields sent by a visitor after compilation.
- [8.1 Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) traces a claim to a numbered note.
- [8.2 The Quest Board](/learn/8-2-the-quest-board/) turns one outcome into three checkable examples.
- [9.1 Ancient Runes](/learn/9-1-ancient-runes/) separates a missing key from a key whose value is null.
- [9.2 Trial of Blades](/learn/9-2-trial-of-blades/) lets a queue hold zero. Check how you recognize an empty queue.
- [9.3 Trial of Wits](/learn/9-3-trial-of-wits/) asks what changes if one day has a negative score.

- [9.4 Trial of Patience](/learn/9-4-trial-of-patience/) gives the solver an array of integers. Which rule about the order of the days still needs a test?
- [9.5 Grand Architecture](/learn/9-5-grand-architecture/) asks what the tutor should see after an uncertain save. Can the tester distinguish that state from an empty list?
- [9.6 The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) builds a letter from two allowed fields. Check its keys before the route adds the sender.

## Go deeper

- [You Don’t Know JS, Types & Grammar, chapter 1 on types](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md) by Kyle Simpson, CC BY-NC-ND 4.0.
- [Everyday types in the TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) offers another language’s perspective.
- Read [Language extras](/book/a1-language-extras/) in Smooth MambaScript and [Types in depth](/docs/hard-parts/types-in-depth/).
- Look up [Types](/docs/reference/#types) and [MambaScript vs TypeScript](/docs/reference/vs-typescript/).
