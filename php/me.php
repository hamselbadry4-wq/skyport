<?php
// ==========================================================
// me.php  -  ★ ALL NEW FILE
// JavaScript asks:  "who is logged in?"
// PHP looks in the session, finds the user in MySQL users table,
// and answers with the name, email and role.
// ==========================================================

require "db.php";

requireLogin();                                   // stops here if nobody is logged in

$users = readUsers();
$user = findUserById($users, $_SESSION["userId"]);

if ($user === null) {
    sendResult(false, "Please log in first.", ["needLogin" => true]);
}

sendResult(true, "OK", ["id" => $user["id"], "name" => $user["name"], "email" => $user["email"], "role" => $user["role"]]);
