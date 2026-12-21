<?php
// ==========================================================
// book_seat.php  -  ★ ALL NEW FILE
// JavaScript sends { flightId, seatClass, seat } as JSON.
// PHP checks everything again, saves the booking of the LOGGED-IN passenger
// in MySQL bookings table, and answers with JSON.
// ==========================================================

require "db.php";

requireLogin();                                   // stops here if nobody is logged in

// Only passengers can book (not the manager)
if ($_SESSION["role"] !== "passenger") {
    sendResult(false, "Only passengers can book a flight.");
}

// 1. Read what JavaScript sent
$data = readJsonBody();

if (!isset($data["flightId"]) || !is_numeric($data["flightId"])) {
    sendResult(false, "Please choose a flight.", ["field" => "flight"]);
}
if (!isset($data["seatClass"]) || !is_string($data["seatClass"])) {
    sendResult(false, "Please choose the seat class.", ["field" => "seatClass"]);
}
if (!isset($data["seat"]) || !is_string($data["seat"])) {
    sendResult(false, "Please choose a seat.", ["field" => "seat"]);
}

$flightId = (int) $data["flightId"];
$seatClass = $data["seatClass"];
$seat = $data["seat"];
$userId = $_SESSION["userId"];                    // the passenger comes from the session, NOT from JavaScript

// 2. Check the seat and the class (only the real ones are allowed)
$allSeats = ["1A", "1B", "2A", "2B", "3A", "3B"];
$allClasses = ["Economy", "Business", "First Class"];

if (!in_array($seat, $allSeats)) {
    sendResult(false, "This seat does not exist.", ["field" => "seat"]);
}
if (!in_array($seatClass, $allClasses)) {
    sendResult(false, "This seat class does not exist.", ["field" => "seatClass"]);
}

// 3. The flight must exist, and must not be cancelled, departed or arrived
$flight = findFlightById(readFlights(), $flightId);

if ($flight === null) {
    sendResult(false, "This flight does not exist.", ["field" => "flight"]);
}
if ($flight["status"] !== "Scheduled" && $flight["status"] !== "Boarding" && $flight["status"] !== "Delayed") {
    sendResult(false, "This flight cannot be booked (its status is " . $flight["status"] . ").", ["field" => "flight"]);
}

// 4. Look at the existing bookings of this flight
$bookings = readBookings();

foreach ($bookings as $booking) {
    if ($booking["flightId"] === $flightId && $booking["status"] === "Confirmed") {
        if ($booking["seat"] === $seat) {
            sendResult(false, "This seat is already taken. Please choose another seat.", ["field" => "seat"]);
        }
        if ($booking["userId"] === $userId) {
            sendResult(false, "You already have a booking on this flight.", ["field" => "flight"]);
        }
    }
}

// 5. Build the new booking and add it to the end of the list
$id = nextId($bookings);                          // the biggest id + 1

$newBooking = [
    "id"         => $id,
    "bookingRef" => "SK" . str_pad($id, 5, "0", STR_PAD_LEFT),    // for example SK00004
    "userId"     => $userId,
    "flightId"   => $flightId,
    "seat"       => $seat,
    "seatClass"  => $seatClass,
    "status"     => "Confirmed"
];

$bookings[] = $newBooking;

// 6. Save the whole list back into the file
saveBookings($bookings);

sendResult(true, "Reservation confirmed!", ["bookingRef" => $newBooking["bookingRef"]]);
