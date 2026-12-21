# Skyport — Airport Booking System

A web-based flight booking system built with HTML, CSS, JavaScript and PHP/MySQL.

## Features

- Passenger registration and login
- Flight search and booking, with seat selection
- Boarding pass generation
- Gate and baggage management
- Manager dashboard: add, edit and delete flights

## Tech stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: PHP (PDO)
- Database: MySQL

## Setup

1. Start Apache and MySQL (for example with XAMPP).
2. Import `database/schema.sql` in phpMyAdmin.
3. Copy this folder into your web server's root (for XAMPP, `htdocs`).
4. Open `http://localhost/web_project/php/setup_database.php` in the browser.
5. Once it succeeds, delete `php/setup_database.php`.

Database settings live in `php/db.php`. By default it uses host `127.0.0.1`,
database `skyport`, user `root` and an empty password. Set the environment
variables `SKYPORT_DB_HOST`, `SKYPORT_DB_NAME`, `SKYPORT_DB_USER` and
`SKYPORT_DB_PASS` to use different ones.

## Sample accounts

| Role | Email | Password |
| --- | --- | --- |
| Manager | manager@skyport.com | 1234 |
| Passenger | ahmed@example.com | Ahmed123 |
