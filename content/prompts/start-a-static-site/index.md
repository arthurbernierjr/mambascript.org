---
title: Start a static site
section: prompts
description: Replace the MambaView starter page and verify its layout, browser interaction and built assets.
---

# Start a static site

Give a short design brief. List reference images and local assets separately. Write “none” for either input you don’t have. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Build a small MambaView site in <parent directory>.
Task: Run `npx @codecomeup/create-mamba-app@2.0.4 --template static --yes <name>`. Enter the new directory. Replace the starter screen with <page content and interaction>. Use reference images from <reference paths or none> and local assets from <asset paths or none>.
Tone: Name the files you change and explain what visitors will notice.
Purpose: The built site works at 390, 834 and 1440 CSS pixels wide.
Output: Show the changed files and actual results of `npm run build`, `npm run check`, `npm test` and `npm run smoke`. Start the site with `npm start` and capture a screenshot at each width. At every width, even without references, check that text is readable, controls are unclipped and there is no horizontal overflow. Compare with any supplied references and report differences.
Constraints: Use the shared layout, MambaScript browser code, plain CSS and local assets. Keep the generated tooling. Update starter assertions in tdd/site.spec.mamba and tools/smoke.js to check the new content, interaction and assets. Avoid external network calls from the page.
```

## Rubric

| Check | Pass when |
|---|---|
| Build | The static output in `public/` contains the intended page and its assets. |
| Behavior | The browser interaction has a passing test and works on the served site. |
| Layout | Screenshots at all three widths show readable text, unclipped controls and no horizontal overflow, even without references. The report compares any supplied reference images. |
| Checks | The build, strict parser comparison, Jest suite and HTTP smoke test all pass. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
