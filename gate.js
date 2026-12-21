// ===============================
// INITIAL FLIGHTS
// ===============================

const initialFlights = [
    { number: "MS123", destination: "London",   time: "10:30 AM", status: "Scheduled", gate: "Gate A1", belt: "Belt 01" },
    { number: "MS205", destination: "Dubai",    time: "11:45 AM", status: "Boarding",  gate: "Gate A2", belt: "Belt 02" },
    { number: "MS310", destination: "Paris",    time: "01:15 PM", status: "Delayed",   gate: "Gate B1", belt: "Belt 03" },
    { number: "MS415", destination: "Riyadh",   time: "02:00 PM", status: "Scheduled", gate: "Gate B2", belt: "Belt 04" },
    { number: "MS215", destination: "Jeddah",   time: "03:20 PM", status: "Boarding",  gate: "Gate A1", belt: "Belt 02" },
    { number: "MS230", destination: "Doha",     time: "04:15 PM", status: "Scheduled", gate: "Gate A2", belt: "Belt 01" },
    { number: "MS245", destination: "Istanbul", time: "05:30 PM", status: "Delayed",   gate: "Gate B1", belt: "Belt 03" },
    { number: "MS305", destination: "Rome",     time: "06:00 PM", status: "Scheduled", gate: "Gate B2", belt: "Belt 04" },
    { number: "MS320", destination: "Tokyo",    time: "07:15 PM", status: "Boarding",  gate: "Gate A1", belt: "Belt 01" },
    { number: "MS335", destination: "Madrid",   time: "08:30 PM", status: "Departed",  gate: "Gate A2", belt: "Belt 02" }
];


// ===============================
// SETTINGS
// ===============================

const GATES = ["Gate A1", "Gate A2", "Gate B1", "Gate B2"];
const BELTS = ["Belt 01", "Belt 02", "Belt 03", "Belt 04"];

// Two flights cannot use the same gate or belt within this many minutes
const MIN_GAP_MINUTES = 60;

const flightsPerPage = 4;
let currentPage = 1;


// ===============================
// GET HTML ELEMENTS
// ===============================

const addFlightBtn = document.getElementById("addFlightBtn");
const addFlightForm = document.getElementById("addFlightForm");

const saveNewFlightBtn = document.getElementById("saveNewFlight");
const cancelAddFlightBtn = document.getElementById("cancelAddFlight");

const flightNumberInput = document.getElementById("newFlightNumber");
const destinationInput = document.getElementById("newDestination");
const timeInput = document.getElementById("newFlightTime");

const statusInput = document.getElementById("newFlightStatus");
const gateInput = document.getElementById("newFlightGate");
const beltInput = document.getElementById("newFlightBelt");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const gateFilter = document.getElementById("gateFilter");

const tableBody = document.getElementById("flightsTableBody");
const pagination = document.getElementById("pagination");

const totalFlights = document.getElementById("totalFlights");
const footerText = document.getElementById("footerText");


// ===============================
// STORAGE (one place to change when the backend is ready)
// ===============================

function loadFromStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null || value === undefined ? fallback : value;
    } catch (error) {
        return fallback;
    }
}

function saveToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        // Storage can be full or blocked. The page still works without saving.
    }
}

let newFlights = loadFromStorage("newFlights", []);

// Gate/belt changes made to the original flights, saved as { MS123: { gate, belt } }
let savedAssignments = loadFromStorage("flightAssignments", {});

let flights = [...initialFlights, ...newFlights];

// Apply saved gate/belt changes to the original flights
flights.forEach(flight => {
    const saved = savedAssignments[flight.number];

    if (saved) {
        flight.gate = saved.gate;
        flight.belt = saved.belt;
    }
});


// ===============================
// MESSAGES (uses alert, like before)
// ===============================

function showMessage(text) {
    alert(text);
}


// ===============================
// TIME HELPERS
// ===============================

// "10:30 AM" -> minutes since midnight
function timeToMinutes(timeText) {

    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeText.trim());

    if (!match) return null;

    let hour = Number(match[1]) % 12;

    if (match[3].toUpperCase() === "PM") hour += 12;

    return hour * 60 + Number(match[2]);

}

// "14:05" (from the time input) -> "02:05 PM"
function formatTime(time) {

    if (!time) return "";

    const [hours, minutes] = time.split(":");

    let hour = Number(hours);

    const period = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${String(hour).padStart(2, "0")}:${minutes} ${period}`;

}


// ===============================
// VALIDATION
// ===============================

// Returns an error message if the gate or belt is already in use around that time.
// Returns "" if everything is fine.
function findAssignmentConflict(candidate) {

    // A departed flight no longer needs a gate or belt
    if (candidate.status === "Departed") return "";

    const candidateTime = timeToMinutes(candidate.time);

    if (candidateTime === null) return "";

    for (const other of flights) {

        if (other.number === candidate.number) continue;
        if (other.status === "Departed") continue;

        const otherTime = timeToMinutes(other.time);

        if (otherTime === null) continue;

        const gap = Math.abs(candidateTime - otherTime);

        if (gap >= MIN_GAP_MINUTES) continue;

        if (other.gate === candidate.gate) {
            return `${candidate.gate} is already used by ${other.number} at ${other.time}. Choose another gate.`;
        }

        if (other.belt === candidate.belt) {
            return `${candidate.belt} is already used by ${other.number} at ${other.time}. Choose another belt.`;
        }

    }

    return "";

}


// ===============================
// SAVE NEW FLIGHTS
// ===============================

function saveFlightsToStorage() {
    saveToStorage("newFlights", newFlights);
}

function saveAssignmentsToStorage() {
    saveToStorage("flightAssignments", savedAssignments);
}


// ===============================
// STATUS CLASS
// ===============================

function getStatusClass(status) {
    return status.toLowerCase();
}


// ===============================
// ESCAPE HTML
// ===============================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// ===============================
// CREATE SELECT OPTIONS
// ===============================

function createOptions(options, selectedValue) {

    return options.map(option => {

        return `<option value="${escapeHTML(option)}" ${option === selectedValue ? "selected" : ""}>${escapeHTML(option)}</option>`;

    }).join("");

}


// ===============================
// DISPLAY FLIGHTS
// ===============================

function displayFlights() {

    const searchValue = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;
    const selectedGate = gateFilter.value;


    // Filter flights

    const filteredFlights = flights.filter(flight => {

        const matchesSearch = flight.number.toLowerCase().includes(searchValue);
        const matchesStatus = selectedStatus === "" || flight.status === selectedStatus;
        const matchesGate = selectedGate === "" || flight.gate === selectedGate;

        return matchesSearch && matchesStatus && matchesGate;

    });


    // Pagination

    const totalPages = Math.ceil(filteredFlights.length / flightsPerPage);

    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }

    if (totalPages === 0) {
        currentPage = 1;
    }

    const startIndex = (currentPage - 1) * flightsPerPage;
    const endIndex = startIndex + flightsPerPage;
    const currentFlights = filteredFlights.slice(startIndex, endIndex);


    // Clear table

    tableBody.innerHTML = "";


    // Empty result

    if (currentFlights.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No flights found.
                </td>
            </tr>
        `;

    }


    // Rows

    currentFlights.forEach(flight => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td><strong>${escapeHTML(flight.number)}</strong></td>
            <td>${escapeHTML(flight.destination)}</td>
            <td>${escapeHTML(flight.time)}</td>
            <td>
                <span class="badge ${getStatusClass(flight.status)}">
                    ${escapeHTML(flight.status)}
                </span>
            </td>
            <td>
                <select class="gate-select" aria-label="Gate for ${escapeHTML(flight.number)}">
                    ${createOptions(GATES, flight.gate)}
                </select>
            </td>
            <td>
                <select class="belt-select" aria-label="Baggage belt for ${escapeHTML(flight.number)}">
                    ${createOptions(BELTS, flight.belt)}
                </select>
            </td>
            <td>
                <button class="save-btn" type="button">Save</button>
            </td>
        `;

        row.dataset.flightNumber = flight.number;

        tableBody.appendChild(row);

    });


    // Total flights

    totalFlights.textContent = flights.length;


    // Footer text

    if (filteredFlights.length === 0) {

        footerText.textContent = "Showing 0 flights";

    } else {

        footerText.textContent =
            `Showing ${startIndex + 1}-${Math.min(endIndex, filteredFlights.length)} of ${filteredFlights.length} flights`;

    }


    createPagination(totalPages);

}


// ===============================
// CREATE PAGINATION
// ===============================

function createPagination(totalPages) {

    pagination.innerHTML = "";

    if (totalPages <= 1) return;


    // Previous

    const previousBtn = document.createElement("button");
    previousBtn.type = "button";
    previousBtn.textContent = "Previous";
    previousBtn.disabled = currentPage === 1;

    previousBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            displayFlights();
        }
    });

    pagination.appendChild(previousBtn);


    // Page numbers

    for (let i = 1; i <= totalPages; i++) {

        const pageBtn = document.createElement("button");
        pageBtn.type = "button";
        pageBtn.textContent = i;

        if (i === currentPage) {
            pageBtn.classList.add("current-page");
        }

        pageBtn.addEventListener("click", () => {
            currentPage = i;
            displayFlights();
        });

        pagination.appendChild(pageBtn);

    }


    // Next

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.textContent = "Next";
    nextBtn.disabled = currentPage === totalPages;

    nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages) {
            currentPage++;
            displayFlights();
        }
    });

    pagination.appendChild(nextBtn);

}


// ===============================
// OPEN / CANCEL ADD FLIGHT FORM
// ===============================

addFlightBtn.addEventListener("click", () => {
    addFlightForm.hidden = !addFlightForm.hidden;
});

cancelAddFlightBtn.addEventListener("click", () => {
    addFlightForm.hidden = true;
    clearForm();
});

function clearForm() {

    flightNumberInput.value = "";
    destinationInput.value = "";
    timeInput.value = "";

    statusInput.value = "Scheduled";
    gateInput.value = "Gate A1";
    beltInput.value = "Belt 01";

}


// ===============================
// ADD NEW FLIGHT
// ===============================

saveNewFlightBtn.addEventListener("click", () => {

    const number = flightNumberInput.value.trim().toUpperCase();
    const destination = destinationInput.value.trim();
    const time = timeInput.value;
    const status = statusInput.value;
    const gate = gateInput.value;
    const belt = beltInput.value;


    // Required fields

    if (!number || !destination || !time) {
        showMessage("Please fill in all required fields.");
        return;
    }


    // Flight number format, like MS123

    if (!/^[A-Z0-9]{2}\d{1,4}$/.test(number)) {
        showMessage("Flight number should look like MS123 (two letters, then numbers).");
        return;
    }


    // Duplicate flight number

    const duplicate = flights.some(flight => flight.number === number);

    if (duplicate) {
        showMessage("This flight number already exists.");
        return;
    }


    // Create the flight

    const newFlight = {
        number: number,
        destination: destination,
        time: formatTime(time),
        status: status,
        gate: gate,
        belt: belt
    };


    // Gate / belt already in use around that time

    const conflict = findAssignmentConflict(newFlight);

    if (conflict) {
        showMessage(conflict);
        return;
    }


    // Add it

    newFlights.push(newFlight);
    flights.push(newFlight);

    saveFlightsToStorage();

    addFlightForm.hidden = true;
    clearForm();


    // Reset filters and show the new flight

    searchInput.value = "";
    statusFilter.value = "";
    gateFilter.value = "";

    currentPage = Math.ceil(flights.length / flightsPerPage);

    displayFlights();

    showMessage("Flight added successfully!");

});


// ===============================
// SEARCH AND FILTERS
// ===============================

searchInput.addEventListener("input", () => {
    currentPage = 1;
    displayFlights();
});

statusFilter.addEventListener("change", () => {
    currentPage = 1;
    displayFlights();
});

gateFilter.addEventListener("change", () => {
    currentPage = 1;
    displayFlights();
});


// ===============================
// SAVE GATE AND BELT ASSIGNMENTS
// ===============================

tableBody.addEventListener("click", event => {

    if (!event.target.classList.contains("save-btn")) return;

    const row = event.target.closest("tr");
    const flightNumber = row.dataset.flightNumber;

    const selectedGate = row.querySelector(".gate-select").value;
    const selectedBelt = row.querySelector(".belt-select").value;

    const flight = flights.find(item => item.number === flightNumber);

    if (!flight) return;


    // Check the new gate / belt before saving

    const conflict = findAssignmentConflict({
        number: flight.number,
        time: flight.time,
        status: flight.status,
        gate: selectedGate,
        belt: selectedBelt
    });

    if (conflict) {
        showMessage(conflict);
        displayFlights();   // put the dropdowns back to the saved values
        return;
    }


    // Save

    flight.gate = selectedGate;
    flight.belt = selectedBelt;

    savedAssignments[flightNumber] = { gate: selectedGate, belt: selectedBelt };
    saveAssignmentsToStorage();

    if (newFlights.some(item => item.number === flightNumber)) {
        saveFlightsToStorage();
    }

    displayFlights();

    showMessage(`Assignments saved for ${flightNumber}`);

});


// ===============================
// INITIAL DISPLAY
// ===============================

displayFlights();