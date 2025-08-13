-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 09, 2025 at 03:21 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `gold_coffee`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `last_login` timestamp NULL DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `username`, `password_hash`, `created_at`, `last_login`, `is_active`) VALUES
(1, 'admin', '$2b$10$xYOAqk0PdaWcrIZvx.tnCelQwgQt1srGSYVgQauEHKf9oywiWW9SW', '2025-08-06 12:09:25', '2025-08-09 13:20:41', 1);

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `id` int(11) NOT NULL,
  `customer_name` varchar(255) NOT NULL,
  `customer_email` varchar(255) NOT NULL,
  `customer_phone` varchar(20) NOT NULL,
  `booking_date` date NOT NULL,
  `booking_time` time NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `special_requests` text DEFAULT NULL,
  `status` enum('pending','confirmed','completed','cancelled') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `bookings`
--

INSERT INTO `bookings` (`id`, `customer_name`, `customer_email`, `customer_phone`, `booking_date`, `booking_time`, `total_amount`, `special_requests`, `status`, `created_at`, `updated_at`, `notes`) VALUES
(1, 'muhirwa', 'muhirwa@gmail.com', '+250 75839984', '2025-08-11', '11:30:00', 4.40, 'thiw wiw iw iwoiowjojo jowj', 'confirmed', '2025-08-06 13:51:01', '2025-08-06 13:51:30', NULL),
(2, 'manzi keza', 'keza@gmail.com', '+256 5648748475', '2025-08-27', '14:00:00', 54.95, 'we need high table in the over view of the all events', 'completed', '2025-08-06 18:30:14', '2025-08-09 09:56:57', NULL),
(10, 'UWERA', 'uwera@gmail.com', '+2349303030', '2025-08-11', '08:00:00', 124.85, NULL, 'confirmed', '2025-08-09 10:09:42', '2025-08-09 10:10:10', 'This is the testing purpose'),
(11, 'muhirwa chance', 'divinchance90@gmail.com', '+250 791891229', '2025-08-12', '08:30:00', 15.98, NULL, 'confirmed', '2025-08-09 10:31:33', '2025-08-09 10:32:00', 'this is my first booking on this site');

-- --------------------------------------------------------

--
-- Table structure for table `booking_items`
--

CREATE TABLE `booking_items` (
  `id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `menu_item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `booking_items`
--

INSERT INTO `booking_items` (`id`, `booking_id`, `menu_item_id`, `quantity`, `unit_price`, `subtotal`, `total_price`) VALUES
(18, 10, 40, 4, 12.99, 0.00, 51.96),
(19, 10, 37, 3, 6.99, 0.00, 20.97),
(20, 10, 36, 3, 5.99, 0.00, 17.97),
(21, 10, 38, 3, 7.99, 0.00, 23.97),
(22, 10, 35, 2, 4.99, 0.00, 9.98),
(23, 11, 38, 2, 7.99, 0.00, 15.98);

-- --------------------------------------------------------

--
-- Table structure for table `contact_messages`
--

CREATE TABLE `contact_messages` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `contact_messages`
--

INSERT INTO `contact_messages` (`id`, `name`, `email`, `message`, `created_at`) VALUES
(1, 'divin', 'dd@gmail.com', 'this is my testing message', '2025-08-06 12:24:49'),
(4, 'neza', 'neza@gmail.com', 'wertxcvdfg', '2025-08-08 20:23:57'),
(5, 'mugeni', 'mugeni@gmai.com', 'this is mugeni how we can assist me', '2025-08-09 08:54:29');

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

CREATE TABLE `menu_items` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` enum('hot-beverages','cold-beverages','desserts','special-combo','refreshments') NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `is_available` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_items`
--

INSERT INTO `menu_items` (`id`, `name`, `description`, `price`, `category`, `image_url`, `is_available`, `created_at`, `updated_at`) VALUES
(35, 'Black Coffee', 'Wide range of steaming hot coffee to make you fresh and light', 4.99, 'desserts', '/desserts.png', 0, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(36, 'Iced Coffee', 'Refreshing cold coffee drinks to cool you down', 5.99, 'cold-beverages', '/cold-beverages.png', 1, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(37, 'Arabica', 'Fruity and icy refreshing drink to make you feel refreshed', 6.99, 'hot-beverages', '/hot-beverages.png', 0, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(38, 'Liberica', 'Your favorite eating and drinking combinations', 7.99, 'special-combo', '/special-combo.png', 1, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(39, 'Excelsa', 'Satiate your palate and take you on a culinary treat', 8.99, 'hot-beverages', '/hot-beverages.png', 1, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(40, 'Burger & Fries', 'Quick bites to satisfy your small size hunger', 12.99, 'special-combo', '/special-combo.png', 1, '2025-08-09 09:11:45', '2025-08-09 12:23:36'),
(41, 'Black Coffee', 'this IS from RWANDA', 4.99, 'refreshments', '/refreshment.png', 1, '2025-08-09 10:35:16', '2025-08-09 12:23:36'),
(42, 'copp', 'this is for another test', 45.00, 'special-combo', '/uploads/processed-menu-1754742274423-160430155.jpg', 1, '2025-08-09 12:24:36', '2025-08-09 12:24:36');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `type` enum('booking_today','booking_reminder','system') DEFAULT 'booking_today',
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `booking_id` int(11) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `type`, `title`, `message`, `booking_id`, `is_read`, `created_at`) VALUES
(10, '', 'New Booking Received', 'New booking from UWERA for 2025-08-11 at 08:00', 10, 0, '2025-08-09 10:09:42'),
(11, '', 'New Booking Received', 'New booking from muhirwa chance for 2025-08-12 at 08:30', 11, 0, '2025-08-09 10:31:33');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `idx_username` (`username`);

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_booking_date` (`booking_date`),
  ADD KEY `idx_customer_email` (`customer_email`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `booking_items`
--
ALTER TABLE `booking_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_booking_id` (`booking_id`),
  ADD KEY `idx_menu_item_id` (`menu_item_id`);

--
-- Indexes for table `contact_messages`
--
ALTER TABLE `contact_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_available` (`is_available`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_id` (`booking_id`),
  ADD KEY `idx_type` (`type`),
  ADD KEY `idx_is_read` (`is_read`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `booking_items`
--
ALTER TABLE `booking_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `contact_messages`
--
ALTER TABLE `contact_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `menu_items`
--
ALTER TABLE `menu_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `booking_items`
--
ALTER TABLE `booking_items`
  ADD CONSTRAINT `booking_items_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `booking_items_ibfk_2` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
