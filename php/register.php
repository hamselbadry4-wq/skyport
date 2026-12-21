<?php
// ==========================================================
// register.php  -  ★ ALL NEW FILE
// JavaScript sends { name, email, phone, password } as JSON.
// PHP checks every field again, makes sure the email is new,
// saves the new user in MySQL users table, and answers with JSON.
//
// A new account is ALWAYS a passenger. Even if someone sends
// "role": "manager" by tricking the browser, PHP ignores it.
// ==========================================================

require "db.php";

// 1. Read what JavaScript sent (all four must be text)
$data = readJsonBody();

foreach (["name", "email", "phone", "password"] as $key) {
    if (!isset($data[$key]) || !is_string($data[$key])) {
        sendResult(false, "The field '" . $key . "' is missing.");
    }
}

$name = trim($data["name"]);
$email = strtolower(trim($data["email"]));     // emails are saved in small letters
$phone = trim($data["phone"]);
$password = $data["password"];                 // the password is NOT trimmed

// 2. Check every field again on the server (never trust only the browser).
//    "field" tells JavaScript which field to put the red message under.

// Name: letters (English or Arabic), spaces and . ' - only, at least 2 characters
if (!preg_match('/^[A-Za-z\x{0600}-\x{06FF}][A-Za-z\x{0600}-\x{06FF}\s.\'-]+$/Du', $name)) {
    sendResult(false, "Use letters only (at least 2 characters).", ["field" => "name"]);
}

// Email: something@something.something (no spaces)
if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/D', $email)) {
    sendResult(false, "Please enter a valid email, like name@example.com.", ["field" => "email"]);
}

// Phone: 8 to 15 numbers, can start with + (spaces, - and brackets are ignored)
$digits = preg_replace('/[\s\-()]/', "", $phone);
if (!preg_match('/^\+?\d{8,15}$/D', $digits)) {
    sendResult(false, "Use 8 to 15 numbers, for example +20 100 000 0000.", ["field" => "phone"]);
}

// Password: at least 8 characters, with a letter and a number
if (strlen($password) < 8 || !preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
    sendResult(false, "At least 8 characters, with a letter and a number.", ["field" => "password"]);
}

// 3. The email must not have an account already
$users = readUsers();

if (findUserByEmail($users, $email) !== null) {
    sendResult(false, "An account with this email already exists.", ["field" => "email"]);
}

// 4. Build the new user and add it to the end of the list
$newUser = [
    "id"       => nextId($users),                                    // the biggest id + 1
    "name"     => $name,
    "email"    => $email,
    "phone"    => $phone,
    "password" => password_hash($password, PASSWORD_DEFAULT), // ★ EDITED: save a password hash
    "role"     => "passenger"                                        // always a passenger
];

$users[] = $newUser;

// 5. Save the whole list back into the file
saveUsers($users);

// 6. Log the new passenger in right away (PHP session), so the passenger pages know who they are   // ★ NEW
session_start();                                  // ★ NEW
session_regenerate_id(true);                      // ★ NEW
$_SESSION["userId"] = $newUser["id"];             // ★ NEW
$_SESSION["role"] = "passenger";                  // ★ NEW

sendResult(true, "Account created!");
