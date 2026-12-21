<?php
// ==========================================================
// login.php  -  ★ ALL NEW FILE
// JavaScript sends { email, password, role } as JSON.
// ★ EDITED: PHP checks the MySQL users table and verifies a password hash.
// ==========================================================

require "db.php";

// 1. Read what JavaScript sent (all three must be text)
$data = readJsonBody();

foreach (["email", "password", "role"] as $key) {
    if (!isset($data[$key]) || !is_string($data[$key])) {
        sendResult(false, "The field '" . $key . "' is missing.");
    }
}

$email = trim($data["email"]);
$password = $data["password"];
$role = $data["role"];

// 2. The role must be passenger or manager
if ($role !== "passenger" && $role !== "manager") {
    sendResult(false, "Please choose Passenger or Manager.", ["field" => "role"]);
}

// 3. Find the user with this email, and check the password.
//    Wrong email and wrong password give the SAME message, so nobody can
//    find out which emails have an account.
$users = readUsers();
$user = findUserByEmail($users, $email);

if ($user === null || !password_verify($password, $user["password"])) {
    sendResult(false, "Wrong email or password.", ["field" => "password"]);
}

// 4. The account must have the role that was chosen
if ($user["role"] !== $role) {
    if ($role === "manager") {
        sendResult(false, "This is not a manager account. Choose Passenger.", ["field" => "role"]);
    } else {
        sendResult(false, "This is a manager account. Choose Manager.", ["field" => "role"]);
    }
}

// 5. Remember who logged in (PHP session), so the passenger pages know the user   // ★ NEW
session_start();                                  // ★ NEW (opens the session of this browser)
session_regenerate_id(true);                      // ★ NEW (a fresh session id for every login)
$_SESSION["userId"] = $user["id"];                // ★ NEW
$_SESSION["role"] = $user["role"];                // ★ NEW

// 6. Everything is correct: tell JavaScript who logged in and which page to open   // ★ CHANGED (was step 5)
sendResult(true, "Welcome back, " . $user["name"] . "!", ["role" => $user["role"], "name" => $user["name"]]);
