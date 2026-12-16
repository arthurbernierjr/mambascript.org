---
title: Start an API
section: prompts
description: Generate an Express 5 API with a resource, access rules and tests against the in-memory store.
---

# Start an API

Use a fresh directory name. Choose a plural noun such as `books` for the resource and describe the fields and access rules. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Build an Express 5 API in MambaScript in <parent directory>.
Task: Run `npx @codecomeup/create-mamba-app@2.0.4 --template api --resources <plural> --yes <name>`. Enter the new directory. Adapt the generated resource to <fields, validation and access rules>.
Tone: Show the route table first. Explain which requests need a signed-in user.
Purpose: I can run the API locally with `npm start` and exercise it without a database.
Output: Show changed files, example requests with expected status codes, and the actual output of `npm run check`, `npm test`, `npm run test:peg`, `npm run test:strict` and `npm run smoke`.
Constraints: Leave MONGO_URI unset for these checks. Keep the generated JWT setup and router factory. Type public model and service signatures. Use Supertest to cover list, read, create, update and delete, including invalid input and an unauthorized write. Keep secret values out of the report.
```

## Rubric

| Check | Pass when |
|---|---|
| Routes | Every example matches the documented method, path, access rule and response. |
| Validation | Tests show the result of both valid and invalid requests. |
| Access | A denied write leaves the data unchanged. |
| Verification | The report shows passing output from `npm run check`, `npm test`, `npm run test:peg`, `npm run test:strict` and `npm run smoke`. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
