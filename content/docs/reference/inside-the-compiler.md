---
title: Inside the compiler
section: docs
tier: reference
description: Follow one line from the keyboard to a running program. Move two parentheses and watch the compiler change its mind.
---
# Inside the compiler

A café sells three sandwiches for four dollars each and charges two dollars for delivery. You want to know the total. Read this little program aloud.

```mamba
total = 2 + 3 * 4
present total
```

It prints **14**. If you charged $20, you would have added delivery to the number of sandwiches and multiplied both by the price. The symbols are the same in both calculations. How does a computer know which calculation you meant?

## Who reads the program?

The file you write is **source code**, a sequence of characters. A **compiler** is a program that reads those characters according to one language's rules and produces a program in another representation. For MambaScript the destination is JavaScript. A browser or Node.js supplies the **runtime**, the environment in which a JavaScript engine runs the result.

Select Read, Translate and Run to follow just the assignment. The second line in the example makes the answer visible.

FIGURE-COMPILER

You can stop after translation. A shop can build the JavaScript once and send it to thousands of browsers. Each visitor runs the result with their own data. A tool that runs a `.mamba` file in one command does both jobs for you.

## 1. Find the pieces

A **lexer** moves through the characters, recognizing small units called **tokens**. A token can carry a kind, a value and a location. Imagine cutting the line into seven labelled slips of paper.

| Piece | What the lexer can recognize | Where it begins |
|---|---|---|
| `total` | a name | column 1 |
| `=` | assignment sign | column 7 |
| `2` | integer | column 9 |
| `+` | addition sign | column 11 |
| `3` | integer | column 13 |
| `*` | multiplication sign | column 15 |
| `4` | integer | column 17 |

This table leaves out the end of the input. In a longer program, newlines and changes in indentation also matter. MambaScript's default lexer records token kinds and positions in parallel arrays. Think of the same row number across several columns of a spreadsheet. Keeping the original position lets a diagnostic point back to your file.

A quoted `'3 * 4'` holds text. The star inside those quotes belongs to the text. Treating every star in a file as multiplication would break a menu like `'Today’s special *'`.

## 2. Build an abstract syntax tree

A **parser** works out the relationships between tokens. Its grammar describes which combinations are legal. An assignment has a target and an expression that will supply its value. An expression such as `3 * 4` has a left input and a right input.

An **abstract syntax tree**, or **AST**, keeps those relationships. Each entry is a **node**. A node can contain children. The top is the root. An integer with no children is a leaf. “Abstract” means we can reason about the structure without replaying every space and punctuation mark.

FIGURE-AST

Read **up** from the numbers. Multiplication has higher precedence, so it groups more tightly. Choose the parenthesized version. Now the addition feeds the multiplication. There is no separate box for a parenthesis because the new connections already express the grouping.

Above this diagram sit `Program`, a `Block` of statements and an `AssignOp`. Its `assignee` is an `Identifier` named `total`. The pictured tree is its `expression`. These are names you can look up in the actual compiler.

```mamba
grab M from 'mambascript'
tree = M.parse 'total = 2 + 3 * 4', optimise: no
first = tree.toBasicObject().body.statements[0]
present first.type, first.assignee.data
present first.expression.type, first.expression.right.type
```

For examples that import the compiler, follow [the field guide setup](/docs/reference/mambascript-guide/#before-you-type). Save just this block in `bill.mamba` and run `npx mamba bill.mamba`. Expect `AssignOp total` followed by `PlusOp MultiplyOp`. Put parentheses around `2 + 3` inside the source string and change `right` to `left` in the last line. Now expect `MultiplyOp PlusOp`.

## 3. Ask what the program means

A grammatically valid sentence can still make a poor instruction. If the price is the text `'four'`, multiplying it by three will disappoint the cashier. A **type** names a kind of value. A **type checker** compares the values a program says it expects with the values it can infer from the code.

```mamba
price :: Int = 4
subtotal = (quantity :: Int) -> quantity * price
present subtotal 3
```

The checker follows the tree, keeping track of names visible at each point. Inside `subtotal` it can find the local parameter `quantity` and the outer binding `price`. That region of visibility is a **scope**. A nested function can have a different binding for the same name.

Change the price to `'four'` while keeping `:: Int`. The default checking mode reports a mismatch and can continue. Strict checking stops on type errors. Checking a file cannot tell you what a customer's browser will send tomorrow. Validate real input when it arrives.

## 4. Translate trees, then print text

MambaScript can optionally optimize the source tree. An optimizer may simplify a calculation when doing so preserves what you can observe. A call that prints a receipt or changes a balance cannot casually be repeated or removed. We kept optimization off in the diagram so you could see the operations.

FIGURE-TRANSLATION

Try switching between the trees without looking at the numbers. Can you point to the addition in both? The MambaScript tree has a node named `PlusOp`. The JavaScript tree uses a `BinaryExpression`, an operation with two inputs, and stores the choice of operation in `operator`. The assignment also changes shape. A separate variable declaration appears above it in the generated file.

The compiler translates MambaScript nodes into **JavaScript nodes**. For our calculation the target tree includes binary expressions with operator fields. A printer writes the final text, placing parentheses where JavaScript needs them. A **source map** connects locations in that output to the original input so a debugger can take you back to the line you wrote.

```mamba
grab M from 'mambascript'
source = 'total = (2 + 3) * 4'
parsed = M.parse source, {optimise: no}
target = M.compile parsed, bare: yes
present M.js target
```

Look for `total = (2 + 3) * 4;`. The printer must preserve the grouping or it changes the bill. `bare` removes the usual outer wrapper. Be careful combining bare scripts that reuse the same names.

## 5. Run it and diagnose mistakes

A JavaScript engine parses the emitted text according to JavaScript's rules and executes it. The engine may compile frequently used code further into machine instructions. That work belongs to the engine. The MambaScript compiler has already finished.

| What went wrong? | Where to start | First experiment |
|---|---|---|
| A string never closes | lexical or syntax diagnostic | Check the opening quote and the rest of that line. |
| The expression ends with `+` | parser | Supply the missing right operand. |
| A number was promised but text was assigned | type checker | Compare the annotation with the value that produced the text. |
| The price service times out | runtime | Handle the failed request and preserve the customer's order. |
| The receipt shows 20 | application logic | Draw the tree and assert the expected result of 14. |

## 6. Check the answer, then change the rule

Keep the $2 delivery charge and set the sandwich count to zero. Is the correct total $2 or $0? The original arithmetic still adds the charge. Suppose the café waives delivery when the bag is empty.

```mamba
totalFor = (count :: Int) :: Int ->
  if count is 0 then 0 otherwise 2 + count * 4

present totalFor 0
present totalFor 3
```

You should get 0 and 14. Try one sandwich before running it. Expect 6. Now change the rule to free delivery for four sandwiches or more. Check that three still costs 14, four costs 16 and the empty bag still costs 0. A useful test sits on either side of the point where a rule changes.

## Why JavaScript is a common destination

A browser already knows how to execute JavaScript and how to connect it to buttons, timers and network requests. A language targeting JavaScript can use those facilities without asking every visitor to install the language. The tradeoff is that the generated program still lives with JavaScript's values, number behavior and asynchronous execution.

- [TypeScript](https://www.typescriptlang.org/docs/handbook/2/basic-types.html) checks types and erases type annotations during emission. The output can also adapt newer syntax to an older target.
- [Babel](https://babeljs.io/docs/) transforms JavaScript syntax through configurable passes. Rewriting a language feature and providing a missing browser API are distinct jobs.
- MambaScript starts with a different vocabulary and indentation rules. It can express a filtered loop and emit the JavaScript control flow that carries out the instruction.
- A UI compiler such as [Svelte](https://svelte.dev/docs/svelte/overview) also knows about templates. It can generate code that updates a specific piece of the page.

**Try the next experiment.** Take [the MambaScript reference](/docs/reference/mambascript-guide/) to see the compiler calls side by side, or follow [a click through six frameworks](/docs/reference/how-frameworks-work/).
