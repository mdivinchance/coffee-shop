const { pool } = require('../config/database');

class BookingItem {
    constructor(bookingId, menuItemId, quantity, unitPrice) {
        this.bookingId = bookingId;
        this.menuItemId = menuItemId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.totalPrice = quantity * unitPrice;
    }

    // Save booking item to database
    async save() {
        try {
            const [result] = await pool.execute(
                'INSERT INTO booking_items (booking_id, menu_item_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                [this.bookingId, this.menuItemId, this.quantity, this.unitPrice, this.totalPrice]
            );
            return {
                success: true,
                id: result.insertId,
                message: 'Booking item added successfully'
            };
        } catch (error) {
            console.error('Error saving booking item:', error);
            return {
                success: false,
                message: 'Failed to add booking item'
            };
        }
    }

    // Get all booking items for a booking
    static async getByBookingId(bookingId) {
        try {
            const [rows] = await pool.execute(
                `SELECT bi.*, mi.name as item_name, mi.description as item_description, mi.image_url
                 FROM booking_items bi 
                 JOIN menu_items mi ON bi.menu_item_id = mi.id 
                 WHERE bi.booking_id = ?
                 ORDER BY bi.id`,
                [bookingId]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching booking items:', error);
            return {
                success: false,
                message: 'Failed to fetch booking items'
            };
        }
    }

    // Get booking item by ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                `SELECT bi.*, mi.name as item_name, mi.description as item_description, mi.image_url
                 FROM booking_items bi 
                 JOIN menu_items mi ON bi.menu_item_id = mi.id 
                 WHERE bi.id = ?`,
                [id]
            );
            return {
                success: true,
                data: rows[0] || null
            };
        } catch (error) {
            console.error('Error fetching booking item:', error);
            return {
                success: false,
                message: 'Failed to fetch booking item'
            };
        }
    }

    // Update booking item quantity
    static async updateQuantity(id, quantity) {
        try {
            // First get the current item to calculate new total
            const [currentItem] = await pool.execute(
                'SELECT unit_price FROM booking_items WHERE id = ?',
                [id]
            );

            if (currentItem.length === 0) {
                return {
                    success: false,
                    message: 'Booking item not found'
                };
            }

            const unitPrice = currentItem[0].unit_price;
            const totalPrice = quantity * unitPrice;

            const [result] = await pool.execute(
                'UPDATE booking_items SET quantity = ?, total_price = ? WHERE id = ?',
                [quantity, totalPrice, id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Booking item not found'
                };
            }
            
            return {
                success: true,
                message: 'Booking item quantity updated successfully'
            };
        } catch (error) {
            console.error('Error updating booking item quantity:', error);
            return {
                success: false,
                message: 'Failed to update booking item quantity'
            };
        }
    }

    // Delete booking item
    static async deleteById(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM booking_items WHERE id = ?',
                [id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Booking item not found'
                };
            }
            
            return {
                success: true,
                message: 'Booking item deleted successfully'
            };
        } catch (error) {
            console.error('Error deleting booking item:', error);
            return {
                success: false,
                message: 'Failed to delete booking item'
            };
        }
    }

    // Delete all items for a booking
    static async deleteByBookingId(bookingId) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM booking_items WHERE booking_id = ?',
                [bookingId]
            );
            
            return {
                success: true,
                message: `${result.affectedRows} booking items deleted successfully`
            };
        } catch (error) {
            console.error('Error deleting booking items:', error);
            return {
                success: false,
                message: 'Failed to delete booking items'
            };
        }
    }

    // Add multiple items to a booking
    static async addMultiple(bookingId, items) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const results = [];
            for (const item of items) {
                const { menuItemId, quantity, unitPrice } = item;
                const totalPrice = quantity * unitPrice;
                
                const [result] = await connection.execute(
                    'INSERT INTO booking_items (booking_id, menu_item_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                    [bookingId, menuItemId, quantity, unitPrice, totalPrice]
                );
                
                results.push({
                    id: result.insertId,
                    menuItemId,
                    quantity,
                    unitPrice,
                    totalPrice
                });
            }

            await connection.commit();
            return {
                success: true,
                data: results,
                message: 'All booking items added successfully'
            };
        } catch (error) {
            await connection.rollback();
            console.error('Error adding multiple booking items:', error);
            return {
                success: false,
                message: 'Failed to add booking items'
            };
        } finally {
            connection.release();
        }
    }

    // Get total amount for a booking
    static async getTotalByBookingId(bookingId) {
        try {
            const [rows] = await pool.execute(
                'SELECT SUM(total_price) as total FROM booking_items WHERE booking_id = ?',
                [bookingId]
            );
            return {
                success: true,
                total: rows[0].total || 0
            };
        } catch (error) {
            console.error('Error calculating booking total:', error);
            return {
                success: false,
                total: 0
            };
        }
    }

    // Get count of items for a booking
    static async getCountByBookingId(bookingId) {
        try {
            const [rows] = await pool.execute(
                'SELECT COUNT(*) as count FROM booking_items WHERE booking_id = ?',
                [bookingId]
            );
            return {
                success: true,
                count: rows[0].count
            };
        } catch (error) {
            console.error('Error getting booking items count:', error);
            return {
                success: false,
                count: 0
            };
        }
    }
}

module.exports = BookingItem;
