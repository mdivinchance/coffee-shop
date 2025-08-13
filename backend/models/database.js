/**
 * @fileoverview Database operations and utilities
 * @module Database
 */

const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class Database {
    // Initialize database tables
    static async initializeTables() {
        try {
            // Create contact_messages table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS contact_messages (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_created_at (created_at),
                    INDEX idx_email (email)
                )
            `);

            // Create admin_users table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS admin_users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(100) UNIQUE NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    last_login TIMESTAMP NULL,
                    is_active BOOLEAN DEFAULT TRUE,
                    INDEX idx_username (username)
                )
            `);

            // Create menu_items table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS menu_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    price DECIMAL(10, 2) NOT NULL,
                    category ENUM('hot-beverages','cold-beverages','desserts','special-combo','refreshments') NOT NULL,
                    image_url VARCHAR(500),
                    is_available BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_category (category),
                    INDEX idx_available (is_available)
                )
            `);

            // Create bookings table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS bookings (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    customer_name VARCHAR(255) NOT NULL,
                    customer_email VARCHAR(255) NOT NULL,
                    customer_phone VARCHAR(20),
                    booking_date DATE NOT NULL,
                    booking_time TIME NOT NULL,
                    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
                    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
                    notes TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_booking_date (booking_date),
                    INDEX idx_status (status),
                    INDEX idx_customer_email (customer_email)
                )
            `);

            // Create booking_items table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS booking_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    booking_id INT NOT NULL,
                    menu_item_id INT NOT NULL,
                    quantity INT NOT NULL DEFAULT 1,
                    unit_price DECIMAL(10, 2) NOT NULL,
                    total_price DECIMAL(10, 2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
                    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
                    INDEX idx_booking_id (booking_id),
                    INDEX idx_menu_item_id (menu_item_id)
                )
            `);

            // Create notifications table
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS notifications (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    type ENUM('booking_reminder', 'new_booking', 'booking_update', 'system') NOT NULL,
                    title VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    booking_id INT NULL,
                    is_read BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
                    INDEX idx_type (type),
                    INDEX idx_is_read (is_read),
                    INDEX idx_created_at (created_at)
                )
            `);

            // Check and add missing columns to existing tables
            await this.updateExistingTables();

            console.log('✅ Database tables initialized successfully');
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize tables:', error.message);
            return false;
        }
    }

    // Update existing tables with missing columns
    static async updateExistingTables() {
        try {
            // Fix menu_items category column if needed
            console.log('🔧 Checking menu_items category column...');
            try {
                const [categoryInfo] = await pool.execute(`
                    SELECT COLUMN_TYPE
                    FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'menu_items' AND COLUMN_NAME = 'category'
                `);

                if (categoryInfo.length > 0 && !categoryInfo[0].COLUMN_TYPE.includes('enum')) {
                    console.log('🔧 Updating category column to ENUM...');
                    await pool.execute(`
                        ALTER TABLE menu_items
                        MODIFY COLUMN category ENUM('hot-beverages','cold-beverages','desserts','special-combo','refreshments') NOT NULL DEFAULT 'hot-beverages'
                    `);
                    console.log('✅ Category column updated to ENUM');
                }
            } catch (error) {
                console.log('⚠️ Category column update failed:', error.message);
            }

            // Check if bookings table has notes column
            const [bookingColumns] = await pool.execute(`
                SELECT COLUMN_NAME
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'bookings'
                AND COLUMN_NAME = 'notes'
            `);

            if (bookingColumns.length === 0) {
                // Check each column individually and add only if missing
                const columnsToAdd = [];

                // Check for each column
                const [totalAmountCol] = await pool.execute(`
                    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'total_amount'
                `);
                if (totalAmountCol.length === 0) {
                    columnsToAdd.push('ADD COLUMN total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00');
                }

                const [statusCol] = await pool.execute(`
                    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'status'
                `);
                if (statusCol.length === 0) {
                    columnsToAdd.push("ADD COLUMN status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending'");
                }

                const [updatedAtCol] = await pool.execute(`
                    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bookings' AND COLUMN_NAME = 'updated_at'
                `);
                if (updatedAtCol.length === 0) {
                    columnsToAdd.push('ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
                }

                // Add notes column
                columnsToAdd.push('ADD COLUMN notes TEXT');

                if (columnsToAdd.length > 0) {
                    await pool.execute(`ALTER TABLE bookings ${columnsToAdd.join(', ')}`);
                    console.log('✅ Updated bookings table with missing columns');
                }
            }

            // Check if booking_items table has total_price column
            const [itemColumns] = await pool.execute(`
                SELECT COLUMN_NAME
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'booking_items'
                AND COLUMN_NAME = 'total_price'
            `);

            if (itemColumns.length === 0) {
                await pool.execute(`
                    ALTER TABLE booking_items
                    ADD COLUMN total_price DECIMAL(10, 2) NOT NULL
                `);
                console.log('✅ Updated booking_items table with missing columns');
            }

            return true;
        } catch (error) {
            console.error('❌ Failed to update existing tables:', error.message);
            return false;
        }
    }

    // Create default admin user
    static async createDefaultAdmin() {
        try {
            const defaultUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
            const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';

            // Check if admin already exists
            const [existing] = await pool.execute(
                'SELECT id FROM admin_users WHERE username = ?',
                [defaultUsername]
            );

            if (existing.length === 0) {
                // Hash password and create admin
                const hashedPassword = await bcrypt.hash(defaultPassword, 10);
                await pool.execute(
                    'INSERT INTO admin_users (username, password_hash) VALUES (?, ?)',
                    [defaultUsername, hashedPassword]
                );
                console.log(`✅ Default admin user created: ${defaultUsername}`);
            } else {
                console.log('✅ Default admin user already exists');
            }
            return true;
        } catch (error) {
            console.error('❌ Failed to create default admin:', error.message);
            return false;
        }
    }

    // Create sample menu items
    static async createSampleMenuItems() {
        try {
            // Check if menu items already exist
            const [existing] = await pool.execute('SELECT COUNT(*) as count FROM menu_items');

            if (existing[0].count === 0) {
                const sampleItems = [
                    ['Black Coffee', 'Wide range of steaming hot coffee to make you fresh and light', 4.99, 'Hot Beverages', 'b.jpg'],
                    ['Iced Coffee', 'Refreshing cold coffee drinks to cool you down', 5.99, 'Cold Beverages', 't.png'],
                    ['Arabica', 'Fruity and icy refreshing drink to make you feel refreshed', 6.99, 'Premium Coffee', 'refreshment.png'],
                    ['Liberica', 'Your favorite eating and drinking combinations', 7.99, 'Premium Coffee', 'special-combo.png'],
                    ['Excelsa', 'Satiate your palate and take you on a culinary treat', 8.99, 'Premium Coffee', 'desserts.png'],
                    ['Burger & Fries', 'Quick bites to satisfy your small size hunger', 12.99, 'Food', 'burger-frenchfries.png']
                ];

                for (const item of sampleItems) {
                    await pool.execute(
                        'INSERT INTO menu_items (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
                        item
                    );
                }
                console.log('✅ Sample menu items created');
            } else {
                console.log('✅ Menu items already exist');

                // Fix categories for existing items if they're missing
                const [items] = await pool.execute('SELECT id, name, category FROM menu_items');
                console.log('🔧 All menu items in database:', items.map(item => ({ id: item.id, name: item.name, category: item.category })));

                const [itemsToFix] = await pool.execute('SELECT id, name, category FROM menu_items WHERE category IS NULL OR category = "" OR category = "Other"');
                if (itemsToFix.length > 0) {
                    console.log('🔧 Fixing categories for existing menu items...');
                    console.log('🔧 Items to fix:', itemsToFix.map(item => ({ id: item.id, name: item.name, category: item.category })));

                    const categoryMap = {
                        'Black Coffee': 'hot-beverages',
                        'Iced Coffee': 'cold-beverages',
                        'Arabica': 'hot-beverages',
                        'Liberica': 'hot-beverages',
                        'Excelsa': 'hot-beverages',
                        'Burger & Fries': 'special-combo'
                    };

                    // Fix categories for current items (using correct ENUM values)
                    const currentItemCategories = {
                        30: 'hot-beverages',  // Black coffe
                        31: 'hot-beverages',  // CHANCE
                        33: 'desserts',       // diz (closest match to Food)
                        34: 'hot-beverages'   // ziz
                    };

                    // Get a connection from the pool for transaction
                    const connection = await pool.getConnection();

                    try {
                        // Start transaction
                        await connection.beginTransaction();
                        console.log('🔧 Started transaction for category fixes');

                        for (const item of itemsToFix) {
                            const correctCategory = currentItemCategories[item.id] || categoryMap[item.name] || 'hot-beverages';
                            const [result] = await connection.execute(
                                'UPDATE menu_items SET category = ? WHERE id = ?',
                                [correctCategory, item.id]
                            );
                            console.log(`🔧 Fixed category for "${item.name}" (ID: ${item.id}) → "${correctCategory}" (Affected rows: ${result.affectedRows})`);
                        }

                        // Commit the transaction
                        await connection.commit();
                        console.log('🔧 Transaction committed successfully');

                        // Check table structure to debug the issue
                        const [tableInfo] = await connection.execute('DESCRIBE menu_items');
                        console.log('🔍 Table structure for menu_items:');
                        tableInfo.forEach(column => {
                            console.log(`  - ${column.Field}: ${column.Type} (Null: ${column.Null}, Default: ${column.Default})`);
                        });

                        // Try a direct SELECT to see what's actually in the database
                        const [directSelect] = await connection.execute('SELECT id, name, category FROM menu_items WHERE id IN (30, 31, 33, 34)');
                        console.log('🔍 Direct SELECT after updates:');
                        directSelect.forEach(item => {
                            console.log(`  - ID: ${item.id}, Name: "${item.name}", Category: "${item.category}" (Length: ${item.category ? item.category.length : 'null'})`);
                        });

                        // Verify the fix worked using the same connection
                        const [verifyItems] = await connection.execute('SELECT id, name, category FROM menu_items');
                        console.log('🔍 Verification - All menu items after fix (same connection):');
                        verifyItems.forEach(item => {
                            console.log(`  - ID: ${item.id}, Name: "${item.name}", Category: "${item.category}"`);
                        });

                    } catch (error) {
                        // Rollback on error
                        await connection.rollback();
                        console.error('🔧 Transaction rolled back due to error:', error);
                        throw error;
                    } finally {
                        // Release the connection back to the pool
                        connection.release();
                    }
                    console.log('✅ Categories fixed for existing menu items');
                } else {
                    console.log('✅ No menu items need category fixes');
                }
            }

            // Update any menu items with broken image URLs
            await this.fixBrokenImages();
            return true;
        } catch (error) {
            console.error('❌ Failed to create sample menu items:', error.message);
            return false;
        }
    }

    // Fix broken image URLs with working placeholder images
    static async fixBrokenImages() {
        try {
            console.log('🔧 Checking for broken menu item images...');
            const placeholderImages = {
                'Hot Beverages': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300&h=200&fit=crop',
                'Cold Beverages': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=200&fit=crop',
                'Premium Coffee': 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=300&h=200&fit=crop',
                'Food': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
                'Desserts': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=300&h=200&fit=crop',
                'Snacks': 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=300&h=200&fit=crop'
            };

            // Get all menu items with potentially broken image URLs
            const [items] = await pool.execute(`
                SELECT id, name, category, image_url
                FROM menu_items
                WHERE image_url LIKE '%menu-%.jpg'
                   OR image_url LIKE '%.png'
                   OR image_url LIKE '%.jpg'
                   OR image_url IS NULL
                   OR image_url = ''
            `);

            let updatedCount = 0;
            for (const item of items) {
                // Check if the image URL is broken (local file that doesn't exist)
                if (!item.image_url ||
                    item.image_url.includes('menu-') ||
                    (!item.image_url.startsWith('http') && !item.image_url.startsWith('data:'))) {

                    const newImageUrl = placeholderImages[item.category] || placeholderImages['Food'];
                    await pool.execute(
                        'UPDATE menu_items SET image_url = ? WHERE id = ?',
                        [newImageUrl, item.id]
                    );
                    updatedCount++;
                }
            }

            if (updatedCount > 0) {
                console.log(`✅ Fixed ${updatedCount} broken menu item images`);
            }
        } catch (error) {
            console.error('❌ Failed to fix broken images:', error.message);
        }
    }

    // Initialize everything
    static async initialize() {
        const tablesInit = await this.initializeTables();
        const adminInit = await this.createDefaultAdmin();
        const menuInit = await this.createSampleMenuItems();

        // Fix any broken images
        await this.fixBrokenImages();

        // Start notification scheduler
        if (tablesInit && adminInit && menuInit) {
            this.startNotificationScheduler();
        }

        return tablesInit && adminInit && menuInit;
    }

    // Start notification scheduler
    static startNotificationScheduler() {
        const Notification = require('./Notification');

        // Create booking reminders daily at 9 AM
        const scheduleReminders = async () => {
            try {
                const result = await Notification.createBookingReminders();
                if (result.success && result.count > 0) {
                    console.log(`✅ Created ${result.count} booking reminders`);
                }
            } catch (error) {
                console.error('❌ Failed to create booking reminders:', error.message);
            }
        };

        // Clean old notifications weekly
        const cleanOldNotifications = async () => {
            try {
                const result = await Notification.cleanOldNotifications(30);
                if (result.success && result.count > 0) {
                    console.log(`✅ Cleaned ${result.count} old notifications`);
                }
            } catch (error) {
                console.error('❌ Failed to clean old notifications:', error.message);
            }
        };

        // Schedule daily reminders (every 24 hours)
        setInterval(scheduleReminders, 24 * 60 * 60 * 1000);

        // Schedule weekly cleanup (every 7 days)
        setInterval(cleanOldNotifications, 7 * 24 * 60 * 60 * 1000);

        // Run once on startup
        setTimeout(scheduleReminders, 5000); // Wait 5 seconds after startup

        console.log('✅ Notification scheduler started');
    }
}

module.exports = Database;
