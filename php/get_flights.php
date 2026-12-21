<?php
// ==========================================================
// get_flights.php
// JavaScript asks:  "give me all the flights"
// PHP reads MySQL flights table and sends the list back as JSON.
// ★ EDITED: this action now reads from the MySQL table.
// ==========================================================

require "db.php";

$flights = readFlights();      // ★ EDITED: read the list from MySQL.

echo json_encode($flights);    // ★ CHANGED: PHP list -> JSON text, sent to JavaScript
