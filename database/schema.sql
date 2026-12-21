-- ★ NEW: simple relational database for Skyport.
CREATE DATABASE IF NOT EXISTS skyport CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skyport;
CREATE TABLE IF NOT EXISTS flights (
 id INT UNSIGNED PRIMARY KEY, flight_number VARCHAR(12) NOT NULL UNIQUE,
 from_city VARCHAR(80) NOT NULL, to_city VARCHAR(80) NOT NULL,
 dep_date DATE NOT NULL, dep_time TIME NOT NULL, arr_date DATE NOT NULL, arr_time TIME NOT NULL,
 airplane VARCHAR(40) NOT NULL, status VARCHAR(20) NOT NULL, gate VARCHAR(12) NOT NULL DEFAULT 'TBA'
);
CREATE TABLE IF NOT EXISTS users (
 id INT UNSIGNED PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
 phone VARCHAR(24) NOT NULL, password VARCHAR(255) NOT NULL,
 role ENUM('passenger','manager') NOT NULL DEFAULT 'passenger'
);
CREATE TABLE IF NOT EXISTS bookings (
 id INT UNSIGNED PRIMARY KEY, booking_ref VARCHAR(20) NOT NULL UNIQUE,
 user_id INT UNSIGNED NOT NULL, flight_id INT UNSIGNED NOT NULL,
 seat VARCHAR(8) NOT NULL, seat_class VARCHAR(30) NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'Confirmed',
 UNIQUE KEY one_seat_per_flight (flight_id,seat),
 UNIQUE KEY one_booking_per_passenger_flight (user_id,flight_id),
 CONSTRAINT bookings_user_fk FOREIGN KEY (user_id) REFERENCES users(id),
 CONSTRAINT bookings_flight_fk FOREIGN KEY (flight_id) REFERENCES flights(id)
);
