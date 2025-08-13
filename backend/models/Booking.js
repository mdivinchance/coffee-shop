const { pool } = require('../config/database');

class Booking {
    constructor(customerName, customerEmail, customerPhone, bookingDate, bookingTime, notes = null) {
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.customerPhone = customerPhone;
        this.bookingDate = bookingDate;
        this.bookingTime = bookingTime;
        this.notes = notes;
    }

    // Save booking to database
    async save() {
        try {
            const [result] = await pool.execute(
                'INSERT INTO bookings (customer_name, customer_email, customer_phone, booking_date, booking_time, special_requests) VALUES (?, ?, ?, ?, ?, ?)',
                [this.customerName, this.customerEmail, this.customerPhone, this.bookingDate, this.bookingTime, this.notes]
            );
            return {
                success: true,
                id: result.insertId,
                message: 'Booking created successfully'
            };
        } catch (error) {
            console.error('Error saving booking:', error);
            return {
                success: false,
                message: 'Failed to create booking'
            };
        }
    }

    // Get bookings by date
    static async getByDate(date) {
        try {
            const [rows] = await pool.execute(
                'SELECT * FROM bookings WHERE booking_date = ? ORDER BY booking_time',
                [date]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error getting bookings by date:', error);
            return {
                success: false,
                message: 'Failed to get bookings',
                data: []
            };
        }
    }

    // Get all bookings
    static async getAll(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT b.*,
                        COUNT(bi.id) as item_count,
                        SUM(bi.total_price) as calculated_total
                 FROM bookings b
                 LEFT JOIN booking_items bi ON b.id = bi.booking_id
                 GROUP BY b.id
                 ORDER BY b.booking_date DESC, b.booking_time DESC
                 LIMIT ? OFFSET ?`,
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching bookings:', error);
            return {
                success: false,
                message: 'Failed to fetch bookings'
            };
        }
    }

    // Get booking by ID with items
    static async getById(id) {
        try {
            // Get booking details
            const [bookingRows] = await pool.execute(
                'SELECT * FROM bookings WHERE id = ?',
                [id]
            );

            if (bookingRows.length === 0) {
                return {
                    success: false,
                    message: 'Booking not found'
                };
            }

            // Get booking items
            const [itemRows] = await pool.execute(
                `SELECT bi.*, mi.name as item_name, mi.description as item_description
                 FROM booking_items bi 
                 JOIN menu_items mi ON bi.menu_item_id = mi.id 
                 WHERE bi.booking_id = ?`,
                [id]
            );

            return {
                success: true,
                data: {
                    ...bookingRows[0],
                    items: itemRows
                }
            };
        } catch (error) {
            console.error('Error fetching booking:', error);
            return {
                success: false,
                message: 'Failed to fetch booking'
            };
        }
    }

    // Update booking status
    static async updateStatus(id, status) {
        try {
            const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
            if (!validStatuses.includes(status)) {
                return {
                    success: false,
                    message: 'Invalid status'
                };
            }

            const [result] = await pool.execute(
                'UPDATE bookings SET status = ? WHERE id = ?',
                [status, id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Booking not found'
                };
            }
            
            return {
                success: true,
                message: 'Booking status updated successfully'
            };
        } catch (error) {
            console.error('Error updating booking status:', error);
            return {
                success: false,
                message: 'Failed to update booking status'
            };
        }
    }

    // Update booking total amount
    static async updateTotalAmount(id) {
        try {
            const [result] = await pool.execute(
                `UPDATE bookings b 
                 SET total_amount = (
                     SELECT COALESCE(SUM(bi.total_price), 0) 
                     FROM booking_items bi 
                     WHERE bi.booking_id = b.id
                 ) 
                 WHERE b.id = ?`,
                [id]
            );
            
            return {
                success: true,
                message: 'Booking total updated successfully'
            };
        } catch (error) {
            console.error('Error updating booking total:', error);
            return {
                success: false,
                message: 'Failed to update booking total'
            };
        }
    }

    // Delete booking
    static async deleteById(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM bookings WHERE id = ?',
                [id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Booking not found'
                };
            }
            
            return {
                success: true,
                message: 'Booking deleted successfully'
            };
        } catch (error) {
            console.error('Error deleting booking:', error);
            return {
                success: false,
                message: 'Failed to delete booking'
            };
        }
    }

    // Get bookings by date range
    static async getByDateRange(startDate, endDate, limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT b.*, 
                        COUNT(bi.id) as item_count,
                        SUM(bi.total_price) as calculated_total
                 FROM bookings b 
                 LEFT JOIN booking_items bi ON b.id = bi.booking_id 
                 WHERE b.booking_date BETWEEN ? AND ?
                 GROUP BY b.id 
                 ORDER BY b.booking_date, b.booking_time 
                 LIMIT ? OFFSET ?`,
                [startDate, endDate, limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching bookings by date range:', error);
            return {
                success: false,
                message: 'Failed to fetch bookings by date range'
            };
        }
    }

    // Get bookings by status
    static async getByStatus(status, limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT b.*, 
                        COUNT(bi.id) as item_count,
                        SUM(bi.total_price) as calculated_total
                 FROM bookings b 
                 LEFT JOIN booking_items bi ON b.id = bi.booking_id 
                 WHERE b.status = ?
                 GROUP BY b.id 
                 ORDER BY b.booking_date DESC, b.booking_time DESC 
                 LIMIT ? OFFSET ?`,
                [status, limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching bookings by status:', error);
            return {
                success: false,
                message: 'Failed to fetch bookings by status'
            };
        }
    }

    // Get count of bookings
    static async getCount() {
        try {
            const [rows] = await pool.execute('SELECT COUNT(*) as count FROM bookings');
            return {
                success: true,
                count: rows[0].count
            };
        } catch (error) {
            console.error('Error getting bookings count:', error);
            return {
                success: false,
                count: 0
            };
        }
    }

    // Get upcoming bookings (for notifications)
    static async getUpcoming(days = 1) {
        try {
            const [rows] = await pool.execute(
                `SELECT * FROM bookings 
                 WHERE booking_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ? DAY)
                 AND status IN ('pending', 'confirmed')
                 ORDER BY booking_date, booking_time`,
                [days]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching upcoming bookings:', error);
            return {
                success: false,
                message: 'Failed to fetch upcoming bookings'
            };
        }
    }
}

module.exports = Booking;
