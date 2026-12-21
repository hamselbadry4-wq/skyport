// ==========================================================
// manager-dashboard.js
// Fills manager-dashboard.html with data:
// 1. The four statistics cards
// 2. The "Available Flights" table
//
// flights-data.js must be loaded before this file.
// ★ CHANGED: the flights now come from the server (PHP + database).
// Lines marked with ★ were added or changed.
// ==========================================================

let flights = [];   // ★ CHANGED: starts empty, the server fills it (see the bottom of the file)   (was: const flights = loadFlights();)

// A sample number for now (BACKEND LATER: get it from the gates data)
const availableGates = 8;

// ----- 1. Statistics cards -----
// Puts four numbers into the four cards.
// BACKEND LATER: call showStats() with numbers from the server.
function showStats(total, active, delayed, gates) {
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-active").textContent = active;
  document.getElementById("stat-delayed").textContent = delayed;
  document.getElementById("stat-gates").textContent = gates;
}

// ★ NEW: this code is now inside a function, because it can only run AFTER the flights arrive
function countFlights() {                                                         // ★ NEW
  // Count the active and delayed flights
  let activeCount = 0;
  let delayedCount = 0;

  for (let i = 0; i < flights.length; i++) {
    if (flights[i].status === "Scheduled" || flights[i].status === "Boarding") {
      activeCount = activeCount + 1;
    }
    if (flights[i].status === "Delayed") {
      delayedCount = delayedCount + 1;
    }
  }

  showStats(flights.length, activeCount, delayedCount, availableGates);
}                                                                                 // ★ NEW

// ----- 2. Available flights table -----
// Shows only flights that have not left yet and are not cancelled
function showFlightsTable() {
  let rows = "";

  for (let i = 0; i < flights.length; i++) {
    const flight = flights[i];

    if (flight.status === "Scheduled" || flight.status === "Boarding" || flight.status === "Delayed") {
      rows = rows + "<tr>";
      rows = rows + "<td>" + flight.flightNumber + "</td>";
      rows = rows + "<td>" + flight.from + "</td>";
      rows = rows + "<td>" + flight.to + "</td>";
      rows = rows + "<td>" + flight.depDate + "</td>";
      rows = rows + "<td>" + flight.depTime + "</td>";
      rows = rows + "<td>" + flight.airplane + "</td>";
      rows = rows + '<td><span class="badge badge-' + flight.status.toLowerCase() + '">' + flight.status + "</span></td>";
      rows = rows + "</tr>";
    }
  }

  // No flights to show: display a message instead
  if (rows === "") {
    rows = '<tr class="empty-row"><td colspan="7">No available flights. Add one from Manage Flights.</td></tr>';
  }

  document.getElementById("flights-body").innerHTML = rows;
}

// ★ NEW: START - ask the server for the flights, then fill the cards and the table
loadFlights(function (list) {                                                     // ★ NEW
  flights = list;                                                                 // ★ NEW
  countFlights();                                                                 // ★ NEW
  showFlightsTable();                                                             // ★ NEW
});                                                                               // ★ NEW
