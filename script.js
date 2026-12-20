
// 1. Select HTML elements

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const sortSelect = document.getElementById("sortSelect");
const savedOnly = document.getElementById("savedOnly");

const waterCards = document.getElementById("waterCards");
const summary = document.getElementById("summary");
const dataMessage = document.getElementById("dataMessage");

const reportForm = document.getElementById("reportForm");
const formMessage = document.getElementById("formMessage");
const themeButton = document.getElementById("themeButton");

const supplyDateInput = document.getElementById("supplyDate");

// Change the field to a date picker when clicked
supplyDateInput.addEventListener("focus", () => {
    supplyDateInput.type = "date";
});

// Change it back to text if no date was selected
supplyDateInput.addEventListener("blur", () => {
    if (!supplyDateInput.value) {
        supplyDateInput.type = "text";
    }
});
// 2. Store website data

let waterRecords = [];
let filteredRecords = [];

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

let favourites = readStorage("waterFavourites", []);
let submittedRecords = readStorage("submittedWaterRecords", []);


// 3. Load data from data.json

async function loadWaterData() {
    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Unable to load water data.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid data format.");
        }

        waterRecords = [
            ...data.map((record, index) => ({
                ...record,
                id: String(record.id ?? `official-${index + 1}`)
            })),
            ...submittedRecords
        ];

        createTypeOptions();
        updateDisplay();

        dataMessage.textContent = waterRecords.length
            ? ""
            : "No water records have been added yet.";

    } catch (error) {
        console.error("Data loading error:", error);

        dataMessage.textContent =
            "Water information could not be loaded. Please check data.json.";

        summary.textContent =
            "Water information is currently unavailable.";
    }
}


// 4. Create category filter options

function createTypeOptions() {
    const types = [
        ...new Set(waterRecords.map(record => record.sourceType))
    ].filter(Boolean);

    typeFilter.innerHTML = '<option value="all">All types</option>';

    types.forEach(type => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
    });
}


// 5. Escape HTML for safe display

function escapeHTML(value) {
    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(value ?? "").replace(/[&<>"']/g,
        character => characters[character]
    );
}


// 6. Search, filter and sort records

function updateDisplay() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedType = typeFilter.value;

    filteredRecords = waterRecords.filter(record => {
        const text = [
            record.sourceName,
            record.tole,
            record.sourceType,
            record.note
        ].join(" ").toLowerCase();

        return text.includes(searchText) &&
            (selectedType === "all" || record.sourceType === selectedType) &&
            (!savedOnly.checked || favourites.includes(String(record.id)));
    });

    if (sortSelect.value === "hours-desc") {
        filteredRecords.sort((a, b) => Number(b.hours || 0) - Number(a.hours || 0));
    } else if (sortSelect.value === "hours-asc") {
        filteredRecords.sort((a, b) => Number(a.hours || 0) - Number(b.hours || 0));
    }

    displayRecords();
    updateSummary();
}


// 7. Display water information cards

function displayRecords() {
    waterCards.innerHTML = "";

    if (filteredRecords.length === 0) {
        waterCards.innerHTML = `
            <p class="no-results">
                No matching water information found.
                Try changing your search or filter.
            </p>`;
        return;
    }

    filteredRecords.forEach(record => {
        const isFavourite = favourites.includes(String(record.id));

        const card = document.createElement("article");
        card.className = "water-card";

        const price = record.price == null || record.price === ""
            ? "Not available"
            : `Rs. ${escapeHTML(record.price)}`;

        card.innerHTML = `
            <div class="card-top">
                <span class="source-type">${escapeHTML(record.sourceType)}</span>

                <button type="button"
                    class="favourite-button"
                    data-id="${escapeHTML(record.id)}"
                    aria-pressed="${isFavourite}"
                    aria-label="${isFavourite ? "Remove from" : "Add to"} favourites">
                    ${isFavourite ? "★ Saved" : "☆ Save"}
                </button>
            </div>

            <h3>${escapeHTML(record.sourceName)}</h3>

            <p class="card-location">
                Location: ${escapeHTML(record.tole)}
            </p>

            <div class="card-details">
                <p><strong>Supply duration:</strong> ${escapeHTML(record.hours)} hours</p>

                <p><strong>Supply time:</strong>
                    ${escapeHTML(record.startTime || "Not provided")} -
                    ${escapeHTML(record.endTime || "Not provided")}
                </p>

                <p><strong>Supply date:</strong>
                    ${escapeHTML(record.supplyDate || "Not provided")}
                </p>

                <p><strong>Reported price:</strong> ${price}</p>

                <p><strong>Quality information:</strong>
                    ${escapeHTML(record.quality || "Unknown")}
                </p>
            </div>

            <p class="card-note">
                ${escapeHTML(record.note || "No additional information.")}
            </p>

            ${record.submitted ? `
                <p class="record-status">
                    Community submitted · Not independently verified
                </p>` : ""}
        `;

        waterCards.appendChild(card);
    });
}


// 8. Update summary using reduce()

function updateSummary() {
    const totalRecords = filteredRecords.length;

    const totalHours = filteredRecords.reduce(
        (total, record) => total + Number(record.hours || 0), 0
    );

    const averageHours = totalRecords
        ? (totalHours / totalRecords).toFixed(1)
        : 0;

    summary.innerHTML = `
        <p><strong>Total records:</strong> ${totalRecords}</p>
        <p><strong>Average supply duration:</strong> ${averageHours} hours</p>
    `;
}


// 9. Handle favourites using event delegation

waterCards.addEventListener("click", event => {
    const button = event.target.closest(".favourite-button");
    if (!button) return;

    const id = String(button.dataset.id);

    favourites = favourites.includes(id)
        ? favourites.filter(item => item !== id)
        : [...favourites, id];

    localStorage.setItem("waterFavourites", JSON.stringify(favourites));
    updateDisplay();
});


// 10. Validate form fields

function validateField(fieldId, errorId, message, invalid) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);

    if (error) error.textContent = invalid ? message : "";

    if (field) {
        if (invalid) {
            field.setAttribute("aria-invalid", "true");
        } else {
            field.removeAttribute("aria-invalid");
        }
    }

    return !invalid;
}


// 11. Handle report form submission

reportForm.addEventListener("submit", event => {
    event.preventDefault();
    formMessage.textContent = "";

    const sourceName = document.getElementById("sourceName").value.trim();
    const tole = document.getElementById("tole").value.trim();
    const sourceType = document.getElementById("sourceType").value;
    const supplyDate = document.getElementById("supplyDate").value;
    const hoursInput = document.getElementById("hours");
    const hours = Number(hoursInput.value);
    const priceInput = document.getElementById("price").value.trim();
    const price = Number(priceInput);
    const quality = document.getElementById("quality").value;
    const note = document.getElementById("note").value.trim();

    const checks = [
        validateField("sourceName", "sourceNameError",
            "Please enter a valid source name.", sourceName.length < 3),

        validateField("tole", "toleError",
            "Please enter a valid tole name.", tole.length < 2),

        validateField("sourceType", "sourceTypeError",
            "Please select a water source type.", sourceType === ""),

        validateField("supplyDate", "supplyDateError",
            "Please select the supply date.", supplyDate === ""),

        validateField("hours", "hoursError",
            "Enter a number greater than 0 and up to 24.",
            hoursInput.value === "" || !Number.isFinite(hours) ||
            hours <= 0 || hours > 24),

        validateField("price", "priceError",
            "Enter a valid price of 0 or more.",
            priceInput !== "" && (!Number.isFinite(price) || price < 0)),

        validateField("quality", "qualityError",
            "Please select the quality information.", quality === "")
    ];

    if (checks.includes(false)) {
        formMessage.textContent = "Please correct the highlighted errors.";
        return;
    }

    const newRecord = {
        id: "user-" + Date.now(),
        sourceName,
        tole,
        sourceType,
        supplyDate,
        startTime: "",
        endTime: "",
        hours,
        price: priceInput === "" ? null : price,
        quality,
        note,
        submitted: true
    };

    submittedRecords.push(newRecord);
    waterRecords.push(newRecord);

    localStorage.setItem(
        "submittedWaterRecords",
        JSON.stringify(submittedRecords)
    );

    createTypeOptions();

    searchInput.value = "";
    typeFilter.value = "all";
    savedOnly.checked = false;

    updateDisplay();
    reportForm.reset();

    formMessage.textContent =
        "Your information has been added to this browser. It is marked as unverified until checked.";
});


// 12. Dark mode

function setTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";

    localStorage.setItem("waterTheme", isDark ? "dark" : "light");
}

themeButton.addEventListener("click", () => {
    setTheme(!document.body.classList.contains("dark-mode"));
});


// 13. Connect search, filter and sort controls

searchInput.addEventListener("input", updateDisplay);
typeFilter.addEventListener("change", updateDisplay);
sortSelect.addEventListener("change", updateDisplay);
savedOnly.addEventListener("change", updateDisplay);


// 14. Start website

setTheme(localStorage.getItem("waterTheme") === "dark");
loadWaterData();
