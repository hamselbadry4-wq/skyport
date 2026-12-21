// ==========================================================
// auth.js  -  Login / Registration page (index.html)
// 1. Switch between the Login and Register forms
// 2. Open the Customer or Manager portal after login
// 3. Check that the two passwords match when registering
// 4. Check every field and show error messages          // ★ NEW
//
// Lines marked with ★ were added or changed.

// ==========================================================

// ★ NEW: the page each role opens after login (passenger and manager are separate)
const PASSENGER_PAGE = "PassengerDB.html";           // ★ NEW
const MANAGER_PAGE = "manager-dashboard.html";       // ★ NEW

// ★ NEW: the ids of the fields in each form (used to clear the red messages)
const loginFields = ["login-email", "login-password"];                                    // ★ NEW
const registerFields = ["reg-name", "reg-email", "reg-phone", "reg-password", "reg-confirm"];   // ★ NEW

// ----- Get the elements we need from the page -----
const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const goRegister = document.getElementById("go-register");
const goLogin = document.getElementById("go-login");
const registerError = document.getElementById("register-error");
const registerSuccess = document.getElementById("register-success");   // ★ NEW
const roleError = document.getElementById("role-error");               // ★ NEW


// ==========================================================
// ★ NEW: CHECKING FUNCTIONS (each one returns true or false)
// ==========================================================

// Email: something@something.something (no spaces)                       // ★ NEW
function isValidEmail(email) {                                            // ★ NEW
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);                        // ★ NEW
}                                                                         // ★ NEW

// Password: at least 8 characters, with a letter and a number            // ★ NEW
function isValidPassword(password) {                                      // ★ NEW
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);   // ★ NEW
}                                                                         // ★ NEW

// Phone: 8 to 15 numbers, can start with + (spaces, - and brackets are ignored)   // ★ NEW
function isValidPhone(phone) {                                            // ★ NEW
  const digits = phone.replace(/[\s\-()]/g, "");                          // ★ NEW
  return /^\+?\d{8,15}$/.test(digits);                                    // ★ NEW
}                                                                         // ★ NEW

// Name: letters (English or Arabic), spaces and . ' - only, at least 2 characters   // ★ NEW
function isValidName(name) {                                              // ★ NEW
  return /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s.'-]+$/.test(name);   // ★ NEW
}                                                                         // ★ NEW


// ==========================================================
// ★ NEW: MESSAGE FUNCTIONS
// ==========================================================

// Shows a red message under one field                                    // ★ NEW
function showError(fieldId, text) {                                       // ★ NEW
  document.getElementById(fieldId).classList.add("input-error");          // ★ NEW
  document.getElementById(fieldId + "-error").textContent = text;         // ★ NEW
}                                                                         // ★ NEW

// Removes the red messages of the fields in a list                       // ★ NEW
function clearErrors(fieldIds) {                                          // ★ NEW
  for (let i = 0; i < fieldIds.length; i++) {                             // ★ NEW
    document.getElementById(fieldIds[i]).classList.remove("input-error"); // ★ NEW
    document.getElementById(fieldIds[i] + "-error").textContent = "";     // ★ NEW
  }                                                                       // ★ NEW
}                                                                         // ★ NEW

// Removes every message on the page                                      // ★ NEW
function clearAllMessages() {                                             // ★ NEW
  clearErrors(loginFields);                                               // ★ NEW
  clearErrors(registerFields);                                            // ★ NEW
  roleError.textContent = "";                                             // ★ NEW
  registerError.textContent = "";                                         // ★ NEW
  registerSuccess.textContent = "";                                       // ★ NEW
}                                                                         // ★ NEW


// ----- 1. Switching between the two forms -----
function showLogin() {
  clearAllMessages();                             // ★ NEW
  loginForm.classList.add("active");
  registerForm.classList.remove("active");
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
}

function showRegister() {
  clearAllMessages();                             // ★ NEW
  registerForm.classList.add("active");
  loginForm.classList.remove("active");
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);
goRegister.addEventListener("click", showRegister);
goLogin.addEventListener("click", showLogin);


// ==========================================================
// ★ CHANGED: TALKING TO THE SERVER (PHP + database/users.json)
// Login and registration are now checked by PHP. JavaScript sends
// the data as JSON and PHP answers with JSON:
//
//   JavaScript --(JSON)--> php/login.php or php/register.php --> users.json
//   JavaScript <--(JSON)-- php/login.php or php/register.php <-- users.json
// ==========================================================

// Turns JSON text into JavaScript data (returns null if it is not valid JSON)   // ★ NEW
function readJson(text) {                                                // ★ NEW
  try {                                                                  // ★ NEW
    return JSON.parse(text);                                             // ★ NEW
  } catch (error) {                                                      // ★ NEW
    return null;                                                         // ★ NEW
  }                                                                      // ★ NEW
}                                                                        // ★ NEW

// Sends data to a PHP file as JSON, then runs "done" with PHP's answer     // ★ NEW
function sendToServer(url, data, done) {                                 // ★ NEW
  const xhr = new XMLHttpRequest();                                      // ★ NEW
  xhr.open("POST", url, true);                                           // ★ NEW
  xhr.setRequestHeader("Content-Type", "application/json");              // ★ NEW

  xhr.onload = function () {                                             // ★ NEW (runs when the answer arrives)
    const answer = readJson(xhr.responseText);                           // ★ NEW (JSON text -> JavaScript object)

    if (answer === null) {                                               // ★ NEW
      alert("The server sent a wrong answer.");                          // ★ NEW
      return;                                                            // ★ NEW
    }                                                                    // ★ NEW

    done(answer);                                                        // ★ NEW
  };                                                                     // ★ NEW

  xhr.onerror = function () {                                            // ★ NEW
    alert("Cannot reach the server. Open the website with http://localhost:8000/login.html and check that PHP is running.");   // ★ NEW
  };                                                                     // ★ NEW

  xhr.send(JSON.stringify(data));                                        // ★ NEW (JavaScript object -> JSON text)
}                                                                        // ★ NEW

// Login: PHP checks the email, the password and the role.
function loginUser(email, password, role) {                              // (your function, now with a server)
  sendToServer("php/login.php", { email: email, password: password, role: role }, function (answer) {   // ★ NEW
    if (answer.success) {                                                // ★ NEW
      // PHP tells us the role of the account, so the SERVER decides which page opens   // ★ NEW
      if (answer.role === "manager") {                                   // ★ CHANGED (was: if (role === "manager"))
        window.location.href = MANAGER_PAGE;
      } else {
        window.location.href = PASSENGER_PAGE;
      }
    } else if (answer.field === "role") {                                // ★ NEW (wrong role chosen)
      roleError.textContent = answer.message;                            // ★ NEW
    } else {                                                             // ★ NEW (wrong email or password)
      showError("login-password", answer.message);                       // ★ NEW
    }                                                                    // ★ NEW
  });                                                                    // ★ NEW
}

// Register: PHP checks every field again, then saves the new passenger.
function registerUser(name, email, phone, password) {                    // (your function, now with a server)
  // New accounts are always passengers (PHP makes sure of it)
  sendToServer("php/register.php", { name: name, email: email, phone: phone, password: password }, function (answer) {   // ★ NEW
    if (answer.success) {                                                // ★ NEW
      registerSuccess.textContent = answer.message + " Opening your dashboard...";   // ★ CHANGED (the message now comes from PHP)
      setTimeout(function () {                                           // (waits 1 second so the message can be read)
        window.location.href = PASSENGER_PAGE;
      }, 1000);
    } else if (answer.field) {                                           // ★ NEW (PHP says which field is wrong)
      showError("reg-" + answer.field, answer.message);                  // ★ NEW
      registerError.textContent = "Please fix the errors above.";        // ★ NEW
    } else {                                                             // ★ NEW
      registerError.textContent = answer.message;                        // ★ NEW
    }                                                                    // ★ NEW
  });                                                                    // ★ NEW
}


// ----- 2. Login: check the fields, then open the portal of the chosen role -----
loginForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the normal form submit

  clearAllMessages();                                                     // ★ NEW

  const email = document.getElementById("login-email").value.trim();      // ★ NEW
  const password = document.getElementById("login-password").value;       // ★ NEW
  let isValid = true;                                                     // ★ NEW

  // ★ CHANGED: find the chosen role (it can be empty if nothing is selected)
  let role = "";                                                          // ★ CHANGED
  if (document.getElementById("role-passenger").checked) {                // ★ CHANGED
    role = "passenger";                                                   // ★ CHANGED
  } else if (document.getElementById("role-manager").checked) {           // ★ CHANGED
    role = "manager";                                                     // ★ CHANGED
  }                                                                       // ★ CHANGED

  // Check the email                                                      // ★ NEW
  if (email === "") {                                                     // ★ NEW
    showError("login-email", "Please enter your email address.");         // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (!isValidEmail(email)) {                                      // ★ NEW
    showError("login-email", "Please enter a valid email, like name@example.com.");   // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the password (only that it was typed)                          // ★ NEW
  if (password === "") {                                                  // ★ NEW
    showError("login-password", "Please enter your password.");           // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the role                                                       // ★ NEW
  if (role === "") {                                                      // ★ NEW
    roleError.textContent = "Please choose Passenger or Manager.";        // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // If something is wrong, stop here (the messages are already shown)    // ★ NEW
  if (isValid === false) {                                                // ★ NEW
    return;                                                               // ★ NEW
  }                                                                       // ★ NEW

  loginUser(email, password, role);                                       // ★ NEW (the old if/else redirect is now inside loginUser)
});

// ----- 3. Register: check every field, then open the passenger portal -----
registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  clearAllMessages();                                                     // ★ NEW

  const name = document.getElementById("reg-name").value.trim();          // ★ NEW
  const email = document.getElementById("reg-email").value.trim();        // ★ NEW
  const phone = document.getElementById("reg-phone").value.trim();        // ★ NEW
  const password = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;
  let isValid = true;                                                     // ★ NEW

  // Check the name                                                       // ★ NEW
  if (name === "") {                                                      // ★ NEW
    showError("reg-name", "Please enter your full name.");                // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (!isValidName(name)) {                                        // ★ NEW
    showError("reg-name", "Use letters only (at least 2 characters).");   // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the email                                                      // ★ NEW
  if (email === "") {                                                     // ★ NEW
    showError("reg-email", "Please enter your email address.");           // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (!isValidEmail(email)) {                                      // ★ NEW
    showError("reg-email", "Please enter a valid email, like name@example.com.");   // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the phone number                                               // ★ NEW
  if (phone === "") {                                                     // ★ NEW
    showError("reg-phone", "Please enter your phone number.");            // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (!isValidPhone(phone)) {                                      // ★ NEW
    showError("reg-phone", "Use 8 to 15 numbers, for example +20 100 000 0000.");   // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the password                                                   // ★ NEW
  if (password === "") {                                                  // ★ NEW
    showError("reg-password", "Please create a password.");               // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (!isValidPassword(password)) {                                // ★ NEW
    showError("reg-password", "At least 8 characters, with a letter and a number.");   // ★ NEW
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ NEW

  // Check the password confirmation                                      // ★ NEW
  if (confirm === "") {                                                   // ★ NEW
    showError("reg-confirm", "Please repeat your password.");             // ★ NEW
    isValid = false;                                                      // ★ NEW
  } else if (password !== confirm) {                                      // ★ CHANGED (your original check, now with the other checks)
    showError("reg-confirm", "Passwords do not match. Please try again.");   // ★ CHANGED (shows under the field now)
    isValid = false;                                                      // ★ NEW
  }                                                                       // ★ CHANGED

  // If something is wrong, stop here                                     // ★ NEW
  if (isValid === false) {                                                // ★ NEW
    registerError.textContent = "Please fix the errors above.";           // ★ NEW
    return; // stop here
  }

  registerUser(name, email, phone, password);                             // ★ NEW (the old redirect is now inside registerUser)
});
