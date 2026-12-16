---
title: Review for readability
section: prompts
description: Find hard-to-read lines, propose a focused rewrite and verify that existing callers still get the same result.
---

# Review for readability

Choose one file and one behavior you want to preserve. For example, a list of orders might need to keep its original order. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Review MambaScript for someone reading this project for the first time.
Task: In <project path>, review <file.mamba> against the MambaScript style guide. Preserve <specific behavior>. Check word choices, stacked conditions, object arguments, public types and generator returns.
Tone: Be kind and specific. Quote the line that slowed you down.
Purpose: Help a new reader follow the existing logic without changing the public interface.
Output: Rank findings by their effect on readers. For each, give a line number, reason and rewrite. Show a focused patch and the actual verification output.
Constraints: Check the proposed rewrite in a temporary copy. Use `npx mamba --strict --parser fast -p <file.mamba>` and repeat with `--parser peg`. Compare the two outputs. Run the project's existing tests where available. Report any checks you could not run. Add no features.
```

## Rubric

| Check | Pass when |
|---|---|
| Evidence | Each finding identifies a real line and explains why the rewrite helps. |
| Scope | The patch preserves public names, behavior and unrelated code. |
| Compilation | Both parsers accept the rewritten file in strict mode and emit identical JavaScript for it. |
| Behavior | Existing tests pass or a before-and-after example demonstrates the behavior in question. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
