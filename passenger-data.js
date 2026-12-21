// ==========================================================
// passenger-data.js  -  ★ ALL NEW FILE
// Shared tools for the PASSENGER pages (Dashboard, View Flights,
// Search Flights, Reserve a Seat, Boarding Pass).
//
// flights-data.js must be loaded BEFORE this file (it talks to PHP).
//
// 1. Formatting helpers (dates, times, status names, airport codes)
// 2. Building the flights table rows
// 3. Getting the data from the server (who am I, my bookings)
// ==========================================================


// ==========================================================
// 1. FORMATTING HELPERS
// ==========================================================

// Adds a zero in front of small numbers: 5 -> "05"
function pad(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

// "2026-11-25" -> "25 Nov 2026"
function formatDate(isoDate) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = isoDate.split("-");
  return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
}

// "14:30" -> "02:30 PM"
function formatTime(time24) {
  const parts = time24.split(":");
  let hours = Number(parts[0]);
  let suffix = "AM";

  if (hours >= 12) {
    suffix = "PM";
  }

  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }

  return pad(hours) + ":" + parts[1] + " " + suffix;
}

// Boarding opens 30 minutes before the departure.
// Returns the boarding time as text ("10:00 AM") and as a date text for the countdown.
function getBoardingTime(depDate, depTime) {
  const boarding = new Date(depDate + "T" + depTime + ":00");
  boarding.setMinutes(boarding.getMinutes() - 30);

  const date = boarding.getFullYear() + "-" + pad(boarding.getMonth() + 1) + "-" + pad(boarding.getDate());
  const time = pad(boarding.getHours()) + ":" + pad(boarding.getMinutes());

  return { iso: date + "T" + time + ":00", text: formatTime(time) };
}

// The name of a status as passengers see it ("Scheduled" is shown as "On Time")
function statusLabel(status) {
  if (status === "Scheduled") {
    return "On Time";
  }
  return status;
}

// The CSS class of a status (the colours are in ViewFlights.css)
function statusClass(status) {
  if (status === "Scheduled") {
    return "on-time";
  }
  if (status === "Delayed") {
    return "delayed";
  }
  if (status === "Boarding") {
    return "status-boarding";
  }
  if (status === "Cancelled") {
    return "status-cancelled";
  }
  return "status-departed";      // Departed and Arrived
}

// The 3-letter airport code of a city (other cities use their first 3 letters)
const airportCodes = {
  Cairo: "CAI", London: "LHR", Dubai: "DXB", Paris: "CDG", Rome: "FCO", Riyadh: "RUH",
  Istanbul: "IST", Jeddah: "JED", Madrid: "MAD", Doha: "DOH", Athens: "ATH"
};

function airportCode(city) {
  if (airportCodes[city]) {
    return airportCodes[city];
  }
  return city.substring(0, 3).toUpperCase();
}

// Sorts a list of flights by departure date and time (earliest first)
function sortByDeparture(list) {
  return list.slice().sort(function (a, b) {
    if (a.depDate + a.depTime < b.depDate + b.depTime) {
      return -1;
    }
    return 1;
  });
}


// ==========================================================
// 2. THE FLIGHTS TABLE ROWS
// (used by View Flights and Search Flights)
// ==========================================================

// Builds the table rows for a list of flights.
// useBadge = true shows the status as a coloured label.
function makeFlightRows(list, useBadge) {
  let rows = "";

  for (let i = 0; i < list.length; i++) {
    const flight = list[i];

    let status = statusLabel(flight.status);
    if (useBadge) {
      status = '<span class="' + statusClass(flight.status) + '">' + status + "</span>";
    }

    rows = rows + "<tr>";
    rows = rows + "<td>" + flight.flightNumber + "</td>";
    rows = rows + "<td>" + flight.from + "</td>";
    rows = rows + "<td>" + flight.to + "</td>";
    rows = rows + "<td>" + formatDate(flight.depDate) + "</td>";
    rows = rows + "<td>" + formatTime(flight.depTime) + "</td>";
    rows = rows + "<td>" + formatTime(flight.arrTime) + "</td>";
    rows = rows + "<td>" + flight.gate + "</td>";
    rows = rows + "<td>" + status + "</td>";
    rows = rows + "</tr>";
  }

  // No flights: display a message instead
  if (rows === "") {
    rows = '<tr><td colspan="8">No flights found.</td></tr>';
  }

  return rows;
}


// ==========================================================
// 3. GETTING THE DATA FROM THE SERVER
// (these pages need a logged-in passenger: if nobody is logged in,
//  sendToServer() opens the login page by itself)
// ==========================================================

// Who is logged in? "done" runs with { name, email, role ... }
function loadMe(done) {
  sendToServer("php/me.php", {}, function (answer) {
    if (answer.success) {
      done(answer);
    } else {
      alert(answer.message);
    }
  });
}

// What are MY bookings? "done" runs with the list of bookings (each one includes its flight)
function loadMyBookings(done) {
  sendToServer("php/get_my_bookings.php", {}, function (answer) {
    if (answer.success) {
      done(answer.bookings);
    } else {
      alert(answer.message);
    }
  });
}

// Today and now written like a flight date and time: "2026-12-25 14:30"
function nowText() {
  const now = new Date();
  return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " " + pad(now.getHours()) + ":" + pad(now.getMinutes());
}

// Finds the NEXT flight of the passenger: the earliest confirmed booking whose
// flight has not left yet and is not cancelled, departed or arrived.
// (If every flight is already in the past, it shows the earliest one instead of nothing.)
// Returns null if the passenger has no such booking.
function findNextBooking(bookings) {
  let nextComing = null;      // the earliest flight that is still in the future
  let nextAny = null;         // the earliest flight of all
  const now = nowText();

  for (let i = 0; i < bookings.length; i++) {
    const booking = bookings[i];
    const stillOpen = booking.flightStatus === "Scheduled" || booking.flightStatus === "Boarding" || booking.flightStatus === "Delayed";

    if (booking.status === "Confirmed" && stillOpen) {
      const departure = booking.depDate + " " + booking.depTime;

      if (nextAny === null || departure < nextAny.depDate + " " + nextAny.depTime) {
        nextAny = booking;
      }
      if (departure >= now) {
        if (nextComing === null || departure < nextComing.depDate + " " + nextComing.depTime) {
          nextComing = booking;
        }
      }
    }
  }

  if (nextComing !== null) {
    return nextComing;
  }
  return nextAny;
}
