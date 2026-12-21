// ==========================================================
// ViewFlights.js  -  ★ ALL NEW FILE
// Shows ALL the flights of the database in the table.
// (The manager adds and edits these flights in Manage Flights.)
//
// Needs flights-data.js and passenger-data.js loaded before it.
// ==========================================================

loadFlights(function (list) {
  const flights = sortByDeparture(list);

  // Put the rows inside the table (true = coloured status labels)
  document.getElementById("flightsBody").innerHTML = makeFlightRows(flights, true);
});
