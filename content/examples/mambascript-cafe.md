---
title: MambaScript Cafe
description: Two coffees cost six dollars. Tomorrow the menu changes. Follow the price from the first tap to the old receipt.
lede: The cafe just raised the price of coffee. Pull up yesterday’s order. What should it say?
---

# MambaScript Cafe

## Two taps, one line

Suppose you order a coffee for yourself and tap Add again for a friend. On the screen, one quantity changes from one to two. Behind that little plus sign sits a decision about when a price becomes part of your order.

The cafe builds its React interface with [Decision](/docs/fancy/decision/). The menu passes an item ID to the order page. Its handler sends that ID to the server, waits for the updated cart with [waitForIt](/docs/basics/waitforit/), then hands the cart to the view.

On the first tap the server looks up the menu item and embeds a copy in a new order line. The second tap finds the matching ID in the cart and adds one to the quantity. The server can skip another menu lookup. That shortcut has a consequence you can taste in the next cup.

## When does the price stick?

Imagine a three-dollar coffee and a four-dollar bun. Use cents here so you can follow the arithmetic with whole numbers. Run the calculation and compare the new menu price with the total for the order.

```mamba run=cafe-receipt
coffee = {price: 300}
lines = [
  {qty: 2, item: {price: coffee.price}}
  {qty: 1, item: {price: 400}}
]
coffee.price = 350

total = lines.reduce ((sum, line) ->
  sum + line.qty * line.item.price
), 0
present coffee.price
present total
present 'ok: cafe-receipt'
```

The menu says `350`. The receipt still adds up to `1000`. Copy `cafe-receipt.mamba` above and replace the starter in the [playground](/examples/playground/). In the two-coffee line, replace `{price: coffee.price}` with `coffee`. Select **Run**. The menu still says `350`, but the receipt now totals `1100` cents. Why did yesterday’s receipt change?

## An order changes jobs

Checkout marks the order as paid. The history view asks for paid orders, newest first. The next cart lookup looks for an unpaid order and creates one if needed.

Here’s the wrinkle. An item’s price already sticks **while it’s in the cart**. If the menu changes between those two taps, both cups use the original price. Set the quantity to zero and the line disappears. Add the coffee again and the server has a reason to read the menu afresh.
