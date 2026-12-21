<?php
// ==========================================================
// add_flight.php
// JavaScript sends one new flight (as JSON).
// PHP checks it, adds it to MySQL flights table, and answers with JSON.
// ★ EDITED: this action now saves the flight in the MySQL table.
// ==========================================================

require "db.php";

// 1. Read and clean what JavaScript sent
$flight = cleanFlight(readJsonBody());

// 2. Check it again on the server
$error = checkFlight($flight);
if ($error !== "") {
    sendResult(false, $error);
}

// 3. Read all the flights from the file                        // ★ CHANGED
$flights = readFlights();                                       // ★ CHANGED

// 4. The flight number must not be used already                // ★ CHANGED
if (flightNumberTaken($flights, $flight["flightNumber"], 0)) {  // ★ CHANGED
    sendResult(false, "A flight with this number already exists.");
}

// 5. Give the new flight its id and add it to the end of the list   // ★ CHANGED
$flight["id"] = nextId($flights);                               // ★ CHANGED
$flight["gate"] = "TBA";                                         // ★ NEW (gate "to be announced"; passengers see it)
$flights[] = $flight;                                           // ★ CHANGED

// 6. Save the whole list back into the file                    // ★ CHANGED
saveFlights($flights);                                          // ★ CHANGED

// 7. Tell JavaScript it worked
sendResult(true, "Flight " . $flight["flightNumber"] . " was added successfully.");
