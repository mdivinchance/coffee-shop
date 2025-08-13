-- Gold Coffee Database Initialization Script
-- Run this script to manually set up the database if needed

-- Create database
CREATE DATABASE IF NOT EXISTS Gold_coffee;
USE Gold_coffee;

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_email (email)
);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_username (username)
);

-- Insert sample contact messages (optional - for testing)
INSERT IGNORE INTO contact_messages (name, email, message) VALUES
('John Doe', 'john@example.com', 'I love your coffee! When do you open on weekends?'),
('Jane Smith', 'jane@example.com', 'Do you offer catering services for corporate events?'),
('Mike Johnson', 'mike@example.com', 'Great atmosphere and excellent service. Keep it up!');

-- Note: Default admin user will be created automatically by the application
-- Username: admin, Password: admin123 (change this after first login!)

-- Verify tables were created
SHOW TABLES;

-- Display table structures
DESCRIBE contact_messages;
DESCRIBE admin_users;
