<?php
// ★ EDITED: PHP now uses MySQL tables instead of JSON files.
header("Content-Type: application/json; charset=utf-8");

function db() {
    static $pdo = null;
    if ($pdo === null) {
        $host = getenv("SKYPORT_DB_HOST") ?: "127.0.0.1";
        $name = getenv("SKYPORT_DB_NAME") ?: "skyport";
        $user = getenv("SKYPORT_DB_USER") ?: "root";
        $pass = getenv("SKYPORT_DB_PASS") ?: "";
        try {
            $pdo = new PDO("mysql:host=$host;dbname=$name;charset=utf8mb4", $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            sendResult(false, "Could not connect to MySQL. Check database/SETUP.txt.");
        }
    }
    return $pdo;
}
function sendResult($success, $message, $extra = []) {
    echo json_encode(array_merge(["success"=>$success, "message"=>$message], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}
function readJsonBody() {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!is_array($data)) sendResult(false, "The server did not receive valid JSON.");
    return $data;
}
function cleanFlight($data) {
    $flight = [];
    foreach (["flightNumber","from","to","depDate","depTime","arrDate","arrTime","airplane","status"] as $key) {
        if (!isset($data[$key]) || !is_string($data[$key])) sendResult(false, "The field '" . $key . "' is missing.");
        $flight[$key] = trim($data[$key]);
    }
    $flight["flightNumber"] = strtoupper($flight["flightNumber"]);
    return $flight;
}
function isRealDate($text) {
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $text, $p)) return false;
    return checkdate((int)$p[2], (int)$p[3], (int)$p[1]);
}
function isRealTime($text) { return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $text) === 1; }
function checkFlight($f) {
    if (!preg_match('/^[A-Z]{2,3}\d{2,4}$/D', $f["flightNumber"])) return "Flight number must look like SP102.";
    if (!in_array($f["airplane"], ["Boeing 737","Airbus A320","Boeing 777"], true)) return "Please choose one of the registered airplanes.";
    if (!preg_match('/^[A-Za-z][A-Za-z\s.\'-]+$/D', $f["from"]) || !preg_match('/^[A-Za-z][A-Za-z\s.\'-]+$/D', $f["to"])) return "Airport names must use letters only.";
    if (strtolower($f["from"]) === strtolower($f["to"])) return "The destination must be different from the departure airport.";
    if (!isRealDate($f["depDate"]) || !isRealDate($f["arrDate"])) return "The dates are not valid.";
    if (!isRealTime($f["depTime"]) || !isRealTime($f["arrTime"])) return "The times are not valid.";
    if ($f["arrDate"]." ".$f["arrTime"] <= $f["depDate"]." ".$f["depTime"]) return "Arrival must be after the departure.";
    if (!in_array($f["status"], ["Scheduled","Boarding","Delayed","Departed","Arrived","Cancelled"], true)) return "The flight status is not valid.";
    return "";
}

// ★ EDITED: map MySQL columns to the names already used by JavaScript.
function readFlights() {
    $rows = db()->query("SELECT id, flight_number AS flightNumber, from_city AS `from`, to_city AS `to`,
        dep_date AS depDate, DATE_FORMAT(dep_time,'%H:%i') AS depTime, arr_date AS arrDate, DATE_FORMAT(arr_time,'%H:%i') AS arrTime,
        airplane, status, gate FROM flights ORDER BY id")->fetchAll();
    foreach ($rows as &$row) $row["id"] = (int)$row["id"];
    unset($row);
    return $rows;
}
function saveFlights($rows) {
    $pdo = db(); $pdo->beginTransaction();
    try {
        $q = $pdo->prepare("INSERT INTO flights (id,flight_number,from_city,to_city,dep_date,dep_time,arr_date,arr_time,airplane,status,gate)
          VALUES (:id,:num,:src,:dst,:dd,:dt,:ad,:at,:air,:status,:gate)
          ON DUPLICATE KEY UPDATE flight_number=VALUES(flight_number),from_city=VALUES(from_city),to_city=VALUES(to_city),
          dep_date=VALUES(dep_date),dep_time=VALUES(dep_time),arr_date=VALUES(arr_date),arr_time=VALUES(arr_time),
          airplane=VALUES(airplane),status=VALUES(status),gate=VALUES(gate)");
        $ids = [];
        foreach ($rows as $f) {
            $ids[] = (int)$f["id"];
            $q->execute([":id"=>(int)$f["id"],":num"=>$f["flightNumber"],":src"=>$f["from"],":dst"=>$f["to"],
                ":dd"=>$f["depDate"],":dt"=>$f["depTime"],":ad"=>$f["arrDate"],":at"=>$f["arrTime"],
                ":air"=>$f["airplane"],":status"=>$f["status"],":gate"=>$f["gate"] ?? "TBA"]);
        }
        if ($ids) $pdo->prepare("DELETE FROM flights WHERE id NOT IN (".implode(",",array_fill(0,count($ids),"?")).")")->execute($ids);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack(); http_response_code(500); sendResult(false, "Could not save flights. Check MySQL and booking links.");
    }
}
function readUsers() {
    $rows = db()->query("SELECT id,name,email,phone,password,role FROM users ORDER BY id")->fetchAll();
    foreach ($rows as &$row) $row["id"] = (int)$row["id"];
    unset($row);
    return $rows;
}
function saveUsers($rows) {
    $q=db()->prepare("INSERT INTO users (id,name,email,phone,password,role) VALUES (:id,:name,:email,:phone,:password,:role)
      ON DUPLICATE KEY UPDATE name=VALUES(name),email=VALUES(email),phone=VALUES(phone),password=VALUES(password),role=VALUES(role)");
    foreach ($rows as $u) $q->execute([":id"=>(int)$u["id"],":name"=>$u["name"],":email"=>$u["email"],":phone"=>$u["phone"],":password"=>$u["password"],":role"=>$u["role"]]);
}
function readBookings() {
    $rows = db()->query("SELECT id,booking_ref AS bookingRef,user_id AS userId,flight_id AS flightId,seat,seat_class AS seatClass,status FROM bookings ORDER BY id")->fetchAll();
    foreach ($rows as &$row) { $row["id"]=(int)$row["id"]; $row["userId"]=(int)$row["userId"]; $row["flightId"]=(int)$row["flightId"]; }
    unset($row);
    return $rows;
}
function saveBookings($rows) {
    $q=db()->prepare("INSERT INTO bookings (id,booking_ref,user_id,flight_id,seat,seat_class,status) VALUES (:id,:ref,:uid,:fid,:seat,:class,:status)
      ON DUPLICATE KEY UPDATE booking_ref=VALUES(booking_ref),user_id=VALUES(user_id),flight_id=VALUES(flight_id),seat=VALUES(seat),seat_class=VALUES(seat_class),status=VALUES(status)");
    foreach ($rows as $b) $q->execute([":id"=>(int)$b["id"],":ref"=>$b["bookingRef"],":uid"=>(int)$b["userId"],":fid"=>(int)$b["flightId"],":seat"=>$b["seat"],":class"=>$b["seatClass"],":status"=>$b["status"]]);
}
function findUserByEmail($rows,$email) { foreach ($rows as $u) if (strtolower($u["email"])===strtolower($email)) return $u; return null; }
function findFlightById($rows,$id) { foreach ($rows as $f) if ((int)$f["id"]===(int)$id) return $f; return null; }
function findUserById($rows,$id) { foreach ($rows as $u) if ((int)$u["id"]===(int)$id) return $u; return null; }
function flightNumberTaken($rows,$num,$ignore) { foreach ($rows as $f) if ($f["flightNumber"]===$num && (int)$f["id"]!==(int)$ignore) return true; return false; }
function nextId($rows) { $max=0; foreach ($rows as $row) $max=max($max,(int)$row["id"]); return $max+1; }
function requireLogin() {
    if (session_status()!==PHP_SESSION_ACTIVE) session_start();
    if (!isset($_SESSION["userId"])) { http_response_code(401); sendResult(false,"Please log in first.",["needLogin"=>true]); }
}
