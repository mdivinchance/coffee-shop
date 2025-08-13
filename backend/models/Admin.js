const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class Admin {
    constructor(username, password) {
        this.username = username;
        this.password = password;
    }

    // Authenticate admin user
    static async authenticate(username, password) {
        try {
            const [rows] = await pool.execute(
                'SELECT id, username, password_hash, is_active FROM admin_users WHERE username = ? AND is_active = TRUE',
                [username]
            );

            if (rows.length === 0) {
                return {
                    success: false,
                    message: 'Invalid username or password'
                };
            }

            const admin = rows[0];
            const isValidPassword = await bcrypt.compare(password, admin.password_hash);

            if (!isValidPassword) {
                return {
                    success: false,
                    message: 'Invalid username or password'
                };
            }

            // Update last login
            await pool.execute(
                'UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
                [admin.id]
            );

            return {
                success: true,
                admin: {
                    id: admin.id,
                    username: admin.username
                }
            };
        } catch (error) {
            console.error('Error authenticating admin:', error);
            return {
                success: false,
                message: 'Authentication failed'
            };
        }
    }

    // Get admin by ID
    static async getById(id) {
        try {
            const [rows] = await pool.execute(
                'SELECT id, username, created_at, last_login, is_active FROM admin_users WHERE id = ? AND is_active = TRUE',
                [id]
            );
            return {
                success: true,
                data: rows[0] || null
            };
        } catch (error) {
            console.error('Error fetching admin:', error);
            return {
                success: false,
                message: 'Failed to fetch admin data'
            };
        }
    }

    // Create new admin user
    static async create(username, password) {
        try {
            // Check if username already exists
            const [existing] = await pool.execute(
                'SELECT id FROM admin_users WHERE username = ?',
                [username]
            );

            if (existing.length > 0) {
                return {
                    success: false,
                    message: 'Username already exists'
                };
            }

            // Hash password and create admin
            const hashedPassword = await bcrypt.hash(password, 10);
            const [result] = await pool.execute(
                'INSERT INTO admin_users (username, password_hash) VALUES (?, ?)',
                [username, hashedPassword]
            );

            return {
                success: true,
                id: result.insertId,
                message: 'Admin user created successfully'
            };
        } catch (error) {
            console.error('Error creating admin:', error);
            return {
                success: false,
                message: 'Failed to create admin user'
            };
        }
    }

    // Change password
    static async changePassword(id, currentPassword, newPassword) {
        try {
            // Get current password hash
            const [rows] = await pool.execute(
                'SELECT password_hash FROM admin_users WHERE id = ? AND is_active = TRUE',
                [id]
            );

            if (rows.length === 0) {
                return {
                    success: false,
                    message: 'Admin not found'
                };
            }

            // Verify current password
            const isValidPassword = await bcrypt.compare(currentPassword, rows[0].password_hash);
            if (!isValidPassword) {
                return {
                    success: false,
                    message: 'Current password is incorrect'
                };
            }

            // Hash new password and update
            const hashedNewPassword = await bcrypt.hash(newPassword, 10);
            await pool.execute(
                'UPDATE admin_users SET password_hash = ? WHERE id = ?',
                [hashedNewPassword, id]
            );

            return {
                success: true,
                message: 'Password changed successfully'
            };
        } catch (error) {
            console.error('Error changing password:', error);
            return {
                success: false,
                message: 'Failed to change password'
            };
        }
    }
}

module.exports = Admin;
