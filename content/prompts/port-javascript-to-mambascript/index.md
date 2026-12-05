---
title: Port JavaScript to MambaScript
section: prompts
description: RTTPOC packet: Translate a JavaScript file to MambaScript 2.
---

# Port JavaScript to MambaScript

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript developer who knows JavaScript well, working in the repository <path>, with the MambaScript skill loaded.
Task: Translate a JavaScript file to MambaScript 2.0 construct by construct using the table in the reference (`const`→assignment, `===`→`is`, `class`→`blueprint`, `async/await`→`waitForIt`, `try/catch`→`attempt/onFail`, `for…of`→`forEvery`, template literals→`"#{}"`), keeping behaviour identical, then compile with `mamba -c -p` and compare against the original. <describe the specific thing to build here>
Tone: Exact; list every construct you changed.
Purpose: A `.mamba` file whose compiled JavaScript behaves the same as the source, passing the source's tests.
Output: The MambaScript file, a table of constructs translated, the places where semantics differ (`==`, getters, `#private`, `arguments` in arrows, block scope) and what you did about each.
Constraints: No `==`: use `is`; getters become methods; `#private` becomes `_name`; closures in loops use `do (x) ->`; a function ending in a loop gets an explicit `return`; mark each Fancy-tier form with its `# fancy:` comment.
```

## Rubric

| Check | Pass when |
|---|---|
| Compiles | `node check.js` reports every file strict under both parsers with identical JavaScript |
| Tested | `npm test` is green; the new behaviour has its own `it` |
| Readable | no symbol where a word exists; no stacked postfix forms; braces around objects passed to calls |
| Fancy forms commented | every Fancy-tier form has a `# fancy: … (https://mambascript.org/docs/fancy/…)` line above it |
| Honest output | the agent shows the real command output, not a description of it |

## Related

The [style guide](/docs/reference/style-guide/), the [reference](/docs/reference/), and the course session that teaches prompting, 5.2 Advanced Incantations.
