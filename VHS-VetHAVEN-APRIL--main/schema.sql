-- VHS MySQL database schema
-- Run this in your MySQL server to create the required database and tables.

CREATE DATABASE IF NOT EXISTS vhs CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vhs;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) DEFAULT NULL,
    address TEXT DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user','clerk','admin') NOT NULL DEFAULT 'user',
    status ENUM('active','pending','disabled') NOT NULL DEFAULT 'active',
    api_token VARCHAR(128) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guest_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    owner_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(20) NOT NULL,
    pet_name VARCHAR(255) NOT NULL,
    pet_species VARCHAR(100) NOT NULL,
    service VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    notes TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
