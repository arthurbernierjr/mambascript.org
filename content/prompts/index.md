---
title: Prompts for AI editors
section: prompts
description: Choose a MambaScript prompt for your editor, fill in the project details and check the result against its rubric.
---

# Prompts for AI editors

Choose a task below. Copy the packet into Claude Code, Cursor or another editor and replace each angle-bracket placeholder before sending it. For example, replace `<file.mamba>` with `src/greeter.mamba`. Use the rubric on the same page to check what comes back.

The six lines follow **RTTPOC** from [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/). **Role** and **Task** say who is helping and what to do. **Tone** and **Purpose** explain how to communicate and why the work matters. **Output** and **Constraints** specify what to return and which limits to respect.

Give your editor the [style guide](/docs/reference/style-guide/) and [language reference](/docs/reference/). The compiler repository also includes a [MambaScript skill](https://github.com/arthurbernierjr/mambascript/blob/release/skills/mambascript/SKILL.md) in `skills/mambascript`. For existing projects, install dependencies first and check the scripts in `package.json`. The API and static starters provide `npm run check`. A project created with `mamba init` includes Jest and uses the compiler directly for strict checks.

| Packet | Use it when |
|---|---|
| [Start a static site](./start-a-static-site/) | Build a MambaView page and check it at three screen widths. |
| [Start an API](./start-an-api/) | Build an Express 5 API and test it without an external database. |
| [Start a full-stack app](./start-a-full-stack-app/) | Connect a Kofu page to a server action and test both outcomes in the browser. |
| [Add a resource](./add-a-resource/) | Extend an existing Cookout-style API using a similar resource as a guide. |
| [Write the tests first](./write-the-tests-first/) | Begin with a failing Jest assertion and implement one behavior. |
| [Port JavaScript to MambaScript](./port-javascript-to-mambascript/) | Translate a file and compare what its callers observe. |
| [Explain the compiled output](./explain-the-compiled-output/) | Trace a short program through its generated JavaScript. |
| [Review for readability](./review-for-readability/) | Improve a file while preserving what it does. |

For a worked example you can try yourself, open [Why MambaScript](./why-mambascript/). Predict who qualifies for free shipping, then inspect the JavaScript behind the rule.
