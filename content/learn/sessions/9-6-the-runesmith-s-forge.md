---
title: The Runesmith's Forge
subtitle: Strict MambaScript Boundaries and a Design Doc
hook: "The guild hall works and has tests. Today you strengthen its boundaries with structs, annotations and runtime validation, one boundary at a time. Strict compilation and the Unit 7 suite keep you honest; the design document records the choices your capstone will inherit."
read: 60
artifact: "A reviewed strict-boundaries branch in hall-api, with unchanged route behavior, runtime boundary tests, and ADR-2 in the capstone design document"
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/hard-parts/error-handling-design/
  - /docs/basics/modules/
say:
  - "Freeze the behavior first: the tests from Unit 7 are the baseline."
  - "Annotate one boundary at a time, then prove the route still answers the same way."
  - "A strict build checks known claims; a runtime guard checks the incoming value."
---

## The hook

The hall's `app.mamba` is the server you built in Unit 4 and tested in Unit 7. It knows what a message looks like, what a holding is, and that an authenticated request needs a user id. Some of those facts live in functions, some in the Mongoose schemas, and some only in your memory. Today you move the last group into explicit contracts and checks. The language stays MambaScript 2.0. You strengthen the existing program instead of translating it into a second source language.

The rule for the whole session is that observable behavior does not change by accident. The Unit 7 suite is green before the branch and green after it, against the same routes and the same disposable test database. If the audit discovers a genuine defect, give that fix its own test and commit. A change from a 401 to a 500 is not harmless because the compiler now likes the file. The forge turns the same metal into a stronger shape; it does not quietly forge a different sword.

By the end you have a reviewed branch, a list of boundaries and their guards, a repeatable strict build, and a second architecture decision record in the capstone's `docs/system-design.md`. The capstone will also use MambaScript. What it inherits is the boundary discipline: external values are proposals, internal shapes are deliberate, and tests describe the difference.

> *The smith does not test the new blade on a stranger. He tests it on the cut he already knows.*

## The idea

A strengthening pass has three stages. Baseline: freeze the working behavior and list the public contracts, including the unread count from [5.2](/learn/5-2-advanced-incantations/), status codes, and response bodies. Strengthen: annotate and validate one boundary at a time, running the relevant tests after each slice. Explain: connect the result to the system design document so the next developer knows why a parser exists and which uncertainty it contains.

The compiler's findings are evidence, not obstacles. An incompatible assignment might mean the caller is wrong, the claimed type is wrong, or a legitimate absent state has not been represented. Investigate before changing the annotation. At the same time, silence is not a complete audit. As [9.1](/learn/9-1-ancient-runes/) established, unannotated library values may remain `Any`. Strict mode makes reported errors fatal; it does not invent Express request declarations or validate JSON for you.

What you should be able to draw on a napkin: tests green on the starting commit; a branch; an inventory of external values; one small parser; tests for accepted and rejected inputs; typed internal functions; a strict build; the same request journey green again; a decision record. The arrows between those steps are evidence. If you cannot point to the input that a guard rejects, the guard is probably only a reassuring name.

### Keep the module contract stable

The hall is a CommonJS application. Its MambaScript `grab` statements compile to `require`, its exported app is imported by Jest, and its server entry point is the place that listens. Keep that distinction. Tests import the app without opening a port; `server.mamba` loads configuration, connects to the database, and starts the process. Importing a module should not unexpectedly claim the same port as another test worker.

There is no need to move every file or create a TypeScript configuration. Keep the existing structure unless a concrete problem requires a move. If you do move a file, make a separate commit and run the suite before adding annotations. The reader should be able to distinguish path changes from behavior changes. An annotation pass is already a lot to review; a simultaneous directory redesign makes the evidence harder to follow.

For local execution with the hall’s `.env` file, use `node --require mambascript/register --env-file=.env server.mamba`. For `npx mamba --strict server.mamba`, supply the same configuration through the process environment first. The explicit compile loop is `npx mamba --strict --cjs -c -o dist app.mamba server.mamba`. Include other source directories in your real build command, preserving their relative layout, or keep the established MambaScript loader for execution. Compiling only the two entry points does not magically copy models, templates, environment files, or dependencies. A build artifact is complete only when it contains every file the chosen runtime needs.

For a compile-only check without writing output, `npx mamba --strict -c -p app.mamba > /dev/null` checks the file and discards emitted JavaScript. There is no separate `--check` flag. The compiler checks each file you give it; the test suite is still what exercises imports and application behavior. Keep both commands visible in the README rather than hiding one behind the word build.

### Name application shapes, not library internals

Start with values your application owns: a proposed message, an inventory amount, an authenticated subject, a response row. Mongoose documents have methods and metadata that a plain response does not need. Express requests contain transport state that a business function should not need. Make a small plain object at the boundary and pass that inward. This reduces both the amount of type information you need and the number of ways a test can accidentally depend on a framework detail.

A `struct` is a compile-time description. A Mongoose schema is a runtime database contract. They can describe related fields, but they are not substitutes. A struct does not run a validator on a hydrated document. A Mongoose schema does not decide whether the current user may update the document. An ownership filter still belongs in the query even when both schemas are perfectly written.

```mamba
struct MessageInput
  recipient :: String
  body :: String

struct HoldingInput
  item :: String
  qty :: Int

struct AuthenticatedSubject
  userId :: String

struct MessageRow
  id :: String
  sender :: String
  recipient :: String
  body :: String
  read :: Boolean

messageLabel = (row :: MessageRow) :: String ->
  status = if row.read then 'read' otherwise 'unread'
  "#{row.sender}: #{status}"
```

Use string ids in these plain shapes because that is the public contract being shown. The database can use ObjectIds internally. Convert deliberately when constructing a response. Do not pass an arbitrary object to `String` and call the result validation; an object with a custom coercion method can produce text without being an accepted id. Check the input type and grammar first, then perform the database-specific conversion at the persistence boundary.

### Guards before claims

An incoming body is uncertain. Check that it is an object and not an array. For a text field, check the primitive type before trimming. For a quantity, check finiteness, integer status, and the domain bounds. If a function accepts only positive quantities, neither `0` nor `-1` is acceptable just because both are integers. If it accepts only a short message, a megabyte of valid text is still outside the contract.

Return a newly constructed object containing accepted fields. The old shortcut, spreading the request body into a database write, allows the client to choose fields you did not review. A fresh object is an allowlist that remains stable when the database model grows. An extra `owner`, `role`, or `readAt` field cannot become writable simply because it was added to a schema for another route.

Choose a failure convention. The helpers below return `nothing` for a malformed proposed object, leaving the route to choose its existing 400 response. Authentication helpers throw a small HTTP error because the middleware needs to stop the request. Those conventions are different on purpose and documented where the functions are used. A helper that unpredictably alternates between throwing, returning an empty string, and returning the original input makes every caller fragile.

### The authenticated request is still a boundary

`requireUser` verifies the bearer token with the configured signing algorithm and audience. It must then inspect the decoded payload. A successful signature check does not mean every field your application wants is present or of the right type. Reject a plain string payload, an absent subject, an empty subject, and a subject that does not follow the id contract. Only then attach the accepted id to the request.

MambaScript does not need TypeScript declaration merging to put a property on an Express request. It also does not gain a proof that every later route is mounted behind the middleware. Use a `currentUser(req)` helper that rejects missing or invalid ids, and keep integration tests for both authenticated and anonymous requests. The helper is a defensive runtime check, not permission to forget the route middleware.

A user id from the body is never the current user. An ownership filter takes the accepted token subject and the target resource id. The resource id may come from the URL; the owner comes from authentication. Reversing those sources turns a perfectly typed object into an authorization defect. Types describe values. They do not determine which person is allowed to choose those values.

### Errors have a public boundary too

Anything can be thrown in JavaScript, including a string, `nothing`, or an object that has no `message`. A boundary around a third-party operation should translate known failures into your public error contract and keep unexpected details in an appropriately protected server log. The client should receive a stable message, not a stack trace or a provider response containing credentials.

Express error middleware has four parameters, even when a parameter is unused. Mount it after the routes and the ordinary 404 handler. Preserve `next(err)` behavior when headers have already been sent; attempting a second JSON response then can hide the first failure behind another exception. The [Express error guide](https://expressjs.com/en/guide/error-handling.html) describes the transport rules. Your tests establish which status and body your application exposes for each known failure.

### Record the tradeoff instead of inventing completeness

ADR-2 will say that the hall and capstone use MambaScript source, explicit runtime validators at external boundaries, optional internal annotations, and the Unit 7 tests as regression evidence. It will also say what that combination does not prove: every possible input, an external provider's availability, or authorization rules nobody tested. A useful decision record names those limits and a revisit condition.

The alternatives are real. You could leave the program unannotated and rely entirely on tests. You could introduce an external schema-validation package. You could move parts to a different source language. The choice here favors continuity with the working MambaScript application and small boundary functions you can read. Revisit when duplicated schemas drift, a larger team needs generated contracts, or the supported type checks no longer meet a concrete requirement. A preference becomes engineering when it has a condition under which you would change it.

## The demonstration

Work in the existing `hall-api` project. Stop any manually started hall process so the test harness owns its connections. Confirm the test database is disposable using the guard you wrote in Unit 7. A suffix check is one layer; also inspect the connection's host and database name before a destructive setup step. Never point the suite at the database used by actual users.

```bash
git status
npm test
git switch -c strict-boundaries
npx mamba --strict -c -p app.mamba > /dev/null
```

Write the starting commit id and test counts in your working notes. Counts are observed evidence, not a fixed number the page promises for every learner's project. If your suite already fails, fix or explicitly isolate that failure before this pass. A green result after deleting failing assertions does not establish that behavior survived.

Add `boundaries.mamba`. The helpers illustrate message and holding validation. Treat the sample 2,000-character message and 99-item limits as examples. Match the application’s established fields and bounds, and add a separate test if you intentionally change that policy. Do not silently make a message shorter because the example used a convenient number.

```mamba
struct MessageInput
  recipient :: String
  body :: String

struct HoldingInput
  item :: String
  qty :: Int

isRecord = (value) -> value exists and typeof value is 'object' and not Array.isArray value

isId = (value) -> typeof value is 'string' and /^[a-f0-9]{24}$/i.test value

readText = (record, key, limit) ->
  return nothing unless isRecord record
  value = record[key]
  return nothing unless typeof value is 'string'
  text = value.trim()
  return nothing unless (text.length > 0 and text.length <= limit)
  text

parseMessage = (value) :: MessageInput? ->
  return nothing unless (isRecord(value) and isId value.recipient)
  text = readText value, 'body', 2000
  return nothing unless text exists
  recipient: value.recipient
  body: text

parseHolding = (value) :: HoldingInput? ->
  return nothing unless (isRecord(value) and isId value.item)
  quantity = value.qty
  return nothing unless (typeof quantity is 'number' and Number.isSafeInteger quantity)
  return nothing unless (quantity >= 1 and quantity <= 99)
  item: value.item
  qty: quantity

share {isRecord, isId, readText, parseMessage, parseHolding}
```

The id grammar is an application decision for this Mongo-backed hall. It is not a universal id format. A UUID-based capstone would use its own validator. The quantity guard uses `Number.isSafeInteger`, because a large floating-point value may be integral while exceeding the precision at which JavaScript numbers represent all neighboring integers. The upper domain bound makes the intended inventory range clearer still.

Now test the boundary without a server or database. Put these assertions in the Unit 7 Jest suite, for example `tests/boundaries.test.mamba`. The transform remains `mambascript/jest`. The guards are plain functions, so these tests should be fast and independent of a network connection.

```mamba
grab {parseMessage, parseHolding} from '../boundaries'
describe 'accepted hall inputs', ->
  it 'builds a message from an allowlist', ->
    value = parseMessage {recipient: '111111111111111111111111', body: ' Hello ', owner: 'forged'}
    expect(value).toEqual {recipient: '111111111111111111111111', body: 'Hello'}
  it 'rejects malformed messages and quantities', ->
    forEvery value in [nothing, [], {}, {recipient: 'bad', body: 'Hello'}, {recipient: '111111111111111111111111', body: ''}]
      expect(parseMessage value).toBe nothing
    forEvery quantity in [0, -1, 1.5, 100, '2', NaN, Infinity]
      expect(parseHolding {item: '222222222222222222222222', qty: quantity}).toBe nothing
    expect(parseHolding {item: '222222222222222222222222', qty: 2}).toEqual {item: '222222222222222222222222', qty: 2}
```

Save the runtime authentication helper in `http-errors.mamba`. This blueprint explicitly assigns `@message` and `@name`: the prototype-based inheritance emitted here does not guarantee that calling the native Error constructor initializes the subclass instance. Test the error's message and status, not just that something was thrown. The code below is standalone enough to compile, but its role is specific: call `currentUser` only after the token-verifying middleware, and retain the middleware itself. It protects against a missing attachment and gives the rest of the application a plain accepted subject.

```mamba
blueprint HttpError inheritsFrom Error
  constructor: (status, message) ->
    super message
    @message = message
    @name = 'HttpError'
    @status = status

currentUser = (req) :: String ->
  id = req.userId
  unless (typeof id is 'string' and /^[a-f0-9]{24}$/i.test id)
    panic make HttpError 401, 'missing or invalid identity'
  id

publicError = (error, req, res, next) ->
  return next error if res.headersSent
  status = if error areYouA HttpError then error.status otherwise 500
  message = if status is 500 then 'internal error' otherwise error.message
  res.status(status).json {error: message}

share {HttpError, currentUser, publicError}
```

Connect the parser to one route before changing any others. Preserve the route's existing status codes and response projection. The shape below illustrates the message boundary; `User`, `Message` and `requireUser` are the established model and middleware, supplied when mounting the route. The ownership field comes from `currentUser`, not from the body returned by the parser.

```mamba
grab {parseMessage} from './boundaries'
grab {currentUser} from './http-errors'
mountMessageRoute = (app, User, Message, requireUser) ->
  app.post '/api/messages', requireUser, (req, res, next) ->
    input = parseMessage req.body
    return res.status(400).json {error: 'recipient and body are required'} unless input exists
    attempt
      sender = currentUser req
      if input.recipient.toLowerCase() is sender.toLowerCase()
        return res.status(400).json {error: 'choose another account'}
      recipient = waitForIt User.findById(input.recipient).select 'name'
      return res.status(404).json {error: 'no such account'} unless recipient
      message = waitForIt Message.create {sender, recipient: recipient._id, body: input.body}
      res.status(201).json message
    onFail error
      next error
  # Mounting changes the router; callers do not need an Express application result.
  return

share {mountMessageRoute}
```

Do not mount that example beside an existing route with the same method and path. Apply its boundary pattern inside your existing handler, matching the established response fields. Then run the message integration tests. Send a valid message, reject a blank body, reject a malformed recipient, check the 404 for a nonexistent account and the 400 for a self-addressed message, and confirm that an extra sender field cannot impersonate another account. The pure parser tests establish shape; these request tests establish that the handler actually uses the parser.

Repeat the process for holdings and authentication. Keep each slice small: a helper, its tests, one handler, the request evidence. Mongoose runtime validation stays in place. The unique index on `{owner, item}` stays in place. A compiler annotation cannot replace the index that prevents two racing requests from inserting duplicate holdings.

The runnable checkpoint models the same allowlist and quantity boundaries without importing application files. It makes no database call and verifies no token signature. Those remain integration checks in your project. The model asserts what it claims and prints its success line only after the assertions finish.

```mamba run=checkpoint-9-6
struct HoldingInput
  item :: String
  qty :: Int

parseHolding = (value) :: HoldingInput? ->
  return nothing unless (value exists and typeof value is 'object' and not Array.isArray value)
  return nothing unless (typeof value.item is 'string' and /^[a-f0-9]{24}$/i.test value.item)
  return nothing unless (typeof value.qty is 'number' and Number.isSafeInteger value.qty)
  return nothing unless (value.qty >= 1 and value.qty <= 99)
  item: value.item
  qty: value.qty

check = (condition :: Boolean, message :: String) -> panic message unless condition
item = '222222222222222222222222'
valid = parseHolding {item, qty: 2, owner: 'forged'}
check valid.qty is 2, 'accepted quantity retained'
check not Object.prototype.hasOwnProperty.call(valid, 'owner'), 'caller cannot choose owner'
forEvery qty in [0, -1, 1.5, 100, '2', NaN, Infinity]
  check parseHolding({item, qty}) is nothing, 'invalid quantity rejected'

forEvery value in [nothing, [], {}, {item: 'wrong', qty: 2}]
  check parseHolding(value) is nothing, 'invalid shape rejected'

original = {item, qty: 3}
copy = parseHolding original
copy.qty = 4
check original.qty is 3, 'fresh boundary object'
present 'ok: checkpoint-9-6'
```

## Where it breaks

### A broad refactor hides the defect

One commit moves files, reformats handlers, adds annotations, and changes a status code. The review cannot locate the behavior change in hundreds of lines, and the failing test points at a route whose implementation has become unfamiliar. The cause is mixing independent changes. Split them. If a move is necessary, make it separately. Then take one boundary per commit and run the focused tests after each.

Watch early responses while restructuring handlers. A response sent inside a branch must stop that handler's work. If validation answers 400 and the code continues to `Message.create`, the database can still receive the malformed proposal. A useful test checks both the response and the absence of a write. Reading only the first status line would miss the second half of the defect.

### Any becomes an excuse to stop looking

The pass is called finished because strict compilation is quiet, but every difficult value remains uncertain and the route still forwards the whole body. The symptom is a clean compiler result beside a malformed-input crash. The fix is not to ban one spelling. Identify where uncertainty enters and what runtime evidence resolves it. Write a comment naming the boundary and test the rejected input.

Avoid false promises in the other direction too. A helper returning `String` from an uncertain library value may still accept something unintended unless it checks first. Converting with `String(value)` is not equivalent to accepting only strings. Normalizing text after validation is useful; coercing arbitrary objects into text before validation changes the contract.

### The design and the code disagree

The design document shows a queue between the API and the mailer, but the code calls the mailer directly in the request. Or it says all writes use owner filters while one delete route still uses only an id. Trace one real request through the document and then the code, naming every hop. Where they disagree, update the implementation or the document deliberately and record the reason.

A design that matches the branch is a tool. One that describes a future architecture without labeling it is fiction you may trust during an incident. Keep planned components in a separate paragraph with a trigger for introducing them. The same rule applies to type coverage: say which boundaries were checked, rather than describing the whole program as safe because a few functions gained annotations.

## Your turn

1. Run the existing Unit 7 suite on the starting branch. Record the commit and observed counts. Create `strict-boundaries` and inventory request bodies, URL parameters, decoded token payloads, database results, configuration values, and provider responses. Mark each current guard and one missing case.
2. Add plain structs for the shapes your application owns. Keep database schemas and their validators unchanged. Explain in a comment why a plain response row differs from a hydrated document. Compile each changed file strictly with both `--parser fast` and `--parser peg`.
3. Write the message and holding parsers with explicit accepted fields. Add tests for nulls, arrays, primitives, missing fields, extra fields, empty text, oversized text, fractions, and out-of-range quantities. Use the project's actual domain bounds and document them.
4. Integrate one parser into one handler. Run the focused request tests and the full suite. Preserve authentication, ownership filters, unique indexes, status codes, and response projections. If you discover a genuine behavior defect, give it a separate failing test and commit before continuing.
5. Review token verification and `currentUser`. Test an absent subject and a wrong-shaped subject as well as an invalid signature. A helper that accepts `req.userId` does not test token verification; keep those cases at the middleware boundary where they belong.
6. Make the source and compiled execution paths explicit in the README. If you compile a distributable artifact, run it from a temporary directory containing the artifact and declared runtime dependencies, so accidental reads from the source tree cannot hide missing files. Run the same request journey against it.
7. Write ADR-2 and update the design document's version and change log. Have another reader trace one request using only the document and the test names. Resolve any disagreement before merging the branch.

The exercise is complete when the evidence connects. A parser file with no caller is not an application boundary. A test importing a different helper from the one the route uses proves the wrong thing. A build command that omits a new source directory is not a strict build of that application. Review the connections, not just the individual green checkmarks.

## The quest

Deliver the strengthened hall and ADR-2 in the capstone design document. The hall includes its boundary inventory, focused malformed-input tests, request tests that prove the handlers use those guards, and the build and start commands that worked. The design record has five parts: context, alternatives, decision, consequences, and revisit condition. Use your own application's names rather than copying the example's nouns into a document that describes something else.

Keep the starting and ending test output, exact compiler commands, and the commit list of small slices. For each external value that remains uncertain, write why and what contains the uncertainty. A short honest list is more useful than a claim of complete safety. Include one deliberate breakage: remove an allowlist or quantity check temporarily, show the test that catches it, and restore the guard.

Walk the public route once as an anonymous user and once as a different authenticated user. The anonymous request should fail authentication; the other user should not gain access to someone else's resource. Those are different boundaries and deserve different evidence. Record the response status and the database observation, without putting tokens, connection strings, passwords, or real user data into the notes you publish.

The capstone inherits MambaScript source and this review discipline in Unit 10. It does not inherit a claim that a prototype has already passed a production security assessment. Payments, AI output, rate limits, and deployment introduce new boundaries. Each new boundary gets the same questions: who controls this value, which guard runs, which operation trusts it, and which test would notice if the guard disappeared?

## Side quests

Read [types in depth](/docs/hard-parts/types-in-depth/) for supported annotation behavior and [error-handling design](/docs/hard-parts/error-handling-design/) for translating failures at boundaries. Revisit [modules](/docs/basics/modules/) when deciding whether tests load source or compiled output. For framework behavior, use the [Express error-handling guide](https://expressjs.com/en/guide/error-handling.html) and [Mongoose validation guide](https://mongoosejs.com/docs/validation.html), then keep the application-specific policy in your own tests.

A useful optional exercise is to compare one runtime validator with a schema-library version on a separate branch. Give both the same accepted and rejected inputs. Compare error messages, maintenance cost, dependency weight, and the ease of sharing a contract with the client. Do not merge the package merely because it has more options; merge it if it solves a problem you can name and demonstrate.

## Before next session

Unit 10 begins with [Barrier Magic](/learn/10-1-barrier-magic/). You will scaffold the capstone from the hall's proven authentication pattern, then add validation, headers, rate limits, and configuration checks. The capstone remains MambaScript on Node with a MambaScript Kofu client. Read the updated `requireUser` and one parser once more, because those are the shapes the next session reuses.

Stop the hall process if it is running. Leave the working tree clean, the tests green, and the design document describing the code that actually exists. You arrive with a guarded server, a repeatable check, and a decision record that names both the benefits and limits of the choice. That is a stronger artifact than an annotation count, because another person can follow its evidence without borrowing your memory.
