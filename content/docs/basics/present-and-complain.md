---
title: present and complain
section: docs
tier: basics
description: Showing values on the screen while a program runs, and sending warnings where they will be noticed.
sessions: [3.1]
go-deeper: ["YDKJS: Get Started ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md", "MDN: console.log — https://developer.mozilla.org/en-US/docs/Web/API/console/log_static", "Book: 01 Introduction"]
---
# present and complain

`present` shows values on the screen: `present "hello", 42` prints `hello 42`. It takes any number of values, separates them with spaces, and shows records and lists in a readable form. `complain` does the same for warnings: the text goes to a separate channel (standard error), so a program's real output and its complaints can be told apart, saved to different files, or filtered. Both are ordinary functions that the compiler defines for you the moment a program uses them.

> **If you already know JavaScript:** `present` is `console.log` and `complain` is `console.warn`; the compiler adds `var present = console.log, complain = console.warn` only when the program uses the name and does not define it itself; they are plain values, so `list.forEach present` works (with `forEach`'s extra arguments).

## Syntax

| Form | Meaning |
|---|---|
| `present value` | print one value and a newline |
| `present a, b, c` | print several, separated by spaces |
| `present "text #{value}"` | build the line with interpolation ([Strings](/docs/basics/strings/)) |
| `present()` | print an empty line |
| `complain "warning"` | print to the error channel (stderr) |
| `present "%s has %d items", name, count` | the `%s` (text) and `%d` (number) placeholders also work |
| `present JSON.stringify record, nothing, 2` | print a record as indented JSON, all levels shown |
| `process.stdout.write text` | print without a newline |

Both print to the terminal when a program runs with `mamba`; in a browser they go to the developer console. Neither returns a value worth keeping (`missing`).

## Examples

```mamba
present "hello", 42, yes, nothing, missing
present()
present "second paragraph"
```
Prints `hello 42 true null undefined`, an empty line, then `second paragraph`. Every kind of value has a printed form; `present()` with nothing prints a blank line.

```mamba
order = {id: 7, items: ["tea", "cake"], paid: no}
present order
present "order ##{order.id} has #{order.items.length} items"
present "paid:", order.paid
```
Prints `{ id: 7, items: [ 'tea', 'cake' ], paid: false }`, `order #7 has 2 items`, `paid: false`. A record prints with its structure; interpolation builds a sentence; a label followed by a value keeps the value's real form.

```mamba
present "starting"
complain "potions are low"
present "finished"
```
Prints `starting` and `finished` on standard output, with `potions are low` on standard error in between. Save those three lines as `messages.mamba` in your practice project. Pick a fresh filename for the warnings. Run `npx mamba messages.mamba 2> warnings.txt`, then `cat warnings.txt`. Which message disappeared from the terminal during the first command? `2>` redirected only the warnings.

```mamba
players = ["Ava", "Bo", "Cy"]
present "#{i + 1}. #{name}" forEvery name, i in players
present players.join ", "
present "-".repeat 12
present "%s has %d players", "Night Owls", players.length
```
Prints `1. Ava`, `2. Bo`, `3. Cy`, then `Ava, Bo, Cy`, a line of twelve dashes, and `Night Owls has 3 players`. One line per item, a joined line, a rule, and the placeholder form.

```mamba
orders = [
  {id: 1, customer: "Ava", total: 12.5, paid: yes}
  {id: 2, customer: "Bo", total: 80, paid: no}
  {id: 3, customer: "Cy", total: 45, paid: yes}
]

report = (orders) ->
  present "id  customer  total"
  forEvery order in orders
    line = "#{String(order.id).padEnd 3} #{order.customer.padEnd 9} #{order.total.toFixed(2).padStart 6}"
    present line
    complain "order #{order.id} is unpaid" unless order.paid
  credit = (total, order) -> if order.paid then total + order.total otherwise total
  revenue = _.reduce orders, credit, 0
  present "paid revenue: $#{revenue.toFixed 2}"

report orders
```
Prints an aligned three-column table, then `paid revenue: $57.50`; the warning `order 2 is unpaid` goes to standard error. A report function that presents the facts and complains about the problems, on two channels. The final `present` returns `missing`. The loop is used only for its effects.

## Where it breaks

**Assigning to `present` anywhere in the file turns off the automatic definition.** In the simplest case, you call `present "before"` and assign `present = 3` on the next line. The name already exists when the call runs, but its value is still `missing`. Look for the assignment even if the error points at the call.

```text
app.mamba:3
present('before');
^
TypeError: present is not a function
```

Do not reuse `present` or `complain` as variable names. To wrap the printer, give the wrapper its own name (`log = (args...) -> present "[app]", args...`).

**Passing `present` as a callback prints more than you meant.** `forEach` hands its callback three things, the item, its position and the whole list, and `present` prints all of them:

```mamba
[1, 2].forEach present
[1, 2].forEach (n) -> present n
```
Prints `1 0 [ 1, 2 ]`, `2 1 [ 1, 2 ]`, then `1`, `2`. Wrap it in a small function when only the item should print.

**Deeply nested records are cut short.** In Node.js the default console formatter abbreviates deep objects. The browser console may offer an expandable tree. Try this example in Node.js.

```mamba
big = {level1: {level2: {level3: {level4: "deep"}}}}
present big
present JSON.stringify big, nothing, 2
```
Prints `{ level1: { level2: { level3: [Object] } } }` and then the full record as indented JSON over nine lines. Use `JSON.stringify value, nothing, 2` to see everything (functions and `missing` members are left out of JSON).

**A record inside interpolation prints as `[object Object]`.** `"#{record}"` asks the record for its text form, which is unhelpful; a list prints its items joined with commas:

```mamba
present "#{{a: 1}}", "#{[1, 2]}"
present "#{JSON.stringify {a: 1}}"
```
Prints `[object Object] 1,2` and `{"a":1}`. Pass records as separate arguments (`present "record:", record`) or stringify them.

**`complain` is not an error.** It prints and the program carries on. To stop the program, use `panic` ([attempt and onFail](/docs/basics/attempt-onfail/)); to print and stop, do both.

**Printing is slow and loud in a loop.** A `present` inside a loop that runs a million times dominates the run time and fills the terminal. Collect what you need and present a summary after the loop.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) — Variables, Data Types, Operators, and Control Flow

## Go deeper

- You Don't Know JS: Get Started, chapter 1 "What Is JavaScript?" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: console.log — https://developer.mozilla.org/en-US/docs/Web/API/console/log_static
- Smooth MambaScript: [01 Introduction](/book/01-introduction/)
- Basics: [Strings](/docs/basics/strings/)
- [attempt and onFail](/docs/basics/attempt-onfail/)
- [Command line](/docs/basics/command-line/)
- Reference: [Output](/docs/reference/#output)
