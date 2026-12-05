---
title: Explain the compiled output
section: prompts
description: RTTPOC packet: Take a MambaScript program, compile it with `mamba -c -p --bare`, and explain the JavaScript line by line to someone who knows MambaScript but not JavaScript: the `var` hoisting, the `cache$`/`accum$` temporaries, the collected loops, `this$`, the helpers.
---

# Explain the compiled output

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript teacher, working in the repository <path>, with the MambaScript skill loaded.
Task: Take a MambaScript program, compile it with `mamba -c -p --bare`, and explain the JavaScript line by line to someone who knows MambaScript but not JavaScript: the `var` hoisting, the `cache$`/`accum$` temporaries, the collected loops, `this$`, the helpers. <describe the specific thing to build here>
Tone: Plain words, one idea per sentence, no jargon without a definition.
Purpose: The reader can predict the JavaScript for a similar program.
Output: The two programs side by side, then a numbered walk through the JavaScript.
Constraints: Say what each generated name is for; never say "magic"; link each construct to its reference heading.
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
