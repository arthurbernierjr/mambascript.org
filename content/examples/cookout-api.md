---
title: Cookout API
description: Two members ask for their address books. Follow one contact from a create request to a list sorted by name.
lede: Two members can each save a contact named “Bakery”. Which one belongs in the answer to a list request?
---

# Cookout API

## Read the empty brackets

Cookout gives members a place to keep contacts alongside their conversations and shared resources. The Express API has no need for a special “empty address book” screen. It can say everything it needs to say with two brackets.

In the illustrated exchange, the first member has saved a bakery and a florist. A second member has just joined. Both ask for `GET /contacts/list`. Both requests succeed. Only one response has any rows.

The difference starts one request earlier. When a member creates a contact, the handler adds the member ID from the signed-in session to the record. That gives the contact an owner. Later, the list handler asks the database for contacts with that owner and sorts the results by name.

## Put the records out of order

Here’s a small in-memory version. The inputs are deliberately backwards, with the florist first. The real handler lets the database do the filtering and sorting. Here you can see the intermediate list.

```mamba run=address-book
contacts = [
  {owner: 'A', name: 'Florist'}
  {owner: 'A', name: 'Bakery'}
]
namesFor = (member) ->
  names = (c.name forEvery c in contacts when c.owner is member)
  names.sort()

present JSON.stringify namesFor('A')
present JSON.stringify namesFor('B')
present 'ok: address-book'
```

The first line reads `["Bakery","Florist"]`. The second reads `[]`. The preview shows just the names for comparison. The API returns contact records, so a client can also open a particular entry by ID.

## Give the other member a bakery

Copy `address-book.mamba` above. Open the [playground](/examples/playground/) and replace the starter with your copy. Add `{owner: 'B', name: 'Bakery'}` to `contacts` and select **Run**. A should see Bakery and Florist. B should see Bakery. Now rename B’s bakery. Only the second list should change.

That last check earns its place in a [test suite](/docs/hard-parts/testing-with-jest/). With just one member in the fixtures, a handler that returns every contact can look perfectly correct. A second member gives the test something it should leave out.
