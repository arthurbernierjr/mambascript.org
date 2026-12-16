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
Output: Rank findings by impact. For each, give the line number, a quote, the reason it’s hard to follow and a focused rewrite. Show the patch and actual check results. Include failures and mark skipped checks as unverified.
Constraints: Keep public names and behavior intact. Leave unrelated code alone and add no features. Apply the patch only in a temporary copy of the project. Run both commands there on the edited file and compare the emitted JavaScript.
npx mamba --strict --parser fast -p <file.mamba>
npx mamba --strict --parser peg -p <file.mamba>
Parser agreement alone cannot verify behavior. Run all available project tests and require them to pass. If they leave the named behavior uncovered, also compare the original and edited copies with the same input. For list order, give the original and edited versions separate copies of ['B', 'A', 'C', 'B', 'A']. Compare each result with the original sequence. Both must contain exactly five items with the same value at every position. Reversing, sorting or dropping duplicates must fail this check. A matching example cannot excuse a failing test.
```

## Rubric

| Check | Pass when |
|---|---|
| Evidence | Each finding identifies a real line and explains why the rewrite helps. |
| Scope | The patch preserves public names, behavior and unrelated code. |
| Compilation | Both parsers accept the rewritten file in strict mode and emit identical JavaScript for it. |
| Behavior | All available tests pass. For behavior without test coverage, a before-and-after check with the same input also matches. Neither matching JavaScript nor a passing example excuses a failing test. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
