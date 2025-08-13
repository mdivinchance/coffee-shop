const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const BookingItem = require('../models/BookingItem');
const MenuItem = require('../models/MenuItem');
const Notification = require('../models/Notification');
const NotificationService = require('../services/NotificationService');
const { requireAuth } = require('../middleware/auth');
const { validateBooking, handleValidationErrors, sanitizeInput } = require('../middleware/validation');
const { bookingLimiter } = require('../middleware/rateLimiter');

// Import the rate limit store for debugging
const rateLimiterModule = require('../middleware/rateLimiter');
const EmailTestService = require('../services/EmailTestService');
const EmailValidationService = require('../services/EmailValidationService');

// GET /api/booking/debug/rate-limit - Debug rate limiting (development only)
router.get('/debug/rate-limit', (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(404).json({ success: false, message: 'Not found' });
    }

    const key = req.ip || req.connection.remoteAddress;
    res.json({
        success: true,
        data: {
            clientIP: key,
            message: 'Rate limit debug info - check server logs for detailed store information'
        }
    });
});

// GET /api/booking/debug/email-status - Check email system status (development only)
router.get('/debug/email-status', (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(404).json({ success: false, message: 'Not found' });
    }

    const status = EmailTestService.getEmailSystemStatus();
    res.json({
        success: true,
        data: status
    });
});

// POST /api/booking/debug/test-email - Test email sending (development only)
router.post('/debug/test-email', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(404).json({ success: false, message: 'Not found' });
    }

    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email address is required'
            });
        }

        const testResult = await EmailTestService.testEmailSending(email);

        res.json({
            success: testResult.success,
            data: testResult,
            message: testResult.success ? 'Email test completed successfully' : 'Email test failed'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST /api/booking/debug/validate-email - Validate email address (development only)
router.post('/debug/validate-email', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(404).json({ success: false, message: 'Not found' });
    }

    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email address is required'
            });
        }

        const validationResult = await EmailValidationService.validateEmail(email);

        res.json({
            success: true,
            data: validationResult
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET /api/booking/available-slots - Get available time slots for a date
router.get('/available-slots', async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Date parameter is required'
            });
        }

        // For now, return all available time slots
        // In a real application, you would check existing bookings for this date
        const timeSlots = [
            '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
            '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
            '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
            '18:00', '18:30', '19:00', '19:30', '20:00'
        ];

        // Get existing bookings for this date
        const existingBookings = await Booking.getByDate(date);
        const bookedSlots = existingBookings.success ?
            existingBookings.data.map(booking => booking.booking_time) : [];

        // Filter out booked slots
        const availableSlots = timeSlots.filter(slot => !bookedSlots.includes(slot));

        res.json({
            success: true,
            data: availableSlots
        });
    } catch (error) {
        console.error('❌ Error fetching available time slots:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch available time slots'
        });
    }
});

// POST /api/booking - Create new booking (public)
router.post('/',
    bookingLimiter,
    sanitizeInput,
    validateBooking,
    handleValidationErrors,
    async (req, res) => {
        try {
            console.log('📅 Booking request received:', req.body);
            console.log('📅 Phone number validation test:', req.body.customerPhone);
            const { customerName, customerEmail, customerPhone, bookingDate, bookingTime, notes, items } = req.body;
            
            // Validate that items array is provided and not empty
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'At least one menu item must be selected'
                });
            }

            // Validate each item and calculate total
            let totalAmount = 0;
            const validatedItems = [];

            for (const item of items) {
                const { menuItemId, quantity } = item;
                
                if (!menuItemId || !quantity || quantity <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid item data'
                    });
                }

                // Get menu item details
                const menuItemResult = await MenuItem.getById(menuItemId);
                if (!menuItemResult.success || !menuItemResult.data) {
                    return res.status(400).json({
                        success: false,
                        message: `Menu item with ID ${menuItemId} not found`
                    });
                }

                const menuItem = menuItemResult.data;
                if (!menuItem.is_available) {
                    return res.status(400).json({
                        success: false,
                        message: `Menu item "${menuItem.name}" is not available`
                    });
                }

                const itemTotal = menuItem.price * quantity;
                totalAmount += itemTotal;

                validatedItems.push({
                    menuItemId,
                    quantity,
                    unitPrice: menuItem.price,
                    totalPrice: itemTotal
                });
            }

            // Create booking
            const booking = new Booking(customerName, customerEmail, customerPhone, bookingDate, bookingTime, notes);
            const bookingResult = await booking.save();

            if (!bookingResult.success) {
                return res.status(500).json({
                    success: false,
                    message: bookingResult.message
                });
            }

            const bookingId = bookingResult.id;

            // Add booking items
            const itemsResult = await BookingItem.addMultiple(bookingId, validatedItems);
            if (!itemsResult.success) {
                // If items failed to add, delete the booking
                await Booking.deleteById(bookingId);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to add booking items'
                });
            }

            // Update booking total amount
            await Booking.updateTotalAmount(bookingId);

            // Create notification for admin
            await Notification.createNewBookingNotification(
                bookingId,
                customerName,
                bookingDate,
                bookingTime
            );

            // Send booking confirmation notifications to customer
            try {
                console.log('📧 Sending booking confirmation notifications...');

                // Get complete booking data with items for notifications
                const bookingDetailsResult = await Booking.getById(bookingId);
                if (bookingDetailsResult.success && bookingDetailsResult.data) {
                    const bookingData = bookingDetailsResult.data;

                    // Send email and SMS notifications
                    const notificationResults = await NotificationService.sendBookingConfirmation(bookingData);

                    console.log('📧 Email notification result:', notificationResults.email);
                    console.log('📱 SMS notification result:', notificationResults.sms);

                    // Log notification attempts (don't fail booking if notifications fail)
                    if (notificationResults.email.success) {
                        console.log(`✅ Booking confirmation email sent to ${customerEmail}`);
                    } else {
                        console.log(`⚠️ Failed to send email to ${customerEmail}:`, notificationResults.email.message);
                    }

                    if (notificationResults.sms.success) {
                        console.log(`✅ Booking confirmation SMS sent to ${customerPhone}`);
                    } else {
                        console.log(`⚠️ Failed to send SMS to ${customerPhone}:`, notificationResults.sms.message);
                    }
                } else {
                    console.log('⚠️ Could not retrieve booking details for notifications');
                }
            } catch (notificationError) {
                // Don't fail the booking if notifications fail
                console.error('❌ Notification error (booking still successful):', notificationError);
            }

            res.status(201).json({
                success: true,
                message: 'Booking created successfully',
                bookingId: bookingId,
                totalAmount: totalAmount
            });

        } catch (error) {
            console.error('Create booking error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create booking'
            });
        }
    }
);

// GET /api/booking/:id - Get booking details (public - for confirmation)
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }
        
        const result = await Booking.getById(id);
        
        if (result.success && result.data) {
            res.json({
                success: true,
                data: result.data
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking'
        });
    }
});

// Admin routes (protected)

// GET /api/booking/admin/all - Get all bookings (admin only)
router.get('/admin/all', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const status = req.query.status;
        const startDate = req.query.startDate;
        const endDate = req.query.endDate;
        
        let result;
        if (status) {
            result = await Booking.getByStatus(status, limit, offset);
        } else if (startDate && endDate) {
            result = await Booking.getByDateRange(startDate, endDate, limit, offset);
        } else {
            result = await Booking.getAll(limit, offset);
        }

        const countResult = await Booking.getCount();
        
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
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings'
        });
    }
});

// PUT /api/booking/admin/:id/status - Update booking status (admin only)
router.put('/admin/:id/status', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { status } = req.body;
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        const result = await Booking.updateStatus(id, status);
        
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
        console.error('Update booking status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update booking status'
        });
    }
});

// DELETE /api/booking/admin/:id - Delete booking (admin only)
router.delete('/admin/:id', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }
        
        const result = await Booking.deleteById(id);
        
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
        console.error('Delete booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete booking'
        });
    }
});

// GET /api/booking/admin/upcoming - Get upcoming bookings (admin only)
router.get('/admin/upcoming', requireAuth, async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;
        
        const result = await Booking.getUpcoming(days);
        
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
        console.error('Get upcoming bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch upcoming bookings'
        });
    }
});

// Test endpoint for notification system (admin only)
router.post('/admin/test-notification/:id', requireAuth, async (req, res) => {
    try {
        const bookingId = parseInt(req.params.id);

        if (!bookingId || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        // Get booking details
        const bookingResult = await Booking.getById(bookingId);
        if (!bookingResult.success || !bookingResult.data) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const bookingData = bookingResult.data;

        // Send test notifications
        const notificationResults = await NotificationService.sendBookingConfirmation(bookingData);

        res.json({
            success: true,
            message: 'Test notifications sent',
            results: notificationResults
        });

    } catch (error) {
        console.error('Test notification error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send test notifications'
        });
    }
});

module.exports = router;
