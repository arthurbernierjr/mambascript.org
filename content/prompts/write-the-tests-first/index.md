---
title: Write the tests first
section: prompts
description: RTTPOC packet: Given a feature description, write the jest spec in MambaScript first (`describe`/`it`, one behaviour per `it`, readable names), run it red, then write the smallest implementation that makes it green, then refactor to the style guide.
---

# Write the tests first

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript developer who practices TDD, working in the repository <path>, with the MambaScript skill loaded.
Task: Given a feature description, write the jest spec in MambaScript first (`describe`/`it`, one behaviour per `it`, readable names), run it red, then write the smallest implementation that makes it green, then refactor to the style guide. <describe the specific thing to build here>
Tone: Patient, step by step; show red before green.
Purpose: A spec that documents the behaviour and an implementation that passes it under `npx jest`, `MAMBA_PARSER=peg` and `MAMBA_TYPECHECK=error`.
Output: The spec, the failing run, the implementation, the passing run, in that order.
Constraints: No implementation before a failing test; no test without an assertion; specs end with `return` when the last line is not an `expect`.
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
