// ★ CHANGED: the flights, the passenger name and the seats now come from the
// server, and "Confirm Reservation" saves the booking in the database.
// Needs flights-data.js and passenger-data.js loaded before this file.

const confirmButton = document.getElementById("confirmBtn");
const flightSelect = document.getElementById("flightNumber");                 // ★ NEW
const seatSelect = document.getElementById("seatNumber");                     // ★ NEW
const message = document.getElementById("reservationMessage");                // ★ CHANGED (moved up here)

// ★ NEW: ----- 1. Put the name of the logged-in passenger in the name field -----
loadMe(function (user) {                                                      // ★ NEW
    document.getElementById("passengerName").value = user.name;               // ★ NEW
});                                                                           // ★ NEW

// ★ NEW: ----- 2. Fill the flight list from the database -----
// Only flights that can still be booked (not cancelled, departed or arrived)
loadFlights(function (list) {                                                 // ★ NEW
    const flights = sortByDeparture(list);                                    // ★ NEW

    for (let i = 0; i < flights.length; i++) {                                // ★ NEW
        const flight = flights[i];                                            // ★ NEW

        if (flight.status === "Scheduled" || flight.status === "Boarding" || flight.status === "Delayed") {   // ★ NEW
            const option = document.createElement("option");                  // ★ NEW
            option.value = flight.id;                                         // ★ NEW (the id is what we send to PHP)
            option.textContent = flight.flightNumber + " - " + flight.to + " (" + formatDate(flight.depDate) + ")";   // ★ NEW
            flightSelect.appendChild(option);                                 // ★ NEW
        }                                                                     // ★ NEW
    }                                                                         // ★ NEW
});                                                                           // ★ NEW

// ★ NEW: ----- 3. Show which seats are taken on the chosen flight -----
function showTakenSeats(takenSeats) {                                         // ★ NEW
    // option 0 is "Select a seat", so we start at 1                          // ★ NEW
    for (let i = 1; i < seatSelect.options.length; i++) {                     // ★ NEW
        const option = seatSelect.options[i];                                 // ★ NEW

        if (takenSeats.includes(option.value)) {                              // ★ NEW
            option.disabled = true;                                           // ★ NEW (cannot be chosen)
            option.textContent = option.value + " (taken)";                   // ★ NEW
        } else {                                                              // ★ NEW
            option.disabled = false;                                          // ★ NEW
            option.textContent = option.value;                                // ★ NEW
        }                                                                     // ★ NEW
    }                                                                         // ★ NEW

    // if the chosen seat is taken, clear the choice                          // ★ NEW
    if (takenSeats.includes(seatSelect.value)) {                              // ★ NEW
        seatSelect.value = "";                                                // ★ NEW
    }                                                                         // ★ NEW
}                                                                             // ★ NEW

// Asks PHP for the taken seats of the chosen flight                          // ★ NEW
function loadTakenSeats() {                                                   // ★ NEW
    if (flightSelect.value === "") {                                          // ★ NEW
        showTakenSeats([]);                                                   // ★ NEW (no flight chosen: nothing is taken)
        return;                                                               // ★ NEW
    }                                                                         // ★ NEW

    sendToServer("php/get_taken_seats.php", { flightId: Number(flightSelect.value) }, function (answer) {   // ★ NEW
        if (answer.success) {                                                 // ★ NEW
            showTakenSeats(answer.seats);                                     // ★ NEW
        }                                                                     // ★ NEW
    });                                                                       // ★ NEW
}                                                                             // ★ NEW

flightSelect.addEventListener("change", loadTakenSeats);                      // ★ NEW (when the flight changes)

// ----- 4. Confirm the reservation -----
confirmButton.addEventListener("click", function () {

    const name = document.getElementById("passengerName").value.trim();
    const flight = document.getElementById("flightNumber").value;
    const seatClass = document.getElementById("seatClass").value;
    const seat = document.getElementById("seatNumber").value;

    // ★ REMOVED: const message = document.getElementById("reservationMessage");   (now at the top of the file)

    if (name === "" || flight === "" || seatClass === "" || seat === "") {
        message.textContent = "Please fill in all the fields.";
        message.style.color = "red";
    } 
    else {
        // ★ CHANGED: send the booking to PHP (before it only showed a message)
        const booking = { flightId: Number(flight), seatClass: seatClass, seat: seat };   // ★ NEW

        sendToServer("php/book_seat.php", booking, function (answer) {        // ★ NEW
            if (answer.success) {                                             // ★ NEW
                message.textContent = "Reservation confirmed! Your reference is " + answer.bookingRef + ". Opening your dashboard...";   // ★ CHANGED
                message.style.color = "green";
                setTimeout(function () {                                      // ★ NEW (waits 2 seconds so the message can be read)
                    window.location.href = "PassengerDB.html";                // ★ NEW
                }, 2000);                                                     // ★ NEW
            } else {                                                          // ★ NEW
                message.textContent = answer.message;                         // ★ NEW (the reason comes from PHP)
                message.style.color = "red";                                  // ★ NEW
                loadTakenSeats();                                             // ★ NEW (refresh the seats, in case one was just taken)
            }                                                                 // ★ NEW
        });                                                                   // ★ NEW
    }

});
