// ★ CHANGED: the flight card now shows the NEXT BOOKING of the logged-in
// passenger, from the database (before: one flight written by hand in the HTML).
// Needs flights-data.js and passenger-data.js loaded before this file.

const flightCard = document.getElementById("flight-card");
const noFlight = document.getElementById("no-flight");

let boardingTime;                                                             // ★ NEW (set when the booking arrives)
let timer;                                                                    // ★ NEW (moved up here)

// ★ REMOVED: const hasReservation = true;   (we now ask the database)

// ★ NEW: ----- 1. Welcome message with the passenger's first name -----
loadMe(function (user) {                                                      // ★ NEW
    const firstName = user.name.split(" ")[0];                                // ★ NEW
    document.getElementById("welcomeTitle").textContent = "Welcome back, " + firstName + "!";   // ★ NEW
});                                                                           // ★ NEW

// ----- The countdown (your original code) -----
function countdown() {

    const now = new Date();
    const difference = boardingTime - now;

    if (isNaN(boardingTime.getTime())) {
        document.querySelector(".countdown").textContent =
            "Boarding time is unavailable.";
        clearInterval(timer);
        return;
    }

    if (difference <= 0) {
        document.querySelector(".countdown").textContent =
            "Boarding time has arrived!";
        clearInterval(timer);
        return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = hours;
    document.getElementById("minutes").textContent = minutes;
    document.getElementById("seconds").textContent = seconds;
}

// ★ NEW: ----- 2. Show the next flight of the passenger -----
loadMyBookings(function (bookings) {                                          // ★ NEW
    const booking = findNextBooking(bookings);                                // ★ NEW

    // No booking: show the "No Upcoming Flights" box                         // ★ NEW
    if (booking === null) {                                                   // ★ NEW
        flightCard.style.display = "none";                                    // ★ NEW
        noFlight.style.display = "block";                                     // ★ NEW
        return;                                                               // ★ NEW
    }                                                                         // ★ NEW

    // There is a booking: fill the flight card                               // ★ NEW
    const boarding = getBoardingTime(booking.depDate, booking.depTime);       // ★ NEW

    document.getElementById("fdNumber").textContent = booking.flightNumber;   // ★ NEW
    document.getElementById("fdFrom").textContent = booking.from;             // ★ NEW
    document.getElementById("fdTo").textContent = booking.to;                 // ★ NEW
    document.getElementById("fdDate").textContent = formatDate(booking.depDate);   // ★ NEW
    document.getElementById("fdDeparture").textContent = formatTime(booking.depTime);   // ★ NEW
    document.getElementById("fdBoarding").textContent = boarding.text;        // ★ NEW
    document.getElementById("fdGate").textContent = booking.gate;             // ★ NEW
    document.getElementById("fdSeat").textContent = booking.seat;             // ★ NEW
    document.getElementById("fdRef").textContent = booking.bookingRef;        // ★ NEW

    flightCard.style.display = "block";                                       // ★ NEW
    noFlight.style.display = "none";                                          // ★ NEW

    // Start the countdown to the boarding time                               // ★ NEW
    boardingTime = new Date(boarding.iso);                                    // ★ NEW
    countdown();                                                              // ★ NEW
    timer = setInterval(countdown, 1000);                                     // ★ NEW
});                                                                           // ★ NEW
