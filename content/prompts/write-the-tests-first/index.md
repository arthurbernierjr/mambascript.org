---
title: Write the tests first
section: prompts
description: Write a failing MambaScript test, implement the smallest fix and repeat the tests with both parsers and strict types.
---

# Write the tests first

Use a project with Jest and the MambaScript transformer installed. The commands below use a POSIX shell. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Pair with me on test-driven development in <project path>.
Task: Express <feature and example input with expected result> as a MambaScript Jest spec. Run `npx jest` before changing the implementation. Read the failure and then make the smallest change that passes.
Tone: Walk through one behavior at a time.
Purpose: A future reader can tell from the spec what the feature must do.
Output: Show the spec, the failing assertion, the implementation and the passing run in order. Explain any cleanup and show the final command results.
Constraints: Use a descriptive `it` with an assertion for each behavior. Fix test setup issues separately. Once green, refactor for clarity and run `npx jest`, `MAMBA_PARSER=peg npx jest` and `MAMBA_TYPECHECK=error npx jest`.
```

## Rubric

| Check | Pass when |
|---|---|
| Red | A real assertion demonstrates the missing behavior before implementation. |
| Green | The smallest change passes the new spec and existing tests. |
| Refactor | The cleanup keeps the same expectations and fits the project's style. |
| Final checks | Output shows the default, PEG and strict runs after the last edit. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
