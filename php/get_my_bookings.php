<?php
// ==========================================================
// get_my_bookings.php  -  ★ ALL NEW FILE
// JavaScript asks:  "give me MY bookings"
// PHP finds the bookings of the logged-in passenger in MySQL bookings table,
// adds the flight information from MySQL flights table to each one,
// and answers with a JSON list.
// ==========================================================

require "db.php";

requireLogin();                                   // stops here if nobody is logged in

$userId = $_SESSION["userId"];

// 1. Read the three files
$bookings = readBookings();
$flights = readFlights();
$users = readUsers();
$user = findUserById($users, $userId);

if ($user === null) {
    sendResult(false, "Please log in first.", ["needLogin" => true]);
}

// 2. Keep only my bookings, and join each one with its flight
$myBookings = [];

foreach ($bookings as $booking) {
    if ($booking["userId"] !== $userId) {
        continue;                                 // not my booking: skip it
    }

    $flight = findFlightById($flights, $booking["flightId"]);

    if ($flight === null) {
        continue;                                 // the flight does not exist any more: skip it
    }

    $myBookings[] = [
        "id"            => $booking["id"],
        "bookingRef"    => $booking["bookingRef"],
        "seat"          => $booking["seat"],
        "seatClass"     => $booking["seatClass"],
        "status"        => $booking["status"],
        "passengerName" => $user["name"],
        "flightId"      => $flight["id"],
        "flightNumber"  => $flight["flightNumber"],
        "from"          => $flight["from"],
        "to"            => $flight["to"],
        "depDate"       => $flight["depDate"],
        "depTime"       => $flight["depTime"],
        "arrDate"       => $flight["arrDate"],
        "arrTime"       => $flight["arrTime"],
        "gate"          => isset($flight["gate"]) ? $flight["gate"] : "TBA",
        "flightStatus"  => $flight["status"]
    ];
}

// 3. Send the list
sendResult(true, "OK", ["bookings" => $myBookings]);
