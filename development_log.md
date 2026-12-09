# Development Log — University Society Website

## 1. Development Stages

* **Stage 1: Data Modelling & Home Page Setup (`data.js`, `index.html`, `style.css`)**
  * Created the 9 original society activity records across `Competition`, `Social Events`, and `Seminars` in `data.js`.
  * Built the shared responsive stylesheet (`style.css`) and `index.html` with navigation, the inline `onclick="alert(...)"` welcome greeting, the JavaScript availability notice, and the embedded script that loops through `activities` to compute the catalogue count, lowest fee (`PKR 200.00`), and highest fee (`PKR 800.00`).
* **Stage 2: Interactive Planner, Quotation Engine & Budget Checker (`planner.html`, `planner.js`)**
  * Implemented dynamic card generation with combined case-insensitive search and category filtering.
  * Built `addOrUpdateItem()` using a `while` loop to prevent duplicate rows and enforce $\min(\text{capacity}, 9)$ via `Math.min()`.
  * Added `calculateQuotation()` with $R = 7$ rules (12% discount for $\ge 3$ distinct items, PKR 240 service charge, and the Society Member 100% entry fee waiver) plus `checkBudget()` and `confirm()` plan clearing.
* **Stage 3: Membership Request Form Validation & Loop Practice (`registration.html`, `registration.js`, `loop-practice.js`)**
  * Built the accessible membership request form with fieldsets, legends, radio buttons, checkboxes, and a live 200-character counter.
  * Implemented custom validation in `registration.js` (including `Date` comparison against today's midnight timestamp and `reset` cleanup) and created `loop-practice.js` to demonstrate a guarded `do...while` loop in the console.

---

## 2. Actual Bugs Encountered & Resolved

### Bug 1: Blank Budget Input Treated as Valid `0`
* **Symptom**: Clicking `Check Budget` when `#budget-input` was completely empty reported `"Over budget by PKR 240.00"` instead of showing an invalid input message.
* **Cause**: Calling `Number("")` in JavaScript converts an empty string to `0`, which bypassed the `Number.isNaN(budget) || budget < 0` check.
* **Correction**: Added an explicit truthy/blank check (`if (rawBudget === "")`) *before* converting `rawBudget` with `Number(rawBudget)`.
* **Test**: Clicked `Check Budget` with an empty box (`""`), with `"   "`, and with `"0"`. Blank and whitespace inputs now trigger `.budget-invalid`, while `"0"` is evaluated as a valid zero budget.

### Bug 2: Block-Scoped `discount` Variable Error in `calculateQuotation()`
* **Symptom**: During initial testing when fewer than 3 items were selected and the member checkbox was unchecked, `calculateQuotation()` threw a `ReferenceError: discount is not defined`.
* **Cause**: `let discount = ...` was declared separately inside the `if (isMember)` and `else if (planItems.length >= 3)` blocks rather than in the outer function scope, making it inaccessible on the `const total = subtotal - discount + serviceCharge;` line.
* **Correction**: Declared `let discount = 0;` once inside the function scope before the `if...else if` branches and assigned values inside each branch.
* **Test**: Tested 1-item, 2-item, 3-item, and member plans; `discount` remained local to `calculateQuotation()` and resolved cleanly across all branches.

---

## 3. Design Decision Changed During Development

* **Initial Decision**: Use `innerHTML` with template literals to render activity cards and the submission confirmation summary.
* **Change Made**: Switched all dynamic rendering in `planner.js` and `registration.js` to `document.createElement()`, `appendChild()`, and `.textContent`.
* **Reason**: Using `.textContent` prevents HTML injection when displaying user-entered values (such as `fullName` and `email` in the membership confirmation summary) and keeps DOM node creation consistent and easy to trace.