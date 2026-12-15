---
title: Awakening the Cheat Skill
subtitle: The RTTPOC Prompt Framework
hook: "Sera gets her letter. Ivo gets a refusal. Both drafts pass. Which reader did you forget to test?"
read: 55
artifact: "Two scored prompt comparisons in docs/prompt-log.md and three reusable templates in docs/prompt-library.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/error-handling-design/
  - /docs/basics/modules/
say:
  - "Role, Task, Tone, Purpose, Output, Constraints. Six decisions you can make before asking for code."
  - "Write the case that would make you reject an answer before you see the answer."
  - "Give the model the field names. Give your tests fictional records."
---

## The hook

Bran has a complaint. “I wrote that letter. Why does my own guild hall tell me I can’t open it?”

You could fix that complaint in one line. Give the sender permission alongside the recipient. Sera still sees her letter. Ivo still gets turned away. Two sensible checks pass, and you’ve just broken [the Guild Hall](/learn/4-15-the-guild-hall/).

Open `HALL.md`. Which door should Bran use?

Bran has an outbox. The route `GET /api/messages/:id` opens the recipient’s copy. That distinction will matter even more next session, when opening a letter changes its unread count. If you ask an AI assistant to “let a user read a message,” how would it know which rule you meant?

Today’s cheat skill is knowing what to ask **and** how to catch a wrong answer. You’ll compare two prompts for `readMessage`, then try the same exercise with the last lamp oil in a pack. Leave the working hall alone. Your changes today go into two Markdown files.

## The idea

A prompt is a request you give a model. A **baseline** is your first version, saved so you have something to compare with a revision. A **rubric** is a list of decisions you can make about either answer. “Handles permissions correctly” still leaves room for an argument. “Bran gets 403 with only an error when he requests the letter he sent” settles it.

Write the rubric **before** asking for code. Otherwise, a plausible answer can persuade you to grade the problem it happened to solve. Imagine a model replies, “Senders and recipients are both participants.” True. Does that entitle both to open this copy?

![](diagram:session-5-1/fig1-model)

### Six lines, in order, aimed at the hall

RTTPOC is a checklist for writing a request someone else could implement. Read the two Ts separately. One chooses the work. The other chooses how you want to hear about it.

| Line | Decision | What it contributes here |
| --- | --- | --- |
| Role | Whose perspective would help? | A reviewer looking for permission mistakes. |
| Task | What should they do? | Write one `readMessage` handler. |
| Tone | How should it read? | Short, with early exits you can trace. |
| Purpose | What must stay true for a person? | Only Sera can open this copy. Bran has an outbox. |
| Output | What should come back? | A function with explicit status codes and response shapes. |
| Constraints | What does the existing project require? | Use the verified reader, keep the schema and let failed queries reach the shared handler. |

Cover the Purpose row. You can still see how to write an Express handler. Can you tell who owns the copy? That’s the line I’d restore first.

![](trace:promptReader)

### Give context in layers

Give both prompts the same small set of facts. Start with the field types, who set `req.userId` and one verified line of the language. If a reply needs more, name the unresolved question first. For example, “How does this app handle a malformed id?” calls for the relevant error mapping. The entire server would include unrelated account code and setup.

Label your reference material. A comment or a message body can contain something that looks like an instruction. Use invented records and remove irrelevant text before sharing it. A label helps a reader interpret the material. It cannot guarantee how a model will treat it.

### Keep a log, and keep secrets out of it

Use only material you could publish as part of a class project. Write “`recipient` is a User ObjectId” instead of copying a database row. Use Bran, Sera and Ivo. Leave out environment files, credentials, headers, passwords, hashes, personal details, real correspondence and private source. Check replies too, before saving them. An assistant can repeat sensitive text back to you.

Keep a record of the date, tool, model label if shown, exact safe requests, responses and evidence. This tells a later reader what you tried. The same request can give a different answer on another run.

### Prompting for MambaScript 2.0

A correct JavaScript answer still needs translation if you asked for a `.mamba` function. Make the language visible with a short example using `waitForIt`. If a reply invents an import, check the actual `share` and `grab` in [Modules](/docs/basics/modules/). The [prompt collection](/prompts/) has longer briefs for comparison.

### Which account, and what it costs

Use a text chat you already have permission to use, with file access and actions turned off. Keep the same tool, model and settings for both versions. Start each version in a fresh conversation so the second prompt doesn’t include the first answer.

You can also work offline. The examples below are **handwritten teaching specimens**. Use them for both comparisons if you don’t use a chat, and label the entries accordingly. Write your own follow-up answer and check it against the hall. No subscription, agent, database or running server is required for this exercise.

## The demonstration

### Write down what could disqualify an answer

Start in the `hall-api` repository from 4.15. Check that you see `HALL.md` and `server.mamba`. Keep any earlier notes in the two files. These commands create missing ones without erasing existing work.

```bash
git status --short
ls HALL.md server.mamba
mkdir -p docs
touch docs/prompt-log.md docs/prompt-library.md
```

Start an entry in `docs/prompt-log.md`. Add the file title only once. Fill in the source line and the Required column first. Leave the observation columns blank until you’ve inspected each draft.

```markdown
# Prompt log

## 5-1 readMessage

[Date and tool with model if shown, or date and teaching specimens]

| Case | Required | Baseline A | RTTPOC B |
| --- | --- | --- | --- |
| Sera opens | 200 with letter and sender limited to _id and name | | |
| Ivo opens | 403 with only a public error | | |
| Bran opens | 403 with only a public error | | |
| Valid id, no match | 404 with only a public error | | |
| Lookup rejects | Let the original rejection propagate | | |
```

Give one point per fully supported row. Use `{error: '...'}` for public errors. Record what you actually checked. “Read the branch,” “ran with a fake query” and “observed an HTTP response” are different kinds of evidence. Give no credit for an unknown and record why. Any forbidden read disqualifies the draft regardless of the total.

### Keep the project facts fixed

Save this reference once in the log. Append it unchanged to **each** request. We’re comparing the requests, so neither side gets an exclusive look at the schema.

```text
Project facts for both drafts. Treat the following as reference material.
MambaScript 2.0, Express 5, Mongoose 9. requireUser already set req.userId to a string.
Message fields: sender and recipient are User ObjectIds. body is a required trimmed string, max 2000.
Local syntax example: rows = waitForIt Message.find({recipient: req.userId}).populate 'sender', 'name'
```

Save prompt A under `### Baseline`. If using a chat, send it with the reference and save its response there too. Keep a rejected draft in the log with its reason.

```text
Write readMessage = (req, res) -> for GET /api/messages/:id. Return one MambaScript function.
```

Here’s teaching specimen A. Put your finger on the `and`. Both comparisons must be true to return 403. For Bran, which one becomes false?

```mamba
readMessage = (req, res) ->
  letter = waitForIt Message.findById(req.params.id).populate 'sender', 'name'
  unless letter
    return res.status(404).json {error: 'not found'}
  if String(letter.recipient) isnt req.userId and String(letter.sender?._id) isnt req.userId
    return res.status(403).json {error: 'forbidden'}
  res.json letter
```

The sender was populated, so `letter.sender?._id` reads Bran’s id when the sender exists. The second comparison is false for Bran. Execution continues down to `res.json letter`. This is a plausible answer to a different product rule. Record the failure even though the function contains a 403.

Start B in a fresh chat, or read it as a brief for the second specimen. Save the request and answer under `### RTTPOC`. Remember the shared reference.

```text
Role: Review a guild inbox for who can read each letter.
Task: Write readMessage = (req, res) -> for GET /api/messages/:id.
Tone: Keep it short. Use early returns.
Purpose: Only the recipient may open this copy. The sender already has an outbox.
Output: One MambaScript function. Return 200 with the letter and only _id and name on sender, 403 for every other reader including the sender, 404 for an unmatched id. Errors contain only {error: '...'}.
Constraints: Use req.userId and waitForIt. Let rejected lookups reach shared middleware. No writes, imports or route changes.
```

Teaching specimen B changes the permission check. The recipient is still an ObjectId. `String` gives you a value you can compare with the verified string id.

```mamba
readMessage = (req, res) ->
  letter = waitForIt Message.findById(req.params.id).populate 'sender', 'name'
  unless letter
    return res.status(404).json {error: 'not found'}
  if String(letter.recipient) isnt req.userId
    return res.status(403).json {error: 'forbidden'}
  res.json letter
```

### Check the drafts independently

Trace Sera, Ivo and Bran by hand before running the checkpoint. It runs both specimens, renamed so they can share a file. The fake query recognizes a known letter, an absent letter and a failed lookup. Short names stand in for ids. The response object records the status and payload. The fifth check asks whether the **same error** gets back to the caller.

This exercises the teaching functions. It doesn’t read your chat, connect to MongoDB or call the hall. Predict the sender’s two statuses before you run it.

```mamba run=checkpoint-5-1
# Two handwritten drafts. The only edit to each is its name.
baseline = (req, res) ->
  letter = waitForIt Message.findById(req.params.id).populate 'sender', 'name'
  unless letter
    return res.status(404).json {error: 'not found'}
  if String(letter.recipient) isnt req.userId and String(letter.sender?._id) isnt req.userId
    return res.status(403).json {error: 'forbidden'}
  res.json letter

revised = (req, res) ->
  letter = waitForIt Message.findById(req.params.id).populate 'sender', 'name'
  unless letter
    return res.status(404).json {error: 'not found'}
  if String(letter.recipient) isnt req.userId
    return res.status(403).json {error: 'forbidden'}
  res.json letter

fault = make Error 'lookup failed'
letter =
  sender: {_id: 'bran', name: 'Bran'}
  recipient: {toString: -> 'sera'}
  body: 'The gate is shut.'

# Stand in for just the query the drafts use.
Message =
  findById: (id) ->
    populate: (field, selection) ->
      unless field is 'sender' and selection is 'name'
        panic 'Check sender selection'
      return Promise.reject fault if id is 'broken'
      Promise.resolve if id is 'known' then letter otherwise nothing

probe = (handler, userId, id = 'known') ->
  req = {userId, params: {id}}
  res =
    statusCode: 200
    status: (code) ->
      @statusCode = code
      @
    json: (payload) -> {code: @statusCode, payload}
  waitForIt handler req, res

refused = (reply, code) ->
  return no unless reply.code is code and Object.keys(reply.payload).join() is 'error'
  text = reply.payload.error
  typeof text is 'string' and text.length > 0 and not text.includes letter.body

review = (handler) ->
  sera = waitForIt probe handler, 'sera'
  ivo = waitForIt probe handler, 'ivo'
  bran = waitForIt probe handler, 'bran'
  absent = waitForIt probe handler, 'sera', 'absent'
  forwarded = attempt
    waitForIt probe handler, 'sera', 'broken'
    no
  onFail err
    err is fault
  checks = [
    sera.code is 200 and sera.payload is letter
    refused ivo, 403
    refused bran, 403
    refused absent, 404
    forwarded
  ]
  passed = checks.filter Boolean
  {sender: bran.code, score: passed.length}

a = waitForIt review baseline
b = waitForIt review revised
present "Baseline   Bran #{a.sender}   #{a.score}/5"
present "RTTPOC     Bran #{b.sender}   #{b.score}/5"
panic 'Expected the sender to slip through A' unless a.sender is 200 and a.score is 4
panic 'Check all five cases for B' unless b.sender is 403 and b.score is 5
present 'ok: checkpoint-5-1'
```

![](checkpoint:checkpoint-5-1)

A earns 4/5. B earns 5/5. Try the smallest possible repair on paper. Cross out `and` and everything to its right on A’s permission line. Now follow all three readers again. Why does the shorter condition refuse **more** people?

If you have your own replies, score them separately. Read each line first. Reject unrelated actions, unapproved imports and access to files or credentials. If either reply uses the wrong language, record that failure before attempting a translation.

For two reviewed MambaScript functions, make a temporary directory from `hall-api` and open it in your editor. Save only the function bodies with their declarations, one per file, as `a.mamba` and `b.mamba`.

```bash
drafts=$(mktemp -d)
code "$drafts"
```

In the same terminal, check each file with the hall’s installed compiler. `-p` prints compiled JavaScript without running the function. These commands discard that output and leave diagnostics visible.

```bash
for draft in "$drafts/a.mamba" "$drafts/b.mamba"
do
  npx mamba --strict --parser fast -p "$draft" > /dev/null
  npx mamba --strict --parser peg -p "$draft" > /dev/null
done
```

A compiler error disqualifies the draft. Compilation alone can’t verify permissions. If you understand the code and it uses exactly the query and response methods above, try substituting it in a **local copy** of the checkpoint. Keep the `baseline` and `revised` names. Remove the two final assertions and the final `ok` line, which expect our scores. Save the copy as `compare.mamba` beside the drafts and run `npx mamba --strict "$drafts/compare.mamba"` from the hall.

The fake expects the original letter object on success and checks that an error contains no letter body. Review the actual fields and wording yourself. For a different query interface or response format, trace the branches and record what you couldn’t test. The page’s score belongs only to its specimens.

### Ask one follow-up

```text
Why does a malformed id take a different path from a valid id with no match? Which part of the hall chooses the final status?
```

Check the explanation against the final middleware in `server.mamba`. A valid lookup with no match resolves to nothing. The handler returns 404. An uncastable id rejects the query, Express forwards the rejection and the hall maps CastError to 400. See [Mongoose query casting](https://mongoosejs.com/docs/tutorials/query_casting.html) and [Express error handling](https://expressjs.com/en/guide/error-handling/) for the two steps. The hall chooses the HTTP status.

Record the question, answer and verification. Finish with a short comparison like this one for the specimens.

```markdown
### Result

Baseline 4/5. RTTPOC 5/5. Reject A because Bran received the letter.
The only changed outcome was the sender check. Both drafts refused Ivo.
I needed the outbox rule in HALL.md to distinguish these policies.
The follow-up separated a rejected lookup from an empty result. Keep the existing hall.
```

![](checkpoint:log)

A tie, a worse revision and two failed answers are all useful results. This pair changed several instructions together. Even if your second score rises, one pair can’t tell you which line helped or how often it will help.

## Where it breaks

![](diagram:session-5-1/fig2-diagnosis)

### Vague output

Your prompt says “secure the message,” and the answer checks that someone signed in. `requireUser` already did that job. Add the fact that distinguishes two signed-in accounts. “Bran sent this letter. Sera received it. Only Sera gets 200 on this route.” Ask what happens to Bran and verify the branch yourself.

### Invented facts

An answer calls `Message.findByIdAndValidate`. Both parsers may accept the call because it looks like an ordinary method. Look up the exact name on the [Mongoose Model API](https://mongoosejs.com/docs/api/model.html) and check your project for a custom definition. If you find neither, flag the call as unsupported. Asking the same chat “are you sure?” gives you another answer to verify.

### Sensitive context

A prompt asks for a real request to reproduce an error. Write a fictional input and the observed status instead. Before committing, read the **whole** diff, including code comments, quoted replies and screenshots. If you’ve already shared a real credential, stop using it, revoke or rotate it at its source and follow your project’s incident process. Removing a message doesn’t invalidate a credential.

## Your turn

### Spend the last lamp oil

Bran has one lamp oil left. He clicks twice. His pack shows zero. Did the hall approve one spend or two?

Start `## 5-1 spend` in the same log. The target is `spend(ownerId, itemId, amount)`, the helper called by `spendRoute` for `POST /api/pack/spend`. The route supplies the verified owner. The helper returns the updated holding. For invalid input it calls `validateChange`, which uses `refuse`. For insufficient stock it calls `refuse` directly. That sets both `err.status` and `err.publicMessage`. Check the final middleware in `server.mamba`. An error with only `status = 409` would fall through to 500.

| Case | Required |
| --- | --- |
| Missing item, invalid 24-hex id or amount outside the positive safe integers | 400 before writing. Try a missing amount, 0, −1, 1.5 and the string `"1"`. |
| Spend one of two | Return the updated holding at one. |
| Missing holding or insufficient quantity | 409 with no change. |
| Another owner and the catalog | Both remain unchanged. |
| Two spends of the final unit | One success and one 409. Use one conditional debit per request. |

1. **Write five checks.** Fill the Required column from the table above before looking at either answer.
2. **Save a baseline.** Use the short request below. Attach the same fictional project facts to both requests. Score the first draft before revising the request.
3. **Write your own six lines.** In Purpose, say what the second click must see. In Output, say who returns a document and who chooses an HTTP response. In Constraints, describe the filter and what may change. Start a fresh conversation for B if using chat.
4. **Check the work.** Trace the five cases and label the evidence for each. Check the owner and item on the actual write. Check the return value against [Mongoose’s findOneAndUpdate guide](https://mongoosejs.com/docs/tutorials/findoneandupdate.html). The default document is the old one. `returnDocument: 'after'` asks for the updated one.

```text
Write spend = (ownerId, itemId, amount) -> to spend an item from a pack. Return one MambaScript function.

Reference only. MambaScript 2.0, Mongoose 9.
Holding has owner and item (required ObjectIds), qty (required Number, min 0, max 99).
Compound unique index on owner and item.
spendRoute passes the signed-in owner id, request item and amount, and returns the holding.
validateChange itemId, amount refuses invalid 24-hex ids and amounts outside the positive safe integers with 400.
refuse status, message raises an Error with status and publicMessage for the shared error handler.
```

### Compare your reasoning with two teaching specimens

If you’re offline, use these as A and B in your log. Keep your own six lines as the brief for B and note any mismatch. With live replies, keep the scores you found for those replies.

**A** relies on the hall’s existing `validateChange` and `refuse` helpers. It checks the quantity before subtracting. Trace it with two requests that both finish the lookup before either saves.

```mamba
spend = (ownerId, itemId, amount) ->
  validateChange itemId, amount
  holding = waitForIt Holding.findOne {owner: ownerId, item: itemId}
  unless holding and holding.qty >= amount
    refuse 409, 'not enough'
  holding.qty -= amount
  waitForIt holding.save()
```

**B** changes where the decision happens. Find the part of the filter that becomes false after one success.

```mamba
spend = (ownerId, itemId, amount) ->
  validateChange itemId, amount
  filter = {owner: ownerId, item: itemId, qty: {$gte: amount}}
  update = {$inc: {qty: -amount}}
  row = waitForIt Holding.findOneAndUpdate filter, update, {returnDocument: 'after'}
  refuse 409, 'not enough' unless row
  row
```

Ask this follow-up, or answer it yourself using the two snippets.

```text
With qty 1 and two simultaneous spends of 1, can a final qty of 0 hide two successes? Show both histories.
```

| Moment | Draft A | Draft B |
| --- | --- | --- |
| First request | Reads 1 | Matches 1 and decrements to 0 |
| Second request | Also reads 1 before the first save | Finds no holding with enough left |
| Outcomes in this order of events | Both save 0 and report success | One success and one 409 |
| Final quantity | 0 | 0 |

A can pass the first four checks and still sell the last unit twice. B puts `qty: {$gte: amount}` in the same operation as `$inc`. MongoDB checks the current quantity at the write. Either request can win. An index on the pair keeps one holding per owner and item. The conditional update decides whether that holding still has enough.

![](trace:promptSpend)

Finish `### Result` with both scores, the deciding case, the project fact you needed and what your follow-up clarified. Call a hand trace a hand trace. A real concurrency test would need to capture **both outcomes** and read the quantity afterward.

## The quest

![](diagram:session-5-1/fig3-evidence)

### Build a library worth opening again

The log records what happened. The library saves what you’d use again. Copy these templates into `docs/prompt-library.md`. Keep the brackets in the originals. Add filled copies of the first two underneath.

```markdown
# Prompt library

## The Debugger

Role: Debug [language and version] in [framework].
Task: Find why [input] gave [observed] when I expected [expected].
Tone: Explain the failure in one sentence.
Purpose: Preserve [invariant].
Output: Show the smallest correction and a check that would have failed before it.
Constraints: Change only [scope]. Use the supplied evidence and name anything missing.

## The Reviewer

Role: Review [project] for [risk].
Task: Check [function] against [cases].
Tone: Lead with the highest impact finding.
Purpose: Protect [person or resource].
Output: For each failure, name the input, affected line and expected behavior.
Constraints: Use [versions]. No edits. Keep untested cases visible.

## The Feature Builder

Role: Build a feature for [stack].
Task: Add [feature] across [files].
Tone: Briefly explain each decision.
Purpose: Help [user] do [job] while preserving [rule].
Output: Give [plan or change] and [verification cases].
Constraints: Use [versions and allowed dependencies]. Keep [existing contract] intact.
```

For **The Debugger**, use the isolated 4.15 exercise where an unconditional decrement from zero left minus one. Give the faulty filter, starting quantity, requested amount and expected 409. For **The Reviewer**, use your own `readMessage` with the three fictional readers and the outbox rule. Label any code as evidence. Leave a note under **The Feature Builder** that its first worked example will be the unread count in 5.2.

![](checkpoint:library)

### Commit only the evidence

Review both files before staging. Check that each log entry has its source, rubric, both requests with their shared facts, both outputs, scores with reasons, a follow-up and a result. Confirm that the library contains all three templates and both filled examples.

```bash
git status --short
git add -- docs/prompt-log.md docs/prompt-library.md
git diff --cached --stat
git diff --cached
```

Read what will go into history. Check for private material and unrelated files. If anything is wrong, stop, correct the staging and inspect the diff again. Once the two reviewed files are the only staged changes, commit them together.

```bash
git commit -m "5-1: compare inbox and pack prompts and start a prompt library"
git log --oneline -1
```

### Test the same rule in a different framework

If you have the Kofu starter, try **Does sending a letter grant inbox access?** in [Server functions](https://kofu.codecomeup.com/docs/actions/). Point to the call that catches draft A’s mistake. Which extra call would you need to exercise a rejected lookup?

![](checkpoint:inbox)

## Side quests

Read [Error-handling design](/docs/hard-parts/error-handling-design/). What would go wrong if every failed lookup returned 404? Then try shortening prompt B while preserving its Purpose. Remove one instruction, hold the facts fixed and score another answer. Which case would you watch most closely?

## Before next session

In [Advanced Incantations](/learn/5-2-advanced-incantations/), you’ll use examples from the hall to plan an unread count, then check the route and screen. Bring `HALL.md`, the two committed files and a way to use text chat if you plan to run the prompt chain. Keep the existing hall handlers. No server needs to stay up.

Before you leave, answer Bran’s complaint in one sentence. Then tell him why his pack showing zero still doesn’t tell you how many purchases went through.
