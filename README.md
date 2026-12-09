# Campus Computing & Culture Society — Interactive Activity & Membership Portal

## Project Overview & Architecture

This web application is an interactive booking, budget planning, and membership registration portal built for a university student society. It demonstrates how **HTML**, **CSS**, **JavaScript**, and the **Document Object Model (DOM)** work together on the client side without requiring a backend server or database. Semantic HTML5 establishes the page structure, headings, tables, and accessible form controls across three linked pages (`index.html`, `planner.html`, and `registration.html`). A shared stylesheet (`style.css`) provides a consistent, responsive layout using CSS Grid, Flexbox, and status classes. JavaScript adds interactivity by reading user input, processing business logic, and dynamically updating the DOM through methods such as `getElementById()`, `querySelector()`, `createElement()`, `.textContent`, and `.classList`.

JavaScript is integrated using all three placement approaches required by the specification:
1. **Inline JavaScript**: Used once on `index.html` via an `onclick` attribute on the welcome button to trigger an `alert()` greeting.
2. **Embedded JavaScript**: Placed inside a `<script>` block at the bottom of `index.html` to compute and display the total activity count, lowest entry fee, and highest entry fee from `data.js`.
3. **External JavaScript**: Separated into `data.js` (shared array of nine activity objects), `planner.js` (catalogue filtering, plan management, quotation math, and budget checking), `registration.js` (form validation and reset handling), and `loop-practice.js` (standalone `do...while` console demonstration).

## Data Structure & Core Functions

All society events are stored in `data.js` inside a single array of objects (`activities`), where each object contains `id`, `name`, `category`, `price`, `capacity`, and `description`. Selected plan items in `planner.js` are maintained in a separate `selectedPlan` array of objects tracking `id`, `name`, `price`, `qty`, and `maxAllowed`.

Key functions include `getFilteredActivities()`, `addOrUpdateItem()`, `calculateQuotation()`, `checkBudget()`, and `validateAndSubmit()`. For example, `calculateQuotation(planItems, isMember)` accepts the selected array and membership boolean as parameters, uses a local `subtotal` variable inside block scope so temporary totals never leak globally, and returns a structured object containing `distinctCount`, `subtotal`, `discount`, `serviceCharge`, and `total`.

## Numeric Conversion, Custom Business Rule & Limitation

Form inputs and quantity fields return strings from `.value`. Explicit numeric conversion via `Number()`—paired with an empty-string check (`rawBudget === ""`) and `try...catch` error handling—prevents string concatenation bugs (such as `"500" + "200"` becoming `"500200"`) and distinguishes a blank budget from a valid numeric `0`.

In addition to the standard rules for roll number ending in `7` (12% discount for three or more distinct items, PKR 240 service charge, and maximum quantity of $\min(\text{capacity}, 9)$), the planner implements a custom society rule: **registered Society Members receive free entry (100% subtotal waiver) on all events**, paying only the PKR 240 administrative service charge for a non-empty plan.

One current limitation is that application state is stored only in memory (`selectedPlan` array), meaning refreshing `planner.html` or navigating to `registration.html` resets the chosen activities.

---

## Assistance Declaration

I wrote the initial design note, record data, pseudocode, and manual quotation calculations independently. During development, I consulted official MDN Web Docs and AI assistance (Gemini) to structure the modular JavaScript functions, review edge cases for budget validation (`0` vs. blank input), and format documentation. Every function, loop, and DOM update in the submitted files was tested, traced line by line, and verified by me.