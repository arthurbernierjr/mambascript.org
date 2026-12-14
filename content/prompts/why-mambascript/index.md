---
title: Why MambaScript
section: prompts
description: Decide which customers qualify for free shipping. Run the rule in MambaScript, then inspect the JavaScript your compiler produces.
---

# Why MambaScript

A shop offers free shipping on orders over 100 that have yet to ship. A customer calls about an order worth exactly 100. Would you give them free shipping? Read the line containing `when` before deciding.

## MambaScript

Save this as `shipping.mamba` in a project with MambaScript installed.

```mamba
grab {readFile} from 'fs/promises'

struct Order
  customer :: String
  total :: Float
  shipped :: Boolean

loadOrders = (file :: String) :: Order[] ->
  text = waitForIt readFile file, 'utf8'
  JSON.parse text

announceShipping = (order :: Order) :: Void ->
  present "#{order.customer} gets free shipping"

report = (orders :: Order[]) ->
  pending = _.reject orders, (order :: Order) -> order.shipped
  announceShipping order forEvery order in pending when order.total > 100
  unless pending.length
    present 'everything has shipped'

attempt
  report waitForIt loadOrders 'orders.json'
onFail e
  complain "could not load orders: #{e.message}"
```

## The JavaScript it compiles to

Select **JavaScript** above to inspect the compiled version. Find the comparison with 100. Notice how the filter becomes a check inside a loop. To see your own compiler's output, run `npx mamba -p shipping.mamba`.

Save the following as `orders.json` in the same folder. Predict which names will print before running `npx mamba shipping.mamba`.

```json
[
  {"customer": "Ari", "total": 101, "shipped": false},
  {"customer": "Bo", "total": 100, "shipped": false},
  {"customer": "Dee", "total": 140, "shipped": true}
]
```

You should see `Ari gets free shipping`. Bo is exactly at the cutoff. Dee’s order already shipped. Now change `>` to `>=` and run the program again. Bo joins Ari. What happens if all three orders have shipped? The empty pending list triggers `everything has shipped`.

## What to notice

- `_.reject orders, (order :: Order) -> order.shipped` keeps unshipped orders using the bundled
  standard library. The compiler adds its module binding automatically.
- `announceShipping order forEvery order in pending when order.total > 100` names the action and
  its condition on one line. The JavaScript loop needs an index, a length, a guard and a `continue`.
  The typed `announceShipping` function keeps the message separate from selecting orders.
- `struct Order` describes the fields for the type checker. The compiled program does not validate the file contents against the struct. Use trusted sample data here and validate real inputs at the boundary of your app.
- `waitForIt` makes `loadOrders` asynchronous. In the JavaScript tab, look for `async` and `await`.
- `attempt` and `onFail` become `try` and `catch`. Rename the file temporarily to see the failure message.
- `present` calls `console.log`. The `grab` import uses `require` here or an `import` declaration with `--esm`.

Explore the [compiler walkthrough](/docs/reference/inside-the-compiler/) to see how a program becomes a syntax tree and then JavaScript.
