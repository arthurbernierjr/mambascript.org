---
title: MambaScript vs TypeScript
section: docs
tier: reference
description: Translate one quest between MambaScript and TypeScript. Compare the checks each compiler can make with the rules that still need to run.
---
# MambaScript vs TypeScript

A package shows its examples in TypeScript. You’re writing MambaScript. How much of the example can you use?

Start with the part a caller depends on. Which fields does the function read? What will it return? Which values will it refuse? Both languages compile to JavaScript. Both erase the annotations in the examples below. The checks you write in the function body survive.

## Read the same quest in both languages

The guild has three statuses. Here’s how a TypeScript author might write the formatter for [Ancient Runes](/learn/9-1-ancient-runes/). Read this example with TypeScript’s strict checks enabled.

```typescript
type Status = 'open' | 'done' | 'failed'

interface Quest {
  id: string
  title: string
  status: Status
  hero: string | null
}

function label(quest: Quest): string {
  const hero = quest.hero ?? 'unclaimed'
  return `${quest.title} [${quest.status}] — ${hero}`
}

console.log(label({id: 'q1', title: 'Repair the gate', status: 'open', hero: null}))
```

The `Status` type lists the strings a typed caller can supply. The `hero` field is required. Its value can be `null`. A question mark on the **field name** in TypeScript, as in `hero?: string`, would let the caller leave the field out.

Here’s a MambaScript 2.0 version you can save as `app.mamba` and run with `npx mamba --strict app.mamba`.

```mamba
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

label = (quest :: Quest) :: String ->
  return 'Check the quest' unless quest.status in ['open', 'done', 'failed']
  return 'Check the quest' if quest.hero is missing
  hero = quest.hero orElse 'unclaimed'
  "#{quest.title} [#{quest.status}] — #{hero}"

present label {id: 'q1', title: 'Repair the gate', status: 'open', hero: nothing}
```

Both print `Repair the gate [open] — unclaimed`. Now change just the call. Restore it between experiments.

| Try this | TypeScript with strict checking | MambaScript with strict checking |
| --- | --- | --- |
| Remove `title` | The call fails its type check | The call fails its type check |
| Change `'open'` to `'lost'` | The literal doesn’t fit `Status` | A string fits `String`. The membership guard prints `Check the quest`. |
| Leave out `hero` | The required key is missing | The nullable member can be omitted. The second guard prints `Check the quest`. |

We moved two checks into the MambaScript formatter so you could see them run. For incoming JSON, put those rules in one parser before any formatter, database write or other use. Check the record itself, id, title, status and hero. Build a fresh quest from those fields. Neither example inspects arbitrary JSON for you.

## Syntax

| Operation | MambaScript | TypeScript |
| --- | --- | --- |
| Group statements | Indent the block | Use braces |
| End a statement | Newline | Newline or optional semicolon in many positions |
| Compare strictly | `is` and `isnt` | `===` and `!==` |
| Combine conditions | `and`, `or`, `not` | `&&`, `\|\|`, `!` |
| Use booleans and absent values | `yes`, `no`, `nothing`, `missing` | `true`, `false`, `null`, `undefined` |
| Define and construct a class | `blueprint`, `inheritsFrom`, `@field`, `make C` | `class`, `extends`, `this.field`, `new C()` |
| Branch | `if`, `unless`, `otherwise`, `consider` and `when` | `if`, `else`, `switch` and `case` |
| Choose a value | `x = if ready then 1 otherwise 2` | `const x = ready ? 1 : 2` |
| Walk a list or an iterable | `forEvery x in list` or `forEvery x from iterable` | `for (const x of iterable)` |
| Walk object entries | `forEvery own k, v of obj`. Drop `own` and the loop also visits inherited enumerable properties. | `for (const [k, v] of Object.entries(obj))` |
| End a loop or skip an iteration | `bail`, `keepGoing` | `break`, `continue` |
| Filter and transform | `(x * 2 forEvery x in xs when x > 1)` | `xs.filter(x => x > 1).map(x => x * 2)` |
| Take indices 1 through 3 | `list[1..3]` | `list.slice(1, 4)` |
| Handle errors | `attempt`, `onFail`, `regardless`, `panic` | `try`, `catch`, `finally`, `throw` |
| Wait for work | `waitForIt`, `waitForAll` | `await` inside `async` functions, `Promise.all` |
| Handle absence | `x exists`, `a orElse b`, `a?.b`, `a ?= b` | `x != null`, `a ?? b`, `a?.b`, `a ??= b` |
| Import and export | `grab x from 'm'`, `share {x}` | `import x from 'm'`, `export {x}` |
| Insert a value in a string | `"Hi #{name}"` | A template literal with `${name}` |

Watch the **last expression** when translating functions. In MambaScript the last expression supplies the return value. In a TypeScript function with a block body, write `return`. A final MambaScript loop can collect an array of results. If the loop only does work and you want no result, put a bare `return` after it.

## Types

| What you need | MambaScript 2.0 | TypeScript |
| --- | --- | --- |
| A typed name or function | `x :: Int = 1`, `(a :: Int) :: String -> …` | `let x: number = 1`, `(a: number): string => …` |
| A named or inline shape | `struct Point`, `{x :: Int, y :: Int}` | `interface Point`, `{x: number, y: number}` |
| A nullable value | `T?` permits `nothing` and `missing` | `T \| null \| undefined` with `strictNullChecks` |
| An array or callback | `T[]`, `(A, B) -> R` or `A * B -> R` | `T[]`, `(a: A, b: B) => R` |
| A reusable type parameter | `struct Box<T>`, `f<T> :: T -> T`, `f<Int> x` | `interface Box<T>`, `function f<T>(x: T): T`, `f<number>(x)` |
| Numeric values | `Int` fits `Float`, both fit `Number`. `BigInt` is separate. | `number` for both whole and fractional values, `bigint` for big integers |
| A closed list of statuses | `String` plus a runtime membership check | A union of literal types, plus a check for external data |
| A smaller request shape | Define another struct with the accepted fields | Define another interface or derive a type with `Pick` or `Partial` |

### Which checks travel with the example?

- **Inference.** Both checkers can learn from the source. MambaScript can use a declared return type to check a later member access. An uncertain value can also travel as `Any`. A TypeScript annotation of `unknown` requires the caller to establish what it has before using it as a quest. MambaScript’s `Any` permits uses that `unknown` would reject.
- **Branches.** TypeScript can [narrow a type](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) after a check. A predicate such as `value is Quest` describes what success means to that checker. In MambaScript, write the check and return a checked value or `nothing`. A runtime existence check can still leave the checker seeing a nullable type inside the branch.
- **Fields.** A TypeScript `readonly` annotation restricts writes through that type. You still need to decide who owns mutable data. In MambaScript, for example, `all: -> @items.slice()` gives the caller a separate list. Both lists still point to the same items.
- **Libraries.** TypeScript can use [declaration files](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html) supplied by a library or a package from DefinitelyTyped. MambaScript doesn’t consume those declarations. Check the parts you use in a small adapter. Its [incremental project API](/docs/reference/#incremental-projects) can check static imports between local MambaScript files.

When an example depends on `keyof`, a mapped type such as `Record<K, V>` or a conditional type, write out two concrete inputs and their expected outputs before translating it. Which keys exist, and what happens when a lookup misses? A `Map` and a struct solve different problems. See [Types in depth](/docs/hard-parts/types-in-depth/) for checks you can try locally.

## Speed

How long does a fresh command take? How much source can the compiler process once it’s running? The [compiler comparison](/benchmarks/vs-typescript/) measures both. Read the version and workload beside the numbers before applying a result to your own project.

## Tooling and ecosystem

The `mamba` command can run a file, compile JavaScript, start a REPL or create a starter project. Use `--json` for diagnostic data or `--parser peg` to compare the default fast parser with the PEG parser. The package includes a CommonJS hook (`mambascript/register`), an ES module loader (`node --import mambascript/esm.js`) and a Jest transform (`mambascript/jest`). See the [CLI reference](/docs/reference/cli/) and [ecosystem](/ecosystem/).

TypeScript’s language service supports type-aware completion, navigation and refactoring in participating editors. If your main task is tracing a library’s generic return type through several packages, first look for its TypeScript declarations and examples.

## Output

MambaScript’s default checking mode warns and continues. `mamba --strict` stops on type errors it detects. TypeScript’s `strict` setting enables a group of type checks. Its [noEmitOnError option](https://www.typescriptlang.org/tsconfig/noEmitOnError.html) controls whether reported errors prevent output. Keep the checking policy separate from the decision to write files.

MambaScript can emit CommonJS or ES modules. You’ll see `var` declarations and sometimes helper functions in the output. Using `_` brings in the bundled standard library. Some features, including async functions, can use native JavaScript syntax. TypeScript offers configurable output targets. In either case, inspect one generated file and run it in the environment where you intend to use it.

## Choosing

For the guild hall exercises, keep writing MambaScript. You can read a TypeScript package example, translate its promises into structs and tests, and run the same JavaScript package. For a project that depends on library declarations, inferred unions or editor-assisted changes across packages, weigh those TypeScript capabilities before choosing. Try translating a real boundary both ways and send it one valid message and one bad one. Which guarantees could you verify?
