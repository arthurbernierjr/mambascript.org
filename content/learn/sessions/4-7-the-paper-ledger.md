---
title: The Paper Ledger
subtitle: Server-rendered HTML with MambaView, Express, Mongoose, and INDUCES
hook: "Beryl wants to claim a quest. Hand her a link she can use without learning curl."
read: 60
artifact: "A server-rendered quest board with seven routes, HTML forms, a stylesheet and a record of what each click does"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/mambaview/
  - /docs/fancy/mambaview-hardcode/
say:
  - "Read the letters of INDUCES as Index, New, Delete, Update, Create, Edit and Show."
  - "Point to the browser’s POST and the server’s PUT for the same save. Where did the method change?"
  - "The word new fits the :id pattern. Which route gets first pick?"
---

## The hook

Beryl leans over the guild counter. “I can carry the banner. Where do I put my name?”

Yesterday you could have handed her a curl command, shown her where to type her name inside a JSON string and told her to keep an eye out for a 201. Try explaining that while she’s holding a flagpole.

Give her a link to the board. She can open **New quest**, fill in the title and her name, and hit **Create**. When the work is done, she can mark it **done**. She should be able to bookmark the result, refresh it and see exactly one quest with her name on it.

That last detail will cost you an extra request. Watch for it in the server log. It’s the reason Beryl can refresh without trying to claim the same job twice.

## The idea

In [The Vault Keeper](/learn/4-6-the-vault-keeper/) you gave Express a Mongoose model named `Quest`. A handler asked the model for records and sent back JSON. The same records can fill a web page. A **view** is the part of the program that arranges the data for someone to read. [MambaView](/docs/basics/mambaview/) lets you write a view as a function with a call for each HTML tag.

In **server rendering**, that function runs on the server. The browser gets a document with headings, links, form fields and buttons already in it. Follow a link and the browser asks the server for the next document. The server can print a fresh page from the same ledger each time. This board works with browser JavaScript switched off.

Two readers can now visit the guild. The program that expects JSON will use `/api/quests`. Beryl will use `/quests`. Both reach the same collection through the same model. Make a change in one place and you can check it from the other on the next request.

![](diagram:session-4-7/fig1-model)

![](trace:ledgerRoutes)

### The seven, as a person actually clicks them

**INDUCES** helps you remember seven jobs for one resource. Read the first column straight down. Then trace Beryl’s trip in a different order. She starts on the list, opens a blank form, submits it and reads the new page. Which four rows did she touch?

| Job | Method and path seen by the router | A successful reply |
|---|---|---|
| **I**ndex | `GET /quests` | HTML list, even when empty |
| **N**ew | `GET /quests/new` | HTML form with open selected |
| **D**elete | `DELETE /quests/:id` | Redirect to the list |
| **U**pdate | `PUT /quests/:id` | Redirect to the saved quest |
| **C**reate | `POST /quests` | Redirect to the new quest |
| **E**dit | `GET /quests/:id/edit` | HTML form filled with current values |
| **S**how | `GET /quests/:id` | HTML page for one quest |

She visited Index, New, Create and Show. **New** gives her a place to type. **Create** writes what she typed. That distinction matters when she opens the form, changes her mind and closes the tab. How many quests did she just add? Zero. The same split lets her inspect the current values in Edit without making an Update.

Read the left side of `GET /quests/:id` aloud too. A request includes a method as well as a path. Three operations share that item address. A link to it reads the quest. An update changes it. A delete removes it. The `:id` stands for one segment of the path. For a real quest, our link puts the document’s identifier there.

Now try fitting the word `new` into that space. It fits perfectly. Express checks matching routes in registration order, so we’ll register `/new` before `/:id`. Count the segments of `/:id/edit` too. That extra `/edit` keeps it distinct from the show path even when the order changes.

### Follow one save across the counter

Suppose Beryl has opened Edit and changed the status to **done**. Look at this shortened version of the HTML the server sends. The real form will have a document ID in place of `7` and all three fields.

```html
<form method="POST" action="/quests/7?_method=PUT">
  <label>Title <input name="title" value="Carry the banner"></label>
  <label>Hero <input name="hero" value="Beryl"></label>
  <label>Status
    <select name="status">
      <option value="open">open</option>
      <option value="done" selected>done</option>
      <option value="failed">failed</option>
    </select>
  </label>
  <button type="submit">Update</button>
</form>
```

Point to the three pieces of the outgoing request.

1. The `method` says `POST`. A regular HTML form can send an HTTP request with GET or POST. Writing `method="PUT"` would fall back to GET.
2. The `action` supplies the address. Everything after the question mark is the query string. We’ll have [method-override](https://expressjs.com/en/resources/middleware/method-override.html) read the `_method` key there. On a POST with this query it changes `req.method` to `PUT` before the router decides which handler to run.
3. Each named control in this form supplies a field. With the form’s default encoding, the body looks like `title=Carry+the+banner&hero=Beryl&status=done`. The `+` represents a space. Express’s `urlencoded` parser turns that body into `req.body`. Removing an input’s `name` can leave a perfectly visible box that contributes nothing to the submission.

After a successful write, `res.redirect` sends a 302 response with a `Location` header. The browser follows that address with a GET and shows the resulting page. This sequence is called **Post/Redirect/Get**. The browser’s last request is now the read. Refresh repeats it.

If Beryl leaves the title blank, she needs her form back, with her name and status intact and a message about the title. Our handler sends that HTML directly with a 400. When the save works, look for two requests. When validation fails, look for one. A stylesheet request may appear alongside either one.

## The demonstration

Use two Bash terminals in `~/projects/guild-door`. Stop the previous server in A with Ctrl-C. Keep the CommonJS project, Express 5, `quest-model.mamba`, `quests-router.mamba` and the `guild_keeper` practice database from 4.6. The model requires a title, allows `open`, `done` or `failed` as the status, and gives an optional hero a unique name. Check that the database service is running. Leave your local `.env` ignored by Git.

In A, install the one new dependency. MambaView already comes with MambaScript.

```bash
npm install method-override
mkdir -p public
```

You’re adding three files and changing one. Build the views in `quest-views.mamba`, style them in `public/styles.css`, connect them to the model in `quests-pages.mamba` and mount the new router in `server.mamba`. Keep the old JSON router intact. You’ll use it as an independent witness.

![](trace:ledgerJourney)

### How MambaView builds the response

Start `quest-views.mamba` with this block. Follow the indentation from `html` to `head` to `title`, then back out to `body`. Imagine where you’d close the head tag if you were writing the HTML yourself.

```mamba
grab {MambaView} from 'mambascript'

frame = (content) ->
  doctype 5
  html lang: 'en', ->
    head ->
      meta charset: 'utf-8'
      meta name: 'viewport', content: 'width=device-width, initial-scale=1'
      title @pageTitle
      link rel: 'stylesheet', href: '/styles.css'
    body ->
      header ->
        a href: '/quests', 'Cloud Guild'
        a href: '/quests/new', 'New quest'
      main content

renderPage = (template, data) ->
  options = {autoescape: yes, hardcode: {frame}}
  MambaView.render template, data, options
```

The first function gives every page the same frame. The link labeled **Cloud Guild** takes you back to the board. The second link opens the blank form. `main content` asks the main element to run the function that draws the part unique to this page.

Why pass `frame` again under `hardcode`? MambaView rebuilds the template in a scope where names like `header` and `a` mean HTML tags. A function defined beside the template in your file doesn’t automatically come along. [MambaView hardcode](/docs/fancy/mambaview-hardcode/) supplies the fixed helper by name. Each render gets its changing values in a record called `data`. Inside the template and the helper, `@pageTitle` reads the `pageTitle` field from that record.

`autoescape: yes` makes ordinary tag content and attribute values safe to read as text in this markup. A title containing `<b>Bell</b>` should show the tag names to the reader. Keep the original title in the database. Escape it once where it becomes HTML. The `text` helper writes raw markup, so we can avoid it altogether by passing a function to `main`.

Append the next three functions to the same file. Find the two things one visitor can do from a quest’s show page. Which one needs a form?

```mamba
questIndex = (quests) ->
  template = ->
    frame ->
      h1 'Quest board'
      if @quests.length is 0
        p 'The board is empty.'
      otherwise
        ul ->
          forEvery quest in @quests
            li ->
              a href: "/quests/#{quest._id}", quest.title
              span quest.status
          return
  renderPage template, {pageTitle: 'Quest board', quests}

questShow = (quest) ->
  template = ->
    frame ->
      h1 @quest.title
      p "Hero: #{@quest.hero or 'unassigned'}"
      p "Status: #{@quest.status}"
      p -> a href: "/quests/#{@quest._id}/edit", 'Edit'
      form method: 'POST', action: "/quests/#{@quest._id}?_method=DELETE", ->
        button '.danger', type: 'submit', 'Delete'
  renderPage template, {pageTitle: quest.title, quest}

gone = ->
  template = ->
    frame ->
      h1 'Quest not found'
      a href: '/quests', 'Return to the board'
  renderPage template, {pageTitle: 'Quest not found'}
```

Edit is a link. Opening the form changes nothing. Delete needs a POST with `?_method=DELETE` so a link visit can never delete a quest here. In the list, each `li` holds the title link and a short status. If the array has no entries, the visitor can still start the first quest from the header. A request for a particular item that has vanished gets the separate `gone` page.

Now finish `quest-views.mamba` with the form and the export. Read the first three lines inside `questForm` twice. Once imagine the caller left out `id`. Then imagine it supplied a real one.

```mamba
questForm = (values, id = nothing, message = '') ->
  pageTitle = if id then 'Edit quest' otherwise 'New quest'
  submitLabel = if id then 'Update' otherwise 'Create'
  target = if id then "/quests/#{id}?_method=PUT" otherwise '/quests'
  template = ->
    frame ->
      h1 @pageTitle
      if @message
        p role: 'alert', @message
      form method: 'POST', action: @target, ->
        label ->
          span 'Title'
          input name: 'title', value: @values.title
        label ->
          span 'Hero (optional)'
          input name: 'hero', value: @values.hero or ''
        label ->
          span 'Status'
          select name: 'status', ->
            forEvery state in ['open', 'done', 'failed']
              option value: state, selected: state is @values.status, state
            return
        button type: 'submit', @submitLabel
  renderPage template, {pageTitle, values, message, target, submitLabel}

share {questIndex, questShow, questForm, gone}
```

The first call produces a **Create** button pointing to the collection. The second produces **Update** pointing to the item, with the override in the URL. Both versions submit a POST. Each `label` wraps its control, so clicking **Title** focuses the box. On the status menu, the matching option gets `selected="selected"`. MambaView leaves off the attribute for the other options.

Save this small check as `view-test.mamba`. You can run it with the server stopped. It uses a made-up ID, so it never needs a database.

```mamba
grab {questForm, questShow, questIndex} from './quest-views.mamba'
card = {_id: '7', title: '<b>Bell</b> & "banner"', status: 'done'}
present questShow card
present questForm card, card._id
present questIndex []
```

Run `npx mamba --strict view-test.mamba`. Find the heading, the title input and the selected option in the output. You should see this sequence inside the heading and inside the input value.

```html
&lt;b&gt;Bell&lt;/b&gt; &amp; &quot;banner&quot;
```

The browser turns these character references back into the letters and punctuation Beryl typed. The encoded quote lets the HTML parser read all the way to the end of the value. Find the closing quote after the final `&quot;`. An unescaped quote there could end the attribute early. The third line of output should include **The board is empty.** and a link to the new form.

### Middleware order, including the static file

Give the board a paper background, a short line length and a darker color for the destructive button. Save this file as `public/styles.css`.

```css
body {
  max-width: 36rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font: 1.125rem/1.5 Georgia, serif;
  color: #292518;
  background: #fff8e7;
  overflow-wrap: anywhere;
}
header, li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: .75rem 0;
  border-bottom: 1px solid #b8a989;
}
a { color: #125743; }
ul { padding: 0; }
form, label { display: grid; gap: .5rem; }
input, select, button {
  min-width: 0;
  padding: .5rem;
  font: inherit;
}
button {
  margin-top: .75rem;
  background: #125743;
  color: white;
  border: 0;
  cursor: pointer;
}
.danger { background: #8b281a; }
[role="alert"] { color: #8b281a; font-weight: bold; }
```

The browser sees `href="/styles.css"` on every page. The leading slash makes that address start at the site root even on a deeply nested edit page. We’ll point Express at the `public` directory on disk. That makes the file available at `/styles.css`. Keep `.env` and your server files outside that directory.

Before mounting the new router, give it something to do. Start `quests-pages.mamba` with the four reads.

```mamba
grab express from 'express'
grab Quest from './quest-model.mamba'
grab {questIndex, questShow, questForm, gone} from './quest-views.mamba'

pages = express.Router()

index = (req, res) ->
  quests = waitForIt Quest.find {}
  res.send questIndex quests

fresh = (req, res) ->
  res.send questForm {title: '', hero: '', status: 'open'}

show = (req, res) ->
  quest = waitForIt Quest.findById req.params.id
  return res.status(404).send gone() unless quest
  res.send questShow quest

edit = (req, res) ->
  quest = waitForIt Quest.findById req.params.id
  return res.status(404).send gone() unless quest
  res.send questForm quest, quest._id
```

These handlers are the **controllers**. Each one chooses which data to load, which page to render and how to answer. `res.send` treats the resulting string as HTML. Notice the difference between `Quest.find {}`, which can give us an empty array, and `Quest.findById`, which can give us `nothing`. An empty list still earns a 200. Looking for a missing quest with a valid ID earns a 404. A malformed ID still reaches the error handler you wrote in 4.6.

### Create, update, and delete, the handlers that redirect

Append these helpers and the three writes to `quests-pages.mamba`. Follow the path of a title made entirely of spaces. Where does it first become empty? Which part of the program decides that’s an error? Which part gives Beryl another chance?

```mamba
formValues = (body) ->
  field = (value) -> if typeof value is 'string' then value.trim() otherwise ''
  title: field body?.title
  hero: field body?.hero
  status: field body?.status

formError = (err, res, values, id = nothing) ->
  if err.code is 11000
    return res.status(409).send questForm values, id, 'That hero already has a quest.'
  if err.name is 'ValidationError'
    message = if values.title then 'Choose open, done or failed.' otherwise 'Enter a title.'
    return res.status(400).send questForm values, id, message
  panic err

create = (req, res) ->
  values = formValues req.body
  input = {title: values.title, status: values.status}
  input.hero = values.hero if values.hero
  attempt
    quest = waitForIt Quest.create input
  onFail err
    return formError err, res, values
  res.redirect "/quests/#{quest._id}"

update = (req, res) ->
  id = req.params.id
  values = formValues req.body
  unless typeof req.body?.hero is 'string'
    return res.status(400).send questForm values, id, 'Send one hero field. Leave it blank to unassign.'
  fields = {title: values.title, status: values.status}
  change = {$set: fields}
  if values.hero
    fields.hero = values.hero
  otherwise
    change.$unset = {hero: 1}
  options = {returnDocument: 'after', runValidators: yes}
  attempt
    quest = waitForIt Quest.findByIdAndUpdate id, change, options
  onFail err
    return formError err, res, values, id
  return res.status(404).send gone() unless quest
  res.redirect "/quests/#{quest._id}"

destroy = (req, res) ->
  quest = waitForIt Quest.findByIdAndDelete req.params.id
  return res.status(404).send gone() unless quest
  res.redirect '/quests'
```

`field` trims the spaces. The schema’s required rule rejects the empty title. `formError` uses the values from this submission to draw the form again. On an edit it also gets the ID, so correcting a mistake still submits an update. A duplicate hero gets a 409 and the visitor can pick another name. Unexpected failures go back to Express through `panic err`.

On create, an empty hero box leaves the field out of the document. That lets the sparse unique index skip unassigned quests. On this board, the edit form sends all three controls every time. Beryl can **erase** her name to give the job back. `$unset` removes the field in MongoDB. A request missing the hero control entirely gets a 400 because we can’t tell whether the visitor meant to clear the assignment. The partial JSON edit from 4.6 has its own rule for omitted fields.

`change.$set` points to the same record as `fields`. Adding a hero to that record adds it to the update. `runValidators: yes` applies the schema rules to the fields being changed, and `returnDocument: 'after'` asks for the saved version. If two people had the form open and one deleted the quest first, the other person’s valid update finds nothing. That’s why you still need the 404 check after a successful query.

### What the controller must not do

Suppose a visitor adds another field to the form and calls it `rank`. Read `formValues` and try to find a route for that value into `Quest.create`. There isn’t one. We choose three keys ourselves. The same rule keeps extra request keys away from MambaView’s rendering options. Build a record with known names each time you cross that boundary.

Finish `quests-pages.mamba` with the seven registrations. The order of the first four is worth reading aloud.

```mamba
pages.get '/', index
pages.get '/new', fresh
pages.get '/:id/edit', edit
pages.get '/:id', show
pages.post '/', create
pages.put '/:id', update
pages.delete '/:id', destroy
share pages
```

Now open `server.mamba`. Add these three imports after the existing `grab quests` line. Leave `grab 'dotenv/config'` first.

```mamba
grab path from 'node:path'
grab methodOverride from 'method-override'
grab pages from './quests-pages.mamba'
```

Replace the block starting at `app.use logRequest` and ending at the old `app.use '/quests', quests`, inclusive, with the following. Leave the `logRequest` function itself in place above it. Keep the home and diagnostic routes, fallback 404, four-argument error handler, connection and listener below it.

```mamba
app.use '/api/quests', express.json()
app.use '/quests', express.urlencoded {extended: no}
app.use '/quests', methodOverride '_method'
app.use logRequest
app.use express.static path.join __dirname, 'public'
app.use '/api/quests', quests
app.use '/quests', pages
```

Read these lines first for `/api/quests` and then for `/quests`. A prefix limits where each parser runs. Only requests for the paper board pass through the form parser and override. The logger sits after the override, so it prints the effective method seen by the router. The static handler can answer the browser’s separate request for CSS. Finally, each router gets its own prefix. Inside `pages`, the path `'/'` now means the board itself.

### Walk a quest through the guild

In A, run `unset MONGODB_URI` if you previously exported a different connection in your shell, then `npm start`. Wait for the listening message. In B, set the address below, substituting your own port if needed. Inspect the existing cards.

```bash
base=http://localhost:3000
curl -i "$base/api/quests"
curl -i "$base/quests"
```

Find Ada’s quest or the name you used in 4.6. Look at both `Content-Type` headers. The same title appears once as a JSON field and once inside an HTML link. The JSON card’s `id` is the text version of the document’s `_id` used in the link.

For a repeatable count, save `count.mamba` beside `server.mamba`. Use the same `.env` in B, clearing any old exported `MONGODB_URI` there too. This check reads the database selected by that URI.

```mamba
grab 'dotenv/config'
grab {MongoClient} from 'mongodb'

client = make MongoClient process.env.MONGODB_URI
attempt
  waitForIt client.connect()
  database = client.db()
  quests = database.collection 'quests'
  present database.databaseName, waitForIt quests.countDocuments()
regardless
  waitForIt client.close()
```

Run `npx mamba --strict count.mamba` in B. Confirm it prints `guild_keeper` and record the number as **N**. Use an unused hero name in place of Beryl throughout if she already has a quest.

1. Open `http://localhost:3000/quests` in a browser. Open the Network panel in developer tools, enable **Preserve log** and select **New quest**. Count again. Expect N.
2. Type Beryl in the hero box and leave the title blank. Choose **Create**. Check for a 400, an explanation and Beryl’s name still in the box. Check that the count stayed at N.
3. Type `Bell & "banner"` as the title. Submit again. Find the POST with status 302 and the GET with status 200. Look for the GET’s address in the first response’s `Location` header.
4. Refresh the show page twice. Count again. Expect N + 1. Bookmark this page for the last check.
5. Choose **Edit**. Check the punctuation in the input, set the status to **done** and choose **Update**. Compare the browser’s POST with A’s PUT for the same URL. Both should be followed by the show GET. In B, fetch `"$base/api/quests"` again. Did Beryl’s card change? Was her ID preserved?
6. Visit `/styles.css` on the same site in a separate tab. Check that you see the rules you saved. Return to the quest tab and choose **Delete**. Look for the redirect to the list. The count should be back to N. Open the bookmark again and check the 404 page.

### Check your screen against Beryl’s

![](checkpoint:blank)

![](checkpoint:show)

![](checkpoint:edit)

![](checkpoint:gone)

Try catching a redirect before the browser follows it. In B, send one more create, this time for a temporary quest with no hero. Curl stops at the first reply unless you ask it to follow redirects.

```bash
curl -i -d 'title=Check+the+ink&status=open' "$base/quests"
```

Copy the path from `Location` and open it on your local site. Refresh once. Count N + 1, then delete **Check the ink** with its button and confirm N. Repeating the curl command would issue a second POST. A redirect protects the refresh of the resulting page. Two separate submissions can still make two quests.

### Rehearse the routing decision

Try the checkpoint. It models these seven routes and the two exact override queries our forms send. Predict which check fails first if you put the show pattern ahead of the new pattern. The model uses short sample IDs because it never calls MongoDB.

```mamba run=checkpoint-4-7
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS:', message

routes = [
  'GET /quests'
  'GET /quests/new'
  'GET /quests/:id/edit'
  'GET /quests/:id'
  'POST /quests'
  'PUT /quests/:id'
  'DELETE /quests/:id'
]

match = (patterns :: String[], request :: String) ->
  forEvery route in patterns
    source = route.replace ':id', '[^/]+'
    matcher = make RegExp "^#{source}$"
    return route if matcher.test request
  nothing

check routes.length is 7, 'one entry for each letter'
check match(routes, 'GET /quests') is routes[0], 'index'
check match(routes, 'GET /quests/new') is routes[1], 'new'
check match(routes, 'GET /quests/7/edit') is routes[2], 'edit'
check match(routes, 'GET /quests/7') is routes[3], 'show'
check match(routes, 'POST /quests') is routes[4], 'create'
check match(routes, 'PUT /quests/7') is routes[5], 'update'
check match(routes, 'DELETE /quests/7') is routes[6], 'delete'

swapped = [routes[3], routes[1], routes[2]]
check match(swapped, 'GET /quests/new') is routes[3], 'show can capture new'
check match(swapped, 'GET /quests/7/edit') is routes[2], 'edit has another segment'

visit = (method :: String, target :: String) ->
  [path, query] = target.split '?'
  if method is 'POST'
    if query is '_method=PUT' then method = 'PUT'
    if query is '_method=DELETE' then method = 'DELETE'
  match routes, "#{method} #{path}"

check visit('POST', '/quests/7?_method=PUT') is routes[5], 'save reaches update'
check visit('POST', '/quests/7?_method=DELETE') is routes[6], 'remove reaches delete'
check visit('POST', '/quests/7') is nothing, 'no route for an ordinary item POST'
check visit('GET', '/quests/7?_method=DELETE') is routes[3], 'a link stays a read'

location = '/quests/7'
check visit('GET', location) is routes[3], 'following the create redirect reaches show'
present 'ok: checkpoint-4-7'
```

![](checkpoint:checkpoint-4-7)

This exercise checks the matching rule. Keep your browser results too. Only those requests went through the real middleware, the model and the views.

## Where it breaks

![](diagram:session-4-7/fig2-diagnosis)

### new is an id

Move `pages.get '/:id', show` just above `pages.get '/new', fresh`. Stop A with Ctrl-C, start it again and visit `/quests/new`. Expect `400` and the JSON message `bad id` from the keeper’s error handler. The log still says `GET /quests/new`. Express gave `show` the word `new` and Mongoose couldn’t cast it to an ObjectId.

Open an existing edit link while the order is wrong. Why does that one still work? The show pattern consumes one segment after `/quests`. The edit path needs two. Restore the original order, restart and show that the blank form is back.

### Form cannot PUT

Open Edit on a practice quest. In the browser’s inspector, remove just `?_method=PUT` from the displayed form’s action. Submit the unchanged fields. The browser sends a POST and the logger now agrees. No route handles a POST to that item address. Expect the fallback 404. Return to the edit URL and reload to restore the form from the server.

A hidden input named `_method` would put the value in the body. Our string setting reads the query and ignores that input. A custom getter that reads the body would need the parser ahead of it. For the query version, what matters is that the override runs before the router and that the form fields have been parsed before the handler uses them.

### Double submit

If refreshing a successful create asks whether to resubmit a form, cancel and check the last response. A 200 with the show HTML directly on the POST leaves the browser on a submission. Confirm the handler redirects, then watch the GET that follows. A validation failure can also leave the browser on a POST. In that case correct the field and submit the form normally.

If the page looks plain, check the HTML for the stylesheet link and open `/styles.css` directly. A 404 there points to the public directory, the filename or the static mount. If you can read the CSS, inspect the element’s applied styles and check whether your browser loaded a cached copy.

## Your turn

Give Beryl a way to back out. Add a **Cancel** link beneath the form in `questForm`. On New, return to the list. On Edit, return to the quest being edited. Decide the destination beside `target` and pass it to `renderPage` with the rest of the data. Inside the template, read it with `@`.

Test both links. On Edit, change a title without submitting, then cancel. Check the next heading, the method in A and the saved title in the JSON response. If you used a button inside the form instead of a link, check whether the browser submitted those changes.

Now take the optional hero rule for a walk. Create two temporary quests with blank hero boxes. Give one of them an unused hero. Try assigning that same hero to the other. Check the 409 and the filled edit form. Clear the name on the first quest, save, and retry the second assignment. Explain which database field had to disappear for the transfer to succeed. Remove your temporary quests when you finish.

## The quest

![](diagram:session-4-7/fig3-evidence)

Write `LEDGER.md` for the next person working the counter. Give each letter of INDUCES a row with its method, path, job and successful reply. Below the table, describe what runs for an edit submission in the order it happens. Include the form parser, override, logger and router. Mark where the JSON router and static file handler sit in `server.mamba` and which requests they answer.

Include these observations from the running board.

- Record what happened to `/quests/new` before and after you corrected the route order.
- Pair the browser’s POST with the logger’s PUT. Circle the part of the action URL that explains the difference.
- Copy the 302 and `Location` from the temporary create. Record your counts before creation, after refresh and after cleanup.
- Show a title as it appears in the HTML source and in the edit box. Explain how you kept it readable in both places.
- Copy the stylesheet link and the status you received when you opened its URL.

Review your changes and commit the server, views, page router, stylesheet, dependency files, small checks and `LEDGER.md`. Keep connection details and `.env` out of the commit.

### Which parts need browser JavaScript?

Open the local quest board and disable JavaScript for that site in your browser’s developer tools. Reload the board. Use a fresh title, leave the hero blank, save the card and delete it. You can follow links and send these forms with scripts off. A normal page load gives you the next screen.

Try **Can you read the page with scripts off?** in Kofu’s [Server rendering guide](https://kofu.codecomeup.com/docs/rendering/). Read the first heading, then try **Say hello**. Turn scripts back on, reload and repeat. Which interaction needed a click handler? Which pages already contained their headings in the very first response?

## Side quests

Open [MambaView](/docs/basics/mambaview/) and build a list with two links. Change the indentation so that both links land inside one list item. Check the HTML and put each link back in its own item.

Then open [MambaView hardcode](/docs/fancy/mambaview-hardcode/). Change the fixed guild name in the frame while passing two different page titles as data. Which value could you change without rebuilding a compiled template?

Sketch the **mediator** role of the controller. Which function knows about the HTTP request and the model? Which one knows how to draw a form? Trace the **chain of responsibility** for a stylesheet request and mark the first function that sends a response.

## Before next session

Keep both routers. In [The Courier](/learn/4-8-the-courier/) you’ll work on the JSON replies under `/api/quests`. Compare a successful form submission with the keeper’s JSON create. What can a program do with a 201 and a card in the response body that Beryl’s browser needed another request to do? Stop A with Ctrl-C and keep the practice database for next time.
