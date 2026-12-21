// ==========================================================
// manage-flights.js
// Controls manage-flights.html:
// 1. Small helper functions
// 2. Messages (success and error)
// 3. Checking the form (validation)
// 4. Showing the flights table
// 5. Add and edit a flight
// 6. Delete a flight
// 7. Change a flight's status
//
// flights-data.js must be loaded before this file.
//
// ★ CHANGED: the flights now live in the database. This file asks PHP
// for them, and sends every add / edit / delete / status change to PHP
// as JSON (see flights-data.js). Each flight now has an "id" from the database.
// Lines marked with ★ were added or changed.
// ==========================================================

// ----- The data of this page -----
let flights = [];              // ★ CHANGED: starts empty, the server fills it (was: loadFlights())
let editId = -1;               // ★ CHANGED: -1 = adding a new flight, otherwise the id of the flight being edited (was editIndex)
let messageTimer;              // used to hide the message box after a few seconds

// The ids of all the form fields (used to clear the red messages)
const fieldIds = ["flight-number", "airplane", "from", "to", "dep-date", "dep-time", "arr-date", "arr-time", "status"];


// ==========================================================
// 1. SMALL HELPER FUNCTIONS
// ==========================================================

// Flight number: 2-3 letters then 2-4 numbers (example: SP102)
// (a regular expression: the pattern written between / and /)
function isValidFlightNumber(number) {
  return /^[A-Z]{2,3}\d{2,4}$/.test(number);
}

// Airport name: letters, spaces and . ' - only, at least 2 characters
function isValidCity(text) {
  return /^[A-Za-z][A-Za-z\s.'-]+$/.test(text);
}

// Is this flight number already used by ANOTHER flight?
function flightNumberExists(number) {
  for (let i = 0; i < flights.length; i++) {
    if (flights[i].flightNumber === number && flights[i].id !== editId) {   // ★ CHANGED (was: i !== editIndex)
      return true;
    }
  }
  return false;
}

// ★ NEW: find one flight in the list by its id (returns null if not found)
function findFlight(id) {                                                    // ★ NEW
  for (let i = 0; i < flights.length; i++) {                                 // ★ NEW
    if (flights[i].id === id) {                                              // ★ NEW
      return flights[i];                                                     // ★ NEW
    }                                                                        // ★ NEW
  }                                                                          // ★ NEW
  return null;                                                               // ★ NEW
}                                                                            // ★ NEW

// Today's date written like the date fields: 2026-11-25
function todayString() {
  const now = new Date();
  let month = now.getMonth() + 1;
  let day = now.getDate();

  if (month < 10) {
    month = "0" + month;
  }
  if (day < 10) {
    day = "0" + day;
  }

  return now.getFullYear() + "-" + month + "-" + day;
}


// ==========================================================
// 2. MESSAGES
// ==========================================================

// Shows a message box for 4 seconds. type is "success" (green) or "error" (red)
function showMessage(text, type) {
  const box = document.getElementById("message");

  box.textContent = text;
  box.className = "alert alert-" + type;
  box.style.display = "block";

  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    box.style.display = "none";
  }, 4000);
}

// Shows a red message under one field
function showError(fieldId, text) {
  document.getElementById(fieldId).classList.add("input-error");
  document.getElementById(fieldId + "-error").textContent = text;
}

// Removes the red messages from all the fields
function clearErrors() {
  for (let i = 0; i < fieldIds.length; i++) {
    document.getElementById(fieldIds[i]).classList.remove("input-error");
    document.getElementById(fieldIds[i] + "-error").textContent = "";
  }
}


// ==========================================================
// 3. CHECKING THE FORM (VALIDATION)
// ==========================================================

// Returns true if everything is correct, false if there is any mistake
function validateForm() {
  clearErrors();
  let isValid = true;

  // Read what the manager typed
  const flightNumber = document.getElementById("flight-number").value.trim().toUpperCase();
  const airplane = document.getElementById("airplane").value;
  const from = document.getElementById("from").value.trim();
  const to = document.getElementById("to").value.trim();
  const depDate = document.getElementById("dep-date").value;
  const depTime = document.getElementById("dep-time").value;
  const arrDate = document.getElementById("arr-date").value;
  const arrTime = document.getElementById("arr-time").value;

  // --- Flight number ---
  if (flightNumber === "") {
    showError("flight-number", "Please enter the flight number.");
    isValid = false;
  } else if (!isValidFlightNumber(flightNumber)) {
    showError("flight-number", "Use 2-3 letters followed by 2-4 numbers, for example SP102.");
    isValid = false;
  } else if (flightNumberExists(flightNumber)) {
    showError("flight-number", "A flight with this number already exists.");
    isValid = false;
  }

  // --- Airplane ---
  if (airplane === "") {
    showError("airplane", "Please select an airplane.");
    isValid = false;
  }

  // --- Departure airport ---
  if (from === "") {
    showError("from", "Please enter the departure airport.");
    isValid = false;
  } else if (!isValidCity(from)) {
    showError("from", "Use letters only (at least 2).");
    isValid = false;
  }

  // --- Destination airport ---
  if (to === "") {
    showError("to", "Please enter the destination airport.");
    isValid = false;
  } else if (!isValidCity(to)) {
    showError("to", "Use letters only (at least 2).");
    isValid = false;
  } else if (to.toLowerCase() === from.toLowerCase()) {
    showError("to", "Destination must be different from the departure airport.");
    isValid = false;
  }

  // --- Dates and times ---
  // (dates written like 2026-11-25 can be compared like normal text)
  if (depDate === "") {
    showError("dep-date", "Please choose the departure date.");
    isValid = false;
  } else if (editId === -1 && depDate < todayString()) {   // ★ CHANGED (was: editIndex === -1)
    showError("dep-date", "The departure date cannot be in the past.");
    isValid = false;
  }

  if (depTime === "") {
    showError("dep-time", "Please choose the departure time.");
    isValid = false;
  }

  if (arrDate === "") {
    showError("arr-date", "Please choose the arrival date.");
    isValid = false;
  }

  if (arrTime === "") {
    showError("arr-time", "Please choose the arrival time.");
    isValid = false;
  }

  // The arrival must be after the departure
  if (depDate !== "" && depTime !== "" && arrDate !== "" && arrTime !== "") {
    if (arrDate + " " + arrTime <= depDate + " " + depTime) {
      showError("arr-date", "Arrival must be after the departure.");
      isValid = false;
    }
  }

  return isValid;
}

// Puts what the manager typed into one flight object
function readForm() {
  return {
    flightNumber: document.getElementById("flight-number").value.trim().toUpperCase(),
    from: document.getElementById("from").value.trim(),
    to: document.getElementById("to").value.trim(),
    depDate: document.getElementById("dep-date").value,
    depTime: document.getElementById("dep-time").value,
    arrDate: document.getElementById("arr-date").value,
    arrTime: document.getElementById("arr-time").value,
    airplane: document.getElementById("airplane").value,
    status: document.getElementById("status").value
  };
}


// ==========================================================
// 4. SHOWING THE FLIGHTS TABLE
// ==========================================================

// Builds the status dropdown for one table row
function makeStatusDropdown(id, currentStatus) {   // ★ CHANGED (was: index)
  let html = '<select class="status-select" onchange="changeStatus(' + id + ', this.value)">';   // ★ CHANGED (id instead of index)

  for (let i = 0; i < statuses.length; i++) {
    let selected = "";
    if (statuses[i] === currentStatus) {
      selected = " selected";
    }
    html = html + "<option" + selected + ">" + statuses[i] + "</option>";
  }

  return html + "</select>";
}

// ★ NEW: asks the server for the flights, then shows them in the table
function refreshFlights() {                        // ★ NEW
  loadFlights(function (list) {                    // ★ NEW
    flights = list;                                // ★ NEW
    showTable();                                   // ★ NEW
  });                                              // ★ NEW
}                                                  // ★ NEW

// Builds all the table rows from the flights list
function showTable() {
  let rows = "";

  for (let i = 0; i < flights.length; i++) {
    const flight = flights[i];

    rows = rows + "<tr>";
    rows = rows + "<td>" + flight.flightNumber + "</td>";
    rows = rows + "<td>" + flight.from + "</td>";
    rows = rows + "<td>" + flight.to + "</td>";
    rows = rows + "<td>" + flight.depDate + "</td>";
    rows = rows + "<td>" + flight.depTime + "</td>";
    rows = rows + "<td>" + flight.arrTime + "</td>";
    rows = rows + "<td>" + flight.airplane + "</td>";
    rows = rows + "<td>" + makeStatusDropdown(flight.id, flight.status) + "</td>";   // ★ CHANGED (flight.id instead of i)
    rows = rows + "<td>";
    rows = rows + '<button type="button" class="btn btn-small" onclick="editFlight(' + flight.id + ')">Edit</button>';   // ★ CHANGED (flight.id instead of i)
    rows = rows + '<button type="button" class="btn btn-small btn-danger" onclick="deleteFlight(' + flight.id + ')">Delete</button>';   // ★ CHANGED (flight.id instead of i)
    rows = rows + "</td>";
    rows = rows + "</tr>";
  }

  // No flights: display a message instead
  if (rows === "") {
    rows = '<tr class="empty-row"><td colspan="9">No flights yet. Use the form above to add one.</td></tr>';
  }

  document.getElementById("flights-body").innerHTML = rows;
}


// ==========================================================
// 5. ADD AND EDIT A FLIGHT
// ==========================================================

// Runs when the "Save Flight" button is clicked
function saveFlight(event) {
  event.preventDefault();   // stop the page from reloading

  if (validateForm() === false) {
    showMessage("Please fix the errors in the form.", "error");
    return;
  }

  const flight = readForm();

  // ★ CHANGED: choose the PHP file: add_flight.php for a new flight, update_flight.php for an edit
  let url = "php/add_flight.php";                          // ★ NEW
  if (editId !== -1) {                                     // ★ NEW
    url = "php/update_flight.php";                         // ★ NEW
    flight.id = editId;                                    // ★ NEW (tells PHP which flight to update)
  }                                                        // ★ NEW

  // ★ CHANGED: send the flight to PHP as JSON (it used to be saved in the browser)
  sendToServer(url, flight, function (answer) {            // ★ NEW
    if (answer.success) {                                  // ★ NEW
      refreshFlights();                                    // ★ NEW (get the new list from the database)
      resetForm();
      showMessage(answer.message, "success");              // ★ CHANGED (the message now comes from PHP)
    } else {                                               // ★ NEW
      showMessage(answer.message, "error");                // ★ NEW
    }                                                      // ★ NEW
  });                                                      // ★ NEW
}

// Runs when the "Edit" button of a row is clicked: fills the form
function editFlight(id) {                                  // ★ CHANGED (was: index)
  const flight = findFlight(id);                           // ★ CHANGED (was: flights[index])

  if (flight === null) {                                   // ★ NEW
    return;                                                // ★ NEW
  }                                                        // ★ NEW

  clearErrors();

  document.getElementById("flight-number").value = flight.flightNumber;
  document.getElementById("airplane").value = flight.airplane;
  document.getElementById("from").value = flight.from;
  document.getElementById("to").value = flight.to;
  document.getElementById("dep-date").value = flight.depDate;
  document.getElementById("dep-time").value = flight.depTime;
  document.getElementById("arr-date").value = flight.arrDate;
  document.getElementById("arr-time").value = flight.arrTime;
  document.getElementById("status").value = flight.status;

  editId = id;                                             // ★ CHANGED (was: editIndex = index)
  document.getElementById("form-title").textContent = "Edit Flight " + flight.flightNumber;
  document.getElementById("save-btn").textContent = "Update Flight";
  document.getElementById("cancel-edit").style.display = "inline-block";

  window.scrollTo(0, 0);   // go to the top of the page where the form is
}

// Clears the form and goes back to "add" mode
// (used by Clear Form, Cancel Edit, and after saving)
function resetForm() {
  document.getElementById("flight-form").reset();
  clearErrors();

  editId = -1;                                             // ★ CHANGED (was: editIndex = -1)
  document.getElementById("form-title").textContent = "Add New Flight";
  document.getElementById("save-btn").textContent = "Save Flight";
  document.getElementById("cancel-edit").style.display = "none";
}


// ==========================================================
// 6. DELETE A FLIGHT
// ==========================================================

function deleteFlight(id) {                                // ★ CHANGED (was: index)
  const flight = findFlight(id);                           // ★ CHANGED (was: flights[index])

  if (flight === null) {                                   // ★ NEW
    return;                                                // ★ NEW
  }                                                        // ★ NEW

  // Ask first. Nothing is deleted unless the manager clicks OK
  const sure = confirm("Delete flight " + flight.flightNumber + " (" + flight.from + " to " + flight.to + ")?");

  if (sure === false) {
    return;
  }

  // ★ CHANGED: tell PHP to delete this row of the database
  sendToServer("php/delete_flight.php", { id: id }, function (answer) {   // ★ NEW
    if (answer.success) {                                  // ★ NEW
      refreshFlights();                                    // ★ NEW
      resetForm();                // so we are never editing a flight that was deleted
      showMessage("Flight " + flight.flightNumber + " was deleted.", "success");
    } else {                                               // ★ NEW
      showMessage(answer.message, "error");                // ★ NEW
    }                                                      // ★ NEW
  });                                                      // ★ NEW
}


// ==========================================================
// 7. CHANGE A FLIGHT'S STATUS (dropdown inside the table)
// ==========================================================

function changeStatus(id, newStatus) {                     // ★ CHANGED (was: index)
  const flight = findFlight(id);                           // ★ CHANGED (was: flights[index])

  if (flight === null) {                                   // ★ NEW
    return;                                                // ★ NEW
  }                                                        // ★ NEW

  flight.status = newStatus;

  // ★ CHANGED: send the flight (with its new status) to PHP
  sendToServer("php/update_flight.php", flight, function (answer) {       // ★ NEW
    if (answer.success) {                                  // ★ NEW
      // If this flight is open in the form, update the form too
      if (editId === id) {                                 // ★ CHANGED (was: editIndex === index)
        document.getElementById("status").value = newStatus;
      }
      showMessage("Flight " + flight.flightNumber + " is now " + newStatus + ".", "success");
    } else {                                               // ★ NEW
      showMessage(answer.message, "error");                // ★ NEW
      refreshFlights();         // put the dropdown back to the saved status
    }                                                      // ★ NEW
  });                                                      // ★ NEW
}


// ==========================================================
// START: runs when the page opens
// ==========================================================
document.getElementById("flight-form").addEventListener("submit", saveFlight);
refreshFlights();                                          // ★ CHANGED (was: showTable())
