const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const { validateContactForm, handleValidationErrors, sanitizeInput } = require('../middleware/validation');
const rateLimit = require('express-rate-limit');

// Rate limiting for contact form submissions
const contactRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 3, // Limit each IP to 3 requests per windowMs
    message: {
        success: false,
        message: 'Too many contact form submissions. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// POST /api/contact - Submit contact form
router.post('/', 
    contactRateLimit,
    sanitizeInput,
    validateContactForm,
    handleValidationErrors,
    async (req, res) => {
        try {
            console.log('Contact form submission received:', req.body);
            const { name, email, message } = req.body;

            // Create new contact instance
            const contact = new Contact(name, email, message);

            // Save to database
            console.log('Attempting to save contact message...');
            const result = await contact.save();
            console.log('Save result:', result);
            
            if (result.success) {
                res.status(201).json({
                    success: true,
                    message: 'Thank you for your message! We will get back to you soon.',
                    id: result.id
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'Failed to submit your message. Please try again.'
                });
            }
        } catch (error) {
            console.error('Contact form submission error:', error);

            // Check if it's a database connection error
            if (error.code === 'ECONNREFUSED' || error.code === 'ER_ACCESS_DENIED_ERROR') {
                res.status(503).json({
                    success: false,
                    message: 'Database service is currently unavailable. Please try again later.'
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: 'An error occurred while processing your request.'
                });
            }
        }
    }
);

// GET /api/contact/test - Test endpoint
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Contact API is working!',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
