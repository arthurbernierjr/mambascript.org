---
title: Port JavaScript to MambaScript
section: prompts
description: Port a JavaScript file and test the result against the same callers, including cases where the two languages differ.
---

# Port JavaScript to MambaScript

Choose a file with a known caller and a repeatable test command. Keep the original available for comparison. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: You maintain JavaScript and MambaScript in <project path>.
Task: Run <test command> against <source.js> first. Keep that file intact. Port it to a separate <target.mamba> and repeat the command in isolation with the same callers and inputs.
Tone: Explain each translation choice with a short example.
Purpose: Callers should observe the same values, errors, property access and side effects.
Output: Show the proposed file and a table of translation choices. Flag unsupported cases explicitly. Compare actual results side by side for both runs, including return values, exceptions and side effects. Include the output of `npx mamba --strict -p <target.mamba>`. Explain any skipped checks.
Constraints: Map JavaScript `===` to `is`. Preserve any coercion the caller relies on. In JavaScript `'2' == 2` is true. In MambaScript `'2' is 2` is false.
Use `forEvery item from items` for general iterables such as a Set. Check block scope, captured variables and implicit returns where relevant.
Keep getter reads as properties. Requiring `obj.value()` breaks `obj.value`. Keep private fields inaccessible. Renaming one to `_value` still exposes it.
Keep callers on the original until strict compilation and tests pass and behavior matches. Missing evidence, a failed check or an unresolved difference blocks the switch.
```

## Rubric

| Check | Pass when |
|---|---|
| Same callers | Both runs show matching values, exceptions and side effects for the same callers and inputs. |
| Edge cases | The comparison covers the risky constructs present in this file, such as mixed-type equality or a getter read. |
| Interface | Existing property reads and calls still work. Private state stays private. |
| Verification | Strict compilation and tests pass and behavior matches. Keep the original in use for any missing evidence, failed check or unresolved difference. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
