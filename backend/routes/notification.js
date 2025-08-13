const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/auth');

// GET /api/notification/admin/all - Get all notifications (admin only)
router.get('/admin/all', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const type = req.query.type;
        
        let result;
        if (type) {
            result = await Notification.getByType(type, limit, offset);
        } else {
            result = await Notification.getAll(limit, offset);
        }
        
        if (result.success) {
            res.json({
                success: true,
                data: result.data
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications'
        });
    }
});

// GET /api/notification/admin/unread - Get unread notifications (admin only)
router.get('/admin/unread', requireAuth, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;
        
        const result = await Notification.getUnread(limit, offset);
        const countResult = await Notification.getUnreadCount();
        
        if (result.success) {
            res.json({
                success: true,
                data: result.data,
                unreadCount: countResult.count
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get unread notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch unread notifications'
        });
    }
});

// PUT /api/notification/admin/:id/read - Mark notification as read (admin only)
router.put('/admin/:id/read', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification ID'
            });
        }
        
        const result = await Notification.markAsRead(id);
        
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
        console.error('Mark notification as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notification as read'
        });
    }
});

// PUT /api/notification/admin/mark-all-read - Mark all notifications as read (admin only)
router.put('/admin/mark-all-read', requireAuth, async (req, res) => {
    try {
        const result = await Notification.markAllAsRead();
        
        if (result.success) {
            res.json({
                success: true,
                message: result.message
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Mark all notifications as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark all notifications as read'
        });
    }
});

// DELETE /api/notification/admin/:id - Delete notification (admin only)
router.delete('/admin/:id', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification ID'
            });
        }
        
        const result = await Notification.deleteById(id);
        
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
        console.error('Delete notification error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete notification'
        });
    }
});

// POST /api/notification/admin/create-reminders - Create booking reminders (admin only)
router.post('/admin/create-reminders', requireAuth, async (req, res) => {
    try {
        const result = await Notification.createBookingReminders();
        
        if (result.success) {
            res.json({
                success: true,
                message: result.message,
                count: result.count
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Create booking reminders error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create booking reminders'
        });
    }
});

// POST /api/notification/admin/clean-old - Clean old notifications (admin only)
router.post('/admin/clean-old', requireAuth, async (req, res) => {
    try {
        const days = parseInt(req.body.days) || 30;
        const result = await Notification.cleanOldNotifications(days);
        
        if (result.success) {
            res.json({
                success: true,
                message: result.message,
                count: result.count
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Clean old notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clean old notifications'
        });
    }
});

module.exports = router;
