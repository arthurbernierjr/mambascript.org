---
title: Implicit calls
section: docs
tier: fancy
description: Read calls written with spaces and see which function gets a comma, an object or the next line.
sessions: [3.2, 3.4, 3.18, 4.3]
go-deeper: ["MDN: Functions — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions", "Book: 03 Functions", "Reference: Indentation and lines"]
---
# Implicit calls

In `present total`, the space starts an **implicit call**. The compiler supplies the parentheses you can see in the JavaScript tab, `present(total);`. If a result goes missing, follow the commas. In `present greet 'Ada', '?'`, who gets the question mark?

## Syntax

| Write | Read it as |
|---|---|
| `greet 'Ada', '?'` | Call `greet` with two arguments. |
| `present greet 'Ada', '?'` | Give `present` the single result of `greet('Ada', '?')`. |
| `f a, key: 1, other: 2` | Give `f` the value `a` and one trailing object with two fields. |
| `f` followed by indented `key: value` lines | Pass one object whose fields live on the following lines. |
| `f(` followed by arguments on separate lines and a closing `)` | List arguments without commas between the lines. |
| `f (g 2), 3` | Finish the inner call before giving `3` to `f`. |
| `list.sort (a, b) -> a - b` | Pass a comparison function to a method. |
| `f` and `f()` | Take the function as a value or call it with zero arguments. |

A quote touching a function name, as in `tag"text"`, starts a [tagged template](/docs/fancy/tagged-templates/). A space changes what arguments the function receives.

## Readable alternative

When two readers give a comma to different functions, name the intermediate result or close the inner call yourself. For an object argument, braces make the field boundaries visible.

```mamba
address = (options) -> "#{options.host}:#{options.port}"
# fancy: implicit-calls: the final fields make one object (https://mambascript.org/docs/fancy/implicit-calls/)
present address host: 'guild.example', port: 3000
present address {host: 'guild.example', port: 3000}

options =
  host: 'guild.example'
  port: 3000
present address options
```

All three lines print `guild.example:3000`. Each call takes one object and produces one string. The last form gives you a convenient place to inspect `options` or reuse the same settings.

## Examples

### Pass a result to another function

```mamba
greet = (name :: String, punctuation :: String = '!') :: String ->
  "hello #{name}#{punctuation}"
present greet 'Ada'
present greet 'Ada', '?'
present Math.max 3, 9, 4
```

You get `hello Ada!`, `hello Ada?` and `9`. Open the translation and read outward from `greet('Ada', '?')`. The comma sits inside the call to `greet`. That’s how the question mark replaces the default exclamation mark. On the last line `Math.max` takes all three numbers.

### Supply a callback

```mamba
numbers = [3, 1, 2]
doubled = _.map numbers, (n) -> n * 2
total = _.reduce doubled, ((sum, n) -> sum + n), 0
present doubled, total
```

The result is `[ 6, 2, 4 ] 12`. In the first call the callback goes last. In the second there’s a starting sum after the callback. The parentheses around the function show the reader exactly where its body ends. Another option is to name it `add` and write `_.reduce doubled, add, 0`.

### Continue an object on the following lines

```mamba
label = (request) -> "#{request.side} plays round #{request.round}"
present label
  side: 'East'
  round: 4
present label {side: 'West', round: 5}
```

You get `East plays round 4` and `West plays round 5`. The indented lines belong to the same argument. Line breaks can separate properties here. The second version puts the whole object on one line.

### Call a constructor and methods

```mamba
blueprint Order
  constructor: (@customer, @items = []) ->
  add: (name :: String, price :: Number) ->
    @items.push {name, price}
    @
  total: -> _.reduce @items, ((sum, item) -> sum + item.price), 0

order = make Order 'Ada'
order.add 'rice', 12
order.add 'beans', 8
present "#{order.customer} owes #{order.total()}"
```

You get `Ada owes 20`. Find the customer passed to the constructor, the two arguments passed to each `add` and the empty pair of parentheses that asks the order for its total.

## Where it breaks

### The outer call gets too few arguments

```mamba
items = [4, 9]
first = (list) -> list[0]
box = (a, b) -> [a, b]
present box first items, 12
present box (first items), 12
present box first(items), 12
```

The first result is `[ 4, undefined ]`. The translation contains `box(first(items, 12))`. The inner call received the twelve, and `first` only reads its list. Both repairs give `[ 4, 12 ]`. In each translation, find the closing parenthesis before the comma.

### A function arrives instead of its result

```mamba
read = -> 'ran'
present typeof read
present read()
```

You get `function` and `ran`. Pass the name alone when the recipient should decide when to run the function. Use `()` when you want the answer now.

### A minus sign starts an argument

```mamba
x = 5
present x - 1
present x-1
attempt
  present x -1
onFail e
  present e.message
```

The first two lines print `4`. The third spelling becomes `x(-1)`. You asked the number five to act as a function. Node reports `x is not a function`. Use spaces on both sides of subtraction.

### A reader loses track of a method chain

```mamba
doubled = [1, 2, 3]
  .map((n) -> n * 2)
  .filter((n) -> n > 2)
present doubled
```

This prints `[ 4, 6 ]`. The native methods here make the next dot easy to follow. Find `}).filter` in the output. The callback has closed and `filter` runs on the array returned by `map`. Version 2.0.3 also keeps this indented chain on the array with `.map (n) -> n * 2` and `.filter (n) -> n > 2`. The explicit boundaries help readers using older versions.

### A trailing comma leaves the line unfinished

Writing `box 1,` and indenting `2` on the next line gives [MS1101](/docs/reference/errors/#ms1101) with the fast parser. Open the argument list explicitly.

```mamba
box = (a, b) -> [a, b]
present box(
  1
  2
)
```

You get `[ 1, 2 ]`. The final parenthesis closes `box` before its result goes to `present`.

### The condition guards the wrong thing

With `save name: 'x' if ready`, the condition belongs to the last field. MambaScript 2.0.3 warns with [MS2011](/docs/reference/errors/#ms2011) and rejects the ambiguous form under `--strict`. Choose which action you mean.

```mamba
ready = no
save = (entry) -> present entry
save {name: 'x'} if ready
save name: ('x' if ready)
ready = yes
save {name: 'x'} if ready
```

The first save is skipped. The second runs and prints `{ name: undefined }`. The third prints `{ name: 'x' }`. In the JavaScript tab, find the difference between an `if` outside the call and a conditional inside its argument. See [postfix forms](/docs/fancy/postfix-forms/) for more examples.

## In the course

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) introduces calls and callbacks.
- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) uses constructors and methods.
- [3.18 Reading Your Compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/) follows a missing argument into a nested call.
- [4.3 The Listening Door](/learn/4-3-the-listening-door/) passes route handlers to Express.

## Go deeper

- Look up [functions on MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions) or read [Smooth MambaScript, chapter 3](/book/03-functions/).
- Check [indentation and lines](/docs/reference/#indentation-and-lines) and the [style guide](/docs/reference/style-guide/) for multiline calls.
- Revisit [functions and defaults](/docs/basics/functions-and-defaults/) and [objects](/docs/basics/objects/).
