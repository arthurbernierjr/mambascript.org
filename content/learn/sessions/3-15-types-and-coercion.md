---
title: Types and Coercion
subtitle: Strict equality, truthiness, NaN and numeric conversion
hook: "Aria scores twenty and earns five bonus points. Why does the preview say 205?"
read: 55
artifact: "score-input.mamba: a score reader that keeps zero and explains each rejection"
docs:
  - /docs/hard-parts/types-and-coercion/
  - /docs/basics/numbers/
  - /docs/basics/values-and-types/
say:
  - "Which entries become impossible to tell apart once you convert them?"
  - "Show me the line that lets a score of zero through and the line that protects the old score."
---

## The hook

Aria’s final at North is under review. The board still shows 37 from the previous round. A judge types 20 into the correction form. Before posting it, she checks what Aria would get with a five-point bonus. The preview says **205**.

You can reproduce the mistake without waiting for another match. Put this in `scratch.mamba` and run `npx mamba --strict scratch.mamba`. The quotes around `'20'` stand in for the text you get from the form’s input field.

```mamba
raw = '20'
preview = raw + 5
present raw, typeof raw
present preview, typeof preview
present raw - 5
```

Read the second word on each of the first two lines. You got `20 string` and `205 string`. The last line says `15`. If the computer can take five away, how did it get so confused when you asked it to add five?

![](trace:bonusSlip)

Now take the quotes off `20` and run it again. The preview says `25 number`. The subtraction still works. You’ve found a difference the judge can’t see by looking at the characters on the screen. Put the quotes back. A person using your form has no way to take them off.

## The idea

A **type** tells you what kind of value you have. The string `'20'` holds two characters. The number `20` can take part in a sum. Both print as `20` on a line by themselves. Try writing the type next to the value whenever you trace a calculation today.

**Coercion** happens when an operation converts a value for you. Given a string and a number, `+` makes text out of the number and joins the two strings in order. It adds the character `5` to the end of `20`. Subtraction only does arithmetic here, so `-` converts the text to a number. Neither operation changes the value stored in `raw`. Add `present typeof raw` at the end to check.

Here’s the rule from the judges. A correction replaces the score with a whole number from zero through a thousand. The bonus is just a preview. A blank slip means the judge still owes us an answer. A slip with a zero means Aria played the round and scored zero. Those two slips must lead to different decisions even if conversion gives us the same number.

Fold a sheet of paper into three columns. On the left, write exactly what arrived, including any spaces inside the quotes. In the middle, write what `Number` would give you. On the right, write what the judge wants to happen. Start with `''`, `'   '`, `'0'`, `' 20 '` and `'twenty'`. Leave room for the next few disputed calls.

## The demonstration

Use a fresh `scratch.mamba` for each experiment. The checkpoint puts the pieces together in one runnable program. Keep the table beside you so you can decide which checks have to happen while you still have the original text.

<span id="reading-laboratory-types-and-coercion"></span><span id="syntax"></span><span id="examples"></span><span id="the-types"></span>

### Can you tell the slips apart?

`JSON.stringify` puts quotes around a string and shows escapes for characters like a tab. We’ll use it on the original strings so the first column stays visible even when somebody handed in a blank slip.

```mamba
slips = ['', '   ', '0', ' 20 ', 'twenty']
forEvery raw in slips
  value = Number raw
  present JSON.stringify(raw), value, typeof value
```

Cover the middle column of your own table and read the first three answers aloud. Each gives you `0 number` after the quoted text. Now imagine being handed just those three zeros. Which one would you post? You’d have to ask for the slips back.

| Slip | Converted value | Decision |
|---|---|---|
| `''` | `0` | Ask for an answer |
| `'   '` | `0` | Ask for an answer |
| `'0'` | `0` | Post zero |
| `' 20 '` | `20` | Post twenty |
| `'twenty'` | `NaN` | Ask for a number |

Try a second pass with `present raw.trim().length` inside the loop. Trimming removes whitespace from both ends and gives you a new string. Reading its length counts what’s left. You should get `0`, `0`, `1`, `2` and `6`. You can now reject both blank slips with one test and still let the zero through. What will happen to a space between two digits? Try `'2 0'` before moving on.

<span id="coercion-rule-by-rule"></span><span id="why-there-is-no-loose-equality"></span>

### Four different questions about zero

The judge tries to help. “If there’s a score, post it. Otherwise keep the old one.” Which value should you test? Predict the last two lines before you run this.

```mamba
raw = '0'
value = Number raw
previous = 37
present raw is value, raw isnt value
present Boolean(raw), Boolean(value)
present value exists
present value or previous
present value orElse previous
```

You get `false true`, `true false`, `true`, `37` and `0`. Here’s how each question earns its place.

- **Are they equal?** `is` compares strictly. The string and the number have different types, so they compare unequal. `isnt` gives the opposite answer. Even the alternative spelling `==` compares strictly in MambaScript.
- **Would the body of an `if` run?** `Boolean` shows you the answer. A nonempty string is **truthy**, so `if raw` runs even for `'0'` or a single space. Numeric zero is **falsy**, so `if value` skips the very score the judge wants to post.
- **Did we get a value?** `exists` excludes `nothing` and `missing`. Zero passes. An empty string passes too. You still need the check on the trimmed text.
- **When do we use the old score?** `or` takes the fallback whenever the left side is falsy. `orElse` only takes it for `nothing` or `missing`. Both return whichever value they select.

Change the slip to `'twenty'`. Which fallback puts `37` on the board? Which one lets `NaN` through? Neither can tell the judge what went wrong. We’ll give that job to a function that reports a decision.

<span id="reading-laboratory-numbers"></span><span id="syntax-2"></span><span id="examples-2"></span>

### Meet the number that fails its own equality test

Look again at `'twenty'` in the first experiment. `NaN` stands for “Not a Number”. It’s a special value of the number type. That’s why a program that checks only `typeof value is 'number'` can still put `NaN` on the board.

```mamba
raw = 'twenty'
value = Number raw
present typeof value, value is value
present Number.isNaN(raw), Number.isNaN(value)
present value + 5
present Number.isFinite(value), Number.isFinite Infinity
```

Expect `number false`, `false true`, `NaN` and `false false`. The first line explains why `value is NaN` can never catch this case. Even with the same value on both sides, strict equality gives you `no`. On the second line `Number.isNaN` inspects exactly what you pass in. The string is still text. Only the result of the conversion is `NaN`.

Swap in `'Infinity'`. Both calls to `Number.isNaN` now give you `false`. The preview says `Infinity`. That’s the reason for the last line. A **finite** number excludes `NaN` and both infinities. Try `'2.5'` and you’ll find the next question the judge needs to ask. Can we give half a point?

### Give the judge a useful answer

Test one requirement at a time. To get a closer look, give each result its own column. Read the final expression as “zero is less than or equal to the value, and the value is less than or equal to a thousand”.

```mamba
slips = ['-1', '2.5', '1000', '1001', '20points']
forEvery raw in slips
  value = Number raw
  finite = Number.isFinite value
  whole = Number.isInteger value
  inside = 0 <= value <= 1000
  present raw, finite, whole, inside
```

Find the row with `true false true`. The decimal is in range and finite. If you only checked the two ends of the range you’d accept it. Now find both rows with `true true false`. A negative score and a score one point above the limit fail the same rule.

`Number.isInteger` already rejects infinities and `NaN`. Keeping the separate finite check lets you give a different reason to the person who typed `20points` and the person who typed `2.5`. If you combined those checks, which two instructions on the form would you have to combine?

<span id="where-it-breaks-2"></span>

### Does the whole slip count?

One judge suggests `parseInt` because it has “integer” right there in the name. Try it on a disputed score. The second argument, ten, says to read digits in base ten.

```mamba
forEvery raw in ['20points', '2.5', '1e2', '0x10', '020']
  present raw, parseInt(raw, 10), Number raw
```

For `'20points'` you get `20` and `NaN`. The first reader takes the leading digits and stops at the first letter. For `'2.5'` it stops at the point. You’d be silently changing a judge’s decision. Now read the last three rows. `Number` understands scientific notation, hexadecimal and leading zeros, so it gives you `100`, `16` and `20`.

That leaves us a real choice. We can accept any nonblank text that converts to a finite whole number in range. Or we can insist on decimal digits on the slip itself. The checkpoint uses the first rule. Here’s how you could add the second.

```mamba
digitsOnly = (text :: String) -> /^[0-9]+$/.test text.trim()
slips = ['20', ' 020 ', '2.0', '+2', '1e2', '0x10']
forEvery raw in slips when digitsOnly raw
  present JSON.stringify raw
```

Only `"20"` and `" 020 "` print. The pattern starts at the beginning of the trimmed text (`^`), takes one or more (`+`) digits from `[0-9]` and must reach the end (`$`). Put this check after the blank check if you want a separate message for a slip with no answer. You still need to check the range. Try adding `'1001'` to the list.

<span id="reading-laboratory-values-and-types"></span><span id="syntax-3"></span><span id="examples-3"></span>

### Let the result carry the decision

A helper that gives back zero for every bad slip would bring us right back to the three identical zeros. Instead we’ll give back a record. The field `ok` tells us which kind of record we got. That makes it a **tagged result**.

```mamba
accepted = {ok: yes, value: 0}
rejected = {ok: no, reason: 'blank'}
explain = (result) ->
  if result.ok then "Post #{result.value}" otherwise "Check #{result.reason}"

present explain accepted
present explain rejected
present rejected.value is missing
```

Read the output as instructions for the desk. `Post 0` means replace the score, even if somebody scored more in the previous round. `Check blank` means leave the board alone. The final `true` shows why you need to read `ok` before you try to do arithmetic on `value`. On a rejection, there’s no such field.

Change the condition to `if result.value`. Which instruction goes wrong? You should see `Check undefined` for the accepted zero. You just sent the program looking for a reason on a record that only has a score. Restore the tag check.

<span id="where-it-breaks-3"></span>

![](trace:savedScore)

### Checkpoint: score-input

The score reader below can also be called from a test, where somebody might hand it a number or even `nothing` by mistake. Look for the line that keeps those values away from `trim`. Then find the only assignment that changes the board after setup. Predict the score after each call to `post` before you press Run.

```mamba run=score-input
parseScore = (raw) ->
  return {ok: no, reason: 'text required'} unless typeof raw is 'string'
  text = raw.trim()
  return {ok: no, reason: 'blank'} if text is ''
  value = Number text
  return {ok: no, reason: 'finite number required'} unless Number.isFinite value
  return {ok: no, reason: 'integer required'} unless Number.isInteger value
  return {ok: no, reason: 'range'} unless 0 <= value <= 1000
  {ok: yes, value}

score = 37
post = (raw) ->
  result = parseScore raw
  score = result.value if result.ok
  result

blank = post '   '
panic 'blank changed score' unless blank.reason is 'blank' and score is 37
present "Blank | #{blank.reason}"

zero = post '0'
panic 'zero rejected' unless zero.ok and score is 0
present "Zero | #{score}"

accepted = post ' 20 '
panic 'score leaked as text' unless accepted.ok and score is 20
preview = score + 5
panic 'bad bonus' if preview isnt 25
present "Bonus preview | #{preview}"

high = post '1001'
panic 'range check' unless high.reason is 'range' and score is 20
present "After 1001 | #{score}"

forEvery raw in ['', nothing, 0, 'word', '-1', '1.5', '20points', 'Infinity']
  panic 'invalid accepted' if post(raw).ok
  panic 'score changed' if score isnt 20
panic 'maximum rejected' unless parseScore('1000').value is 1000
present 'ok: score-input'
```

![](checkpoint:score-input)

You should see `Blank | blank`, `Zero | 0`, `Bonus preview | 25`, `After 1001 | 20` and `ok: score-input`. Why twenty at the end? The preview gets its own number. Only the correction gets posted. And the last call to `parseScore` checks the maximum without ever reaching `post`.

Copy the checkpoint into your scratch file. Replace `if result.ok` with `if result.value`. Which `panic` stops you first? Repair that line, then try removing the blank check. You’ve now seen two different ways for a zero to cause trouble. Write down which version loses a real zero and which invents one.

## Where it breaks

<span id="where-it-breaks-4"></span>

**A whole round disappears.** Try the two versions of this report. Count the rounds in each answer before you look at the scores. The desk uses `nothing` for a round under review and `missing` for one that hasn’t arrived.

```mamba
scores = [0, nothing, 20, missing, 37]
present _.compact scores
present _.filter scores, (score) -> score exists
```

`_.compact` leaves `[ 20, 37 ]`. The second report keeps `[ 0, 20, 37 ]`. They give you the same total, but what happens when the announcer divides by the number of rounds? Check the divisor as well as the total. Both reports assume somebody has already validated the scores.

**A decimal slips past the integer check.** Try `'2.00000000000000001'` in the checkpoint. The nearest representable number is `2`. By the time `Number.isInteger` runs, the tiny fraction is gone. A digits-only policy can reject the dot while it’s still visible. For a smaller experiment with the same limits, see [numbers and precision](/docs/hard-parts/numbers-and-precision/).

**The display looks right until the next bonus.** If you replace the stored number with `"#{score} points"`, the next addition will join text again. Have the display read the score and build its own label. Print `typeof score` immediately after drawing the board to catch an accidental change.

## Your turn

Start `score-input.mamba` from a blank file. Cover the checkpoint and use your table to write `parseScore`. Keep the two result shapes. Write one test for a blank and one for zero before adding any more rules. Verify the reason for the blank, then check that adding five to the accepted zero gives the number five. Run `npx mamba --strict score-input.mamba` after each addition.

This time the judge wants a digits-only version. Accept spaces around a score and leading zeros. Reject signs, decimal points, letters and spaces between digits. Give a bad spelling its own reason. Which of the earlier reasons can a slip like `'-1'` reach now? Decide that before writing your next test. Keep the maximum at a thousand.

Build a little table of test cases from `' 000 '`, `' 20 '`, `'2 0'`, `'2.0'`, `'1e2'`, `'0x10'`, `'1000'` and `'1001'`. Write your expected decisions by hand. Run the same slips through both versions. Find three disagreements and explain why each reader made its decision. If they agree on every slip, check which function your tests actually called.

## The quest

### Take over the correction desk

Add a score-entry form to a copy of your arena. Give the input a visible label, a button to post the correction, a place for a message and a separate place for the bonus preview. Use a text input so you can inspect exactly the spellings you’re testing. Decide which reader the judges will use and write the rule beside the field. Include the maximum and an example that works.

Give the form a trial run before you connect it to the board. Here’s a starting point for the body of your page. Leave the script below the controls so they’re ready when it runs.

```html
<form id="correction">
  <label for="points">Corrected score</label>
  <input id="points" type="text">
  <button type="submit">Post score</button>
</form>
<p id="message" role="status"></p>
<p>Score <span id="board">37</span></p>
<p>With bonus <span id="preview">42</span></p>
<script src="desk.js"></script>
```

Save the following in `desk.mamba` beside your page and run `npx mamba --strict -c desk.mamba`. The compiler writes `desk.js`. Open the page and type `20`. Press Enter in the field, then try the button. Both actions submit the form, so one listener can handle both.

```mamba
form = document.querySelector '#correction'
field = document.querySelector '#points'
message = document.querySelector '#message'

form.addEventListener 'submit', (event) ->
  event.preventDefault()
  raw = field.value
  message.textContent = "#{JSON.stringify raw} arrived as #{typeof raw}"
```

![](checkpoint:form)

The message should say `"20" arrived as string`. Clear the field and try again. Can you see both quotes? If the page reloads, check that the script loaded and that the first line inside the listener ran. `event.preventDefault()` stops the browser from navigating away. The board and the preview haven’t changed yet.

Bring your reader into `desk.mamba` above the listener. Keep the terminal tests in `score-input.mamba`. Replace the line that displays the raw text with a call to your reader and a decision based on the result. Let a failure explain how to correct the slip. Leave the previous score and its preview alone. On success pass the number to your updater, redraw both displays using `textContent` and clear any stale error. Recompile and reload after each change.

Run one rehearsal without resetting the page. Start at 37. Record the message and the score you actually see after each step.

| Submit in order | Score afterwards | What to check |
|---|---|---|
| Empty field, then three spaces | 37 both times | Both ask for an answer |
| `'0'` | 0 | The error clears and the preview says 5 |
| `' 20 '` | 20 | The preview says 25 |
| `'-1'`, `'2.5'`, `'20points'` | 20 each time | Each message fits the failed rule |
| `'1000'` | 1000 | The preview can say 1005 |
| `'1001'` | 1000 | The old score survives the rejection |

Now try `'1e2'` and `'0x10'`. Check each against the promise you made beside the field. If a different arena has a lower limit, change it in the reader and on the form and repeat the two tests at the edge.

Give the updater a [numeric parameter](/docs/basics/structs-and-types/). Can that annotation tell whether a number came from an empty slip? Show a teammate two entries from your table that settle the question. Add a strict check on the stored score after a success and another after a failure. Remove any fallback that turns a failed read into zero.

Keep only fictional slips in your evidence. Save your conversion table, a successful result record, your passing checks and the results of the browser run.

### Follow a number through a URL

Build the library in [Kofu’s Routes and loaders guide](https://kofu.codecomeup.com/docs/routing/). Open `/books/7?page=2`. That last character started out as text. Cover the bottom line of the page and predict what the program will get when it adds one.

![](checkpoint:book)

Now compare `/books/7` with `/books/7?page=`. Both look like requests with no page number. In the first, the field is absent and the loader picks page one. In the second, the field is present and blank. Kofu rejects it before the loader runs. Try `?page=0` as well. Should this particular library have a page zero? Decide where you’d enforce that rule.

## Side quests

- In [Types and coercion](/docs/hard-parts/types-and-coercion/), look for the list containing `NaN`. Predict which of `in`, `includes` and `indexOf` can find it. What does each one compare?
- In [Numbers](/docs/basics/numbers/), try writing a thousand with an underscore. Then put that spelling between quotes and try `Number`. Should the judges accept it?
- In [Values and types](/docs/basics/values-and-types/), compare two lists of scores. Which check would you use to verify the contents of a saved report? Follow the links to [comparisons](/docs/basics/comparisons/), [booleans](/docs/basics/booleans/) and the [standard library](/docs/basics/standard-library/) to test a different fallback or filter.

## Before next session

Commit `score-input.mamba` and your rehearsal notes to your learning repository. Hand a teammate three slips marked `''`, `'0'` and `'twenty'`. Ask them to point to the first line where each decision becomes possible. Explain why a truthy string can become a falsy number and why checking `Number.isNaN` on the original text misses a failed conversion.

Next time the announcer will ask for rounds one at a time. If the crowd leaves after the second round, how much of the remaining work does your program really need to do?
