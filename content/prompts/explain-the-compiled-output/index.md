---
title: Explain the compiled output
section: prompts
description: Trace a MambaScript file through the compiler and predict how a small edit will change its JavaScript.
---

# Explain the compiled output

Choose a short file in a project with MambaScript installed. A loop with a filter is a good first example. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Teach me how MambaScript becomes JavaScript. I can read MambaScript and I am learning JavaScript.
Task: In <project path>, run `npx mamba -c -p --bare <file.mamba>`. Pair each part of the source with the JavaScript it produced.
Tone: Define each unfamiliar term when you first use it.
Purpose: I want to predict what the compiler will emit for a similar program.
Output: Show the command and actual output. Number the steps through the generated code. Explain declarations, temporary names, loops and helpers where they appear. Link the relevant reference entries.
Constraints: Leave the project unchanged. If compilation fails, show the diagnostic and explain how to read it. Otherwise end with one small source edit, a prediction question and a separate answer.
```

## Rubric

| Check | Pass when |
|---|---|
| Faithful output | The command names my file and the JavaScript matches the compiler output. |
| Trace | I can point to the source expression behind each generated step. |
| Names | Each generated temporary or helper has a stated purpose in this file. |
| Prediction | The answer explains which part of the output would change and why. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
