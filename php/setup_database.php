<?php
// ★ NEW: run once after importing schema.sql to migrate the sample JSON data.
require "db.php";
function legacyRows($name) {
    $path=__DIR__."/../database/".$name;
    if (!is_file($path)) return [];
    $rows=json_decode(file_get_contents($path),true);
    if (!is_array($rows)) sendResult(false,"Could not read ".$name.".");
    return $rows;
}
try {
    $pdo=db();
    if (!(int)$pdo->query("SELECT COUNT(*) FROM flights")->fetchColumn()) saveFlights(legacyRows("flights.json"));
    if (!(int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn()) {
        $users=legacyRows("users.json");
        foreach ($users as &$user) $user["password"]=password_hash($user["password"],PASSWORD_DEFAULT);
        unset($user); saveUsers($users);
    }
    if (!(int)$pdo->query("SELECT COUNT(*) FROM bookings")->fetchColumn()) saveBookings(legacyRows("bookings.json"));
    sendResult(true,"Database setup complete. Remove setup_database.php after it succeeds.");
} catch (Throwable $e) {
    http_response_code(500); sendResult(false,"Setup failed. Check the schema and MySQL connection settings.");
}
