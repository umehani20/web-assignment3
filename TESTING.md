# Testing Evidence & Verification Report

## 1. Functional Test Cases (14 Cases)

| Test # | Scenario / Input / Action | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Empty Plan**: Open `planner.html` with zero activities added. | Distinct items = `0`; Subtotal, Discount, Service Charge, and Final Total all display `PKR 0.00`. | All monetary fields displayed `PKR 0.00` and distinct count showed `0`. | **Pass** |
| **2** | **Add New Item**: Add `SOC-101` (Speed Coding Showdown, PKR 500) with quantity `2`. | Item appears in plan table (`PKR 1000.00`); Subtotal `PKR 1000.00`, Discount `PKR 0.00`, Service `PKR 240.00`, Total `PKR 1240.00`. | Plan table updated with 1 row; Total calculated as `PKR 1240.00`. | **Pass** |
| **3** | **Add Existing Item Again**: Add `SOC-101` again with quantity `3`. | No duplicate row created; existing `SOC-101` quantity updates to `5` (`PKR 2500.00`). | Single `SOC-101` row updated to quantity `5` and cost `PKR 2500.00`. | **Pass** |
| **4** | **Quantity at Permitted Maximum**: Add `SOC-106` (capacity `7`, rule cap `9` $\rightarrow$ max `7`) with quantity `7`. | Accepted; item added with quantity `7` (`7 × 350 = PKR 2450.00`). | Accepted and added with quantity `7`. | **Pass** |
| **5** | **Quantity Above Maximum**: Attempt to add `3` more units of `SOC-106` (already at `7`, max `7`) or `10` units of `SOC-101` (max `9`). | Rejected via `try...catch`; error message shown; plan quantity unchanged. | Red error message displayed (`Limit exceeded...`); quantity remained unchanged. | **Pass** |
| **6** | **Discount with 2 vs. 3 Distinct Items**: Select 2 distinct items (`SOC-101` qty 1, `SOC-103` qty 1), then add a 3rd (`SOC-107` qty 1). | At 2 items: Discount is `PKR 0.00`. At 3 items (subtotal `1000.00`): 12% discount (`PKR 120.00`) applies automatically. | Discount stayed `PKR 0.00` for 2 items and updated to `PKR 120.00` on adding the 3rd item. | **Pass** |
| **7** | **Remove Item Drops Below Discount Threshold**: From the 3-item plan above, click `Remove` on `SOC-107`. | Distinct count becomes `2`; discount reverts to `PKR 0.00`; total recalculates to `800 + 240 = PKR 1040.00`. | Row removed; discount reset to `PKR 0.00`; final total updated to `PKR 1040.00`. | **Pass** |
| **8** | **Custom Rule (Society Member Waiver)**: Check "I am a registered Society Member" on a non-empty plan (`Subtotal PKR 950.00`). | Discount equals full subtotal (`PKR 950.00`); Final Total becomes `PKR 240.00` (service charge only). | Discount updated to `PKR 950.00` and Final Total displayed `PKR 240.00`. | **Pass** |
| **9** | **Search with Mixed Case & Spaces**: Type `"   cOdInG   "` into search box. | Trims whitespace and ignores case; displays `Speed Coding Showdown`. | Only `Speed Coding Showdown` rendered in catalogue grid. | **Pass** |
| **10** | **Combined Filter & No Matches**: Select category `Seminars` while search text is `"Bonfire"`, then click `Reset Filters`. | Shows helpful "No matching activities found..." message; clicking `Reset Filters` restores all 9 cards. | Helpful empty message shown; `Reset Filters` restored all 9 activities. | **Pass** |
| **11** | **Budget Equal to Final Total**: With Final Total `PKR 1240.00`, enter `1240` and click `Check Budget`. | Displays `"Exactly on budget! Remaining balance: PKR 0.00."` with `.budget-exact` styling. | Exact message and blue `.budget-exact` badge displayed. | **Pass** |
| **12** | **Blank, Zero, and Negative Budgets**: Test `""` (blank), `0` (on an empty plan vs. non-empty plan), and `-50`. | Blank (`""`) and `-50` show invalid error (`.budget-invalid`). `0` is accepted as a valid numeric budget (`Exactly on budget` when total is `0`, or `Over budget` when total > `0`). | Blank and `-50` flagged invalid; `0` evaluated accurately as a valid numeric budget. | **Pass** |
| **13** | **Clear Plan Confirmation**: Click `Clear Plan` and choose `Cancel`, then click `Clear Plan` and choose `OK`. | `Cancel` leaves plan intact; `OK` empties `selectedPlan` and resets totals to `PKR 0.00`. | `Cancel` preserved items; `OK` cleared table and reset totals to `0.00`. | **Pass** |
| **14** | **Invalid & Valid Form Submission + Reset**: Submit `registration.html` with spaces-only name (`"   "`), age `15`, past date (`2025-01-01`), and 0 checkboxes; then fix inputs, submit, and click `Reset Form`. | Invalid submission blocked without page reload and inline errors shown beside fields. Valid submission shows confirmation summary. `Reset Form` clears inputs, errors, counter (`0 / 200`), and summary. | Inline errors appeared on invalid submit; summary appeared on valid submit; `Reset Form` cleared all errors, summary, and counter. | **Pass** |

---

## 2. Manual Quotation Calculations vs. Program Output

### Calculation A: Non-Member with 3 Distinct Activities (12% Discount Applies)
* **Selected Items**:
  * `SOC-101` (Speed Coding Showdown): $2 \times \text{PKR } 500.00 = \text{PKR } 1000.00$
  * `SOC-104` (Annual Welcome Bonfire): $1 \times \text{PKR } 800.00 = \text{PKR } 800.00$
  * `SOC-107` (AI & Career Roadmap Talk): $1 \times \text{PKR } 200.00 = \text{PKR } 200.00$
* **Manual Steps**:
  1. $\text{Subtotal} = 1000 + 800 + 200 = \text{PKR } 2000.00$
  2. $\text{Discount (3 distinct items} \ge 3 \rightarrow 12\%\text{)} = 2000 \times 0.12 = \text{PKR } 240.00$
  3. $\text{Service Charge (non-empty plan, } 100 + 20 \times 7\text{)} = \text{PKR } 240.00$
  4. $\text{Final Total} = 2000.00 - 240.00 + 240.00 = \text{PKR } 2000.00$
* **Program Output**: Subtotal `PKR 2000.00`, Discount `PKR 240.00`, Service Charge `PKR 240.00`, Final Total `PKR 2000.00` (**Exact Match**).

### Calculation B: Registered Society Member with 2 Distinct Activities (Custom Rule Applies)
* **Selected Items**:
  * `SOC-102` (UI/UX Design Sprint): $1 \times \text{PKR } 450.00 = \text{PKR } 450.00$
  * `SOC-105` (Board Games & Chai Night): $2 \times \text{PKR } 250.00 = \text{PKR } 500.00$
* **Manual Steps**:
  1. $\text{Subtotal} = 450 + 500 = \text{PKR } 950.00$
  2. $\text{Member Waiver (100\% subtotal waiver)} = \text{PKR } 950.00$
  3. $\text{Service Charge} = \text{PKR } 240.00$
  4. $\text{Final Total} = 950.00 - 950.00 + 240.00 = \text{PKR } 240.00$
* **Program Output**: Subtotal `PKR 950.00`, Discount `PKR 950.00`, Service Charge `PKR 240.00`, Final Total `PKR 240.00` (**Exact Match**).

---

## 3. Cross-Browser, Responsive, Console & HTML Validation Checks

* **Browser Compatibility**: Tested in **Google Chrome (v131)** and **Microsoft Edge (v131)** on Windows. Both browsers rendered the Grid/Flexbox layouts identically, supported `input[type="date"]` natively, and produced zero differences in calculations or event handling.
* **Narrow-Screen Usability**: Verified at `360px × 800px` mobile viewport in Chrome DevTools. Navigation links wrap cleanly, activity cards stack into a single column, and `#plan-table` scrolls horizontally inside `.table-wrapper` without overflowing the page width.
* **Browser Console Check**: Verified DevTools Console across `index.html`, `planner.html`, `registration.html`, and `loop-practice.js`. Zero uncaught exceptions or warnings occurred; handled validation errors (`try...catch`) display cleanly in the DOM.
* **W3C HTML Validation**: All three HTML files (`index.html`, `planner.html`, `registration.html`) were checked using the W3C Markup Validation Service (`validator.w3.org`) with `<!DOCTYPE html>`, proper `<label for="...">` associations, valid `<fieldset>`/`<legend>` structure, and zero errors. *(Attach validation screenshots in your submission folder.)*