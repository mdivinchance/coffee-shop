const { pool } = require('../config/database');

class MenuItem {
    constructor(name, description, price, category, imageUrl = null) {
        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.imageUrl = imageUrl;
    }

    // Save menu item to database
    async save() {
        try {
            const [result] = await pool.execute(
                'INSERT INTO menu_items (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)',
                [this.name, this.description, this.price, this.category, this.imageUrl]
            );
            return {
                success: true,
                id: result.insertId,
                message: 'Menu item created successfully'
            };
        } catch (error) {
            console.error('Error saving menu item:', error);
            return {
                success: false,
                message: 'Failed to create menu item'
            };
        }
    }

    // Get all menu items
    static async getAll(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM menu_items ORDER BY category, name LIMIT ? OFFSET ?',
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching menu items:', error);
            return {
                success: false,
                message: 'Failed to fetch menu items'
            };
        }
    }

    // Get available menu items only
    static async getAvailable(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM menu_items WHERE is_available = TRUE ORDER BY category, name LIMIT ? OFFSET ?',
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching available menu items:', error);
            return {
                success: false,
                message: 'Failed to fetch available menu items'
            };
        }
    }

    // Get menu item by ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM menu_items WHERE id = ?',
                [id]
            );
            return {
                success: true,
                data: rows[0] || null
            };
        } catch (error) {
            console.error('Error fetching menu item:', error);
            return {
                success: false,
                message: 'Failed to fetch menu item'
            };
        }
    }

    // Update menu item
    static async update(id, data) {
        try {
            console.log(`📝 Updating menu item ${id} with data:`, data);
            const { name, description, price, category, imageUrl, isAvailable } = data;
            const [result] = await pool.execute(
                'UPDATE menu_items SET name = ?, description = ?, price = ?, category = ?, image_url = ?, is_available = ? WHERE id = ?',
                [name, description, price, category, imageUrl, isAvailable, id]
            );

            if (result.affectedRows === 0) {
                console.log(`❌ Menu item ${id} not found for update`);
                return {
                    success: false,
                    message: 'Menu item not found'
                };
            }

            console.log(`✅ Menu item ${id} updated successfully`);
            return {
                success: true,
                message: 'Menu item updated successfully'
            };
        } catch (error) {
            console.error('Error updating menu item:', error);
            return {
                success: false,
                message: 'Failed to update menu item'
            };
        }
    }

    // Delete menu item completely (removes all references)
    static async deleteById(id) {
        try {
            console.log(`🗑️ Attempting to delete menu item with ID: ${id}`);

            // First, delete all booking_items that reference this menu item
            const [bookingItemsResult] = await pool.execute(
                'DELETE FROM booking_items WHERE menu_item_id = ?',
                [id]
            );

            if (bookingItemsResult.affectedRows > 0) {
                console.log(`🗑️ Removed ${bookingItemsResult.affectedRows} booking item references`);
            }

            // Then delete the menu item itself
            const [result] = await pool.execute(
                'DELETE FROM menu_items WHERE id = ?',
                [id]
            );

            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Menu item not found'
                };
            }

            console.log(`✅ Menu item ${id} deleted completely`);
            return {
                success: true,
                deleted: true,
                message: 'Menu item deleted completely (including all booking references)'
            };
        } catch (error) {
            console.error('Error deleting menu item:', error);
            return {
                success: false,
                message: 'Failed to delete menu item: ' + error.message
            };
        }
    }

    // Get menu items by category
    static async getByCategory(category, limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM menu_items WHERE category = ? AND is_available = TRUE ORDER BY name LIMIT ? OFFSET ?',
                [category, limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching menu items by category:', error);
            return {
                success: false,
                message: 'Failed to fetch menu items by category'
            };
        }
    }

    // Get all categories
    static async getCategories() {
        try {
            const [rows] = await pool.execute(
                'SELECT DISTINCT category FROM menu_items WHERE is_available = TRUE ORDER BY category'
            );
            return {
                success: true,
                data: rows.map(row => row.category)
            };
        } catch (error) {
            console.error('Error fetching categories:', error);
            return {
                success: false,
                message: 'Failed to fetch categories'
            };
        }
    }

    // Get count of menu items
    static async getCount() {
        try {
            const [rows] = await pool.execute('SELECT COUNT(*) as count FROM menu_items');
            return {
                success: true,
                count: rows[0].count
            };
        } catch (error) {
            console.error('Error getting menu items count:', error);
            return {
                success: false,
                count: 0
            };
        }
    }
}

module.exports = MenuItem;
