function clearValidationMessages() {
    const errorIds = [
        "err-name",
        "err-email",
        "err-age",
        "err-date",
        "err-wing",
        "err-tier",
        "err-interests",
        "err-comments"
    ];
    for (let i = 0; i < errorIds.length; i++) {
        document.getElementById(errorIds[i]).textContent = "";
    }
}

function isPastDate(dateString) {
    const parts = dateString.split("-");
    const chosen = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return chosen < today;
}

function updateCharCounter() {
    const commentsEl = document.getElementById("comments");
    const counterEl = document.getElementById("char-count");
    const len = commentsEl.value.length;
    counterEl.textContent = len + " / 200 characters";
}

function validateAndSubmit(event) {
    event.preventDefault();
    clearValidationMessages();

    const summaryBox = document.getElementById("submission-summary");
    summaryBox.classList.add("hidden");
    summaryBox.textContent = "";

    let isValid = true;

    // 1. Full Name (reject empty or spaces-only)
    const fullName = document.getElementById("full-name").value.trim();
    if (fullName === "") {
        document.getElementById("err-name").textContent = "Full name is required and cannot be only spaces.";
        isValid = false;
    }

    // 2. Email format
    const email = document.getElementById("email").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === "" || !emailPattern.test(email)) {
        document.getElementById("err-email").textContent = "Enter a valid email address.";
        isValid = false;
    }

    // 3. Age 16 to 65 inclusive
    const rawAge = document.getElementById("age").value.trim();
    const age = Number(rawAge);
    if (rawAge === "" || Number.isNaN(age) || age < 16 || age > 65) {
        document.getElementById("err-age").textContent = "Age must be between 16 and 65 inclusive.";
        isValid = false;
    }

    // 4. Preferred date not earlier than today
    const prefDate = document.getElementById("pref-date").value;
    if (prefDate === "") {
        document.getElementById("err-date").textContent = "Please choose a preferred orientation date.";
        isValid = false;
    } else if (isPastDate(prefDate)) {
        document.getElementById("err-date").textContent = "Preferred date cannot be earlier than today.";
        isValid = false;
    }

    // 5. Dropdown selection required
    const wing = document.getElementById("wing-select").value;
    if (wing === "") {
        document.getElementById("err-wing").textContent = "Please select a primary society wing.";
        isValid = false;
    }

    // 6. Radio option
    const selectedTier = document.querySelector('input[name="tier"]:checked');
    if (!selectedTier) {
        document.getElementById("err-tier").textContent = "Please select a membership tier.";
        isValid = false;
    }

    // 7. At least one checkbox
    const checkboxes = document.querySelectorAll('input[name="interests"]:checked');
    const chosenInterests = [];
    for (let i = 0; i < checkboxes.length; i++) {
        chosenInterests.push(checkboxes[i].value);
    }
    if (chosenInterests.length === 0) {
        document.getElementById("err-interests").textContent = "Select at least one area of interest.";
        isValid = false;
    }

    // 8. Comments <= 200 chars
    const comments = document.getElementById("comments").value.trim();
    if (comments.length > 200) {
        document.getElementById("err-comments").textContent = "Comments cannot exceed 200 characters.";
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    // Display confirmation summary using safe DOM textContent
    const heading = document.createElement("h3");
    heading.textContent = "Membership Request Confirmed";

    const details = document.createElement("p");
    details.textContent =
        "Thank you, " + fullName + " (" + email + ", Age " + age + "). " +
        "Your request for the " + wing + " Wing as a " + selectedTier.value +
        " on " + prefDate + " has been recorded. Interests: " + chosenInterests.join(", ") + ".";

    summaryBox.appendChild(heading);
    summaryBox.appendChild(details);
    summaryBox.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("membership-form");
    const commentsEl = document.getElementById("comments");

    commentsEl.addEventListener("input", updateCharCounter);
    form.addEventListener("submit", validateAndSubmit);

    form.addEventListener("reset", function () {
        clearValidationMessages();
        const summaryBox = document.getElementById("submission-summary");
        summaryBox.classList.add("hidden");
        summaryBox.textContent = "";
        // Wait a tick for native reset to clear textarea before updating counter
        setTimeout(updateCharCounter, 0);
    });
});