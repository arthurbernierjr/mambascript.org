---
title: Strings
section: docs
tier: basics
description: Choose quotes, insert values, preserve line breaks and measure the text your program receives.
sessions: [3.1, 3.19, 10.3, 12.4]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: String — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String", "Book: 02 Basic MambaScript"]
---
# Strings

A **string** holds text. Write the text between quotes. To include a value from your program, use double quotes and put the expression inside `#{…}`. This is called **interpolation**.

```mamba
player = 'Ava'
present "Welcome, #{player}!"
present 'Welcome, #{player}!'
present "Welcome, \#{player}!"
```

The first line reads `Welcome, Ava!`. The next two both read `Welcome, #{player}!`. Single quotes leave the braces alone. In double quotes you can put a backslash before the hash to print the same characters.

## Syntax

| Write | Get |
|---|---|
| `'Tea'` or `"Tea"` | The three letters `Tea` |
| `"#{count} cups"` | The value of `count` followed by a space and `cups` |
| `'one\ntwo'` | Two lines, even with single quotes |
| `"\t"`, `"\\"`, `"\""` | A tab, a backslash, a double quote |
| `first + ' ' + last` | Two pieces of text joined with a space |
| `"""…"""` or `'''…'''` | A multiline string called a heredoc |

Double-quoted heredocs also interpolate. Single-quoted heredocs keep the interpolation marks. If you know JavaScript, ordinary interpolated text such as `"Hi #{player}"` uses string concatenation in the generated code. Watch the space before a quoted argument. `present "Hi"` calls a function with a string. A name touching the opening quote, as in `tag"Hi"`, introduces a [tagged template](/docs/fancy/tagged-templates/).

## Examples

**Format a receipt.** Evaluate the expression inside the braces first. The dollar sign outside the braces is just text.

```mamba
item = 'tea'
count = 2
price = 2.5
present "#{count} x #{item} = $#{(count * price).toFixed 2}"
present "#{item.toUpperCase()} has #{item.length} letters"
```

This prints `2 x tea = $5.00` and `TEA has 3 letters`. The result of `toFixed` is text ready for display. Keep the numeric value for further calculations. The `length` property is a number. Calling `item.length()` would try to run that number as a function.

**Keep a block of text aligned.** The source below uses two spaces of common indentation. The item lines have another two spaces.

```mamba
shop = 'Night Owls'
receipt = """
  #{shop}
    tea      2.50
    cake     4.75
  total      7.25
  """
present receipt
```

The heredoc removes the common indentation. The two extra spaces on each item line survive.

```text
Night Owls
  tea      2.50
  cake     4.75
total      7.25
```

**Read a simple record.** This particular format uses a comma and one space between fields. The separator has to match exactly.

```mamba
raw = '  Ava, 3, Night Owls  '
clean = raw.trim()
[player, level, guild] = clean.split ', '
present player, Number(level) + 1, guild
present clean.startsWith 'Ava'
present clean.toLowerCase().includes 'night'
present JSON.stringify raw
```

You get `Ava 4 Night Owls`, then `true` twice, then `"  Ava, 3, Night Owls  "`. The last line shows where the original spaces were. `trim()` returns a new string with surrounding whitespace removed. If the original length or a trailing newline matters to your rules, check the original first.

**Make a row for each player.** Pad short fields to a minimum width and put the line break between rows with `join`.

```mamba
players = [{name: 'Ava', level: 3}, {name: 'Bo', level: 12}]
row = (player) ->
  label = player.name.padEnd 6
  level = String(player.level).padStart 2, '0'
  "#{label}| level #{level}"
rows = _.map players, row
present '-'.repeat 16
present rows.join '\n'
```

You’ll see sixteen dashes, then `Ava   | level 03` and `Bo    | level 12` on separate lines. A name longer than six units would push the divider to the right. Padding never cuts off the name.

### Can you split a letter in half?

The letter é in Café takes two bytes in UTF-8. Imagine the first packet ends after the first byte of é. A decoder that expects a complete message in each packet can print a broken word.

```mamba
bytes = make TextEncoder().encode 'Café'
decoder = make TextDecoder()
left = decoder.decode bytes.slice(0, 4), {stream: yes}
right = decoder.decode bytes.slice(4), {stream: yes}
present left
present left + right + decoder.decode()
```

Expect `Caf`, then `Café`. The same decoder keeps the unfinished character for the next call. The empty call finishes decoding. In [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/), you still have to collect enough decoded text to recognize a complete event. A packet boundary decides neither where a word ends nor where an event ends.

### What will the tutor hear?

A confirmation like “Saved” is easy to miss when you’re entering three lessons in a row. Give the reader a name and an amount to check. The amount arrives as a whole number of cents.

```mamba
receipt = (name :: String, cents :: Int) :: String ->
  amount = (cents / 100).toFixed 2
  "Saved #{name} · $#{amount}"

present receipt 'Finch', 3000
present receipt 'Kite', 1
```

Expect `Saved Finch · $30.00` and `Saved Kite · $0.01`. The first dollar sign stays in the text. The expression between the braces supplies the digits. The stored amounts remain 3,000 cents and one cent.

Try a fee of 250 cents. Then put single quotes around the message in the function. Can you spot the text that the program now takes literally? Test your longer message at phone width in [Sprint 4](/learn/12-4-sprint-4-polish/).

## Where it breaks

**Reassign the result when you want to keep it.** Strings are immutable. Methods such as `replace` and `toUpperCase` leave the original value alone.

```mamba
word = 'mamba'
word.toUpperCase()
present word
word = word.toUpperCase()
present word
present word.replace 'A', '*'
present word.replace /A/g, '*'
```

The lines are `mamba`, `MAMBA`, `M*MBA` and `M*MB*`. A string search replaces just the first occurrence. The global regex replaces both.

**Read the units you’re counting.** Indexing begins at zero. A range with two dots includes its last index, as in [Arrays and slicing](/docs/basics/arrays-and-slicing/).

```mamba
word = 'ember'
present word[0], word[1..3]
present word[-1], word.at(-1), word[-1..]
face = '😀'
present face.length, Array.from(face).length
```

The results are `e mbe`, `undefined r r` and `2 1`. A negative index in ordinary brackets reads a missing property. Both `at` and the slice can count back from the end. These string operations count UTF-16 code units, so they can split the emoji. `Array.from` iterates by Unicode code point. Even a single visible symbol can contain several code points.

**Watch the spaces on a continued line.** A line break inside ordinary quotes and the indentation after it can both become part of the value. Use `JSON.stringify` to see them.

```mamba
ordinary = "top
    bottom"
block = """
    top
    bottom
    """
present JSON.stringify ordinary
present JSON.stringify block
```

The first result is `"top\n    bottom"`. The heredoc gives `"top\nbottom"`. If you want exactly one line break with no indentation, you can also write `'top\nbottom'`.

**Choose arithmetic deliberately.** A form field can contain the digit `3` as text. Adding to that string joins text. Convert a valid numeric field before adding.

```mamba
present '3' + 2
present '3' * 2
present Number('3') + 2
present Number ''
```

This prints `32`, `6`, `5` and `0`. Multiplication converts the text to a number for you. The last result shows why a required field needs its own blank check before conversion.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces values and operators.
- [3.19 Regular Expressions](/learn/3-19-regular-expressions/) keeps raw input separate from the spelling used for a lookup.

## Go deeper

- [You Don’t Know JS, ES6 & Beyond, chapter 2, “Syntax”](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md) by Kyle Simpson, CC BY-NC-ND 4.0
- MDN’s [String reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
- Smooth MambaScript, [chapter 2, Basic MambaScript](/book/02-basic-mambascript/)
- [Tagged templates](/docs/fancy/tagged-templates/), [Heregex](/docs/fancy/heregex/) and [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions)
