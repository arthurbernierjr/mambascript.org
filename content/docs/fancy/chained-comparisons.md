---
title: Chained comparisons
section: docs
tier: fancy
description: Write a range test the way mathematics does, lo < x < hi, with the middle value computed once; and learn why mixing directions, or ending the chain with is, says something other than it looks.
sessions: [3.1, 3.7, 3.15]
go-deeper: ["MDN: Comparison operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#relational_operators", "Book: 02 Basic MambaScript", "Reference: Operators"]
---
# Chained comparisons

A *chained comparison* puts one value between two tests: `18 <= age < 65` asks whether `age` is at least
18 *and* under 65, in one breath. The compiler turns the chain into two comparisons joined by `and`, and
the shared middle value is computed only once, so a function call in the middle runs a single time. The
form reads well when the operators all point the same way and the chain is a range. It reads badly, and
means something unexpected, when the operators point in different directions or when `is` joins the chain.

> **If you already know JavaScript:** `a < b < c` is `a < b && b < c` with `b` cached in a temporary when
> it is an expression. JavaScript's own `a < b < c` compares a boolean to `c`, which is why the chain is
> not something you have seen before.

## Syntax

| Form | Meaning |
|---|---|
| `lo < x < hi` | `lo < x and x < hi` |
| `lo <= x <= hi` | both ends included |
| `a > b > c` | descending: `a > b and b > c` |
| `a < f() < b` | `f()` runs once; the chain compares its one result on both sides |
| `a is b is c` | `a is b and b is c` (every comparison word can chain) |
| `a < b < c < d` | any length; each neighbouring pair becomes one test |
| `not (a < b < c)` | negate the whole chain with parentheses |

Every comparison operator joins a chain: `<`, `<=`, `>`, `>=`, `is`, `isnt`, `aint`, `==` and `!=` (the
last two are strict as well). There is no loose equality to chain.

## Readable alternative

Two comparisons and an `and`. It is one word longer and nobody has to know the chaining rule to read it.
Use it whenever the two tests point in different directions.

```mamba
age = 25
# fancy: chained-comparisons: the two tests share the middle value, so this reads lo <= age and age < hi (https://mambascript.org/docs/fancy/chained-comparisons)
present 18 <= age < 65

# the plain form says the same thing
present age >= 18 and age < 65
```
It prints `true` twice. The agent skill writes the comment above when a chain mixes directions, has more
than two tests, or ends in `is` or `isnt`; a plain `lo < x < hi` range needs none.

## Examples

```mamba
age = 25
present 18 <= age < 65
present 0 < age <= 17
present 1 < 2 < 3 < 4 < 5
```
It prints `true`, `false` and `true`.

```mamba
lo = 1
hi = 5
present (lo < n < hi forEvery n in [0, 1, 3, 5, 6])
present (lo <= n <= hi forEvery n in [0, 1, 3, 5, 6])
```
It prints `[ false, false, true, false, false ]` and `[ false, true, true, true, false ]`: the
difference between `<` and `<=` at each end is exactly the two boundary values.

```mamba
calls = 0
roll = -> calls += 1; 4
present [1 <= roll() <= 6, calls]
```
It prints `[ true, 1 ]`. The die was rolled once, not twice; the compiler saved its result and compared
the saved value on both sides.

```mamba
grade = (score) ->
  consider
    when 90 <= score <= 100 then 'A'
    when 80 <= score < 90 then 'B'
    when 70 <= score < 80 then 'C'
    otherwise 'F'
present (grade s forEvery s in [95, 85, 72, 10])
word = 'mamba'
present 'a' <= word < 'n'
```
It prints `[ 'A', 'B', 'C', 'F' ]` and `true`. Ranges of scores are the natural home of the chain, and
strings compare by dictionary order, so the last line asks whether the word files under a through m.

## Where it breaks

**`is` at the end of a chain joins the chain.** `1 < 2 is yes` does not ask whether the comparison is
true. It compiles to `1 < 2 and 2 is yes`, and `2 is yes` is false. The same happens with `isnt`. To
compare the result of a chain, wrap the chain in parentheses, or drop the `is yes` entirely, since the
chain already is a yes-or-no value.

```mamba
x = 5
present 1 < x < 10 is yes
present (1 < x < 10) is yes
present 1 < x < 10
```
It prints `false`, `true` and `true`.

**Mixed directions are legal and mean the pairwise tests, not a range.** `5 > 3 < 4` is
`5 > 3 and 3 < 4`, which is true, and tells the reader nothing about where `5` sits relative to `4`. A
chain only reads as a range when every operator points the same way.

```mamba
present 5 > 3 < 4
present 1 < 3 > 2
present 1 < 2 > 1
```
It prints `true`, `true` and `true`; none of these is a range test.

**`not` needs parentheses to cover the chain.** `not 1 < 2 < 3` applies `not` to the `1` first. Write
`not (1 < 2 < 3)`.

```mamba
present not (1 < 2 < 3)
present not (3 < 2 < 1)
```
It prints `false` and then `true`.

**`is` chains compare neighbours, nothing more.** `a is b is c` is true only when all three are the same
value; `1 is 1 is 2` is false because `1 is 2` fails. It does not mean "`a is b` equals `c`".

```mamba
present 1 is 1 is 1
present 1 is 1 is 2
present 3 is [1, 2, 3].length is 3
```
It prints `true`, `false` and `true`.

**The middle value is cached, the ends are not.** Only the shared operand is computed once. A function
call at either end runs as written, once, and a chain of four has two shared operands, each cached
separately.

## In the course

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): comparison operators and the
  first `if`.
- 3.7 Words instead of symbols ([/learn/3-7-words-instead-of-symbols/](/learn/3-7-words-instead-of-symbols/)):
  `is`, `isnt` and why there is nothing loose to chain.
- 3.15 Types and coercion ([/learn/3-15-types-and-coercion/](/learn/3-15-types-and-coercion/)): what
  `<` does to strings and mixed types before it compares.

## Go deeper

- MDN: [Relational operators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#relational_operators)
  and [Equality comparisons](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness),
  the single comparisons every chain is built from.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  comparisons and boolean logic.
- Reference: [Operators](/docs/reference/#operators), including the chained-comparison row and the
  precedence table.
- Basics: [Comparisons](/docs/basics/comparisons/) for the single comparison and the simple range chain;
  Hard Parts: [Types and coercion](/docs/hard-parts/types-and-coercion/) for how two different types are
  compared.
