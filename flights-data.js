// ==========================================================
// flights-data.js  -  Talks to the server (PHP + database)
//
// ★ CHANGED: before, this file kept the flights inside the browser.
// Now it sends and receives them from PHP, using AJAX and JSON:
//
//   JavaScript --(JSON text)--> PHP file --(SQL)--> database
//   JavaScript <--(JSON text)-- PHP file <--(rows)-- database
//
// Lines marked with ★ were added or changed.
// ==========================================================

// ----- 1. The statuses a flight can have -----
const statuses = ["Scheduled", "Boarding", "Delayed", "Departed", "Arrived", "Cancelled"];

// ★ REMOVED: the sampleFlights list (the 10 sample flights are now in database/flights.sql)

// ★ NEW: ----- 2. Turn JSON text into JavaScript data -----
// Returns null if the text is not valid JSON (so the page does not crash)
function readJson(text) {                                       // ★ NEW
  try {                                                         // ★ NEW
    return JSON.parse(text);                                    // ★ NEW
  } catch (error) {                                             // ★ NEW
    return null;                                                // ★ NEW
  }                                                             // ★ NEW
}                                                               // ★ NEW

// ★ NEW: shown when the browser cannot reach the PHP server at all
function showServerProblem() {                                  // ★ NEW
  alert("Cannot reach the server. Open the website with http://localhost/... (not by double-clicking the file) and check that PHP is running.");   // ★ NEW
}                                                               // ★ NEW

// ----- 3. Get all the flights from the server -----
// ★ CHANGED: the answer arrives LATER, so we give this function a "done"
// function that runs when the flights are ready. Example:
//     loadFlights(function (list) { ... use the list ... });
function loadFlights(done) {                                    // ★ CHANGED (was: function loadFlights() with no "done")
  const xhr = new XMLHttpRequest();                             // ★ NEW
  xhr.open("GET", "php/get_flights.php", true);                 // ★ NEW

  xhr.onload = function () {                                    // ★ NEW (runs when the answer arrives)
    const list = readJson(xhr.responseText);                    // ★ NEW (JSON text -> JavaScript array)

    if (xhr.status === 200 && Array.isArray(list)) {            // ★ NEW
      done(list);                                               // ★ NEW
    } else {                                                    // ★ NEW
      let text = "Could not load the flights from the server."; // ★ NEW
      if (list !== null && list.message) {                      // ★ NEW
        text = list.message;                                    // ★ NEW
      }                                                         // ★ NEW
      alert(text);                                              // ★ NEW
    }                                                           // ★ NEW
  };                                                            // ★ NEW

  xhr.onerror = showServerProblem;                              // ★ NEW
  xhr.send();                                                   // ★ NEW
}

// ----- 4. Send data to the server (used to add, update and delete) -----
// ★ CHANGED: it used to save in the browser (saveFlights). Now it sends JSON to a PHP file.
// "url" is the PHP file, "data" is a JavaScript object, and "done" runs with PHP's answer.
// The answer looks like:  { success: true, message: "..." }
function sendToServer(url, data, done) {                        // ★ CHANGED (was: function saveFlights(list))
  const xhr = new XMLHttpRequest();                             // ★ NEW
  xhr.open("POST", url, true);                                  // ★ NEW
  xhr.setRequestHeader("Content-Type", "application/json");     // ★ NEW

  xhr.onload = function () {                                    // ★ NEW
    const answer = readJson(xhr.responseText);                  // ★ NEW (JSON text -> JavaScript object)

    if (answer === null) {                                      // ★ NEW
      alert("The server sent a wrong answer.");                 // ★ NEW
      return;                                                   // ★ NEW
    }                                                           // ★ NEW

    if (answer.needLogin) {                                     // ★ NEW (PHP says: nobody is logged in)
      window.location.href = "login.html";                      // ★ NEW
      return;                                                   // ★ NEW
    }                                                           // ★ NEW

    done(answer);                                               // ★ NEW
  };                                                            // ★ NEW

  xhr.onerror = showServerProblem;                              // ★ NEW
  xhr.send(JSON.stringify(data));                               // ★ NEW (JavaScript object -> JSON text)
}
