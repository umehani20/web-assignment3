# Pre-Coding Design Note & DOM Tree ($R = 7$)

## 1. Page Wireframe Sketches

### Page 1: `index.html` (Home & Summary)
```text
+-------------------------------------------------------------------+
| Campus Computing & Culture Society   [Home] [Planner] [Membership]|
+-------------------------------------------------------------------+
| Welcome to Our Society Portal                                     |
| Short overview text...                  [ Welcome Greeting Btn ]  |
+-------------------------------------------------------------------+
| Activity Catalogue Summary (Calculated via Embedded JS)           |
| [ Total Activities: 9 ] [ Lowest: PKR 200 ] [ Highest: PKR 800 ]  |
+-------------------------------------------------------------------+
| JavaScript Requirement Notice & Society Desk Contact Info         |
+-------------------------------------------------------------------+
```

### Page 2: `planner.html` (Interactive Activity Planner)
```text
+-------------------------------------------------------------------+
| Campus Computing & Culture Society   [Home] [Planner] [Membership]|
+-------------------------------------------------------------------+
| Browse Society Activities                                         |
| Search: [__________]  Category: [All v]  [Reset Filters]          |
| +-------------------+ +-------------------+ +-------------------+ |
| | Activity Card 1   | | Activity Card 2   | | Activity Card 3   | |
| | Qty [1] [Add]     | | Qty [1] [Add]     | | Qty [1] [Add]     | |
| +-------------------+ +-------------------+ +-------------------+ |
+-------------------------------------------------------------------+
| Your Selected Activity Plan                         [Clear Plan]  |
| [x] I am a registered Society Member (100% entry fee waiver)      |
| | Activity | Unit Price | Qty | Cost | Action |                   |
| +---------------------------------------------------------------+ |
| Quotation Summary: Distinct | Subtotal | Discount | Service | Total|
| Budget Checker: [________] [Check Budget] -> Status Badge         |
+-------------------------------------------------------------------+
```

### Page 3: `registration.html` (Membership Request Form)
```text
+-------------------------------------------------------------------+
| Campus Computing & Culture Society   [Home] [Planner] [Membership]|
+-------------------------------------------------------------------+
| Society Membership Request Form                                   |
| +-- Applicant Information --------------------------------------+ |
| | Full Name * [__________]  Email * [__________]                | |
| | Age (16-65) * [__]        Preferred Date * [YYYY-MM-DD]       | |
| +---------------------------------------------------------------+ |
| +-- Society Preferences ----------------------------------------+ |
| | Primary Wing * [Select v]  Tier * (o) Member ( ) Volunteer    | |
| | Interests * [ ] Coding  [ ] Events  [ ] Talks                 | |
| | Comments [___________________________] (0 / 200 characters)   | |
| +---------------------------------------------------------------+ |
| [ Submit Request ]  [ Reset Form ]                                |
| [ Confirmation Summary Box (Shown only when valid) ]              |
+-------------------------------------------------------------------+
```

---

## 2. Data Record Structure (`data.js`)

Each activity in the `activities` array is an object with six properties:
```javascript
{
  id: "SOC-101",          // Unique string identifier
  name: "Speed Coding...",// Activity title
  category: "Competition",// One of 3 categories: Competition, Social Events, Seminars
  price: 500,             // Numeric unit fee in PKR
  capacity: 15,           // Numeric seat capacity
  description: "..."      // Short activity summary
}
```

---

## 3. Pseudocode

### A. Adding or Updating an Item
```text
FUNCTION addOrUpdateItem(activityId, rawQty):
  CONVERT rawQty to number qty
  IF qty is not a positive integer:
    THROW error "Quantity must be a whole number greater than 0"
  FIND activity in activities matching activityId
  SET maxAllowed = MIN(activity.capacity, 9)   // 2 + R where R = 7

  SET index = 0, existingIndex = -1
  WHILE index < selectedPlan.length:
    IF selectedPlan[index].id == activityId:
      SET existingIndex = index
      BREAK
    INCREMENT index

  IF existingIndex != -1:
    IF selectedPlan[existingIndex].qty + qty > maxAllowed:
      THROW error "Limit exceeded"
    UPDATE selectedPlan[existingIndex].qty += qty
  ELSE:
    IF qty > maxAllowed:
      THROW error "Exceeds maximum allowed"
    PUSH { id, name, price, qty, maxAllowed } into selectedPlan

  REFRESH plan table, quotation, and budget status
END FUNCTION
```

### B. Calculating the Quotation
```text
FUNCTION calculateQuotation(planItems, isMember):
  IF planItems.length == 0:
    RETURN { distinctCount: 0, subtotal: 0, discount: 0, serviceCharge: 0, total: 0 }

  SET subtotal = 0
  FOR each item in planItems:
    subtotal = subtotal + (item.price * item.qty)

  IF isMember is TRUE:
    SET discount = subtotal                     // Custom society rule: 100% entry waiver
  ELSE IF planItems.length >= 3:
    SET discount = subtotal * 0.12              // (5 + R)% = 12% for 3+ distinct items
  ELSE:
    SET discount = 0

  SET serviceCharge = 240                       // PKR 100 + (20 * 7)
  SET total = subtotal - discount + serviceCharge
  RETURN { distinctCount: planItems.length, subtotal, discount, serviceCharge, total }
END FUNCTION
```

---

## 4. Additional Business Rule & Justification

* **Rule**: *Registered Society Members receive free entry (100% subtotal waiver) on all society events, paying only the PKR 240 administrative service charge when their plan is non-empty.*
* **Justification**: Student societies collect semester dues upfront and grant members free access to workshops, talks, and competitions while charging a small flat processing/refreshment fee (`PKR 240`) for event logistics. This rule is distinct from the 3-item bundle discount, uses a dedicated Boolean UI control (`#member-checkbox`), and visibly alters the quotation calculation.

---

## 5. DOM Tree Diagram (`#quotation-box` on `planner.html`)

```text
section#quotation-box  (Parent Element)
 ├── h3
 │    └── "Quotation Summary"  (Text Node)
 ├── p
 │    ├── "Distinct Activities Selected: "  (Text Node)
 │    └── strong#quote-distinct
 ├── p  <----------------------------+
 │    ├── "Subtotal: "               |  (Two Sibling <p> Elements)
 │    └── strong#quote-subtotal      |
 ├── p  <----------------------------+
 │    ├── "Discount Applied: "
 │    └── strong#quote-discount
 ├── p
 │    ├── "Service Charge: "
 │    └── strong#quote-service
 └── p.total-line
      ├── "Final Total: "
      └── strong#quote-total
```