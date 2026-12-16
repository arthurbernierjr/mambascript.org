---
title: Comprehensions, Ranges and Slices
subtitle: Filtered forEvery loops, inclusive and exclusive ranges, steps and slices
hook: "One sentence that builds a list, counts a range in either direction, or copies a stretch of a list without touching the original."
read: 55
artifact: "round-planner.mamba: selected rounds, batches and nonmutating previews"
docs:
  - /docs/basics/ranges/
  - /docs/fancy/comprehensions/
  - /docs/fancy/slices/
  - /docs/fancy/labeled-loops/
say:
  - "Write down whether you are generating values or selecting from existing values."
  - "A range generates values, a comprehension selects or transforms them, and a slice copies a selected interval."
---

## The hook

The arena has three seats. The gate admits enemies at level five or higher. Bron just made level five and Dara is already at seven. So why does the preview board show only two names, with Dara still waiting outside? Did the gate turn someone away, or did the board ask the wrong question?

Take five scraps of paper and write one name and level on each. Lay them out in this order.

| Aria | Bron | Cass | Dara | Eli |
|---|---|---|---|---|
| 2 | 5 | 8 | 7 | 3 |

Cover everything after the first three cards. Of the enemies you can see, who qualifies? Uncover the cards and try again. This time slide every qualifying card forward, keeping their order. Read the first three names in that row.

The first board shows Bron and Cass. The second finds room for Dara too. You used exactly the same gate rule twice. The difference was **when you stopped looking**. Add Gale at level six to the end of the line. Now you have someone waiting for a second round.

Today you'll make a preview board for the arena. A round seats up to three enemies. You'll practice numbering training rounds, then build a schedule that shows who's next and who has to wait. A player should be able to open and close the preview a dozen times without losing anyone from the queue.

## The idea

Write down whether you are generating values or selecting from existing values. Then ask what a single item in the answer should look like. An enemy has a name and a level. A name by itself can't tell you whether someone qualifies. Keep the records until you've finished asking questions about them.

A **range** generates numbers. `[1..3]` makes the round numbers one through three. In a loop header those numbers can drive the loop directly. A **comprehension** collects the value of an expression on each turn that passes a test. It can collect a name, a whole record or even a smaller list. A **slice** copies a continuous stretch from an existing list or string. It takes the items where they already sit.

### Count the spaces between cards

![](trace:bounds)

Put a finger just before Aria. You've passed zero cards. Move it to the gap after Cass. You've passed three cards, but the last one you passed sits at position two. Calling the first card position zero makes the gap before each card and the position of that card share a number.

Two dots include the end position. Three dots stop before it. Read `cards[1...3]` as starting with the card at position one and stopping in the gap before position three. That gives you Bron and Cass. Which card joins them if you remove one dot?

Predict `[1..3]`, `[1...3]` and `cards[1..3]` on paper. Beside each answer write whether you expect numbers or names. Then predict what happens to `[1..n]` when you change `n` from three to zero. Leave room to correct your guess after you run the first example.

## The demonstration

Put one example at a time in `practice.mamba` and run `npx mamba --strict practice.mamba` in your project folder. Each example starts fresh. The checkpoint farther down has its own Run button. Save `round-planner.mamba` for your independent version.

### Give the rounds numbers

```mamba
cards = ['Aria', 'Bron', 'Cass', 'Dara', 'Eli']
present [1..3]
present [1...3]
present cards[1..3]
present cards[1...3]
present cards[0...3]
```

The two ranges produce the numbers one through three and one through two. The slices produce Bron, Cass and Dara, then Bron and Cass, then Aria, Bron and Cass. If your third prediction started with Aria, point at the position row again. Round one and position one have different jobs.

A range written by itself makes a list. Put it directly after `in` and the loop can count without storing all those numbers first. Now the expression before `forEvery` decides what goes in the result. In the next example it turns each number into the words you'll put on a sign.

```mamba
n = 6
labels = ("Round #{number}" forEvery number in [1..n] by 1)
training = (number forEvery number in [2..n] by 2)
present labels[0...3]
present training
```

The first line of output gives you Round 1, Round 2 and Round 3. Training takes place in rounds 2, 4 and 6. The loop starts at two and adds two after every visit. Change six to five and trace the next visit after four. It would be six, which is outside the range. Even an inclusive end only appears when the step lands on it.

Now change `n` to zero. Both results are empty. Why write an explicit step of one when counting already seems to work? Try leaving it out.

```mamba
n = 0
present [1..n]
present (number forEvery number in [1..n] by 1)
present (number forEvery number in [n..1] by -1)
```

The first answer is `[1, 0]`. A range with no step sees that the first number is larger and counts down. The second answer is empty because you gave the loop permission to move only upward and it starts above the limit. The third is empty because the countdown starts below one and can only move down. Test three in the same code. You should see the last list run in reverse.

### Decide who gets through the gate

Start with the five cards. Picture two jobs at the gate. One person checks levels and the other writes names. For every enemy who passes the level check, the scribe writes one name. Follow the work from the middle of the line to the right, then back to the left.

```mamba
roster = [
  {name: 'Aria', level: 2}
  {name: 'Bron', level: 5}
  {name: 'Cass', level: 8}
  {name: 'Dara', level: 7}
  {name: 'Eli', level: 3}
]
minimum = 5
names = (enemy.name forEvery enemy in roster when enemy.level >= minimum)
present names
present names[0...3]
```

The middle supplies one enemy at a time. The `when` clause checks that enemy's level. The expression on the left supplies the name only when the test passes. The first result is Bron, Cass and Dara. There is no blank where Aria would have been. The first name you collect goes straight into position zero.

Try one edit in your practice file. Change the loop source from `roster` to `roster[0...3]`. You've recreated the faulty board from the opening. Before changing the code back, say where the data disappeared. Would checking for level four instead of five ever get Dara onto that board?

### Save seats for the next round

Add Gale. You have four qualifying enemies and three seats. You could copy the first three names, remove those enemies from the roster and repeat. What would a player see on the second visit to the preview? Instead, keep the names still and move the start position.

```mamba
names = ['Bron', 'Cass', 'Dara', 'Gale']
size = 3
batches = forEvery start in [0...names.length] by size
  stop = start + size
  names[start...stop]
present batches
present names
```

The loop sits on the right of an assignment, just like the collecting loops you used for the reward board. The last line of the body makes one list of names. Each of those lists becomes a single item in `batches`. Count the outer items first, then count the names inside each one.

![](trace:batches)

At the second stop you ask for more names than there are. A slice ends at the last available item. You get a short list with Gale in it. The original four names are still together in order. Notice that the first stop and the second start agree. That makes it easy to see whether anyone got two seats or fell through a gap.

Delete Gale from the example. With exactly three names the only starting position is zero. Now change the three dots in the **loop header** to two. Predict how many batches you'll see before running it.

This mistake gives you a second round with nobody in it. Restore the three dots and try an empty list as well.

### Checkpoint: round-planner

The checkpoint uses a smaller roster so you can check two different previews by eye. The helper `_.pluck` reads one property from each record in a list. Predict the **first two arrivals** and the **qualifying names**. Both lists have two names. Do they contain the same two people?

```mamba run=round-planner
roster = [{name: 'Aria', level: 2}, {name: 'Bron', level: 5}, {name: 'Cass', level: 8}]
selected = (hero.name forEvery hero in roster when hero.level >= 5)
rounds = (n :: Int) :: Int[] ->
  (number forEvery number in [1..n] by 1)
preview = roster[0...2]
arrivals = _.pluck preview, 'name'

present 'First arrivals', arrivals.join ', '
present 'Level 5 or higher', selected.join ', '
present 'Round numbers', rounds(3).join ', '
present 'Rounds at zero', rounds(0).length

panic 'filter failed' unless selected.join(',') is 'Bron,Cass'
panic 'zero rounds' unless rounds(0).length is 0
panic 'three rounds' unless rounds(3).join(',') is '1,2,3'
panic 'slice contents' unless arrivals.join(',') is 'Aria,Bron'
panic 'slice length' unless preview.length is 2
panic 'source changed' unless roster.length is 3
panic 'array reused' unless preview isnt roster
panic 'not shallow' unless preview[0] is roster[0]
present 'ok: round-planner'
```

![](checkpoint:round-planner)

The first arrivals are Aria and Bron. The gate admits Bron and Cass. The round numbers run from one through three, and the zero request produces a count of zero. The final line means every check passed. The last two checks can both succeed because the preview is a separate list holding the very same first record.

In your own copy, replace the gate's `>=` with `>`. Predict the missing name and which check stops the program. Change it back. If you tested only enemies above or below the minimum, could those tests have caught this mistake?

## Where it breaks

**A length can be a good stopping point and a bad position.** The fourth enemy in a line of four is at position three. Looking up the enemy at position four gives you `missing`, which the terminal prints as `undefined`. A slice that stretches past the end simply stops. Compare these results before deciding which operation to investigate when a blank appears on the board.

```mamba
names = ['Gale']
present names[1]
present names[0...3]
present names[1...3]
present names[0..-1]
```

Expect `undefined`, a list holding Gale, an empty list and a list holding Gale again. The last example matters if you tried to take the first `n` names by computing an inclusive end of `n - 1`. When the request is zero, the end becomes negative one. That's the last item in a slice. Use `names[0...n]` for a nonnegative count and you can let zero mean zero.

**Removing a name and renaming an enemy are different edits.** The following experiment uses a disposable roster. Predict which of the two changes will reach the original.

```mamba
trial = [{name: 'Bron', level: 5}, {name: 'Cass', level: 8}]
preview = trial[..]
preview.pop()
preview[0].level = 99
present trial.length, trial[0].level
present preview.length, preview[0].level
```

The lengths are two and one. Both levels are now 99. The slice copied the list of references. Removing the last reference from one list leaves the other list alone, but both first positions still lead to Bron. To change a field privately, replace that entry with a copy **before** editing it. Copying it afterward would preserve the damage.

If you really intend to remove or replace a stretch of the live roster, `splice` changes it in place. Assignment to a slice fails to compile. A preview needs neither operation on the source.

## Your turn

Start `round-planner.mamba` with seven enemies. Give each a name and a level. You can keep the opening five, add Finn at level four and put Gale at level six last. Keep the order mixed so that a sort or an early cutoff will be visible.

1. Write a function that collects the names of enemies at or above a minimum level. Make a preview of the first three matching names. With the suggested roster and a minimum of five, write down who has to wait. Test a minimum that admits everybody, one that admits nobody and one equal to Bron's level.
2. Write a function that accepts a nonnegative whole number of rounds and returns labels such as `'Round 1'`. Try zero, one and three. For three rounds the last label should say Round 3. Then make a countdown with an explicit negative step. Decide what the player should see when there are no rounds to count down.
3. Under each function write a short comment saying where a new list is made. Does the loop need an extra list of numbers before it can create the labels? Which preview can you edit without changing an enemy's level?

Run `npx mamba --strict round-planner.mamba`. Turn your predictions into checks with `panic` and `unless`. Change one input at a time and predict the next result before running again. One useful test is to move Gale to the front. If the names never change order, check for an accidental sort or a preview that still uses yesterday's list.

## The quest

### Build a schedule the arena can display

Write a planner that takes the roster, the minimum level and the maximum number of rounds. Treat the maximum as a nonnegative whole number. Return a record containing all eligible enemies in their original order, a list of batches and a list of matching round labels. Keep the enemy records in the batches so the game can still read their levels.

Give each batch up to three enemies and each scheduled batch one label. For seven eligible enemies and a maximum of two rounds, the planner should report seven eligible enemies, schedule the first six and produce two labels. The last enemy waits. At a maximum of zero, everyone eligible waits. If nobody qualifies, both the batches and the labels should be empty.

If you're stuck, start by asking how many seats the maximum buys. Where could you take a slice that would leave the full eligible list available for the waiting count? Once you have the batches, which list tells you exactly how many labels to make?

### Bring evidence to the gate

With the maximum set to three, fill in the last two columns from your own runs. The minimums assume the suggested seven enemies. If you made your own roster, adjust the minimums to hit the same counts.

| Minimum | Eligible | Sizes of the batches | Last round label, if any |
|---|---|---|---|
| 9 | 0 | ? | ? |
| 8 | 1 | ? | ? |
| 6 | 3 | ? | ? |
| 5 | 4 | ? | ? |
| 2 | 7 | ? | ? |

Explain why going from three enemies to four changes the number of rounds. Then repeat the last row with a maximum of two and again with zero. Add an empty roster. Record its waiting count and compare it with the case where everybody is waiting.

Call the planner twice with the same inputs. Compare the contents of both results and the roster's order before and after. For these plain records you can save `JSON.stringify roster` before the calls and compare it with a fresh string afterward. Comparing two newly created lists with `is` would ask whether they are the same list in memory.

Repeat the level experiment on a disposable roster using a record from your first batch. Show that the batch and roster share the record. Start over with fresh data. Copy only the entry you want to edit with `batch[0] = {batch[0]...}`. Show that `batch[0] isnt roster[0]` when the first enemy qualifies, then prove that changing the copied level leaves the original level alone. If you later add a separate gear record inside that enemy, what would still be shared?

### Put the preview on screen

No enemies in your game? Keep the roster from this lesson as practice data in a separate preview panel. A Memory game can list card pairs by difficulty, a Quiz can list questions by level and Whack-a-Mole can list waves by speed. Give each record a `name` and a numeric `level`. Use a copy of the game so you can test the planner without changing your published rules.

Bring the planner function into your arena's `app.mamba` and add a preview area to the page. Have your button handler ask for a plan once. Pass the result to a render function that pairs each label with the names from the batch at the same position. Use `_.pluck batch, 'name'` to get those names. Use `textContent` to display them. Keep the level test inside the planner so the button and your terminal tests use exactly the same rule.

Rebuild the browser bundle as in [The Arena](/learn/3-6-the-arena/) and refresh the page. Preview twice, then change the minimum so nobody qualifies. Show a message such as “No rounds” where the old names used to be. Start the game and check that opening the preview left the original order and levels intact.

## Side quests

For a countdown that starts at zero, revisit [Ranges](/docs/basics/ranges/). To compare collecting names in one line with collecting a block's last value, open [Comprehensions](/docs/fancy/comprehensions/). For a preview of the last two arrivals, try [Slices](/docs/fancy/slices/). Check how a negative starting position works on a list with only one name. The [arrays and slicing guide](/docs/basics/arrays-and-slicing/) covers the methods you can use alongside the dot forms.

### Stop a search across nested rounds

Suppose players can move seats after the preview. Each row now holds seat states. Search `[['taken', 'open'], ['open', 'taken']]` for the first open seat. The coordinates should be `[0, 1]`. If you get `[1, 0]`, did the search continue after its first success?

Write one function that returns the coordinates as soon as it sees an open seat and returns `nothing` after both loops finish. Then write a second version with a label on the outer loop. Save the coordinates and use `bail rounds` to leave both loops. A plain `bail` in the inner loop only finishes that row.

Keep a line after the labeled loop to return the saved result. In a function's final expression the colon can introduce an object. See [Labeled loops](/docs/fancy/labeled-loops/) for the error and its repair. Try a full grid and an empty grid as well. Which version is easier to change if the game later needs a different test for an available seat? Save both versions beside your planner.

### Where you’ll use this in Kofu

Imagine an errand list with room for just two items. Bread is already in the basket. Milk, Coffee and Tea are still on the list. In [Models and collections](https://kofu.codecomeup.com/docs/models/), Kofu finds the open errands and the page takes `open[0...2]`. Rename Milk to Oat milk. Predict the two visible rows before you look.

![](checkpoint:errands)

Which single digit would you change to include Tea as well?

## Before next session

Close the terminal. Sketch the checkpoint's three arrival cards again. How many numbers does `[1..3]` create? How many enemies can `roster[1..3]` possibly hold? Name the first one and explain what happened at the far end. Check your answers by running both lines.

Try explaining the original ticket problem to someone who has never written a loop. If they can tell you why Dara disappeared and how Gale gets a round of his own, you've explained both the order of operations and the short final batch.

Keep your source, boundary table, copy experiment and preview in your learning repository. Add one prediction that surprised you, the smallest example that exposed the mistake and the check that now catches it. Commit the tested source and notes. Keep editing the MambaScript files when you return to the arena and rebuild the browser bundle after changes.
