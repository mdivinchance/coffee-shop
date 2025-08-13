const { pool } = require('../config/database');

class Notification {
    constructor(type, title, message, bookingId = null) {
        this.type = type;
        this.title = title;
        this.message = message;
        this.bookingId = bookingId;
    }

    // Save notification to database
    async save() {
        try {
            const [result] = await pool.execute(
                'INSERT INTO notifications (type, title, message, booking_id) VALUES (?, ?, ?, ?)',
                [this.type, this.title, this.message, this.bookingId]
            );
            return {
                success: true,
                id: result.insertId,
                message: 'Notification created successfully'
            };
        } catch (error) {
            console.error('Error saving notification:', error);
            return {
                success: false,
                message: 'Failed to create notification'
            };
        }
    }

    // Get all notifications
    static async getAll(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT n.*, b.customer_name, b.booking_date, b.booking_time
                 FROM notifications n 
                 LEFT JOIN bookings b ON n.booking_id = b.id 
                 ORDER BY n.created_at DESC 
                 LIMIT ? OFFSET ?`,
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return {
                success: false,
                message: 'Failed to fetch notifications'
            };
        }
    }

    // Get unread notifications
    static async getUnread(limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT n.*, b.customer_name, b.booking_date, b.booking_time
                 FROM notifications n 
                 LEFT JOIN bookings b ON n.booking_id = b.id 
                 WHERE n.is_read = FALSE
                 ORDER BY n.created_at DESC 
                 LIMIT ? OFFSET ?`,
                [limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching unread notifications:', error);
            return {
                success: false,
                message: 'Failed to fetch unread notifications'
            };
        }
    }

    // Get notification by ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                `SELECT n.*, b.customer_name, b.booking_date, b.booking_time
                 FROM notifications n 
                 LEFT JOIN bookings b ON n.booking_id = b.id 
                 WHERE n.id = ?`,
                [id]
            );
            return {
                success: true,
                data: rows[0] || null
            };
        } catch (error) {
            console.error('Error fetching notification:', error);
            return {
                success: false,
                message: 'Failed to fetch notification'
            };
        }
    }

    // Mark notification as read
    static async markAsRead(id) {
        try {
            const [result] = await pool.execute(
                'UPDATE notifications SET is_read = TRUE WHERE id = ?',
                [id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Notification not found'
                };
            }
            
            return {
                success: true,
                message: 'Notification marked as read'
            };
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return {
                success: false,
                message: 'Failed to mark notification as read'
            };
        }
    }

    // Mark all notifications as read
    static async markAllAsRead() {
        try {
            const [result] = await pool.execute(
                'UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE'
            );
            
            return {
                success: true,
                message: `${result.affectedRows} notifications marked as read`
            };
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return {
                success: false,
                message: 'Failed to mark notifications as read'
            };
        }
    }

    // Delete notification
    static async deleteById(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM notifications WHERE id = ?',
                [id]
            );
            
            if (result.affectedRows === 0) {
                return {
                    success: false,
                    message: 'Notification not found'
                };
            }
            
            return {
                success: true,
                message: 'Notification deleted successfully'
            };
        } catch (error) {
            console.error('Error deleting notification:', error);
            return {
                success: false,
                message: 'Failed to delete notification'
            };
        }
    }

    // Get notifications by type
    static async getByType(type, limit = 50, offset = 0) {
        try {
            const [rows] = await pool.execute(
                `SELECT n.*, b.customer_name, b.booking_date, b.booking_time
                 FROM notifications n 
                 LEFT JOIN bookings b ON n.booking_id = b.id 
                 WHERE n.type = ?
                 ORDER BY n.created_at DESC 
                 LIMIT ? OFFSET ?`,
                [type, limit, offset]
            );
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            console.error('Error fetching notifications by type:', error);
            return {
                success: false,
                message: 'Failed to fetch notifications by type'
            };
        }
    }

    // Get count of unread notifications
    static async getUnreadCount() {
        try {
            const [rows] = await pool.execute(
                'SELECT COUNT(*) as count FROM notifications WHERE is_read = FALSE'
            );
            return {
                success: true,
                count: rows[0].count
            };
        } catch (error) {
            console.error('Error getting unread notifications count:', error);
            return {
                success: false,
                count: 0
            };
        }
    }

    // Create booking reminder notifications
    static async createBookingReminders() {
        try {
            // Get bookings for tomorrow that don't have reminders yet
            const [upcomingBookings] = await pool.execute(
                `SELECT b.* FROM bookings b
                 WHERE b.booking_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
                 AND b.status IN ('pending', 'confirmed')
                 AND NOT EXISTS (
                     SELECT 1 FROM notifications n 
                     WHERE n.booking_id = b.id 
                     AND n.type = 'booking_reminder'
                     AND DATE(n.created_at) = CURDATE()
                 )`
            );

            let createdCount = 0;
            for (const booking of upcomingBookings) {
                const notification = new Notification(
                    'booking_reminder',
                    'Booking Reminder',
                    `Reminder: ${booking.customer_name} has a booking tomorrow at ${booking.booking_time}`,
                    booking.id
                );
                
                const result = await notification.save();
                if (result.success) {
                    createdCount++;
                }
            }

            return {
                success: true,
                message: `${createdCount} booking reminders created`,
                count: createdCount
            };
        } catch (error) {
            console.error('Error creating booking reminders:', error);
            return {
                success: false,
                message: 'Failed to create booking reminders'
            };
        }
    }

    // Create new booking notification
    static async createNewBookingNotification(bookingId, customerName, bookingDate, bookingTime) {
        try {
            const notification = new Notification(
                'new_booking',
                'New Booking Received',
                `New booking from ${customerName} for ${bookingDate} at ${bookingTime}`,
                bookingId
            );
            
            return await notification.save();
        } catch (error) {
            console.error('Error creating new booking notification:', error);
            return {
                success: false,
                message: 'Failed to create new booking notification'
            };
        }
    }

    // Clean old notifications (older than 30 days)
    static async cleanOldNotifications(days = 30) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM notifications WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)',
                [days]
            );
            
            return {
                success: true,
                message: `${result.affectedRows} old notifications cleaned`,
                count: result.affectedRows
            };
        } catch (error) {
            console.error('Error cleaning old notifications:', error);
            return {
                success: false,
                message: 'Failed to clean old notifications'
            };
        }
    }
}

module.exports = Notification;
