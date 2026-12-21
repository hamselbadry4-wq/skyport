<?php
// ==========================================================
// delete_flight.php
// JavaScript sends the id of the flight to delete.
// PHP removes that flight from MySQL flights table and answers with JSON.
// ★ EDITED: the helper removes this flight from MySQL.
// ==========================================================

require "db.php";

// 1. Read what JavaScript sent
$data = readJsonBody();

if (!isset($data["id"]) || !is_numeric($data["id"])) {
    sendResult(false, "The flight id is missing.");
}

$id = (int) $data["id"];

// ★ NEW: a flight that has bookings cannot be deleted (the passengers would lose their tickets)
$bookings = readBookings();                                     // ★ NEW

foreach ($bookings as $booking) {                               // ★ NEW
    if ($booking["flightId"] === $id) {                         // ★ NEW
        sendResult(false, "This flight has bookings, so it cannot be deleted. Change its status to Cancelled instead.");   // ★ NEW
    }                                                           // ★ NEW
}                                                               // ★ NEW

// 2. Read all the flights from the file                        // ★ CHANGED
$flights = readFlights();                                       // ★ CHANGED

// 3. Find the flight with this id and remove it                // ★ CHANGED
$found = false;                                                 // ★ CHANGED

foreach ($flights as $position => $flight) {                    // ★ CHANGED
    if ($flight["id"] === $id) {                                // ★ CHANGED
        array_splice($flights, $position, 1);                   // ★ CHANGED (removes 1 flight at this position)
        $found = true;                                          // ★ CHANGED
        break;                                                  // ★ CHANGED (stop looking, we found it)
    }                                                           // ★ CHANGED
}                                                               // ★ CHANGED

// 4. If no flight has this id, it does not exist               // ★ CHANGED
if ($found === false) {                                         // ★ CHANGED
    sendResult(false, "This flight was not found.");
}

// 5. Save the list (without that flight) back into the file    // ★ CHANGED
saveFlights($flights);                                          // ★ CHANGED

sendResult(true, "The flight was deleted.");
