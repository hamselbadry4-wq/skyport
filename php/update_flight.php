<?php
// ==========================================================
// update_flight.php
// JavaScript sends one flight (with its id) that was changed.
// PHP checks it, replaces that flight in MySQL flights table, and answers with JSON.
// Used by the Edit form AND by the status dropdown in the table.
// ★ EDITED: the helper updates this flight in MySQL.
// ==========================================================

require "db.php";

// 1. Read what JavaScript sent
$data = readJsonBody();

if (!isset($data["id"]) || !is_numeric($data["id"])) {
    sendResult(false, "The flight id is missing.");
}

$id = (int) $data["id"];
$flight = cleanFlight($data);

// 2. Check it again on the server
$error = checkFlight($flight);
if ($error !== "") {
    sendResult(false, $error);
}

// 3. Read all the flights from the file                        // ★ CHANGED
$flights = readFlights();                                       // ★ CHANGED

// 4. The flight number must not belong to ANOTHER flight       // ★ CHANGED
if (flightNumberTaken($flights, $flight["flightNumber"], $id)) {   // ★ CHANGED
    sendResult(false, "A flight with this number already exists.");
}

// 5. Find the flight with this id and replace it               // ★ CHANGED
$found = false;                                                 // ★ CHANGED

foreach ($flights as $position => $oldFlight) {                 // ★ CHANGED (goes through the list, $position = 0, 1, 2 ...)
    if ($oldFlight["id"] === $id) {                             // ★ CHANGED
        $flight["id"] = $id;                                    // ★ CHANGED (keep the same id)
        // ★ NEW: keep the old gate (the manager form does not have a gate field)
        $flight["gate"] = "TBA";                                // ★ NEW
        if (isset($oldFlight["gate"])) {                        // ★ NEW
            $flight["gate"] = $oldFlight["gate"];               // ★ NEW
        }                                                       // ★ NEW
        $flights[$position] = $flight;                          // ★ CHANGED (replace the old flight with the new one)
        $found = true;                                          // ★ CHANGED
    }                                                           // ★ CHANGED
}                                                               // ★ CHANGED

// 6. If no flight has this id, it does not exist               // ★ CHANGED
if ($found === false) {                                         // ★ CHANGED
    sendResult(false, "This flight was not found.");
}

// 7. Save the whole list back into the file                    // ★ CHANGED
saveFlights($flights);                                          // ★ CHANGED

sendResult(true, "Flight " . $flight["flightNumber"] . " was updated successfully.");
