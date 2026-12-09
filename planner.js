// Business rule constants for Roll Number ending in R = 7
const ROLL_LAST_DIGIT = 7;
const DISCOUNT_RATE = (5 + ROLL_LAST_DIGIT) / 100; // 0.12 (12%)
const SERVICE_CHARGE = 100 + 20 * ROLL_LAST_DIGIT;   // PKR 240
const MAX_RULE_QTY = 2 + ROLL_LAST_DIGIT;            // 9

// Application state
let selectedPlan = [];

// 1. Helper: Return permitted max quantity for an activity
function getMaxAllowedQty(activity) {
    return Math.min(activity.capacity, MAX_RULE_QTY);
}

// 2. Helper: Show temporary feedback message using .style and .textContent
function showFeedback(message, isError) {
    const feedbackEl = document.getElementById("planner-feedback");
    feedbackEl.textContent = message;
    feedbackEl.style.color = isError ? "#b91c1c" : "#15803d";
}

// 3. Filter catalogue using search text + category dropdown
function getFilteredActivities() {
    const rawSearch = document.getElementById("search-input").value;
    const searchTerm = rawSearch.trim().toLowerCase();
    const chosenCategory = document.getElementById("category-filter").value;

    return activities.filter(function (item) {
        const matchesName = item.name.toLowerCase().includes(searchTerm);
        const matchesCategory = chosenCategory === "ALL" || item.category === chosenCategory;
        return matchesName && matchesCategory;
    });
}

// 4. Render catalogue cards dynamically with DOM methods (no innerHTML for user data)
function renderCatalogue() {
    const container = document.getElementById("catalogue-container");
    container.textContent = "";

    const filtered = getFilteredActivities();

    if (filtered.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.classList.add("no-results");
        emptyMsg.textContent = "No matching activities found. Try clearing or adjusting your filters.";
        container.appendChild(emptyMsg);
        return;
    }

    for (let i = 0; i < filtered.length; i++) {
        const act = filtered[i];
        const maxQty = getMaxAllowedQty(act);

        const card = document.createElement("article");
        card.classList.add("activity-card");

        const title = document.createElement("h3");
        title.textContent = act.name;

        const badge = document.createElement("span");
        badge.classList.add("category-badge");
        badge.textContent = act.category;

        const desc = document.createElement("p");
        desc.textContent = act.description;

        const meta = document.createElement("p");
        meta.classList.add("meta-info");
        meta.textContent =
            "Fee: PKR " + act.price.toFixed(2) +
            " | Seats: " + act.capacity +
            " | Max/Plan: " + maxQty;

        const controls = document.createElement("div");
        controls.classList.add("card-actions");

        const qtyInput = document.createElement("input");
        qtyInput.type = "number";
        qtyInput.min = "1";
        qtyInput.max = String(maxQty);
        qtyInput.value = "1";
        qtyInput.id = "qty-" + act.id;
        qtyInput.setAttribute("aria-label", "Quantity for " + act.name);

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = "Add to Plan";
        addBtn.addEventListener("click", function () {
            addOrUpdateItem(act.id, qtyInput.value);
        });

        controls.appendChild(qtyInput);
        controls.appendChild(addBtn);

        card.appendChild(title);
        card.appendChild(badge);
        card.appendChild(desc);
        card.appendChild(meta);
        card.appendChild(controls);

        container.appendChild(card);
    }
}

// 5. Add or update item in selectedPlan (uses while loop + try...catch validation)
function addOrUpdateItem(activityId, rawQty) {
    try {
        const qty = Number(rawQty);
        if (!Number.isInteger(qty) || qty <= 0) {
            throw new Error("Quantity must be a whole number greater than 0.");
        }

        // Find activity object in catalogue
        let activity = null;
        for (let i = 0; i < activities.length; i++) {
            if (activities[i].id === activityId) {
                activity = activities[i];
                break;
            }
        }

        if (!activity) {
            throw new Error("Selected activity could not be found.");
        }

        const maxAllowed = getMaxAllowedQty(activity);

        // Required while loop: search selectedPlan for an existing ID before adding
        let index = 0;
        let existingIndex = -1;
        while (index < selectedPlan.length) {
            if (selectedPlan[index].id === activityId) {
                existingIndex = index;
                break;
            }
            index++;
        }

        if (existingIndex !== -1) {
            const updatedQty = selectedPlan[existingIndex].qty + qty;
            if (updatedQty > maxAllowed) {
                throw new Error(
                    "Limit exceeded for " + activity.name + ". Maximum allowed is " + maxAllowed + "."
                );
            }
            selectedPlan[existingIndex].qty = updatedQty;
            showFeedback("Updated " + activity.name + " quantity to " + updatedQty + ".", false);
        } else {
            if (qty > maxAllowed) {
                throw new Error(
                    "Cannot add " + qty + " tickets. Maximum allowed for " + activity.name + " is " + maxAllowed + "."
                );
            }
            selectedPlan.push({
                id: activity.id,
                name: activity.name,
                price: activity.price,
                qty: qty,
                maxAllowed: maxAllowed
            });
            showFeedback("Added " + activity.name + " (" + qty + ") to your plan.", false);
        }

        updateAllPlanViews();
    } catch (err) {
        showFeedback(err.message, true);
    }
}

// 6. Update quantity directly from the plan table
function changePlanQuantity(index, rawNewQty) {
    try {
        const newQty = Number(rawNewQty);
        const item = selectedPlan[index];
        if (!Number.isInteger(newQty) || newQty < 1 || newQty > item.maxAllowed) {
            throw new Error("Enter a quantity between 1 and " + item.maxAllowed + " for " + item.name + ".");
        }
        item.qty = newQty;
        showFeedback("Updated quantity for " + item.name + ".", false);
        updateAllPlanViews();
    } catch (err) {
        showFeedback(err.message, true);
        renderPlanTable(); // Restore valid input display
    }
}

// 7. Remove item using splice()
function removePlanItem(index) {
    const removed = selectedPlan.splice(index, 1);
    if (removed.length > 0) {
        showFeedback("Removed " + removed[0].name + " from your plan.", false);
    }
    updateAllPlanViews();
}

// 8. Calculate quotation (accepts parameters and returns numeric object)
function calculateQuotation(planItems, isMember) {
    if (planItems.length === 0) {
        return {
            distinctCount: 0,
            subtotal: 0,
            discount: 0,
            serviceCharge: 0,
            total: 0
        };
    }

    let subtotal = 0;
    for (let i = 0; i < planItems.length; i++) {
        subtotal += planItems[i].price * planItems[i].qty;
    }

    let discount = 0;
    if (isMember) {
        // Custom society rule: registered members get 100% activity entry fee waiver
        discount = subtotal;
    } else if (planItems.length >= 3) {
        // Standard 12% discount for 3 or more distinct activities
        discount = subtotal * DISCOUNT_RATE;
    }

    const serviceCharge = SERVICE_CHARGE;
    const total = subtotal - discount + serviceCharge;

    return {
        distinctCount: planItems.length,
        subtotal: subtotal,
        discount: discount,
        serviceCharge: serviceCharge,
        total: total
    };
}

// 9. Render selected items table and quotation numbers
function renderPlanTable() {
    const tbody = document.getElementById("plan-body");
    const emptyMsg = document.getElementById("empty-plan-msg");
    tbody.textContent = "";

    if (selectedPlan.length === 0) {
        emptyMsg.style.display = "block";
    } else {
        emptyMsg.style.display = "none";
    }

    for (let i = 0; i < selectedPlan.length; i++) {
        const item = selectedPlan[i];
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const priceCell = document.createElement("td");
        priceCell.textContent = "PKR " + item.price.toFixed(2);

        const qtyCell = document.createElement("td");
        const qtyInput = document.createElement("input");
        qtyInput.type = "number";
        qtyInput.min = "1";
        qtyInput.max = String(item.maxAllowed);
        qtyInput.value = String(item.qty);
        qtyInput.addEventListener("change", function () {
            changePlanQuantity(i, qtyInput.value);
        });
        qtyCell.appendChild(qtyInput);

        const costCell = document.createElement("td");
        costCell.textContent = "PKR " + (item.price * item.qty).toFixed(2);

        const actionCell = document.createElement("td");
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.classList.add("btn-danger");
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", function () {
            removePlanItem(i);
        });
        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(priceCell);
        row.appendChild(qtyCell);
        row.appendChild(costCell);
        row.appendChild(actionCell);

        tbody.appendChild(row);
    }
}

function renderQuotation() {
    const isMember = document.querySelector("#member-checkbox").checked;
    const quote = calculateQuotation(selectedPlan, isMember);

    document.getElementById("quote-distinct").textContent = String(quote.distinctCount);
    document.getElementById("quote-subtotal").textContent = "PKR " + quote.subtotal.toFixed(2);
    document.getElementById("quote-discount").textContent = "PKR " + quote.discount.toFixed(2);
    document.getElementById("quote-service").textContent = "PKR " + quote.serviceCharge.toFixed(2);
    document.getElementById("quote-total").textContent = "PKR " + quote.total.toFixed(2);

    // Re-evaluate budget automatically if a budget was already entered
    if (document.getElementById("budget-input").value.trim() !== "") {
        checkBudget();
    }
}

function updateAllPlanViews() {
    renderPlanTable();
    renderQuotation();
}

// 10. Check budget (distinguishes blank input from valid numeric 0)
function checkBudget() {
    const rawBudget = document.getElementById("budget-input").value.trim();
    const resultEl = document.getElementById("budget-result");
    resultEl.classList.remove("budget-ok", "budget-exact", "budget-over", "budget-invalid");

    // Blank check first so "" is not treated as 0 by Number("")
    if (rawBudget === "") {
        resultEl.textContent = "Invalid budget: please enter a numeric amount (0 or higher).";
        resultEl.classList.add("budget-invalid");
        return;
    }

    const budget = Number(rawBudget);
    if (Number.isNaN(budget) || budget < 0) {
        resultEl.textContent = "Invalid budget: negative or non-numeric values are not allowed.";
        resultEl.classList.add("budget-invalid");
        return;
    }

    const isMember = document.getElementById("member-checkbox").checked;
    const currentTotal = calculateQuotation(selectedPlan, isMember).total;
    const difference = budget - currentTotal;

    if (difference > 0) {
        resultEl.textContent = "Within budget! Remaining balance: PKR " + difference.toFixed(2) + ".";
        resultEl.classList.add("budget-ok");
    } else if (difference === 0) {
        resultEl.textContent = "Exactly on budget! Remaining balance: PKR 0.00.";
        resultEl.classList.add("budget-exact");
    } else {
        resultEl.textContent =
            "Over budget by PKR " + Math.abs(difference).toFixed(2) + ". Remove an item or reduce quantity.";
        resultEl.classList.add("budget-over");
    }
}

// Wire up events after DOM loads
document.addEventListener("DOMContentLoaded", function () {
    renderCatalogue();
    updateAllPlanViews();

    document.getElementById("search-input").addEventListener("input", renderCatalogue);
    document.getElementById("category-filter").addEventListener("change", renderCatalogue);

    document.getElementById("reset-filters-btn").addEventListener("click", function () {
        document.getElementById("search-input").value = "";
        document.getElementById("category-filter").value = "ALL";
        renderCatalogue();
        showFeedback("Filters reset to show all activities.", false);
    });

    document.getElementById("member-checkbox").addEventListener("change", renderQuotation);
    document.getElementById("check-budget-btn").addEventListener("click", checkBudget);

    document.getElementById("clear-plan-btn").addEventListener("click", function () {
        if (selectedPlan.length === 0) {
            showFeedback("Your plan is already empty.", false);
            return;
        }
        const confirmed = confirm("Are you sure you want to clear all selected activities?");
        if (confirmed) {
            selectedPlan = [];
            updateAllPlanViews();
            showFeedback("Plan cleared.", false);
        }
    });
});