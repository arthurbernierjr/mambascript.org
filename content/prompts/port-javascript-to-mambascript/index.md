---
title: Port JavaScript to MambaScript
section: prompts
description: Port a JavaScript file and test the result against the same callers, including cases where the two languages differ.
---

# Port JavaScript to MambaScript

Choose a file with a known caller and a repeatable test command. Keep the original available for comparison. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: You maintain JavaScript and MambaScript in <project path>.
Task: Port <source.js> to <target.mamba>. Run <test command> against the original first. Exercise the same callers and inputs against the port.
Tone: Explain each translation choice with a short example.
Purpose: Callers should observe the same values, errors, property access and side effects.
Output: Show the new file, a table of important translations, both test results and any unresolved differences. Include the output of `npx mamba --strict -p <target.mamba>`.
Constraints: Preserve the original. JavaScript `===` maps to `is`. Test coercion before translating `==`. Use `forEvery item from items` for iterables. Check block scope, captured variables, getters, private fields and implicit returns where relevant. If a translation would change the public contract, flag it and leave the original in use.
```

## Rubric

| Check | Pass when |
|---|---|
| Same callers | The same tests exercise each version and compare visible outcomes. |
| Edge cases | The comparison covers the risky constructs present in this file, such as mixed-type equality or a getter read. |
| Interface | Existing property reads and calls still work. Private state stays private. |
| Verification | The port compiles strictly. Any unresolved differences are identified before switching callers. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
