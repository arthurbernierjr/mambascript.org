---
title: The Skeleton Frame
subtitle: Semantic HTML and How the Web Works
hook: "Your Quest Log has a home on GitHub. What would it take to turn it into a page a visitor could navigate? Today you write the HTML and inspect the tree the browser builds from it."
read: 60
artifact: "A repository called html-css-foundations with seven real pages: index.html, the adventure log; elements.html, every text element you will use this unit; form-demo.html, a contact form whose labels focus their fields; blog-post.html and registration.html; guild.html, the Adventurer's Guild board, with quests, a members list, a join form and a table; and about-me.html, the plain page the next session dresses, committed and pushed"
diagrams:
  - fig1-request-cycle
  - fig2-document-anatomy
  - fig3-semantic-skeleton
  - fig4-element-shapes
  - fig5-form-wiring
docs:
  - /docs/basics/mambaview/
say:
  - "a page is a response: the browser asks, a server sends a file, the browser builds a tree and paints it"
  - "HTML is markup, not a programming language: it names structure, it does not decide anything"
  - "head is for the browser and header is for the reader; a page has exactly one main"
  - "use the element that names the content; div and span are what you use when nothing semantic fits"
  - "a label's for and an input's id are the same string, or the form fails the people who need it most"
---

## The hook

You have a Quest Log. Picture a visitor arriving at the guild board with a single question. Where do I sign up? Today you’ll give that visitor a link to follow, a heading to land on and a form they can fill in.

> *The skeleton had been in the ground a long time before anyone hung a lantern on it. Ribs, spine, a skull with the jaw still hinged. The adventurer stood over it and understood, for the first time, that a body is not the clothes. The clothes come later. First there is a frame that says where the head goes, where the hands go, and which way is up. Get the frame wrong and no amount of armor hides it.*

This unit is the visual layer, the part of the web people see, read, and touch. Every site you have ever used is two technologies at its core. **HTML** is the skeleton: the structure and the words. **CSS**, next session, is everything hung on that skeleton, the skin and the armor and the glow. By the end of the unit you will have built a personal landing page and put it on the internet, where anyone can open it. Today is only the skeleton, and the skeleton is the part people skip, and the part that makes the rest of the unit easy or miserable.

Work in three rounds. First, follow one request and build the adventure log. Next, make a reference sheet and a contact form. Then use those three pages as your field guide for a blog post, a registration form, a guild board and the about page you’ll style next session. Give yourself a break between rounds.

The stages on this page are the browser. Each one is the markup, mounted as a real document, and the script under it does not decorate anything. It walks the tree the browser built and prints it, which is the whole lesson: you write text, the browser builds a tree, and the tree is what every later tool, including CSS and MambaScript, actually works on.

## The idea

### A page is a response

When you type `https://adventurer.example/index.html` and press Enter, a sequence of small, ordinary things happens, fast enough that it feels like one. None of them is magic, and all of them have names.

The **host name** here is `adventurer.example`, between `https://` and the next slash. The `.example` ending marks this as a fictional address. On a real site, your browser normally asks a **resolver** to find the host’s IP address. A resolver checks its cache and, if needed, asks a series of name servers until it finds the answer. That system is **DNS**. If the name can’t be resolved, the browser has no address to contact and the page request stops here.

For this HTTPS request the browser establishes a secure connection using TLS and speaks **HTTP**, the HyperText Transfer Protocol, which defines how a browser requests a resource and how the server replies. The browser sends a **request**: a method, almost always `GET` when you are just looking; a path, `/index.html`; the host; and a handful of headers, including which languages you read and which formats you accept. The **server**, a program on that machine whose job is to answer these, sends a **response**: a status code, headers of its own, and a body. `200` means here it is. `404` means the requested resource was not found. `301` means it moved and here is the new address. For this page the body is HTML. A server can read it from a file or generate it on demand. Nothing has been drawn yet. The browser builds a tree as it reads the HTML. It requests stylesheets, images and scripts as it discovers them, and can paint the first part of the page while other resources are still loading.

![](diagram:session-2-1/fig1-request-cycle)

A restaurant order is a useful first picture of the request cycle. The browser orders a page and the server sends back the HTML. Then the browser spots a portrait in the order and sends another request for the image. If the portrait is missing, which request will get the 404? We’ll check that on your own page.

Two words that fall out of this, which you will use for the rest of the path. A **URL** is the whole address: scheme (`https`), host, path, and sometimes a query string after a `?`. A **client** is whoever asked. The server does not know or care that a human is sitting there. It answered a request.

### The document

Use this short document structure for every HTML file in the unit.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Page</title>
</head>
<body>
    <h1>Hello, World!</h1>
    <p>This is my first web page.</p>
</body>
</html>
```

![](diagram:session-2-1/fig2-document-anatomy)

Line by line, because you are going to type this by hand today and the editor's shortcut is a trap until you can.

`<!DOCTYPE html>` is not an element. It is a declaration, and it is line one with no exceptions. It tells the browser to use the modern rules. Leave it out and the browser falls back to compatibility behaviour from twenty years ago, and your page will do strange things you will blame on CSS.

`<html lang="en">` is the root. Everything else is inside it, and the `lang` attribute is the language of the page. A screen reader chooses a voice from it. A search engine reads it. Set it to the language you actually wrote, and change it when you change languages.

`<head>` holds metadata, some of which appears outside the page itself. Inside it, today, three things. `<title>` is the name of the tab and often supplies the title for a search result; write it as if it is the only thing someone reads, because often it is. `<meta charset="UTF-8">` says the file is Unicode, so a name with an accent or a CJK character survives. `<meta name="viewport" content="width=device-width, initial-scale=1.0">` tells a phone to lay the page out at the phone's width instead of pretending to be a desktop and shrinking. You will care about this deeply in Session 2.3. Put it in every file from now, including the ones that are not pretty yet.

`<body>` contains the page a visitor uses. A `<header>` belongs here and introduces a page or one of its sections. Put the words you want to see on the tab in `<title>` inside `<head>`. Put the title you want a visitor to read on the page in a heading inside `<body>`.

The editor will offer to type all of this for you: in VS Code, `!` and then Tab. Use that after this exercise. Today, type it, so that when the shortcut inserts something you did not expect, you can see which line is wrong.

### Naming the regions

HTML is a **markup language**. The marks around the words tell the browser what each part does in the document. HTML names the quest title, CSS chooses how it looks and MambaScript can give your reader a way to mark that quest complete.

An element is written with an opening tag, the content, and a closing tag: `<p>Hello.</p>`. The closing tag repeats the name with a slash. Some elements hold nothing, so they have no closing tag and no interior: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`. Those are **void** elements. Writing `</img>` does not make you careful. It makes the parser do extra work to throw your close tag away. Attributes sit on the opening tag only, as `name="value"`: `<a href="https://developer.mozilla.org">MDN</a>`. The `href` is where the link goes. The words between the tags are what a person clicks, and they must say where it goes, because "click here" says nothing to someone who is hearing the links read out as a list.

Elements nest, and they nest into a tree. A heading contains text. A list contains list items. A list item contains text, or another list. The browser's whole model of your page is that tree, and CSS and MambaScript both speak it. When you picture a page, picture the tree, not the pixels. The pixels are a decision the browser makes later, from the tree plus a stylesheet.

Now the part that separates a page someone can maintain from a page that merely appears. **Semantic** elements name what the content is. A `header` is the introductory region. A `nav` is the navigation. A `main` is the reason the page exists, and we’ll use one visible `main` per page. A `section` is a thematic group, and it has a heading. An `article` is a piece that would still make sense copied out and read alone: a post, a quest, a comment. An `aside` is related but not required. A `footer` closes the page or the article. None of these says anything about colour or position. A `footer` can be styled to sit anywhere. The name is the job, not the coordinates.

![](diagram:session-2-1/fig3-semantic-skeleton)

Read the navigation step in the semantic skeleton. A generic `div class="nav"` can look just like a `nav`, yet the class alone gives a screen reader no navigation landmark. With `nav` and `main`, a reader can jump directly to the links or to the central content. Good headings give them more stops along the way.

The rule you apply while writing, every time: is there an element whose name is what this region is? Use it. Reach for `div` only when the answer is no, a wrapper a stylesheet needs and no reader ever perceives. Reach for `span` on the same terms, for a run of text inside a line. Those two are real and necessary. They are not the default.

> **Note:** Three sentences to retire before you type anything. *HTML is a programming language*: it is markup, it describes, it does not run. *Use a div for everything and put the meaning in the class*: the class is invisible to the tools a reader depends on; the element name is not. *The head and the header are the same thing*: the head is the browser's metadata and is never painted, the header is a visible region, and you will write both in the next ten minutes.

The stage scripts are MambaScript 2.0. A named action can read like a sentence: `printHeading heading forEvery heading from headings`. `from` walks a DOM iterable. `String[]` means an array of strings, and `Number` annotates a numeric argument; these checked hints do not alter the document. The later language unit develops the syntax in full.

## The demonstration

You can follow today’s experiments by reading the HTML and predicting the output. In the MambaScript underneath, `present` prints what the browser found. The first script walks the tree one level at a time. Watch the indentation as it enters a section and comes back out.


The three walkthroughs give you `index.html`, `elements.html` and `form-demo.html`. Save the full documents for the log and form. For the reference sheet, wrap the stage markup in the document structure above. The stages use embedded images and start their titles at `h2` by convention. On your own pages, use `h1` for the page title.

Before the first file, the four shapes in Fig 4, because every line you are about to type is one of them.

![](diagram:session-2-1/fig4-element-shapes)

A pair, a void element, or an opening tag carrying attributes. Plus the outline rule, which Fig 4 puts under them because it is the rule people violate while thinking about font sizes. You have one `h1`, the page. Sections are `h2`. Things inside a section are `h3`. You do not skip from `h2` to `h4` because you wanted the `h3` size to be smaller; size is the stylesheet's decision, and it is the entire subject of the next session. Today the level means the depth, and the browser's default sizes are good enough to see the depth while you work.

Make a home for the unit beside your toolcheck folder. Start with the following command. If the project directory already exists, stop and inspect it before adding files.

```bash
mkdir -p ~/projects && cd ~/projects && mkdir html-css-foundations && cd html-css-foundations && git init -b main
```

Check `pwd` and `git status`. You want the new folder and an empty `main`. Check `git config user.name` and `git config user.email` too. Set your chosen public name and no-reply email here as in [Guild Sync](/learn/1-4-guild-sync/) if needed.

Pick **one** route to GitHub. In the browser, create an empty private repository called `html-css-foundations` and run `git remote add origin git@github.com:YOU/html-css-foundations.git` with your username. If you prefer the [GitHub CLI](https://cli.github.com/), sign in with `gh auth login`, check `gh auth status`, then run `gh repo create html-css-foundations --private --source=. --remote=origin`. Either way, check `git remote -v` and open the folder with `code .`. You’ll push after reviewing the pages and images.

One tool, and this is the session that puts it to work: the VS Code **Live Server** extension, `ritwickdey.LiveServer`. [Session 1.5](/learn/1-5-the-scribe-s-hand/)'s dotfiles `setup.sh` installed it, one `code --install-extension` per line of your extension list. Check with `code --list-extensions | grep -i liveserver`; it prints `ritwickdey.LiveServer`. If it prints nothing, install it with `code --install-extension ritwickdey.LiveServer`. Open only the project folder. Live Server usually serves it at `http://127.0.0.1:5500/` and reloads the browser every time you save, which is how you will watch every page in this unit.

**Walkthrough 1: the adventure log.** In `html-css-foundations`, create `index.html` and type this. Do not paste it over a file the editor generated until you have typed the boilerplate once yourself.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aria's Adventure Log</title>
</head>
<body>
    <header>
        <h1>Aria's Adventure Log</h1>
        <nav aria-label="Adventure log sections">
            <ul>
                <li><a href="#about">About</a></li>
                <li><a href="#quests">Quests</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <section id="about">
            <h2>About Me</h2>
            <p>I am a developer in training. I woke up in a terminal and decided to build things.</p>
            <img src="portrait.png" alt="A portrait of the adventurer, standing in for a photo still to be taken">
        </section>

        <section id="quests">
            <h2>Current Quests</h2>
            <article>
                <h3>Learn HTML</h3>
                <p>Master the skeleton of every web page. Status: <strong>In Progress</strong></p>
            </article>
            <article>
                <h3>Learn CSS</h3>
                <p>Make things look good. Status: <em>Coming Soon</em></p>
            </article>
        </section>

        <section id="contact">
            <h2>Contact the Adventurer</h2>
            <p>The contact form you build later in this session will go here.</p>
        </section>
    </main>

    <footer>
        <p>Built by Aria the Adventurer in 2026. Currently leveling up.</p>
    </footer>
</body>
</html>
```

Read the tree before you read the pixels. `header` holds the name and the `nav`. The navigation is a list, because it is a list: three places to go, in an order. Each link's `href` is `#about`, `#quests`, `#contact`, and each section has the matching `id`. That is an anchor. Clicking it scrolls to the element with that id, on the same page, with no request at all. `main` wraps the three sections and nothing else; the header and the footer are outside it, because they are not the unique content of this page. Each quest is an `article` with an `h3`, one level under the section's `h2`. `<strong>` is importance, and a screen reader can emphasise it. `<b>` draws attention to a word, such as a product name, without adding importance. `<em>` is stress, the word you would say louder. `<i>` marks a different voice or convention, such as a scientific name.

The image is the one line people ship wrong. `src` is the address of the file, relative to this HTML file, so `portrait.png` means "the png sitting next to index.html". `alt` is the text that stands in for the image when it cannot be seen: a reader with images off, a screen reader, a failed request. It describes the picture, it does not repeat the caption, and it is empty (`alt=""`) only when the image carries no information at all, a decoration. An image with no `alt` attribute at all is unfinished. On your machine, use a real file: copy any image you own into the folder and name it `portrait.png`, or change `src` to the name of the file you have. If you have no picture you want to use yet, make one: any image editor, a canvas of about 320 by 160, filled with one solid colour, saved as `portrait.png`. If you use a plain colour for decoration, give it `alt=""`. When you add an actual portrait, describe that image. Keep personal photos out of the project unless you want to share them. The stage cannot request one from another site, so it carries a small drawing inside the address itself, which is a fine trick and not how you will normally do it.

```html stage=adventure-log
<header>
    <h2>Aria's Adventure Log</h2>
    <nav aria-label="Adventure log sections">
        <ul>
            <li><a href="#about">About</a></li>
            <li><a href="#quests">Quests</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
    </nav>
</header>
<main>
    <section id="about">
        <h2>About Me</h2>
        <p>I am a developer in training. I woke up in a terminal and decided to build things.</p>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3Crect width='320' height='160' fill='%2316161A'/%3E%3Crect x='8' y='8' width='304' height='144' fill='none' stroke='%2300A868' stroke-width='3'/%3E%3Ctext x='160' y='88' fill='%23E8D800' font-size='18' text-anchor='middle' font-family='sans-serif'%3Eportrait%3C/text%3E%3C/svg%3E" alt="A portrait of the adventurer, standing in for a photo still to be taken">
    </section>
    <section id="quests">
        <h2>Current Quests</h2>
        <article>
            <h3>Learn HTML</h3>
            <p>Master the skeleton of every web page. Status: <strong>In Progress</strong></p>
        </article>
        <article>
            <h3>Learn CSS</h3>
            <p>Make things look good. Status: <em>Coming Soon</em></p>
        </article>
    </section>
    <section id="contact">
        <h2>Contact the Adventurer</h2>
        <p>The contact form you build later in this session will go here.</p>
    </section>
</main>
<footer>
    <p>Built by Aria the Adventurer in 2026. Currently leveling up.</p>
</footer>
```

```mamba live=adventure-log
# Walk the tree the browser built from the markup above. Indentation is depth.

walk = (node, depth :: Number, lines :: String[]) ->
  forEvery el from node.children
    id = if el.id then "#" + el.id otherwise ""
    lines.push "  ".repeat(depth) + el.tagName.toLowerCase() + id
    walk el, depth + 1, lines
  lines
stage = document.querySelector("header").parentElement
lines = walk stage, 0, []
present lines.join "\n"
present "main elements:", document.querySelectorAll("main").length, "(a page gets exactly one)"
present "img alt:", document.querySelector("img").getAttribute "alt"
present "The stage title is an h2. In index.html it is an h1."
present "ok: adventure-log"
```

Press **Run live** and read the console against the file. `header`, then `h2`, then `nav`, then a `ul` of three `li`, each holding an `a`. Then `main`, three `section`s, the quests section holding two `article`s. Then `footer`. That printout shows the element tree. A screen reader’s heading list shows only the headings in it. Count the `main` elements. There is one. Read the alt text. Would you know what the picture contributes without seeing it?

Save `index.html`, right-click the file in VS Code and choose **Open with Live Server**. Use the address it opens. Click **Quests** and look for `#quests` in the address bar. If all the sections already fit on the screen, the page may hardly move. Right-click the page and choose **View Page Source** to find the heading you typed. Live Server may also add a reload script.

**Find the missing portrait.** Open your browser’s developer tools, select **Network** and reload. Find the document request. Check the method and status, then look for your title under **Response**. Temporarily change only the image’s `src` to `missing-portrait.png` and save. Which row reports 404? The document still loads. Restore the filename and make sure the picture comes back.

**Walkthrough 2 · One of everything.** Create `elements.html` with the same boilerplate and a title of `HTML Elements Reference`. Use the following markup inside `body`. In your file change only the first heading, `HTML Elements Showcase`, to `h1`. Leave the section headings at `h2`.

```html stage=elements
<main id="top">
    <h2>HTML Elements Showcase</h2>
    <section>
        <h2>Headings</h2>
        <h2>Heading 2, a section</h2>
        <h3>Heading 3, a subsection</h3>
        <h4>Heading 4, only when an h3 needs splitting</h4>
        <h5>Heading 5, rare</h5>
        <h6>Heading 6, the floor</h6>
        <p>Do not skip levels. The size is not yours to pick today.</p>
    </section>
    <section>
        <h2>Text</h2>
        <p>A <strong>paragraph</strong> with <em>emphasized</em> words and <code>code</code> inline.</p>
        <p>A <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements">link to the element reference</a>, in the same tab.</p>
        <blockquote>
            <p>The only way to learn to write a page is to write a page.</p>
        </blockquote>
        <hr>
        <p>The rule above is an hr, a real break between topics.<br>The break before this sentence is a br, and it is rarely the right tool.</p>
    </section>
    <section>
        <h2>Lists</h2>
        <h3>Unordered</h3>
        <ul>
            <li>HTML, structure</li>
            <li>CSS, presentation</li>
            <li>MambaScript, behaviour</li>
        </ul>
        <h3>Ordered</h3>
        <ol>
            <li>Learn HTML first</li>
            <li>Then CSS</li>
            <li>Then MambaScript</li>
        </ol>
        <h3>Nested</h3>
        <ul>
            <li>Frontend
                <ul>
                    <li>HTML</li>
                    <li>CSS</li>
                    <li>MambaScript</li>
                </ul>
            </li>
            <li>Backend
                <ul>
                    <li>A server that answers requests</li>
                    <li>A database</li>
                </ul>
            </li>
        </ul>
    </section>
    <section>
        <h2>Links</h2>
        <p><a href="https://developer.mozilla.org/">Same tab</a></p>
        <p><a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">New tab, and rel says the new page does not get a handle back to this one</a></p>
        <p><a href="#top">An anchor, to an id on this page</a></p>
        <p><a href="mailto:hello@example.com">An email link</a></p>
    </section>
    <section>
        <h2>A figure</h2>
        <figure>
            <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120'%3E%3Crect width='320' height='120' fill='%2316161A'/%3E%3Crect x='8' y='8' width='304' height='104' fill='none' stroke='%23E8D800' stroke-width='3'/%3E%3Ctext x='160' y='68' fill='%23F5F2EE' font-size='16' text-anchor='middle' font-family='sans-serif'%3Ea figure%3C/text%3E%3C/svg%3E" alt="A yellow frame standing in for a diagram">
            <figcaption>A figure is the image plus its caption, so they stay together when the page reflows.</figcaption>
        </figure>
    </section>
    <section>
        <h2>A table</h2>
        <table>
            <caption>Quest rewards</caption>
            <thead>
                <tr><th>Quest</th><th>Difficulty</th><th>Reward</th></tr>
            </thead>
            <tbody>
                <tr><td>Learn HTML</td><td>Apprentice</td><td>A page that reads itself</td></tr>
                <tr><td>Learn CSS</td><td>Journeyman</td><td>A page with a deliberate layout</td></tr>
            </tbody>
        </table>
    </section>
    <section>
        <h2>A disclosure</h2>
        <details>
            <summary>What is a void element?</summary>
            <p>One that holds nothing, so it has no closing tag: img, br, hr, input, meta, link.</p>
        </details>
    </section>
</main>
```

```mamba live=elements
headings = document.querySelectorAll "h2, h3, h4, h5, h6"
printHeading = (heading) -> present "#{heading.tagName.toLowerCase()}  #{heading.textContent.trim()}"
printHeading heading forEvery heading from headings

present "list items:", document.querySelectorAll("li").length
present "links:", document.querySelectorAll("a").length
printAlternative = (image) -> present "alt:", image.getAttribute "alt"
printAlternative image forEvery image from document.querySelectorAll "img"

present "rows:", document.querySelectorAll("tbody tr").length
present "ok: elements"
```

Before you run it, count the list items. Did you remember the lists inside the last two items? Check for **13 list items, 5 links and 2 table body rows**. Read the heading list straight down. Then, in your own file, add a third reward and inspect the new `tr` inside `tbody`. Your local edit won’t change the count on this lesson page.

A few decisions hiding in the markup. The blockquote contains a paragraph, because a quotation is a block of text and a paragraph is how a block of text is marked. The `hr` is a thematic break, a real change of subject, not a line you draw because you wanted a line; a line is CSS. The `br` is a line break inside a phrase, and the moment you want vertical space, you have left its territory. `target="_blank"` requests a new tab or window. Modern browsers imply `noopener` here. Writing `rel="noopener noreferrer"` makes that separation explicit and also withholds the referring URL. The nested list is a `ul` *inside* an `li`, not between them; putting a list between list items is one of the repairs the next section exists to show you. The table has a `caption`, a `thead` of `th` cells, and a `tbody` of `td` cells. Tables are for data with rows and columns. They are not for laying a page out, a job they were abused for, for years, and which flexbox and grid now do honestly. And `details` with `summary` is a disclosure that works with no script at all: click the summary, the rest appears. Use it when the content is genuinely optional.

**Walkthrough 3: the form.** A form is the first HTML that faces the other direction. Everything so far is the server talking to the reader. A form is the reader talking back, and it talks in the shape from Fig 1: pressing the button builds a request, and the `name` of each control becomes a field in it.

![](diagram:session-2-1/fig5-form-wiring)

Save this as `form-demo.html` beside `index.html` and try the standalone page first. Then copy its complete `<form>...</form>` element into the contact section of `index.html`, replacing the placeholder paragraph. Copy only the form, not a second `html`, `head`, or `body`. Reload `index.html` and check that the labels focus their inputs and Submit checks the required fields there too. The stage under it is the same form, and its script checks the wiring instead of submitting anything.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact the Adventurer</title>
</head>
<body>
    <main>
        <h1>Contact the Adventurer</h1>
        <form action="#" method="get">
            <fieldset>
                <legend>Your information</legend>
                <div>
                    <label for="name">Full name</label>
                    <input type="text" id="name" name="name" placeholder="Aria" required>
                </div>
                <div>
                    <label for="email">Email</label>
                    <input type="email" id="email" name="email" placeholder="you@example.com" required>
                </div>
                <div>
                    <label for="phone">Phone, optional</label>
                    <input type="tel" id="phone" name="phone">
                </div>
                <div>
                    <label for="website">Website, optional</label>
                    <input type="url" id="website" name="website" placeholder="https://">
                </div>
            </fieldset>
            <fieldset>
                <legend>Your message</legend>
                <div>
                    <label for="subject">Subject</label>
                    <select id="subject" name="subject">
                        <option value="">Choose a subject</option>
                        <option value="collab">Collaboration</option>
                        <option value="feedback">Feedback</option>
                        <option value="hello">Just saying hello</option>
                    </select>
                </div>
                <div>
                    <label for="message">Message</label>
                    <textarea id="message" name="message" rows="5" required></textarea>
                </div>
                <div>
                    <input type="checkbox" id="newsletter" name="newsletter">
                    <label for="newsletter">Send me the occasional dispatch</label>
                </div>
            </fieldset>
            <button type="submit">Send message</button>
            <button type="reset">Clear form</button>
        </form>
    </main>
</body>
</html>
```

```html stage=contact-form
<h2>Contact the Adventurer</h2>
<form action="#" method="get">
    <fieldset>
        <legend>Your information</legend>
        <div>
            <label for="name">Full name</label>
            <input type="text" id="name" name="name" placeholder="Aria" required>
        </div>
        <div>
            <label for="email">Email</label>
            <input type="email" id="email" name="email" placeholder="you@example.com" required>
        </div>
        <div>
            <label for="phone">Phone, optional</label>
            <input type="tel" id="phone" name="phone">
        </div>
        <div>
            <label for="website">Website, optional</label>
            <input type="url" id="website" name="website" placeholder="https://">
        </div>
    </fieldset>
    <fieldset>
        <legend>Your message</legend>
        <div>
            <label for="subject">Subject</label>
            <select id="subject" name="subject">
                <option value="">Choose a subject</option>
                <option value="collab">Collaboration</option>
                <option value="feedback">Feedback</option>
                <option value="hello">Just saying hello</option>
            </select>
        </div>
        <div>
            <label for="message">Message</label>
            <textarea id="message" name="message" rows="5" required></textarea>
        </div>
        <div>
            <input type="checkbox" id="newsletter" name="newsletter">
            <label for="newsletter">Send me the occasional dispatch</label>
        </div>
    </fieldset>
    <button type="submit">Send message</button>
    <button type="reset">Clear form</button>
</form>
```

```mamba live=contact-form
describeLabel = (label) ->
  id = label.getAttribute "for"
  field = document.getElementById id
  kind = "NOTHING"
  if field
    kind = field.tagName.toLowerCase()
    inputType = field.getAttribute "type"
    kind += "[type=#{inputType}]" if inputType
  present "#{JSON.stringify label.textContent.trim()}  for=#{id}  →  #{kind}"
describeLabel label forEvery label from document.querySelectorAll "label[for]"

present "required:", document.querySelectorAll("[required]").length
present "groups:", document.querySelectorAll("fieldset").length
present "ok: contact-form"
```

![](checkpoint:contact-form)

Run it. Expect seven labels, seven matches, three required controls and two groups. Click the words **Full name** and watch the cursor move. Press **Send message** while the form is empty. Fill the name and message with fictional text, then enter an email without an `@` and try again. Which field is holding you up now?

Use `you@example.com` and submit on your **local** `form-demo.html`. Look for `?name=Aria&email=you%40example.com` in the address bar. With `method="get"`, the browser adds fields to the URL. `action="#"` points back to this page. Anyone reading the URL or browser history may see those values. Use invented details throughout this lesson. The stage blocks navigation and reports that in the panel. Neither version delivers a message.

Try the local form once with the newsletter box clear and again with it ticked. Find the extra field. A checkbox contributes its name and value only when checked. A real sign-up needs a server that checks the submitted data.

The rest of the vocabulary, once, so it is in your hands. `placeholder` is a hint that disappears as soon as someone types, so it is not a label; a label stays. `fieldset` and `legend` group controls and give the group a name, which a screen reader announces on entry. `select` and `option` are the dropdown, and the `value` of an option is what gets sent, which can differ from the words shown. `textarea` is many lines. `type="checkbox"` is on or off, and its text is a label *after* it, wired the same way. `type="radio"` is a choice of one within a group, and the group is every radio that shares a `name`. `type="reset"` restores the form to how it was when the page loaded, and it is the button you put second, in a quieter colour, once you have colours. `required` is the attribute that arms the browser's refusal. The `div` around each pair is the case div is for: a hook so the label and the control can stack, with no meaning of its own.

> **Try it:** Click each visible label. Text controls should take focus, and the newsletter checkbox should toggle. If one fails, compare `for` and `id` character by character and check that each id occurs only once.

## Where it breaks

HTML is famously forgiving, and the forgiveness is the bug. When you write something the grammar does not allow, the browser does not show an error. It repairs the file into some tree and paints that, and the tree it chose may not be the tree you think you have. CSS will then style the repaired tree, and you will spend an hour wondering why a rule does not apply to an element that, in your file, is clearly inside the element you targeted. It is not inside it. The repair moved it.

This stage mixes three mistakes with a case where HTML allows the closing tag to be omitted. Run it and read what the browser actually built before you read the explanation.

```html stage=broken
<p>This paragraph tries to hold a <div id="block">block</div> and then more text.</p>
<ul>
    <li>First item
    <li>Second item, never closed
</ul>
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='48'%3E%3Crect width='120' height='48' fill='%23F03038'/%3E%3C/svg%3E" alt="">
<label for="hero">Hero name</label>
<input id="her0" type="text" aria-label="Hero name: label-wiring example" value="the id says her0">
```

```mamba live=broken
block = document.getElementById "block"
paragraph = document.querySelector "p"
present "the div and the paragraph share a parent:", block.parentElement is paragraph.parentElement
present "the paragraph's text is:", JSON.stringify document.querySelector("p").textContent
present "paragraphs in the tree now, one of them empty, left behind by the stray close tag:", document.querySelectorAll("p").length
present "list items the browser closed for you:", document.querySelectorAll("li").length
present "img alt:", JSON.stringify(document.querySelector("img").getAttribute "alt"), "(empty claims the image is decorative; this red block is not)"
label = document.querySelector "label"
present ("label for=" + label.getAttribute "for") + " matches:", document.getElementById label.getAttribute "for"
present "ok: broken"
```

**A paragraph cannot contain a div.** The first line prints `true`: the div and the paragraph share a parent. The paragraph's text stops at "hold a ". The parser saw a `div` begin while a `p` was open, closed the `p` on the spot, and let the div and the trailing words be siblings of it. Your closing `</p>` then matched nothing useful and left an empty paragraph behind, which is why the paragraph count is 2. The indentation in your file is a story you told yourself. The tree is the other story, and the tree wins. The same thing happens, quieter, with a list: a `ul` placed between two `li` elements is a sibling of those items instead of a child of either one. Put the inner list *inside* the item, as the elements stage does.

**Unclosed list items** are valid here. HTML lets you omit `</li>` before the next list item or at the end of the list. The browser still creates two items. Write both closing tags while learning so you can see where each item ends.

**An image whose alt tells a lie.** The printout is `""`. An empty alt means "this image is decoration, skip it." The red block is not decoration; it stands in for a diagram, and a screen reader will now skip it entirely. That is the finished-looking version of the bug. The unfinished version is no `alt` attribute at all, and `getAttribute("alt")` returns a missing attribute value, shown as `null` in this panel rather than `""`: null means you forgot, empty means you decided. The painted result looks identical either way, and a screen reader has to guess, usually by reading the file name, which is worse than silence. Write the description, or write `alt=""` on purpose. Do not leave the decision to the file name.

**A label wired to nothing.** The live example has an `aria-label` so the lesson control still has an accessible name. That fallback does not repair the visible label's click behavior; the repair is to make `for` and `id` match. `for="hero"` and `id="her0"` differ by the letter o and the digit zero. The panel prints `label for=hero matches: null`. That `null` is the browser’s way of saying it found no matching element. Clicking that label focuses nothing. This is the single most common form bug, and it is invisible if you only ever click the inputs themselves, which is why the test is to click the labels.

Four more that this box cannot perform, because they are habits rather than parses. **Skipping heading levels**, `h1` then `h3` then `h5`, because the defaults looked too big. The outline grows a hole, and next session you will set the size you actually want on the correct level. **More than one `h1`**, usually a logo and a title both claiming to be the page. One page, one `h1`. The logo can be a `p` inside the `header`, or the `h1` can be the logo on the home page and the title everywhere else; pick one rule and keep it. **Placeholder as label**, so the field becomes a blank rectangle the moment someone types, and they cannot check what it was asking. The label is the label. **Div soup written on purpose**, with a plan to "add the real elements later". Later does not come. The semantic elements are not a polish step. They are the writing.

When a page misbehaves, look at the tree you have rather than the text you typed. View Page Source shows the file. **Inspect**, from the same right-click, shows the tree, after repair, and it is the tree your CSS will see. When you want a verdict rather than a guess, paste the file into the [W3C validator](https://validator.w3.org/). It reports the repairs as errors, which the browser never will.

## Your turn

Work in `~/projects/html-css-foundations`, the repository you made before Walkthrough 1. Live Server on, browser next to the editor, and save constantly. The stages above are the reference; these files are yours.

**Exercise 1: a blog post (20 minutes).** Create `blog-post.html`. It needs a `header` with the site name as the `h1` and a `nav` of at least three links, built as a list. A `main` containing one `article`. Inside the article: an `h2` title, a paragraph naming the author and the date, at least two paragraphs of real content, an image with an `alt` that describes it, and a list. An `aside` with an `h2` of "Related posts" and a list of three links. A `footer` with a copyright line. Use the boilerplate from Fig 2, including the viewport. Checkpoint: open View Page Source and point at each of those elements out loud. If you cannot find one, it is not there, whatever the painted page suggests.

**Exercise 2: a registration form (20 minutes).** Use only fictional data. Leave the password control unnamed so its value stays out of the query string. Use a made-up value and decline autofill. Make `registration.html` with an `h1` of "Create your account" and a form with `method="get"` so you can see its fields in the address bar. Three groups, each a `fieldset` with a `legend`. Personal information: first name, last name, and a `type="date"` for the date of birth. Account: `type="email"` and `type="password"`. Additional: a `select` labelled "How did you hear about us?" with at least three options, and a checkbox for agreeing to the terms. Every control has a `label`, and clicking the label focuses the field or toggles its checkbox. The names, the email, the password and the checkbox are `required`. Submit empty and read the browser's refusal. Submit filled and read the query string. Check that only named controls contribute fields and the password is absent. A real registration needs `post` over HTTPS and server-side validation.

**The guild board (the rest of the session).** `guild.html`, from scratch, no starter. This is the page you will be proud of, and it is allowed to be funny. The requirements:

1. The boilerplate, with a title that is the guild's name.
2. A `header` with the guild name as the `h1` and a `nav` of at least four links, as a list, pointing at sections on the page.
3. A `main` with four `section`s, each with a heading.
4. Available quests: at least three `article`s. Each has a title, a difficulty, a reward, and a description of a sentence or two.
5. Guild members: a list of at least five, each with a name and a role.
6. Join the guild: a form with name, email, a `select` for the role, radio buttons for experience (one `name` shared by all of them, so only one can be chosen), a `textarea` for a short bio, and a submit button. Labels wired. Required where it matters.
7. At least two images, each with an `alt` that describes that image and not the other one.
8. An `aside` with one announcement or one piece of advice.
9. A `footer` with a copyright and at least two links.
10. Give the fourth section the heading **Rewards** and its own id. Put one data table there. A rewards table earns its place:

```html
<table>
    <caption>Posted rewards</caption>
    <thead>
        <tr><th>Quest</th><th>Difficulty</th><th>Reward</th><th>Status</th></tr>
    </thead>
    <tbody>
        <tr><td>Map the catacombs</td><td>Apprentice</td><td>40 coins</td><td>Open</td></tr>
        <tr><td>Escort the archivist</td><td>Journeyman</td><td>120 coins</td><td>Open</td></tr>
    </tbody>
</table>
```

Hints, if you stall. Emmet, which you have now earned: type `section>h2+p` and press Tab, and type `ul>li*5` and press Tab. Look at the elements stage whenever you are unsure of a shape. Validate at [validator.w3.org](https://validator.w3.org/) once, and fix what it names. Stretch goals, in order: a second page, `quests.html`, linked from the nav; a `details` element hiding a quest's full write-up behind its summary; the table filled with your real quests rather than mine.

**One last page for the next session.** Build `about-me.html` before you commit. Give it a header with a display name, a nav linking to two sections inside `main`, two short paragraphs about your adventurer, a list of five skills or interests, one image with suitable alt text and a footer. No CSS yet. Open both links and check where you land. This is the page you’ll dress in Session 2.2.

**Ship the seven pages.** Run `git status --short --untracked-files=all` and open every image you mean to include. Check for personal details. Stage your reviewed images by name with `git add`, then stage the pages and pause to read the diff before committing.

```bash
git add index.html elements.html form-demo.html blog-post.html registration.html guild.html about-me.html
git status
git diff --staged
```

Check that all seven pages and the images they use are listed. Press `q` to leave the diff. If everything belongs, send the save.

```bash
git commit -m "Add the guild board and the session 2.1 pages"
git push -u origin main
```

The first push sets the upstream. Look for `main -> main` and check the file list on GitHub against your seven local pages. Open an image link in the repository too. A picture you forgot to commit can still look perfect on your machine.

## The quest

Before Session 2.2, have all of this pushed to `html-css-foundations`:

- `index.html`, the adventure log, with the three sections, a portrait whose `alt` describes it, and the completed form inside its contact section.
- `form-demo.html`, the standalone form with all seven labels wired to their controls. Keep `elements.html`, your reference, committed so you can diff it later when you add to it.
- `blog-post.html` and `registration.html`, meeting the checkpoints, including a query string you have actually seen in the address bar.
- `guild.html`, meeting all ten requirements, validated, with the table and the form working.
- `about-me.html` with working section links, two paragraphs, five interests or skills, an image and a footer. Bring this plain page to Session 2.2.

Budget two to three hours if the guild board did not get finished in the sitting. Push before you stop, so the work is not living on one machine again.

## Side quests

In the MambaView guide, find the menu with tea and cake. Sketch the `ul` and its two children before you read the generated HTML. Now imagine a list of rewards. Which tag repeats for each reward? Which element from your guild board would carry an entire quest with its own heading and description?

## Before next session

Read the [CSS first steps guide](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics) once, slowly, twenty minutes. You are not learning CSS from it. You are arriving next session already knowing that a stylesheet is a separate file, that it selects elements and sets properties, and that the same HTML can wear completely different presentations. That last fact is why today was worth it. If the skeleton is right, the armor bolts on. If the skeleton is divs, the armor has nothing honest to attach to.

Spend ten minutes on a site you respect. Right-click, View Page Source, and find the `header`, the `nav`, the `main`. Then Inspect, and watch the tree. You will see semantic elements doing the jobs you used today, and you will see divs, and with a little practice you can tell which divs are earning their place.

Check that Live Server still opens a page when you right-click it; if it does not, `code --install-extension ritwickdey.LiveServer` puts it back. And type the boilerplate from memory, once, into an empty file, before you open the next session. If you stall, it is Fig 2, and it is short.

Next time: Armor and Cosmetics. Selectors, the cascade, specificity, the box model, colour and type. Bring `about-me.html`: you will give that page its first stylesheet, test the rules in a playground, and dress a new potion shop. The guild board stays here as your HTML practice; the same styling tools will be yours to bring back to it.

> **Say:** "A page is a response: the browser asks, a server sends a file, the browser builds a tree and paints it. HTML is markup, not a programming language: it names structure, it does not decide anything. Head is for the browser and header is for the reader; a page has exactly one main. Use the element that names the content; div and span are what you use when nothing semantic fits. A label's for and an input's id are the same string, or the form fails the people who need it most."

The frame is up. It does not gleam yet. It does not need to. You can see where the head goes, where the hands go, and which way is up, and so can anyone who reads the file, including the people who will never see the paint.
