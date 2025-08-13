const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const Contact = require('../models/Contact');
const { requireAuth, requireGuest, getCurrentUser } = require('../middleware/auth');
const { validateAdminLogin, validatePasswordChange, handleValidationErrors, sanitizeInput } = require('../middleware/validation');
const rateLimit = require('express-rate-limit');

// Rate limiting for login attempts
const loginRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 login attempts per windowMs
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// POST /api/admin/login - Admin login
router.post('/login',
    loginRateLimit,
    requireGuest,
    sanitizeInput,
    validateAdminLogin,
    handleValidationErrors,
    async (req, res) => {
        try {
            const { username, password } = req.body;
            
            const result = await Admin.authenticate(username, password);
            
            if (result.success) {
                // Create session
                req.session.admin = result.admin;
                
                res.json({
                    success: true,
                    message: 'Login successful',
                    admin: {
                        id: result.admin.id,
                        username: result.admin.username
                    }
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: result.message
                });
            }
        } catch (error) {
            console.error('Admin login error:', error);
            res.status(500).json({
                success: false,
                message: 'Login failed. Please try again.'
            });
        }
    }
);

// POST /api/admin/logout - Admin logout
router.post('/logout', requireAuth, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
        
        res.clearCookie('connect.sid');
        res.json({
            success: true,
            message: 'Logout successful'
        });
    });
});

// GET /api/admin/profile - Get current admin profile
router.get('/profile', requireAuth, getCurrentUser, async (req, res) => {
    try {
        const result = await Admin.getById(req.currentUser.id);
        
        if (result.success && result.data) {
            res.json({
                success: true,
                admin: result.data
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Admin profile not found'
            });
        }
    } catch (error) {
        console.error('Get admin profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile'
        });
    }
});

// GET /api/admin/messages - Get all contact messages (protected)
router.get('/messages', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        
        const result = await Contact.getAll(limit, offset);
        const countResult = await Contact.getCount();
        
        if (result.success) {
            res.json({
                success: true,
                data: result.data,
                pagination: {
                    page,
                    limit,
                    total: countResult.count,
                    totalPages: Math.ceil(countResult.count / limit)
                }
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch messages'
        });
    }
});

// DELETE /api/admin/messages/:id - Delete a contact message
router.delete('/messages/:id', requireAuth, async (req, res) => {
    try {
        const messageId = parseInt(req.params.id);
        
        if (!messageId || messageId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message ID'
            });
        }
        
        const result = await Contact.deleteById(messageId);
        
        if (result.success) {
            res.json({
                success: true,
                message: result.message
            });
        } else {
            res.status(404).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete message'
        });
    }
});

// POST /api/admin/change-password - Change admin password
router.post('/change-password',
    requireAuth,
    getCurrentUser,
    sanitizeInput,
    validatePasswordChange,
    handleValidationErrors,
    async (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;
            
            const result = await Admin.changePassword(
                req.currentUser.id,
                currentPassword,
                newPassword
            );
            
            if (result.success) {
                res.json({
                    success: true,
                    message: result.message
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: result.message
                });
            }
        } catch (error) {
            console.error('Change password error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to change password'
            });
        }
    }
);

// GET /api/admin/check - Check authentication status
router.get('/check', getCurrentUser, (req, res) => {
    if (req.currentUser) {
        res.json({
            success: true,
            authenticated: true,
            admin: req.currentUser
        });
    } else {
        res.json({
            success: true,
            authenticated: false
        });
    }
});

module.exports = router;
