// ==========================================================
// BoardingPass.js  -  ★ ALL NEW FILE
// Fills the boarding pass with the NEXT BOOKING of the logged-in
// passenger (name, booking reference, flight, seat, gate ...).
//
// Needs flights-data.js and passenger-data.js loaded before it, and the
// function fillBoardingPass() that is already inside BoardingPass.html.
// ==========================================================

// Shows the pass (true) or the "no booking" message (false)
function showPass(hasBooking) {
  let passDisplay = "none";
  let noPassDisplay = "block";

  if (hasBooking) {
    passDisplay = "block";
    noPassDisplay = "none";
  }

  document.getElementById("passWelcome").style.display = passDisplay;
  document.getElementById("passSection").style.display = passDisplay;
  document.getElementById("noPass").style.display = noPassDisplay;
}

loadMyBookings(function (bookings) {
  const booking = findNextBooking(bookings);

  // No booking: show the message instead of the pass
  if (booking === null) {
    showPass(false);
    return;
  }

  const boarding = getBoardingTime(booking.depDate, booking.depTime);

  // Put the booking information in the boarding pass
  fillBoardingPass({
    passengerName: booking.passengerName,
    bookingRef: booking.bookingRef,
    fromCode: airportCode(booking.from),
    fromCity: booking.from,
    toCode: airportCode(booking.to),
    toCity: booking.to,
    flightNumber: booking.flightNumber,
    date: formatDate(booking.depDate).toUpperCase(),
    boardingTime: boarding.text,
    gate: booking.gate,
    seat: booking.seat,
    travelClass: booking.seatClass,
    status: booking.status,
    boardingStatus: booking.status.toUpperCase()
  });

  showPass(true);
});
