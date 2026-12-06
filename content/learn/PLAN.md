---
title: The Super Coder course on MambaScript: PRD and session map
section: learn
status: product requirements; the sessions are written in the next round
description: The 79-session MambaScript 2.0 Super Coder course: what is kept, what is added, the voice, the cross-reference contract, the licensing rules and the production order.
---

# The Super Coder course, rebased on MambaScript

The JavaScript edition of "I Respawned As A Super Coder In A World With AI" will never be released.
The MambaScript edition is the only one. This document is its product requirements: everything the
course content must satisfy before a session is accepted. The sessions themselves are written after
this round of the compiler work; the docs, the book, the examples and the test corpora they lean on
are already in place.

## 1. What is kept (nothing is shrunk)

- All **66 original sessions** plus 13 language sessions: **79 sessions**, 3 acts, 12 units,
  27 suggested weeks at 3 sessions a week. Titles and hooks teach MambaScript 2.0; the
  `say` lines, the side quests, the checkpoints, the simulated terminals, the save points, the
  verification ledger and its gates.
- The eight fixed H2s of a session, the learner-state ledger, the Super Coder voice (hand-written,
  second person, one idea per paragraph, no filler).
- The library's 226 pages (algorithms, data structures, practice, languages, system design, design
  patterns, security, mindset, explained), which gain the docs tiers as side quests.
- The registry contract: if a page is not in the sitemap it must not exist; every page has an ID, a
  URL, a source and acceptance criteria.

## 2. What changes

Every JavaScript artefact becomes MambaScript 2.0. Every `run=` block compiles with `--strict` under
both parsers and prints `ok:`; every code block in prose compiles. Where a session taught a
JavaScript construct, it teaches the MambaScript construct and shows the JavaScript it compiles to
in an "If you already know JavaScript" aside, so a learner who later reads JavaScript recognises it.

## 3. What is added (new sessions, never replacements)

Unit 3 ("My Cheat Code Turned Out to Be MambaScript") grows from 6 to 19 sessions; each new session links its docs pages and is linked back by them:

| New session | Teaches | Docs pages |
|---|---|---|
| Words instead of symbols | `is`, `isnt`, `and`, `or`, `not`, `has`, `yes`/`no`, `nothing`/`missing`, `make`, `areYouA` | basics/words-instead-of-symbols, basics/comparisons |
| Everything is an expression | `if`/`consider`/`attempt` as values, loops that collect, implicit return | hard-parts/everything-is-an-expression |
| Comprehensions, ranges and slices | `(x for x in xs when …)`, `[1..n]`, `by`, `list[1..3]` | basics/ranges, fancy/comprehensions, fancy/slices |
| Blueprints and `@` | `blueprint`, `constructor: (@x) ->`, `inheritsFrom`, `super`, statics | basics/blueprints, hard-parts/this |
| Structs and types | `struct`, `::` annotations, nullable, arrays, function types, `--strict`, the warning messages | basics/types, hard-parts/types-in-depth |
| `waitForIt` | async functions without the keyword, `waitForAll`, errors in async code | basics/waitforit, hard-parts/asynchrony |
| Scope and closures | how MambaScript declares variables, hoisting as compiled, `do`, closures in loops | hard-parts/scope-and-closures (YDKJS depth) |
| The `@` rules | the four call-site rules, detached methods, `=>` | hard-parts/this (YDKJS depth) |
| Types and coercion | `is` is strict, truthiness, `NaN`, why there is no `==` | hard-parts/types-and-coercion (YDKJS depth) |
| Generators and iterators | `yield`, `yield from`, `forEvery x from`, async generators | hard-parts/iterators-and-generators |
| Modules | `grab`/`share`, CommonJS and ES modules, the loader, `import()` | basics/modules, hard-parts/modules-in-depth |
| Reading your compiled JavaScript | `mamba -c -p`, `var` hoisting, `cache$`, `accum$`, `this$`, the helpers | hard-parts/reading-the-compiled-javascript |
| Regular expressions | `/re/g`, heregex with comments and interpolation | hard-parts/regular-expressions |

Other units: Unit 2 ends with the static template and the three rebuilt sites (kingchrissy, Eleven28,
Devonie's trip) as design studies; Unit 4 builds MambaScript Cafe (`mamba-goat-cafe`, following its
9-chapter build guide) and the Cookout API; Unit 5 adds "Prompting for MambaScript" (the RTTPOC
packets and the agent skill); Unit 7 uses `mambascript/jest`; Unit 9's TypeScript session becomes
"Types in MambaScript, with TypeScript for comparison" (docs/vs-typescript) and its data-structure
sessions use the `tdd/course` corpus; the Smooth MambaScript book chapters are the pre-Unit-3
on-ramp and the source of the quirks pages.

## 4. Voice and licensing

- Hand-written Super Coder voice; the learner-state ledger is kept for every session; no summaries,
  no condensed rewrites, no "shortcuts to just get the text out".
- You Don't Know JS (Kyle Simpson) is a topic list and a "Go deeper" link with the attribution line;
  its text and code are never adapted (CC BY-NC-ND 4.0). Smooth CoffeeScript/MambaScript is adapted
  with attribution (CC-BY 3.0). coffeescript.org's reference is adapted with attribution (MIT). The
  course and the examples are the author's own.

## 5. Cross-reference contract

Every session's front matter lists its `docs:` pages; every docs page lists its sessions in "In the
course". The site build fails when a link points at a page that does not exist in either direction
(the registry gate), and the coverage matrix (`docs/coverage.md` in the compiler repo, extended by
the site) fails when a language feature has no session.

## 6. Production order

1. Unit 3 (the language unit) in full, because every later unit depends on it.
2. Units 1 and 2 (environment, HTML/CSS) with the static template and the three site studies.
3. Unit 4 (MambaScript Cafe and the Cookout API), following the build guide chapter by chapter.
4. Units 5 to 8 (prompting, cloud, testing, teamwork).
5. Units 9 to 12 (algorithms with the course corpus, security, business, capstone).
Each session is accepted when its `run=` blocks print `ok:`, its code blocks compile strictly under
both parsers, its docs links resolve both ways, and the voice review passes.

## 7. Session map (79 MambaScript sessions; 27 suggested weeks)

| Session | Week | Title | Subtitle | Hook |
|---|---|---|---|---|
| **Unit 1** | | **I Woke Up in a Terminal and All I Had Was a Blinking Cursor** | Command line, Unix basics, Git, GitHub, dev environment setup | Artifact: Dotfiles repo and scripted dev environment |
| 1.1 | 1 | Welcome to the New World | Terminal, Shell, and Your Dev Environment | Day one. You wake up in front of a blinking cursor, learn to talk to the machine, and build your first folders and files without touching the mouse. |
| 1.2 | 1 | Your Status Screen | Filesystem Navigation, Pipes, and Permissions | In the first session you learned to talk. Today you learn to see: where you are in the tree, what is around you, how to chain commands into combos, and why a file sometimes refuses you. |
| 1.3 | 1 | Save Points and Respawns | Git Init, Commit, Branch, Merge | Three hours of work, one careless edit, everything gone. In a game that never happens, because you saved before the boss. Git is the save system for your code: snapshots you can return to, timelines you can try things in, and a merge that joins the best of both. |
| 1.4 | 2 | Guild Sync | GitHub, Remotes, Pull Requests, and Your Dotfiles | Everything you have built lives on one laptop. If the laptop dies, the work dies with it. Today the save system goes online: you prove who you are with a key, push your repositories to GitHub, open your first pull request, and ship the project every developer eventually builds, a dotfiles repo that can set up a new machine in one command. |
| 1.5 | 2 | The Scribe's Hand | The Shell as a Language, and the Setup Script You Can Read | Your dotfiles repo ships a seven-line setup script, and you can read every line of it. The full one has branches, a loop and a function, and you cannot read those yet. Today you learn the shell's sentence shapes one at a time, write down what each will print before you run it, and then assemble the script that sets up a new machine in one command. |
| **Unit 2** | | **The First Skill I Learned in This World Was Making Things Pretty** | Semantic HTML, CSS fundamentals, Flexbox, Grid, responsive design, animations, BEM | Artifact: Personal landing page deployed on GitHub Pages |
| 2.1 | 2 | The Skeleton Frame | Semantic HTML and How the Web Works | Everything you have built so far is a black screen and white text. Today the work becomes something a person can see. A web page is a file a server sends because a browser asked, and HTML is the language that file is written in: a skeleton of named regions, not a programming language, and not a pile of boxes. |
| 2.2 | 3 | Armor and Cosmetics | CSS Fundamentals, the Cascade, and Specificity | The skeleton from last session is sound, and it looks like a form from 1997. CSS is the armor: a separate file of rules that says which elements look like what. The work today is the system underneath the paint, because a rule that does not apply is almost never a mystery. It lost a fight you can learn to referee. |
| 2.3 | 3 | Formation Magic | Flexbox, CSS Grid, and Responsive Design | The armor is on, and everything is still one column. A navigation bar, a row of cards, a sidebar beside the story, a page that rearranges when the window gets narrow: that is layout. Flexbox handles one direction. Grid handles both. You write the small screen first, and each wider screen adds to it. |
| 2.4 | 3 | Enchantments | Animations, Transforms, Images, and BEM | The page is structured, colored, and arranged, and it is still a still picture. A hover that eases, a card that lifts, a spinner that turns, a photograph that fits its frame: motion and fit are how a page tells you it can be touched. The names have to stay readable while you add them, which is what BEM is for. |
| 2.5 | 4 | The Character Sheet Forge | Build and Deploy Your Landing Page | Five sessions of skeleton, armor, formation and motion become one page with your name on it, and today it goes on the internet at a URL you can send to anyone. Then you prove the page a visitor gets is the page you built: on a phone, from the keyboard, with every path resolving under the prefix GitHub gives you. |
| **Unit 3** | | **My Cheat Code Turned Out to Be MambaScript** | MambaScript 2.0 fundamentals, functions, blueprints, types, DOM manipulation, events, browser game | Artifact: Browser game deployed on GitHub Pages (Project 1) |
| 3.1 | 4 | Mana Basics | Variables, Data Types, Operators, and Control Flow | Your first mana bar: where values live, the seven kinds they come in, and how a program picks a road. |
| 3.2 | 4 | Spell Crafting | Functions, Scope, Closures, and Array Methods | Write the incantation once, name it, and cast it anywhere; then learn why some spells remember. |
| 3.3 | 5 | The Proving Grounds | Destructuring, copying, counting, and three problems without a net | You can follow an example. Today you find out whether you can work without one: three dots, honest copies, the counting reduce, and three small problems on your own spellbook with no scaffolding and a worked answer only after you have tried. |
| 3.4 | 5 | Objects and Orcs | Object-Oriented Programming with MambaScript Blueprints | One blueprint, five hundred knights, and the word that keeps losing its character. |
| 3.5 | 5 | Casting on the World | The DOM, Events, and Dynamic Interfaces | Your MambaScript leaves the training dungeon: select a corner of the page, change it, and make it answer when someone clicks. |
| 3.6 | 6 | The Arena | Build and Deploy Your Browser Game | Project day. Everything from Unit 3 becomes one playable, deployed game with a URL you can hand to anyone. |
| 3.7 | 6 | Words Instead of Symbols | is, isnt, and, or, not, has, yes, no, nothing, missing, make, areYouA | The symbols you learned to squint at become words you can say out loud; every comparison is strict and the program reads like a sentence. |
| 3.8 | 6 | Everything Is an Expression | if, consider and attempt as values; loops that collect; implicit return | A branch has a value, a loop hands back a list, and the last line of a function is what it returns: the rule that removes half the plumbing. |
| 3.9 | 7 | Comprehensions, Ranges and Slices | (x for x in xs when ...), [1..n], by, list[1..3] | One sentence that builds a list, counts a range in either direction, or copies a stretch of a list without touching the original. |
| 3.10 | 7 | Blueprints and @ | blueprint, constructor: (@x) ->, inheritsFrom, super, statics | Five hundred knights from one blueprint, with @ for the knight in hand and inheritsFrom for the kind of knight it is. |
| 3.11 | 7 | Structs and Types | struct, :: annotations, nullable, arrays, function types, --strict and the warnings | Say what shape a value has and let the compiler tell you, in a sentence with a fix, where you broke the promise. |
| 3.12 | 8 | waitForIt | async without the keyword, waitForAll, errors in async code | The function that waits becomes async by itself; one word in the right place and the callbacks are gone. |
| 3.13 | 8 | Scope and Closures | how MambaScript declares variables, hoisting as compiled, do, closures in loops | Where a name lives, why a loop's closures share it, and the one-word fix (do) when they should not. |
| 3.14 | 8 | The @ Rules | the four call-site rules, detached methods, => | What @ means depends on who called the function; four rules, one arrow, and no more lost @. |
| 3.15 | 9 | Types and Coercion | is is strict, truthiness, NaN, why there is no == | Every comparison is strict, the falsy values fit on one hand, and the one trap (NaN) has a name. |
| 3.16 | 9 | Generators and Iterators | yield, yield from, forEvery x from, async generators | A function that pauses and hands out values one at a time, and the loop that walks anything that can be walked. |
| 3.17 | 9 | Modules | grab, share, CommonJS and ES modules, the loader, import() | grab what you need, share what you made; the same file runs as a CommonJS module or an ES module. |
| 3.18 | 10 | Reading Your Compiled JavaScript | mamba -c -p, var hoisting, cache$, accum$, this$, the helpers | Open the JavaScript your program became and read it line by line; nothing in it is magic. |
| 3.19 | 10 | Regular Expressions | /re/g, heregex with comments and interpolation | Patterns that read like a paragraph: a heregex with comments beside each piece, interpolating the words you already have. |
| **Unit 4** | | **My Party Runs on MambaScript: Mongo, Express, React, Node** | MambaScript on Node.js, Express, REST and MVC, MongoDB, Mongoose, MambaView, JSON APIs, bcrypt and JWT, Decision with React, many-to-many relationships | Artifact: MambaScript Cafe and the Cookout API, then a guild hall with accounts, an inbox and an inventory |
| 4.1 | 10 | The Runtime Beyond the Browser | What Node.js is, and what Express is | Your MambaScript leaves the page. The mamba command compiles and runs it on Node.js, and Express turns that process into a server. |
| 4.2 | 11 | The Waiting Room | Promises, waitForIt, and the three ways a request ends | A request leaves your process and nothing comes back for a while. Today you learn what a promise is, how waitForIt waits on one, and how to tell a server that said no from a server that never answered. |
| 4.3 | 11 | The Listening Door | Create a server with Express | One process, one port, and a stack of functions. Today you build the door: routes, middleware, and an error handler that actually answers. |
| 4.4 | 11 | The Counter's Three Laws | REST, MVC, and JSON | A URL is not a page. It is a noun, the method is the verb, and the body is JSON. MVC is how you keep those three from collapsing into one file. |
| 4.5 | 12 | The Vault | MongoDB and databases in general | A variable dies when the process dies. A database is the other kind of memory: documents on disk, queried by fields, shared by every request. |
| 4.6 | 12 | The Vault Keeper | Mongoose and ODMs | MongoDB will store whatever you hand it. Mongoose is the keeper at the door: a schema, a model, validators, and queries that return promises. |
| 4.7 | 12 | The Paper Ledger | Server-rendered HTML with MambaView, Express, Mongoose, and INDUCES | Before React, the server sends the page. Seven routes, one resource, plain HTML and CSS. The name of the seven is INDUCES. |
| 4.8 | 13 | The Courier | A RESTful API that returns JSON | The same quests, with the HTML left behind. The client sends JSON and receives JSON. Status codes do the talking that a redirect used to do. |
| 4.9 | 13 | Seals and Signets | bcrypt, JWT, and authentication with curl | No React yet. A password becomes a hash, a login returns a signed token, and the next request carries that token in a header. The server is the only thing that believes it. |
| 4.10 | 13 | The Illusionist's Primer | React with Decision and MambaScript | The page stops being a string you send once. Decision lets you describe React UI in MambaScript. React renders that description from state. Change the state, and React updates the DOM. |
| 4.11 | 14 | The Second Circle | Effects, forms, and shared state | State inside one component is not enough. Today the data lives above the children that need it, and effects are reserved for synchronizing with something outside React. |
| 4.12 | 14 | The Quest Slate | A MambaScript and Decision todo on your API, with JWT auth | The pieces meet. A todo list written with Decision and React, a MambaScript JSON API in Express, a token from the login you already proved with curl. The screen waits for the server before it says saved. |
| 4.13 | 14 | The Second Contract | Another CRUD app with the same JWT auth | You have built this shape once, with the notes open. Today you build it again, a spellbook instead of a todo list, and the notes stay closed until something actually breaks. |
| 4.14 | 15 | Blood Oaths | Many-to-many relationships with Express and Mongoose | A spell has one owner. A party has many members, and a member stands in many parties. That second sentence is a different shape, and Mongoose will not invent it for you. |
| 4.15 | 15 | The Guild Hall | Messages, inventory, and a small social world | The unit's project. Accounts you already know how to seal, an inbox between them, and a pack of potions, weapons, and armor. Not every link is many-to-many. You have to say which is which. |
| **Unit 5** | | **Turns Out I Had a Cheat Skill All Along: Prompt Engineering** | RTTPOC framework, advanced prompting, Claude Code, Cursor, agentic workflows | Artifact: Feature rebuilt with AI tools, documented prompt chain |
| 5.1 | 15 | Awakening the Cheat Skill | The RTTPOC Prompt Framework | Four units in, you have been casting at the model without an incantation. Today you learn one: Role, Task, Tone, Purpose, Output, Constraints, and a rubric that says whether the answer passed. |
| 5.2 | 16 | Advanced Incantations | Prompt Patterns, Context Windows, and Iteration | The six lines stay. Today you stack three techniques on them: examples from your own handlers, reasoning before writing, and prompts chained so one answer is the next one's context. The hall gets an unread count, built in the chat and verified with curl. |
| 5.3 | 16 | Summoned Familiars | Claude Code, Cursor, and Agentic Workflows | The model stops answering in a tab and starts editing files. Today you install one agent, give it a file of facts it reads before every task, put a branch under it, and let it make one scoped change to the hall that you review line by line and can revert completely. |
| 5.4 | 16 | Cheat Skill Trials | Rebuild a Feature at 10x Speed | The trial. Pick one feature of the hall you built by hand, write its acceptance cases down, delete it on a branch, and have the agent rebuild it to the same contract while a clock runs. The number you get is the number you get; the log is the evidence, and main gets the merge. |
| **Unit 6** | | **I Bought Land in the Cloud and Nobody Can Stop Me** | VPS, SSH, Nginx, reverse proxies, DNS, SSL, deployment | Artifact: Project 2 deployed to a real VPS with custom domain and HTTPS |
| 6.1 | 17 | Claiming Territory | Cloud Machines, SSH, and Server Setup | Everything you have built runs on your laptop. Today you rent a Linux machine in a data center, reach it with the key you already own, close every door but three, and leave it waiting for the guild hall. |
| 6.2 | 17 | The Gatekeeper | Nginx, Reverse Proxies, and Process Management | Your server has an address and nothing answering it. Today Nginx takes the public door, a Node process waits behind it on a loopback port, and pm2 brings that process back after a crash and after a reboot. |
| 6.3 | 17 | The Teleportation Network | DNS, Domains, and SSL Certificates | Nobody will type your IP address. Today you register a name, point it at the droplet with one A record, and let certbot fetch a certificate so the browser shows a lock instead of a warning. |
| 6.4 | 18 | Opening the World Gate | Deploy Your Full Stack App to the Internet | The server has a name, a lock, and a placeholder page. Today the guild hall moves in: a cloud database, a .env Node reads on the server, hall-api under pm2 on 4100, the compiled MambaScript client from webpack behind Nginx, and a deploy script you can run again. |
| **Unit 7** | | **The Training Dungeon Was Full of Edge Cases** | Jest, unit testing, Supertest, integration testing, Playwright, E2E, CI basics | Artifact: Comprehensive test suite for Project 2 |
| 7.1 | 18 | Sparring Grounds | mambascript/jest, Unit Testing, and the TDD Mindset | The guild hall is live and you have clicked through every screen. Nothing proves it except your memory. Today you write the first test that can fail, watch it fail on purpose, and learn why that red run is the whole point. |
| 7.2 | 18 | Dungeon Trials | Supertest, API Testing, and Integration Tests | You proved the inbox by hand in 4-15 and wrote four statuses in a note. Today those four lines become four tests that send real requests through the real router into a database that exists only to be wiped. |
| 7.3 | 19 | The Gauntlet | Playwright, E2E Testing, and CI Basics | Nobody uses the hall with curl. Sera uses the page. Today a browser you never touch logs in as Sera and reads Bran's letter, and then GitHub runs that same journey, and every Jest file, on a machine you will never see. |
| 7.4 | 19 | Clearing the Training Dungeon | Build a Real Test Suite | Green is not the same as safe. Today you list what would actually hurt a person using the hall, give each risk a test at the cheapest layer that can catch it, prove the suite from a clean clone, merge add-tests into main through a pull request, and write a report that says exactly what was and was not checked. |
| **Unit 8** | | **I Became the Guild Leader and Had to Actually Plan Things** | User research, empathy mapping, user stories, Agile, SCRUM, sprint planning | Artifact: Product spec and sprint plan for capstone idea |
| 8.1 | 19 | Listening at the Tavern | User Research, Interviews, and Empathy Maps | The guild hall is built. Nobody asked for it. Today you pick the capstone idea in one afternoon, open its repo, write seven questions that cannot be answered with a polite lie, and book the people who will answer them. |
| 8.2 | 20 | The Quest Board | User Stories, Backlogs, and Prioritization | An idea sentence and one practice interview become a backlog: fifteen to twenty user stories, each tagged evidence or assumption, acceptance examples for the top five, a MoSCoW cut, RICE scores, and a board with four columns where the capstone will be built. |
| 8.3 | 20 | Guild Operations | Agile, SCRUM, Sprints, and Retros | A board on the wall does not clear dungeons. Today every Must story gets a size, the backlog becomes the four sprints Unit 12 actually runs, Sprint 1 gets a goal that fits, and you run your first retrospective on the work you already did in Unit 7. |
| 8.4 | 20 | Field Work | Real User Interviews and Sprint Planning | Three real people have talked to you. Today their words become a combined empathy map, a set of insights with counts instead of adjectives, a backlog revised line by line with a reason for every change, and the product spec that Unit 12 opens on its first morning. |
| **Unit 9** | | **The Ancient Runes Were Types and the Trials Were Algorithms** | MambaScript structs and type annotations, strict checking, TypeScript comparisons, Big O, data structures, algorithms, system design | Artifact: A strictly checked MambaScript project plus system design document |
| 9.1 | 21 | Ancient Runes | Types in MambaScript, with TypeScript for Comparison | A struct describes a shape, an annotation states a promise, and --strict checks the promises the compiler can see. Today you validate unknown JSON at runtime, then carry the checked values through your MambaScript program. |
| 9.2 | 21 | Trial of Blades | Arrays, Objects, Big O, and Core Data Structures | A lookup that takes a millisecond at a thousand rows takes six seconds at a hundred thousand. Today you measure that on your own machine, learn to say why, and build the three structures that make the shape of the growth a choice instead of a surprise. |
| 9.3 | 21 | Trial of Wits | Algorithm Patterns and Whiteboard Practice | A pattern is not a trick to memorize. It is what the structure of the input allows. Today you write the slow version first, keep it as the oracle, and let it prove that the fast version you wrote next gives the same answers. |
| 9.4 | 22 | Trial of Patience | Attacking a Problem You Have Not Seen | Six problems you have not seen, one method you have. Today you take the best single trade from a restatement to a bench line, pause when the fast version agrees with the brute force on paper, and then run the same method five more times without the page holding your hand. |
| 9.5 | 22 | Grand Architecture | System Design Fundamentals | Your product spec says what the capstone does. Today you write the document that says how it will hold up: a workload you estimated, boxes you can defend, one request traced through them, one failure walked through, and one decision recorded with its reasons. |
| 9.6 | 22 | The Runesmith's Forge | Strict MambaScript Boundaries and a Design Doc | The guild hall works and has tests. Today you strengthen its boundaries with structs, annotations and runtime validation, one boundary at a time. Strict compilation and the Unit 7 suite keep you honest; the design document records the choices your capstone will inherit. |
| **Unit 10** | | **I Learned to Ward My Kingdom Before the Hackers Came** | OWASP, security, Stripe, paid APIs, webhooks, LLM integration, cost control | Artifact: Capstone with payments and AI feature, securely integrated |
| 10.1 | 23 | Barrier Magic | OWASP, Input Validation, and Secrets Management | The capstone gets its first line of code today, copied from the hall you already trust, and then it gets a barrier: every body validated into a shape you chose, headers Helmet sets for you, a limiter on the login door, and a process that refuses to start without its secrets. |
| 10.2 | 23 | Sealed Gates | Stripe, Paid APIs, Webhooks, and Rate Limits | The capstone takes its first payment today, in test mode, on a checkout page Stripe hosts. Your server picks the price, Stripe sends a signed event, and an order flips from pending to paid exactly once, no matter how many times the same event arrives. |
| 10.3 | 23 | Binding the Great Spirits | LLM APIs, Safe Integration, and Cost Control | The capstone gets its one AI feature today: a route that sends a bounded document to Claude from the server, streams the answer back over SSE, treats the document as data rather than orders, and reserves a slice of the user's daily token budget before it spends a single one. |
| 10.4 | 24 | Warding the Kingdom | Add Payments and AI to Your Capstone | Today the capstone goes live. You write the security audit with a piece of evidence beside every line, put a second limiter and an off switch on the AI routes, and deploy the API, the page, and a database to Railway so that from next session on the capstone is a URL and not a folder. |
| **Unit 11** | | **The Nobles Wanted Equity and I Had to Learn Their Language** | Crowdfunding, angel investing, SAFEs, term sheets, VC, pitch decks, fundraising | Artifact: Pitch deck and one-page financial narrative |
| 11.1 | 24 | Rallying the Villagers | Crowdfunding, Community Rounds, and Pre-Sales | Your capstone is live and takes test payments. Before anyone hands you money, you decide whether you need it at all, and you model what a pre-sale leaves in the bank after fees, delivery, and refunds. |
| 11.2 | 24 | The Noble Houses | Angel Investors, SAFEs, and Term Sheets | A noble offers gold for a share of the treasure. Today you read the post-money SAFE, run four conversion scenarios until the arithmetic is yours, and find the red flags in a one-page term sheet before you ever see a real one. |
| 11.3 | 25 | The Royal Court | Venture Capital, Pitch Decks, and the Raise | A venture fund's arithmetic decides what it can invest in before it ever sees your deck. Today you run that arithmetic, decide honestly whether your capstone fits, and start the twelve slides around the product you already deployed. |
| 11.4 | 25 | War Council | Pitch Deck and Financial Narrative Workshop | No new theory. You build the month-by-month cash model, let it overrule the slides it disagrees with, record the five-minute pitch against your live product, and score it yourself with the questions an investor would ask. |
| **Unit 12** | | **The Final Boss Was a Live Demo and I Won** | Capstone sprints, feature completion, testing, deployment, demo day | Artifact: Deployed, tested, secured capstone product with pitch deck |
| 12.1 | 25 | Sprint 1 — Foundation | Core Features and Architecture | Your capstone already exists, already runs, and is already deployed. Sprint 1 is the day you stop guessing which Must-haves are finished and prove it, one slice at a time, against the plan you wrote in Unit 8. |
| 12.2 | 26 | Sprint 2 — Build | Feature Completion and Integration | The Must-haves agree with the plan. Sprint 2 builds the Should-haves that survived the cut and gives the core flow one status string that decides what every button does, so a double click, a failed save, and an empty list each do exactly one thing. |
| 12.3 | 26 | Sprint 3 — Harden | Testing, Security, and Deployment | No new features today. Sprint 3 freezes one commit, runs the whole test tree against exactly that commit, attacks the ownership rules with a second account, restores a backup somewhere disposable, and redeploys with the path you already own. |
| 12.4 | 26 | Sprint 4 — Polish | Final Touches and Presentation Prep | The candidate is live. Sprint 4 hunts bugs as a stranger, gives every screen its loading, empty, and success sentences, adds the 404 page, writes a README someone can run from, and records the five-minute demo for the first time so you can watch it back before it counts. |
| 12.5 | 27 | Coronation Day | Demo Day, Launch, and Your Next Quest | At the end of the path, you record the demo that counts on the live URL, answer the five questions a reviewer would ask, score your own capstone against a hundred points, and hand the product to the person who will run it next: you. |
