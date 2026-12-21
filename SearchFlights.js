// ★ CHANGED: the flights now come from the database (before: rows written by hand in the HTML)
// Needs flights-data.js and passenger-data.js loaded before this file.

const searchButton = document.getElementById("searchBtn");
const flightsBody = document.getElementById("flightsBody");                   // ★ NEW
const message = document.getElementById("searchMessage");                     // ★ CHANGED (moved up here)

let allFlights = [];                                                          // ★ NEW (all the flights of the database)

// ★ NEW: load the flights from the server and show them all
loadFlights(function (list) {                                                 // ★ NEW
    allFlights = sortByDeparture(list);                                       // ★ NEW
    flightsBody.innerHTML = makeFlightRows(allFlights, false);                // ★ NEW
});                                                                           // ★ NEW

searchButton.addEventListener("click", function () {

    const from = document.getElementById("from").value.trim().toLowerCase();
    const to = document.getElementById("to").value.trim().toLowerCase();
    const date = document.getElementById("date").value;
    const flightNumber = document.getElementById("flightNumber").value.trim().toLowerCase();

    // ★ REMOVED: const rows = document.querySelectorAll("#flightsTable tbody tr");
    // ★ REMOVED: const message = document.getElementById("searchMessage");   (now at the top of the file)

    if (from === "" && to === "" && date === "" && flightNumber === "") {
        message.textContent = "Please enter at least one search criterion.";
        return;
    }

    // ★ CHANGED: look through the flights list (before: it hid and showed the table rows)
    const matches = [];                                                       // ★ NEW

    for (let i = 0; i < allFlights.length; i++) {                             // ★ NEW
        const flight = allFlights[i];                                         // ★ NEW

        const isMatch =                                                       // ★ NEW
            flight.flightNumber.toLowerCase().includes(flightNumber) &&       // ★ NEW
            flight.from.toLowerCase().includes(from) &&                       // ★ NEW
            flight.to.toLowerCase().includes(to) &&                           // ★ NEW
            (date === "" || flight.depDate === date);                         // ★ NEW

        if (isMatch) {                                                        // ★ NEW
            matches.push(flight);                                             // ★ NEW
        }                                                                     // ★ NEW
    }                                                                         // ★ NEW

    flightsBody.innerHTML = makeFlightRows(matches, false);                   // ★ NEW (show only the matching flights)

    if (matches.length === 0) {                                               // ★ CHANGED (was: found === 0)
        message.textContent = "No matching flights found.";
    } else {
        message.textContent = matches.length + " flight(s) found.";           // ★ CHANGED (was: found)
    }

});
