---
title: Add a resource
section: prompts
description: Extend an existing Cookout-style API with a model, routes, sample data and tests for access rules.
---

# Add a resource

Choose an existing resource with similar access rules. Use that resource as a guide to your project’s naming and file layout. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Extend the existing MambaScript API in <project path>.
Task: Add <resource name, fields and access rules>. Follow <existing resource> for the model, controller, router, seed data and Supertest spec. Register the resource where the project mounts its sibling routes.
Tone: Show a focused diff and explain any departure from the existing pattern.
Purpose: Users can list, read, create, update and delete records according to the stated rules.
Output: Give the route table, changed files, sample data, tests and real command results. Show how to run the new spec alone.
Constraints: Keep existing names, struct conventions and route ordering. Use fictional fixtures. Use Supertest to check list, read, create, update and delete. Deny a second account an unauthorized write, then read again to confirm no change. Run `npm test` and the project's existing compile check. In a generated API use `npm run check`. Leave unrelated files alone.
```

## Rubric

| Check | Pass when |
|---|---|
| Integration | The model, seed data and route registration follow the named sibling. |
| Coverage | The spec exercises all five operations and checks the returned data. |
| Access | A second account is denied an operation it lacks permission to perform. A fresh read confirms the record is unchanged. |
| Regression | The new spec and existing suite pass. The report identifies the compile checks actually run. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
