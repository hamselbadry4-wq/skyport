<?php
// ==========================================================
// get_taken_seats.php  -  ★ ALL NEW FILE
// JavaScript sends { flightId } and asks: "which seats are already taken on this flight?"
// PHP looks in MySQL bookings table and answers with a list like ["1A", "2B"].
// A seat belongs to ONE flight: 1A on SP102 does not block 1A on SP205.
// ==========================================================

require "db.php";

requireLogin();                                   // stops here if nobody is logged in

// 1. Read what JavaScript sent
$data = readJsonBody();

if (!isset($data["flightId"]) || !is_numeric($data["flightId"])) {
    sendResult(false, "The flight id is missing.");
}

$flightId = (int) $data["flightId"];

// 2. Collect the seats of the confirmed bookings of this flight
$taken = [];

foreach (readBookings() as $booking) {
    if ($booking["flightId"] === $flightId && $booking["status"] === "Confirmed") {
        $taken[] = $booking["seat"];
    }
}

sendResult(true, "OK", ["seats" => $taken]);
