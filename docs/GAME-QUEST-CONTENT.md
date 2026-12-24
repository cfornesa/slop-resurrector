# Game quest content

This file holds the frozen text for 12 quests. A builder copies it into `game/quests.json`. The builder adds no new text. The `whyWrong` field is for review only. It does not enter the game data.

## Q01 Write the Intent First

**id:** Q01

**concept:** Intent and prompting

**title:** Write the Intent First

**intent:** You want an AI tool to add a discount to a shop cart. Your intent (what you want to happen) must be clear before the tool writes code.

**pseudocode:**

- Read the request.
- Find the file `cart.js`.
- Choose the orders that get a discount.
- Take 10 percent off the total of those orders.
- Show the new total.

**code:**

```text
Task: Add a discount to the shop cart.
File: cart.js
Who gets it: Big orders.
Discount: Take 10 percent off the total.
Example: An order of 80 costs 72.
```

Source note: New piece.

**question:** Which change makes this request clear enough to build?

**choices:**

1. Add the line "Write clean and modern code."
2. Change the words "shop cart" to "shopping basket".
3. Replace "Big orders" with "Orders with a total of 50 or more".
4. Add the line "Use your best judgment for the rest."

**correct:** 3

**explanation:** State each condition with an exact value. If you do not, the tool must guess.

**whyWrong:**

- Choice 1: It says nothing about which orders get the discount.
- Choice 2: New words for the cart do not say what "big" means.
- Choice 4: It tells the tool to guess the missing value.

**points:** 100

## Q02 The Code That Did Extra

**id:** Q02

**concept:** Intent and prompting

**title:** The Code That Did Extra

**intent:** Change the name of a user to the new name. Then save the user.

**pseudocode:**

- Set `user.name` to `newName`.
- Set `user.newsletter` to `true`.
- Save `user` in `store`.

**code:**

```js
export function changeName(user, newName, store) {
  user.name = newName;
  user.newsletter = true;
  store.save(user);
}
```

Source note: New piece.

**question:** Which step does something that the intent did not ask for?

**choices:**

1. The step that sets `user.name`.
2. The step that sets `user.newsletter` to `true`.
3. The step that saves the user.
4. No step, because the intent asked for all of them.

**correct:** 2

**explanation:** Code must do what the intent asks and no more. An extra step can change things that the user did not agree to.

**whyWrong:**

- Choice 1: The intent asks to change the name.
- Choice 3: The intent asks to save the user.
- Choice 4: The intent does not name the newsletter.

**points:** 100

## Q03 The Function Nobody Calls

**id:** Q03

**concept:** Dead code

**title:** The Function Nobody Calls

**intent:** Show the price of one item with tax. A function (a named set of steps) runs only when some code calls it.

**pseudocode:**

- Define `addTax`: give back `price` times `1.2`.
- Define `addShipping`: give back `price` plus `5`.
- Define `formatPrice`: give back `"$"` and `price` with 2 decimal places.
- Call `addTax` with `10`.
- Call `formatPrice` with that result.
- Show the text.

**code:**

```js
function addTax(price) {
  return price * 1.2;
}

function addShipping(price) {
  return price + 5;
}

function formatPrice(price) {
  return "$" + price.toFixed(2);
}

console.log(formatPrice(addTax(10)));
```

Source note: New piece.

**question:** This file is the whole program, so which function is never called?

**choices:**

1. `addTax`
2. `addShipping`
3. `formatPrice`
4. All three functions are called.

**correct:** 2

**explanation:** A function that no code calls is likely dead code (code that never runs). Check for other users of it before you remove it.

**whyWrong:**

- Choice 1: The last line calls `addTax`.
- Choice 3: The last line calls `formatPrice`.
- Choice 4: No line calls `addShipping`.

**points:** 100

## Q04 The Variable That Goes Nowhere

**id:** Q04

**concept:** Dead code

**title:** The Variable That Goes Nowhere

**intent:** Give the price of all items, which is the price times the quantity. A variable (a named box that holds a value) is useful only if some step reads it.

**pseudocode:**

- Take `price` and `quantity`.
- Set `subtotal` to `price` times `quantity`.
- Set `discount` to `subtotal` times `0.1`.
- Give back `subtotal`.

**code:**

```js
export function totalPrice(price, quantity) {
  const subtotal = price * quantity;
  const discount = subtotal * 0.1;
  return subtotal;
}
```

Source note: New piece.

**question:** Which variable gets a value that no step reads?

**choices:**

1. `price`
2. `quantity`
3. `subtotal`
4. `discount`

**correct:** 4

**explanation:** A value that no step reads has no effect on the result. It is likely a leftover or an unfinished step.

**whyWrong:**

- Choice 1: The step that makes `subtotal` reads `price`.
- Choice 2: The step that makes `subtotal` reads `quantity`.
- Choice 3: The last step gives back `subtotal`.

**points:** 100

## Q05 The 120-Line Monster

**id:** Q05

**concept:** Structure

**title:** The 120-Line Monster

**intent:** Handle one shop order from the first check to the receipt. The function (a named set of steps) is 120 lines long, and the limit is 100 lines.

**pseudocode:**

- Check the order fields.
- Add up the item prices.
- Build the receipt text.
- Send the receipt.

**code:**

```js
function handleOrder(order) { // lines 1 to 120
  // Section A, lines 2 to 11 (10 lines): check the order fields.
  // Section B, lines 12 to 31 (20 lines): add up the item prices.
  // Section C, lines 32 to 111 (80 lines): build the receipt text.
  // Section D, lines 112 to 119 (8 lines): send the receipt.
}
```

Source note: Adapted from `fixtures/spaghetti/verbose.ts` (`lengthOver`). The fault is the same. The outline is new.

**question:** Which one change keeps each job whole and puts both functions under 100 lines?

**choices:**

1. Move Section A into a new function.
2. Cut the function at line 60 and make two halves.
3. Move Section C into a new function.
4. Move Section D into a new function.

**correct:** 3

**explanation:** Split a long function where one job ends and the next job starts. Move out a part that is large enough to solve the length problem.

**whyWrong:**

- Choice 1: About 111 lines stay, which is over the limit.
- Choice 2: Line 60 is in the middle of Section C, so one job is cut in two.
- Choice 4: About 113 lines stay, which is over the limit.

**points:** 100

## Q06 The Pyramid of Ifs

**id:** Q06

**concept:** Structure

**title:** The Pyramid of Ifs

**intent:** Say if a shop can ship an order. The order can ship only if all five checks are true.

**pseudocode:**

- If `order.paid` is true, go to the next check.
- If `order.inStock` is true, go to the next check.
- If `order.address` is present, go to the next check.
- If `order.weight < 20`, go to the next check.
- If `order.country === "US"`, give back `true`.
- In all other cases, give back `false`.

**code:**

```js
export function canShip(order) {
  if (order.paid) {
    if (order.inStock) {
      if (order.address) {
        if (order.weight < 20) {
          if (order.country === "US") {
            return true;
          }
        }
      }
    }
  }
  return false;
}
```

Source note: Adapted from `fixtures/spaghetti/verbose.ts` (`nestingOver`).

**question:** Which change makes this code easier to read and keeps the same result?

**choices:**

1. For each check that fails, give back `false` at once, and give back `true` at the end.
2. Add a comment above each `if`.
3. Keep the `paid` check and remove the other four checks.
4. Write all five `if` steps on one long line.

**correct:** 1

**explanation:** Deep nesting (an `if` inside an `if` inside an `if`) is hard to follow. Leave early when a check fails, so that the steps stay flat.

**whyWrong:**

- Choice 2: The five levels stay the same.
- Choice 3: Orders that must not ship can now ship.
- Choice 4: The five levels stay, and the line is harder to read.

**points:** 100

## Q07 Copy, Paste, Regret

**id:** Q07

**concept:** Duplication

**title:** Copy, Paste, Regret

**intent:** Give the total cost of adult tickets and of child tickets. An adult ticket is 12, a child ticket is 8, and each order has a 5 percent fee.

**pseudocode:**

- For adult tickets, set `price` to `count` times `12`.
- For child tickets, set `price` to `count` times `8`.
- In each function, set `fee` to `price` times `0.05`.
- In each function, give back `price` plus `fee` with 2 decimal places.

**code:**

```js
export function adultTotal(count) {
  const price = count * 12;
  const fee = price * 0.05;
  return (price + fee).toFixed(2);
}

export function childTotal(count) {
  const price = count * 8;
  const fee = price * 0.05;
  return (price + fee).toFixed(2);
}
```

Source note: New piece.

**question:** Which change removes the copied steps and keeps both totals correct?

**choices:**

1. Delete `childTotal` and use `adultTotal` for children.
2. Add a comment that says the two functions are almost the same.
3. Give the two functions more different names.
4. Make one shared function (a named set of steps) that takes `count` and the ticket price, and use it for both.

**correct:** 4

**explanation:** Write each rule in one place. Pass in the parts that are different.

**whyWrong:**

- Choice 1: Children then pay the adult price.
- Choice 2: A comment leaves both copies in place.
- Choice 3: New names leave both copies in place.

**points:** 100

## Q08 Two Fixes, One Bug Returns

**id:** Q08

**concept:** Duplication

**title:** Two Fixes, One Bug Returns

**intent:** Treat `Ann@mail.com` and `ann@mail.com` as the same email address. Do this when a person signs up and when a person logs in.

**pseudocode:**

- At sign up, remove the outer spaces from `email`.
- Then change `email` to lower case (small letters).
- Give back the `"create"` action and the clean email.
- At log in, remove the outer spaces from `email`.
- Give back the `"check"` action and the clean email.

**code:**

```js
export function signUp(email) {
  const clean = email.trim().toLowerCase();
  return { action: "create", email: clean };
}

export function logIn(email) {
  const clean = email.trim();
  return { action: "check", email: clean };
}
```

Source note: New piece.

**question:** Which change fixes the log in bug and also helps to stop it from coming back?

**choices:**

1. Add `.toLowerCase()` to `logIn` only.
2. Make one function (a named set of steps) that cleans an email, and use it in `signUp` and `logIn`.
3. Remove `.toLowerCase()` from `signUp`.
4. Tell people to type their email in small letters.

**correct:** 2

**explanation:** When a rule has two copies, a fix can reach one copy and miss the other. Keep the rule in one place.

**whyWrong:**

- Choice 1: It fixes the bug today, but the two copies can differ again.
- Choice 3: Then the two spellings are not treated as the same address.
- Choice 4: People can still type capital letters.

**points:** 100

## Q09 The Circle

**id:** Q09

**concept:** Tangled flow

**title:** The Circle

**intent:** Show text about users and orders. One file can import (use code from) another file, but two files that import each other are hard to change.

**pseudocode:**

- `user.js` takes `formatOrder` from `order.js`.
- `formatName` gives back the user name without outer spaces.
- `showUser` joins the name text and the order text.
- `order.js` takes `formatName` from `user.js`.
- `formatOrder` gives back `"Order "` and `order.id`.
- `showOwner` gives back the name text of `order.owner`.

**code:**

```js
// File: user.js
import { formatOrder } from "./order.js";
export const formatName = (user) => user.name.trim();
export const showUser = (user, order) => formatName(user) + " " + formatOrder(order);

// File: order.js
import { formatName } from "./user.js";
export const formatOrder = (order) => "Order " + order.id;
export const showOwner = (order) => formatName(order.owner);
```

Source note: Adapted from `fixtures/spaghetti/import-two/a.ts` and `fixtures/spaghetti/import-two/b.ts`.

**question:** Which change breaks the circle of imports?

**choices:**

1. Move `formatName` and `formatOrder` to a new file that imports neither file, and import them from there.
2. Move each `import` line to the bottom of its file.
3. Rename `formatName` to `formatUserName` in both files.
4. Add a comment in both files that warns about the circle.

**correct:** 1

**explanation:** Imports must go in one direction. Put shared code in a file that does not depend on the files that use it.

**whyWrong:**

- Choice 2: The two files still import each other.
- Choice 3: A new name does not change which file imports which.
- Choice 4: A comment does not remove an import.

**points:** 100

## Q10 Too Many Writers

**id:** Q10

**concept:** Tangled flow

**title:** Too Many Writers

**intent:** Keep the total of a shop cart. All the functions (named sets of steps) here share one variable (a named box that holds a value).

**pseudocode:**

- Set `cartTotal` to `0`.
- `addItem` adds `price` to `cartTotal`.
- `addShipping` adds `5` to `cartTotal`.
- `emptyCart` sets `cartTotal` to `0`.
- `getTotal` gives back `cartTotal`.

**code:**

```js
let cartTotal = 0;

export function addItem(price) {
  cartTotal = cartTotal + price;
}

export function addShipping() {
  cartTotal = cartTotal + 5;
}

export function emptyCart() {
  cartTotal = 0;
}

export const getTotal = () => cartTotal;
```

Source note: Adapted from `fixtures/spaghetti/other-patterns.ts` (`shared` and its three writers).

**question:** If `cartTotal` is wrong, why is the cause hard to find?

**choices:**

1. The variable starts at `0`.
2. The variable loses its value each time a function ends.
3. Three different functions can change the variable.
4. `getTotal` changes the variable each time it reads it.

**correct:** 3

**explanation:** When many functions change one shared value, you must check all of them to find a wrong change. Give a shared value as few writers as you can.

**whyWrong:**

- Choice 1: A start value of `0` is correct for an empty cart.
- Choice 2: The variable is outside the functions, so it keeps its value.
- Choice 4: `getTotal` only reads the variable.

**points:** 100

## Q11 Trust, Then Verify

**id:** Q11

**concept:** Verify and repair

**title:** Trust, Then Verify

**intent:** Read a check report and decide what is proven. FAIL means a rule is proven broken, and INDETERMINATE means the tool cannot tell.

**pseudocode:**

- Read finding F1 and its evidence.
- Compare the evidence with the intent line.
- Read finding F2 and its reason.
- Decide which finding is proven.

**code:**

```text
F1  Class: INTENT GAP        Verdict: FAIL
    Intent: "The program makes no network calls."
    Evidence: src/send.js line 12 calls fetch("https://example.com/log").

F2  Class: POTENTIAL BUG     Verdict: INDETERMINATE
    Claim: user.name can be empty at src/show.js line 8.
    Reason: user comes from a library that the tool did not read.
```

Source note: New piece.

**question:** How do you read these two findings?

**choices:**

1. F1 and F2 are both proven.
2. F1 is not proven, and F2 is proven.
3. F1 is proven, and F2 passed because the tool found no proof.
4. F1 is proven, and F2 is not proven and still needs a check.

**correct:** 4

**explanation:** A result that says "cannot tell" is not a pass and not a fail. Check it yourself before you trust the code or change it.

**whyWrong:**

- Choice 1: The tool did not read the code that F2 depends on.
- Choice 2: F1 has direct evidence, and F2 does not.
- Choice 3: INDETERMINATE never means passed.

**points:** 100

## Q12 The Repair Prompt

**id:** Q12

**concept:** Verify and repair

**title:** The Repair Prompt

**intent:** Ask an AI coding tool to repair one fault. A good prompt (the request you type) says what is wrong, in which file, and on which line.

**pseudocode:**

- Read the fault.
- Read the file name.
- Read the line number.
- Choose the prompt that gives all three.

**code:**

```text
Fault: The total ignores the quantity.
File: src/cart.js
Line: 14
Code on line 14: return price;
Wanted: The total is price times quantity.
```

Source note: New piece.

**question:** Which prompt do you give the AI coding tool?

**choices:**

1. "Repair line 14 of src/cart.js."
2. "In src/cart.js at line 14, the total ignores the quantity. Make it price times quantity."
3. "At line 14, the total ignores the quantity. Make it price times quantity."
4. "In src/cart.js, the total ignores the quantity. Make it price times quantity."

**correct:** 2

**explanation:** A repair prompt names the fault, the file, and the line. Then the tool does not have to guess what to change or where.

**whyWrong:**

- Choice 1: It does not name the fault.
- Choice 3: It does not name the file.
- Choice 4: It does not name the line.

**points:** 100
