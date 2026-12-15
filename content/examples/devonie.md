---
title: Devonie’s Trip
description: A packing list remembers two checkmarks. What happens when someone moves the umbrella to the top?
lede: You packed the sketchbook. You left the umbrella by the door. Why does the page think you did the opposite?
---

# Devonie’s Trip

## The two things a checkmark means

Devonie’s Trip puts a day-by-day plan, a gallery and a checklist on one long page. The timeline answers a question everyone reading the plan shares. What comes next? The checklist answers a much more personal one. What do **I** still need to do?

Take the little list above. Close the page and come back after dinner. Seeing “2 / 3” would be reassuring for about a second. Then you’d have to open the bag to see which two things you packed.

That’s why the page remembers the checked rows. The number and the length of the progress bar both come from counting those rows. Undo a check and both shrink together.

## A list small enough to save

[MambaView](/docs/basics/mambaview/) lays out the checklist card with a space for the rows. In the browser, MambaScript gives each checkbox a number as it builds the rows. The first gets zero. With the sketchbook and pencils packed, the page can save a tiny array, `[0, 2]`, in this browser’s local storage.

When the page opens again, it checks each row whose number appears in the saved array. A different device has its own list. If the browser refuses a write, the boxes still work and the page asks you to keep the tab open.

## Move the umbrella

Here’s a small model of that restore step. Run it twice in your head first, once with each row order. The same two numbers go into both calls.

```mamba run=packing-list
checked = [0, 2]
packed = (items) -> (items[i] forEvery i in checked)

before = ['Sketchbook', 'Umbrella', 'Pencils']
after = ['Umbrella', 'Sketchbook', 'Pencils']
present packed(before).join ', '
present packed(after).join ', '
present 'ok: packing-list'
```

The umbrella slipped into the bag without anyone touching it. The saved numbers describe **positions**. The moment the editor swaps two rows, the first position means something else.

For a fixed list, those numbers are cheap and easy to read. For a list that readers can rearrange, give each item a permanent key such as `sketchbook`. Save the keys and use a [filtered comprehension](/docs/fancy/comprehensions/) to find the matching rows. Now you can put the umbrella wherever you like.
