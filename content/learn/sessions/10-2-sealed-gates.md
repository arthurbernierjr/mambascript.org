---
title: Sealed Gates
subtitle: Stripe, Paid APIs, Webhooks, and Rate Limits
hook: "Bran buys access and closes the tab. Sera opens his success URL. Who gets through the gate?"
read: 60
artifact: "A separate summary lab with a simulated checkout, Stripe signature checks, a replay test, a rate limit and a Kofu access panel"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
  - /docs/hard-parts/numbers-and-precision/
say:
  - "Who can put the word success in an address?"
  - "What did the server agree to when it answered 200?"
  - "Two different event IDs. How many orders changed?"
---

## The hook

Bran wants the guild’s new service. Give it a page of meeting notes and it’ll tell you what you agreed to do before Thursday. He finishes checkout, shuts his laptop and heads home.

Sera borrows his notes. He’s written down the address of the page that comes up after checkout. It ends in `/?checkout=success`. She types that into her own browser and signs in.

The page has seen Sera arrive. It’s never seen Bran come back. Which of them gets to use the service?

In [Grand Architecture](/learn/9-5-grand-architecture/) the tutor checked a bank record and marked a lesson Paid. That was the whole promise. Leave it alone. In a separate practice copy of [Barrier Magic](/learn/10-1-barrier-magic/), we’ll give the guild a paid summary service. Today you’ll build the gate. Next time you’ll put two summary routes behind it and test what happens when the answers go wrong.

We can settle the argument without moving a penny. You’ll use a local stand-in for Stripe Checkout, sign fictional events with Stripe’s own test helper and send them through Express to a disposable MongoDB. You need no account, card, provider key or public server. You’ll get to choose the precise instant the good news arrives.

## The idea

### A redirect is a receipt screen

Draw a line from Bran’s browser to your server. He’s asking to buy one thing. What should he put in the request body?

Try **nothing**. We already know his account from `requireUser`. There’s one item on offer. The server can choose its price and quantity. The two fields you might have asked the browser to supply are the very ones Sera could change.

The server opens a pending **order** for Bran. It asks Stripe to [create a Checkout Session](https://docs.stripe.com/api/checkout/sessions/create) for that price. Think of a session as one visit to the checkout counter. Stripe gets our order ID in `client_reference_id`. We save the session ID on our order. Now we can check both directions of the match.

With hosted Checkout, the browser would follow the returned URL to Stripe’s payment page. Two trips can follow.

- **Back to the site.** The browser opens the return address. You can show a receipt or offer to look up the order. Anybody with a keyboard can start this trip.
- **Back to the API.** Stripe sends a separate HTTP request to a route you’ve chosen. That’s a **webhook**. It can arrive even if Bran never opens his laptop again.

![](diagram:session-10-2/fig1-model)

Put your finger over the webhook arrow. Which answer can the page safely show? Now let the event arrive before the browser does. What changed about the address?

![](trace:gateArrival)

### What the event says and what it does not

A signature check asks whether the sender knew the signing secret and whether the payload reached us intact. The Stripe SDK also checks the timestamp. In this exercise our test owns the secret. A passing check tells you the handler accepted our signed fixture. It says nothing about money moving.

Even a genuine event leaves a question. Did payment finish? [Stripe’s fulfillment guide](https://docs.stripe.com/checkout/fulfillment) describes payment methods that take time. A completed checkout can still be unpaid. We’ll accept two kinds of snapshot events, which carry the session in `data.object`.

| What arrived | What we do |
| --- | --- |
| `checkout.session.completed` with `unpaid` | Acknowledge it. Leave the order pending. |
| `checkout.session.async_payment_succeeded` with `paid` | Check which order and session it belongs to. |
| `checkout.session.completed` with `paid` | Make the same checks. |
| A different kind of event | Leave access alone. |

A **200** here means “I’ve handled this delivery.” One perfectly good reason to send 200 is that we’re waiting for a different event. Bran gets access only once we’ve saved a paid order for his account and the summary price. That right to use a feature is called an **entitlement**.

### Idempotency belongs with the state change

The courier can bring the same envelope twice. Stripe can also send two different events about one checkout. [Stripe’s webhook guidance](https://docs.stripe.com/webhooks) covers duplicates and out-of-order delivery. Give each ID a job.

| ID | Question |
| --- | --- |
| Account | Who gets the feature? |
| Order | Which purchase did we open? |
| Session | Is this the checkout we saved for that purchase? |
| Event | Have we finished handling this particular notice? |

An operation is **idempotent** when repeating it leaves the intended result the same. Take the last two rows seriously. If we remember only event IDs, what happens when two envelopes have different numbers and describe the same purchase?

## The demonstration

### Give the envelopes different numbers

Run this here. The little store takes events we’ve already checked. The first letter says the payment is still pending. The second is about a different checkout. The third arrives twice. A fourth describes the same paid session under a fresh event ID.

Before you run it, count how often you expect to see `paid=1`. Then count how many different **paid events for the right session** the store should remember.

```mamba run=checkpoint-10-2
store = ->
  orders = make Map()
  done = make Set()
  createOrder: (id, sessionId) -> orders.set id, {sessionId, status: 'pending'}
  order: (id) -> orders.get id
  eventCount: -> done.size
  handle: (event) ->
    kinds = ['checkout.session.completed', 'checkout.session.async_payment_succeeded']
    return 'ignored' unless event.type in kinds
    return 'wait' if event.paymentStatus isnt 'paid'
    order = orders.get event.orderId
    return 'wrong session' unless order and order.sessionId is event.sessionId
    return 'duplicate' if done.has event.id
    changed = order.status is 'pending'
    order.status = 'paid' if changed
    done.add event.id
    if changed then 'paid=1' otherwise 'paid=0'

db = store()
db.createOrder 'one', 'oak'
send = (id, sessionId, paymentStatus) ->
  type = 'checkout.session.completed'
  db.handle {id, type, orderId: 'one', sessionId, paymentStatus}

steps = [
  db.order('one').status
  send 'a', 'oak', 'unpaid'
  send 'b', 'elm', 'paid'
  db.order('one').status
  send 'c', 'oak', 'paid'
  send 'c', 'oak', 'paid'
  send 'd', 'oak', 'paid'
]
expected = ['pending', 'wait', 'wrong session', 'pending', 'paid=1', 'duplicate', 'paid=0']
unless _.isEqual(steps, expected) and db.eventCount() is 2 and db.order('one').status is 'paid'
  panic 'Check when the order changes'
present steps.slice(0, 4).join ' / '
present steps.slice(4).join ' / '
present 'ok: checkpoint-10-2'
```

![](checkpoint:checkpoint-10-2)

`paid=0` means that delivery changed zero orders. Read the last assertion again. The order is still paid. Try replacing the last `'d'` with `'c'`. Which two expectations will you have to change? Restore the original before going on.

This model forgets its whole history when you press Run again. The harder question is what we’ll find in a database if the process stops halfway through handling a letter.

### Keep a separate copy

Start at the project root from 10.1. Finish the practice run there first. Use a new sibling directory so the tutor’s normal build stays free of the checkout button and its test helpers. These Bash commands copy only the application source and the practice files we need. If you already have a folder with this name, choose a fresh name for the lab.

```bash
mkdir ../summary-lab &&
cp -R api app client.mamba main.mamba lab.mamba settings.mamba package.json package-lock.json ../summary-lab/ &&
if [ -d local ]
then
  cp -R local ../summary-lab/
fi &&
cd ../summary-lab &&
npm ci &&
npm install --save-dev stripe@23.3.0 playwright@1.65.2 &&
npx playwright install chromium
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
```

Use the same clean shell and local MongoDB binary as in 10.1. The conditional copy keeps local packages available if you used the fallback. Playwright will drive Chromium for the last check. Keep `.env` out of the copy. From here on work in `summary-lab`. The install needs package access. Once you have the dependencies, the tests run locally. If you use Git for this lab, ignore `node_modules/`, `dist/`, `local/` and `.env*` before staging any files. Run the test commands below from the lab root. The capstone’s `npm start` script still points to its own `server.mamba`, which we left behind.

### Leave a record another worker can finish

Save **`api/orders.mamba`**. Find the two places where the database gets to say “only one.” The session index is unique and sparse. An order can exist before we know its session ID. Once we save one, no other order can hold that ID. The second built-in safeguard is the unique `_id` in the event collection. We supply the event ID there.

```mamba
grab mongoose from 'mongoose'

Order = mongoose.model 'Order', make mongoose.Schema {
  userId: {type: String, required: yes, index: yes}
  priceId: {type: String, required: yes}
  sessionId: {type: String, unique: yes, sparse: yes}
  status: {type: String, enum: ['pending', 'paid'], default: 'pending'}
}

PaymentEvent = mongoose.model 'PaymentEvent', make mongoose.Schema {
  _id: String
  orderId: {type: String, required: yes}
  processedAt: Date
}

ready = -> waitForAll [Order.init(), PaymentEvent.init()]

settle = (event, priceId) ->
  kinds = ['checkout.session.completed', 'checkout.session.async_payment_succeeded']
  return 'ignored' unless event.type in kinds and event.livemode is no
  session = event.data?.object
  return 'ignored' unless session?.mode is 'payment'
  return 'unpaid' if session.payment_status isnt 'paid'
  orderId = session.client_reference_id
  sessionId = session.id
  return 'ignored' unless typeof orderId is 'string' and /^[a-f0-9]{24}$/.test orderId
  return 'ignored' unless typeof sessionId is 'string' and sessionId
  return 'ignored' unless typeof event.id is 'string' and event.id
  order = waitForIt Order.findOne {_id: orderId, priceId}
  return 'unknown' unless order
  return 'retry' unless order.sessionId
  return 'mismatch' if order.sessionId isnt sessionId

  key = {_id: event.id}
  claim = waitForIt PaymentEvent.findOneAndUpdate key, {$setOnInsert: {orderId}}, {upsert: yes, returnDocument: 'after'}
  return 'mismatch' if claim.orderId isnt orderId
  return 'duplicate' if claim.processedAt

  pending = {_id: orderId, priceId, sessionId, status: 'pending'}
  result = waitForIt Order.updateOne pending, {$set: {status: 'paid'}}
  unless result.modifiedCount
    paid = waitForIt Order.exists {_id: orderId, priceId, sessionId, status: 'paid'}
    return 'retry' unless paid
  waitForIt PaymentEvent.updateOne key, {$set: {processedAt: make Date()}}
  if result.modifiedCount then 'granted' otherwise 'already paid'

share {Order, PaymentEvent, ready, settle}
```

Pause at `settle`. We check the event type, test mode, one-time payment mode and payment status. We need the right order and its matching session before we write a claim. A missing session on an existing order is interesting. The checkout request may be about to save it. We’ll ask for a retry.

Once those checks pass, walk three writes with your pencil.

1. **Claim the event.** Insert its record if missing. `returnDocument: 'after'` gives you the record either way. The presence of a claim tells you someone started. Only `processedAt` tells you they finished.
2. **Change the order.** Read the word `pending` inside the update filter. Even if two workers saw the order open a moment earlier, only one can change it. If nothing changed, confirm the matching paid order still exists.
3. **Finish the claim.** Record when we completed the work. The next copy of this event can take the short way out.

Stop the process just before step 2. What must the next worker do? Now stop it just after step 2. Same unfinished claim. Different order.

![](trace:gateRetry)

This should remind you of the hall’s last bottle of oil. Put the condition inside the write that consumes it. Here the thing we can use up is the chance to change `pending` to `paid`.

### Keys, and the limiter you already have

Save **`api/gate.mamba`**. Follow the value of `secret`. The only operation that needs it here is checking the webhook. A real server also needs a separate API credential for creating sessions. We’ll pass in a function to do that job so our lab never needs the credential.

```mamba
grab express from 'express'
grab {rateLimit} from 'express-rate-limit'
grab Stripe from 'stripe'
grab {Order, ready, settle} from './orders.mamba'

gate = (createSession, priceId, secret) ->
  webhooks = express.Router()
  raw = express.raw {type: 'application/json', limit: '256kb'}
  webhooks.post '/stripe', raw, (req, res) ->
    event = missing
    attempt
      event = Stripe.webhooks.constructEvent req.body, req.get('Stripe-Signature'), secret
    onFail error
      return res.status(400).json error: 'Check signature and payload'
    outcome = waitForIt settle event, priceId
    status = if outcome is 'retry' then 503 otherwise 200
    res.status(status).json {outcome}

  payments = express.Router()
  limit = rateLimit {
    windowMs: 60000
    limit: 2
    keyGenerator: (req) -> req.userId
    message: {error: 'Try later'}
  }
  payments.post '/create-checkout-session', limit, (req, res) ->
    order = waitForIt Order.create {userId: req.userId, priceId}
    id = String order._id
    params =
      mode: 'payment'
      client_reference_id: id
      line_items: [{price: priceId, quantity: 1}]
      success_url: 'https://example.com/?checkout=success'
      cancel_url: 'https://example.com/'
    session = waitForIt createSession params, {idempotencyKey: "order-#{id}"}
    order.sessionId = session.id
    waitForIt order.save()
    res.status(201).json {url: session.url}

  allowed = (userId) -> Order.exists {userId, priceId, status: 'paid'}
  payments.get '/status', (req, res) ->
    found = waitForIt allowed req.userId
    res.json {paid: Boolean found}

  requirePaid = (req, res, next) ->
    unless waitForIt allowed req.userId
      return res.status(403).json error: 'Purchase required'
    next()

  {webhooks, payments, requirePaid, ready}

share {gate}
```

Read the two occurrences of `priceId` in the checkout request and access check. If you sell a different product later, the new price shouldn’t open this gate by accident.

Notice the two kinds of repetition. A retry of the **same** create operation would reuse the order ID and identical parameters with [Stripe’s idempotency key](https://docs.stripe.com/api/idempotent_requests). A second click on this route creates a **new order** and a fresh key. Our fake records the key for inspection. It doesn’t implement Stripe’s retry behavior.

That’s why it would be a mistake to rely on the limiter to prevent a second purchase. We let each signed-in account start two checkouts a minute in this exercise. Both could succeed. The counter lives in this process and starts over when it restarts. Its job is to bound work. A real single-purchase product also needs a way to return an existing checkout or recover an uncertain purchase before opening another.

### Put the raw route first

In **`api/app.mamba`**, change `makeApi = ->` to `makeApi = (access) ->`. Replace just the JSON parser and the line mounting `accounts` with the following block, indented inside `makeApi`. Keep the existing headers and limiters above it and the unknown-route and error handlers below it.

```mamba
if access
  app.use '/api/webhooks', access.webhooks
app.use '/api', express.json {limit: '10kb'}
app.use '/api', accounts
if access
  app.use '/api/payments', requireUser, access.payments
  app.get '/api/premium-feature', requireUser, access.requirePaid, (req, res) ->
    res.json {feature: 'Summaries'}
```

Why give the first route a parser of its own? [Stripe checks the original bytes](https://docs.stripe.com/webhooks/signature). If the general JSON parser runs first, it consumes those bytes. A parsed object can’t tell you where the sender put spaces. We’ll change a single space in a minute and see whether that matters.

The webhook authenticates its sender with the signature. The two browser routes need the signed-in user. On the feature route, `requirePaid` can ask about that user only after `requireUser` has established an identity. If you call `makeApi()` with no argument, none of these new routes are installed.

### Sign a letter, then change it

Create **`api/gate-fixtures.mamba`**. Give each test its own signing secret. The fixture stands in for the hosted page by sending us straight back to the local return address. The addresses under `example.com` in the create parameters are never opened.

```mamba
grab {randomBytes, randomUUID} from 'node:crypto'
grab request from 'supertest'
grab Stripe from 'stripe'
grab {gate} from './gate.mamba'

labGate = ->
  secret = randomBytes(32).toString 'hex'
  sessions = []
  create = (params, options) ->
    session =
      id: "cs_#{randomUUID()}"
      client_reference_id: params.client_reference_id
      mode: params.mode
      url: '/?checkout=success'
    sessions.push {session, params, options}
    session
  sign = (payload) -> Stripe.webhooks.generateTestHeaderString {payload, secret}
  access = gate create, 'price_summary', secret
  _.extend access, {sessions, sign}

notice = (session, status = 'paid', kind = 'completed') ->
  object = _.extend {}, session, {payment_status: status}
  id: "evt_#{randomUUID()}"
  livemode: no
  type: "checkout.session.#{kind}"
  data: {object}

deliver = (server, access, event, suffix = '') ->
  payload = JSON.stringify event
  post = request(server).post '/api/webhooks/stripe'
  post.type('json').set('Stripe-Signature', access.sign payload).send payload + suffix

start = (server, token, body = {}) ->
  post = request(server).post '/api/payments/create-checkout-session'
  post.auth(token, {type: 'bearer'}).send body

buy = (server, access, token) ->
  waitForIt start(server, token).expect 201
  event = notice access.sessions.at(-1).session
  waitForIt deliver(server, access, event).expect 200, {outcome: 'granted'}

share {labGate, notice, start, deliver, buy}
```

Trace `payload` through `deliver`. First we sign the string. Then we append the optional suffix. An extra space on the end would leave us with perfectly readable JSON. Should the signature still work?

The last helper, `buy`, is for the next session. Use it only in a test that starts one checkout at a time. It takes the latest fixture from this test’s list. The real authorization check always uses the account on the order.

### Make one purchase tell six different stories

Save **`proof.mamba`** at the lab root. Keep the first import first. The practice setup creates a fresh login secret before the accounts module reads it. As you type, check where the test tries to nominate Sera and change the price. Find the two assertions that would catch either field getting through.

```mamba
grab {practice, signup} from './lab.mamba'
grab assert from 'node:assert/strict'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'
grab {Order, PaymentEvent} from './api/orders.mamba'
grab {labGate, notice, deliver, start} from './api/gate-fixtures.mamba'

practice (connect) ->
  access = labGate()
  waitForIt access.ready()
  server = waitForIt connect makeApi access
  api = request server
  bran = waitForIt signup api, 'Bran'
  sera = waitForIt signup api, 'Sera'
  proposal = {userId: sera._id, priceId: 'free'}
  reply = waitForIt start(server, bran.token, proposal).expect 201
  {session, params, options} = access.sessions[0]
  id = session.client_reference_id
  order = waitForIt Order.findById id
  assert.equal order.userId, bran._id
  assert.equal order.priceId, 'price_summary'
  assert.deepEqual params.line_items, [{price: order.priceId, quantity: 1}]
  assert.equal options.idempotencyKey, "order-#{id}"
  present 'Bran', order.priceId, order.status
  status = api.get('/api/payments/status?checkout=success').auth bran.token, {type: 'bearer'}
  waitForIt status.expect 200, {paid: no}

  paid = notice session, 'paid', 'async_payment_succeeded'
  changed = waitForIt deliver(server, access, paid, ' ').expect 400
  present 'One extra space', changed.status
  send = (event, code, outcome) ->
    result = waitForIt deliver(server, access, event).expect code, {outcome}
    present result.status, result.body.outcome

  waitForIt send notice(session, 'unpaid'), 200, 'unpaid'
  other = _.extend {}, session, {id: 'cs_other'}
  waitForIt send notice(other), 200, 'mismatch'
  assert.equal (waitForIt Order.findById id).status, 'pending'
  assert.equal waitForIt(PaymentEvent.countDocuments()), 0

  waitForIt Order.updateOne {_id: id}, {$unset: {sessionId: 1}}
  waitForIt send paid, 503, 'retry'
  assert.equal waitForIt(PaymentEvent.countDocuments()), 0
  waitForIt Order.updateOne {_id: id}, {$set: {sessionId: session.id}}
  waitForIt send paid, 200, 'granted'
  waitForIt send paid, 200, 'duplicate'
  waitForIt send notice(session), 200, 'already paid'
  assert.equal waitForIt(PaymentEvent.countDocuments {processedAt: {$exists: yes}}), 2
  assert.equal waitForIt(Order.countDocuments {status: 'paid'}), 1
  present 'Two event IDs, one paid order'

  route = '/api/premium-feature'
  guest = waitForIt api.get(route).expect 401
  denied = waitForIt api.get(route).auth(sera.token, {type: 'bearer'}).expect 403
  allowed = waitForIt api.get(route).auth(bran.token, {type: 'bearer'}).expect 200
  present 'Guest', guest.status, 'Sera', denied.status, 'Bran', allowed.status
  waitForIt start(server, sera.token).expect 201
  waitForIt start(server, sera.token).expect 201
  waitForIt start(server, sera.token).expect 429
  assert.equal access.sessions.length, 3
  present 'Sera checkouts 201 201 429'
```

```bash
npx mamba --strict proof.mamba
```

Read the first five lines. The first came from a database lookup. Compare the next four answers. How many event records should exist at the point where the test puts the session ID back?

![](checkpoint:proof)

Zero. We deliberately removed the association in our disposable database to reproduce the state just before `order.save()`. A valid paid event got a 503. We saved the same session ID and sent the very same event again. Read the rest of that run.

![](checkpoint:replay)

Cover the names in the line with three status codes. Which request had no identity? Which had a perfectly good identity but no purchase? Now look at Sera’s last three requests. If we’d keyed the limiter by the shared client address, would her second attempt have got through after Bran’s first?

### Bring Bran back to the screen

In the lab’s **`app/Home.mamba`**, add `grab PaidArea from './PaidArea'` with the other imports. Change the heading text to **Summary lab**. Inside the signed-in branch, immediately after the line displaying the name, put `komponent PaidArea, {key: me._id}`. Leave Sign out in place.

Save **`app/PaidArea.mamba`**. The account key and the unmount check matter if Sera signs in while a reply for Bran is still coming back.

```mamba
# file: app/PaidArea.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {section, p, button} from '@codecomeup/kofu/view'
grab {api} from './api'

blueprint PaidArea inheritsFrom Komponent
  state: -> {paid: nothing, busy: no, note: ''}
  komponentDidMount: -> @refresh()
  komponentWillUnmount: -> @gone = yes

  refresh: =>
    return if @state.busy
    @setState busy: yes, paid: nothing, note: 'Checking access'
    result = waitForIt api '/api/payments/status'
    return if @gone
    unless result.ok and typeof result.data?.paid is 'boolean'
      return @setState busy: no, note: 'Could not check access'
    paid = result.data.paid
    note = if paid then 'Summaries unlocked' otherwise 'No access confirmed'
    @setState {busy: no, paid, note}

  upgrade: =>
    return if @state.busy or @state.paid isnt no
    @setState busy: yes, note: 'Opening practice checkout'
    result = waitForIt api '/api/payments/create-checkout-session', {method: 'POST'}
    return if @gone
    if result.ok and result.data?.url is '/?checkout=success'
      location.assign result.data.url
    otherwise
      @setState busy: no, paid: nothing, note: 'Check access before trying again'

  present: ->
    paid = @state.paid
    busy = @state.busy
    note = @state.note
    returned = (make URLSearchParams location.search).get('checkout') is 'success'
    section =>
      p {role: 'status'}, note
      button {onclick: @refresh, disabled: busy}, 'Refresh access'
      if paid is no and not returned
        button {onclick: @upgrade, disabled: busy}, 'Practice checkout'

share PaidArea
```

Where does the query string get a vote? It hides the button so we don’t encourage another purchase while the first is settling. Only an authenticated status reply can set `paid` to yes. A network failure leaves the answer unknown. That’s a good time to offer another **read**.

A full navigation also clears the in-memory login from 10.1. Let’s prove that someone can sign back in, see a pending result, receive a payment confirmation and check again. Save **`access.mamba`** at the root. Keep the test in charge of delivering the event. A public “mark me paid” route would undo the entire exercise.

```mamba
grab {practice, origin} from './lab.mamba'
grab {randomBytes} from 'node:crypto'
grab assert from 'node:assert/strict'
grab {chromium} from 'playwright'
grab {makeApi} from './api/app.mamba'
grab {labGate, notice, deliver} from './api/gate-fixtures.mamba'
grab {mount} from './dist/main.js'

practice (connect) ->
  access = labGate()
  waitForIt access.ready()
  app = makeApi access
  server = waitForIt connect app
  mount app, origin(server)
  browser = waitForIt chromium.launch()
  attempt
    page = waitForIt browser.newPage()
    page.setDefaultTimeout 6000
    errors = []
    page.on 'pageerror', (err) -> errors.push err.message
    waitForIt page.goto origin(server)
    button = (name) -> page.getByRole('button', {name}).click()
    see = (text) -> page.getByText(text, {exact: yes}).waitFor()
    enter = (name, password, fresh) ->
      waitForIt page.getByLabel('Email').fill name.toLowerCase() + '@example.com'
      if fresh
        waitForIt page.getByLabel('Name').fill name
        waitForIt page.getByLabel('Password').fill password
        waitForIt button 'Register'
        waitForIt see 'Registered. Log in.'
      waitForIt page.getByLabel('Password').fill password
      waitForIt button 'Log in'
      waitForIt see "Signed in as #{name}"
      waitForIt see 'No access confirmed'

    password = randomBytes(24).toString 'hex'
    waitForIt enter 'Bran', password, yes
    waitForIt button 'Practice checkout'
    waitForIt page.waitForURL '**/?checkout=success'
    waitForIt enter 'Bran', password, no
    present 'Bran returned', waitForIt page.getByRole('status').first().innerText()
    event = notice access.sessions[0].session
    waitForIt deliver(server, access, event).expect 200, {outcome: 'granted'}
    waitForIt button 'Refresh access'
    waitForIt see 'Summaries unlocked'
    present 'Bran refreshed', waitForIt page.getByRole('status').first().innerText()
    waitForIt button 'Sign out'
    waitForIt enter 'Sera', randomBytes(24).toString('hex'), yes
    present 'Sera same URL', waitForIt page.getByRole('status').first().innerText()
    assert.deepEqual errors, []
  regardless
    waitForIt browser.close()
```

```bash
npm run build
npx mamba --strict access.mamba
```

![](checkpoint:access)

Read the middle line. The browser got the news by pressing Refresh access. The event changed the database while the browser was just sitting there. Then Sera signed in at exactly the same address. Look back at the opening question. If Bran had stayed home, which of those two things could still have happened?

## Where it breaks

![](diagram:session-10-2/fig2-diagnosis)

### Success URL unlocks access

Try visiting the return address before creating an order. If you see an unlocked message, look for a branch that sets `paid` from `location.search`. If the API also returns 200 for an unpaid account, inspect the middleware and the query separately. Is `userId` in that query? Does it come from the verified account? An accurate screen can still be sitting in front of an unguarded endpoint.

### Duplicate event repeats work

Someone looked up the order, saw pending and went ahead with a second update by ID alone. Move the status into the filter and run two requests together. Counting event records won’t tell you how often the order changed. Look at both update outcomes.

Be careful about extending the promise. If you send a welcome email after the write, what happens when the process stops between saving and sending? For work in another system you need a durable record of work still owed and a way to make redelivery safe there too. The three writes here cover a database entitlement.

### Delayed payment grants early access

A checkout can finish while the bank is still deciding. Read `payment_status` on both accepted event types. Try a completion marked unpaid after a paid event. Should that take access away? An old snapshot can arrive late. We ignore it. Failed delayed payments, refunds and disputes need explicit product rules and their own handling. Leaving a failed order pending forever would be a poor answer to a customer.

### Every good event gets 400

Read the order of the parsers first. Then check that the test signs the same bytes and uses the same secret as this gate. The signature check sits inside `attempt`. The database work sits outside. A failed database operation should reach the error handler so the sender can retry. Calling it a bad signature would send you hunting for a perfectly good secret.

## Your turn

### Leave two different kinds of unfinished work

Save **`retry.mamba`** in the lab root. This time start with a claim somebody else left behind. After the first retry succeeds, take away only the finish time. You’ve made the two database states from the earlier comparison without trying to kill a running process at exactly the right instant.

```mamba
grab {practice, signup} from './lab.mamba'
grab assert from 'node:assert/strict'
grab request from 'supertest'
grab {makeApi} from './api/app.mamba'
grab {Order, PaymentEvent} from './api/orders.mamba'
grab {labGate, notice, deliver, start} from './api/gate-fixtures.mamba'

practice (connect) ->
  access = labGate()
  waitForIt access.ready()
  server = waitForIt connect makeApi access
  bran = waitForIt signup request(server), 'Bran'
  waitForIt start(server, bran.token).expect 201
  {session} = access.sessions[0]
  event = notice session
  orderId = session.client_reference_id
  key = {_id: event.id}
  waitForIt PaymentEvent.create {_id: event.id, orderId}
  replay = (outcome) ->
    waitForIt deliver(server, access, event).expect 200, {outcome}
    assert.ok (waitForIt PaymentEvent.findById event.id).processedAt
    present outcome

  waitForIt replay 'granted'
  waitForIt PaymentEvent.updateOne key, {$unset: {processedAt: 1}}
  waitForIt replay 'already paid'
  waitForIt replay 'duplicate'
  assert.equal waitForIt(PaymentEvent.countDocuments()), 1
  assert.equal waitForIt(Order.countDocuments {status: 'paid'}), 1

  waitForIt start(server, bran.token).expect 201
  second = access.sessions[1].session
  pair = waitForAll [deliver(server, access, notice(second)), deliver(server, access, notice(second))]
  results = (reply.body.outcome forEvery reply in pair)
  assert.deepEqual results.sort(), ['already paid', 'granted']
  present 'Race', results.join ' / '
```

```bash
npx mamba --strict retry.mamba
```

Look for `granted`, `already paid` and `duplicate` in that order. The last line sorts the results of the race. We want one of each outcome regardless of which request finished first. Why does the race use two event IDs? Make them the same and you may take the duplicate shortcut without ever testing the second order update.

### Change one assumption

1. In `proof.mamba`, after the duplicate, send another unpaid completion for the same session. Read the saved order again. Verify it remains paid and the paid event count stays at two by the end.
2. Move the raw webhook mount below the JSON parser. Run the proof. The extra-space test can still pass. Which **good** request exposes the mistake? Restore the mount and rerun.
3. Give Sera’s first checkout a body that asks to buy on Bran’s account. Check the stored owner. Restore the original files and run all three tests.

## The quest

![](diagram:session-10-2/fig3-evidence)

Write a page called **`docs/payments.md`** in the summary lab. Make the directory if needed. Start with “No money moved.” Draw the two return paths and put a circle around the operation that changes the order. Give your reviewer these pieces of evidence.

- The changed byte, the 400 and the first signed request that passed.
- The 503, the missing field and the result of repeating the event after saving that field.
- The count of paid orders next to the count of finished event records. Explain why those counts can differ.
- The responses for a guest, Sera and Bran, plus the result of the third checkout attempt.
- The two lines for Bran in the browser. Underline the action that let him see the change.

Create `docs/threat-model.md` in this lab. Add an entry for the webhook and another for access to the summary API. For each, name who can make the request, what they can choose, what the server checks and which test would catch a regression. Keep the tutor’s plan clear about who marks lessons paid.

What would you still need before a real checkout? Start with a separate sandbox integration. [Stripe’s fulfillment procedure](https://docs.stripe.com/checkout/fulfillment) retrieves the Checkout Session with its line items. Check the purchased items against your catalog and the current payment state. Our lab trusts its own single-item fixture and checks a signed snapshot. It doesn’t retrieve anything from Stripe. You’d also need the right endpoint secret, a plan to reconcile a lost session association, durable handling of failed deliveries and decisions about repeat purchases and reversals. Keep this exercise local.

## Side quests

- Open [Modules](/docs/basics/modules/). Follow `labGate` to the file that supplies `createSession`. Which module would you swap to test a checkout timeout? Can you leave the order pending and show an honest message?
- In [Error-handling design](/docs/hard-parts/error-handling-design/), follow the failed lookup. Compare a completed search with no order to a search that couldn’t finish. Which one should invite a retry? What would you monitor if an unknown order ever appeared in a real delivery?

### Try to buy a pass with the address bar

Use a spare fullstack starter for [Can an address buy a pass?](https://kofu.codecomeup.com/docs/routing/#checkout-return). Open `/return/elm?paid=yes`. Before you touch the query, find the value the loader actually read.

![](checkpoint:pending)

Now open `/return/oak?paid=no`. The two receipts are invented. Neither one requires you to sign in. Explain why that last detail would be a problem if the loader returned someone’s purchase history.

![](checkpoint:paid)

Read [When does a decimal disappear?](/docs/hard-parts/numbers-and-precision/). If the guild added a price to a receipt, which unit would you write beside the amount?

## Before next session

Keep the summary lab and your notes. The practice servers stop themselves and the database goes away with them. An order from this run won’t be waiting for you tomorrow. Find `buy` in the fixtures and read it aloud. In [Binding the Great Spirits](/learn/10-3-binding-the-great-spirits/) you’ll use it to put Bran back on the paid side of the gate before trying the summary service.

Sera folds up the address. “All right,” she says. “But what did we agree to do before Thursday?”
