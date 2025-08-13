const { body, validationResult } = require('express-validator');
const EmailValidationService = require('../services/EmailValidationService');

// Contact form validation rules
const validateContactForm = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Name must be between 2 and 255 characters')
        .matches(/^[a-zA-Z\s\-'\.]+$/)
        .withMessage('Name can only contain letters, spaces, hyphens, apostrophes, and periods'),
    
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('message')
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Message must be between 10 and 2000 characters')
];

// Admin login validation rules
const validateAdminLogin = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Username must be between 3 and 100 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

// Password change validation rules
const validatePasswordChange = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),

    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('New password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),

    body('confirmPassword')
        .custom((value, { req }) => {
            if (value !== req.body.newPassword) {
                throw new Error('Password confirmation does not match');
            }
            return true;
        })
];

// Menu item validation rules
const validateMenuItem = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Name must be between 2 and 255 characters')
        .matches(/^[a-zA-Z0-9\s\-'\.&]+$/)
        .withMessage('Name can only contain letters, numbers, spaces, hyphens, apostrophes, periods, and ampersands'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),

    body('price')
        .isFloat({ min: 0.01, max: 9999.99 })
        .withMessage('Price must be a valid amount between 0.01 and 9999.99'),

    body('category')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Category must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s\-&]+$/)
        .withMessage('Category can only contain letters, spaces, hyphens, and ampersands'),

    body('imageUrl')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Image URL must not exceed 500 characters'),

    body('isAvailable')
        .optional()
        .isBoolean()
        .withMessage('Availability must be a boolean value')
];

// Booking validation rules
const validateBooking = [
    body('customerName')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Customer name must be between 2 and 255 characters')
        .matches(/^[a-zA-Z\s\-'\.]+$/)
        .withMessage('Customer name can only contain letters, spaces, hyphens, apostrophes, and periods'),

    body('customerEmail')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .custom(async (email) => {
            // Quick validation first (format, disposable check)
            const quickCheck = EmailValidationService.quickValidate(email);
            if (!quickCheck.isValid) {
                throw new Error(quickCheck.errors.join(', '));
            }

            // Full validation if enabled
            if (process.env.ENABLE_FULL_EMAIL_VALIDATION === 'true') {
                const fullCheck = await EmailValidationService.validateEmail(email);
                if (!fullCheck.isValid) {
                    throw new Error(fullCheck.errors.join(', '));
                }
                if (fullCheck.warnings.length > 0) {
                    console.warn(`Email validation warnings for ${email}:`, fullCheck.warnings);
                }
            }

            return true;
        }),

    body('customerPhone')
        .optional()
        .trim()
        .matches(/^[\+]?[1-9][\d\s\-\(\)]{7,20}$/)
        .withMessage('Please provide a valid phone number (7-20 digits, may include spaces, hyphens, or parentheses)'),

    body('bookingDate')
        .isISO8601()
        .withMessage('Please provide a valid booking date')
        .custom((value) => {
            const bookingDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (bookingDate < today) {
                throw new Error('Booking date cannot be in the past');
            }
            return true;
        }),

    body('bookingTime')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Please provide a valid time in HH:MM format'),

    body('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes must not exceed 500 characters'),

    body('items')
        .isArray({ min: 1 })
        .withMessage('At least one menu item must be selected'),

    body('items.*.menuItemId')
        .isInt({ min: 1 })
        .withMessage('Valid menu item ID is required'),

    body('items.*.quantity')
        .isInt({ min: 1, max: 100 })
        .withMessage('Quantity must be between 1 and 100')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        console.log(`❌ Validation failed for ${req.method} ${req.path}`);
        console.log(`❌ Request body:`, req.body);
        console.log(`❌ Validation errors:`, errors.array());
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

// Enhanced sanitize input data
const sanitizeInput = (req, res, next) => {
    // Remove any potential XSS attempts and malicious content
    if (req.body) {
        for (let key in req.body) {
            if (typeof req.body[key] === 'string') {
                req.body[key] = req.body[key]
                    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                    .replace(/<[^>]*>/g, '')
                    .replace(/javascript:/gi, '')
                    .replace(/on\w+=/gi, '')
                    .replace(/vbscript:/gi, '')
                    .replace(/data:/gi, '')
                    .trim()
                    .substring(0, 10000); // Limit length to prevent DoS
            }
        }
    }

    // Sanitize query parameters
    if (req.query) {
        for (let key in req.query) {
            if (typeof req.query[key] === 'string') {
                req.query[key] = req.query[key]
                    .replace(/<[^>]*>/g, '')
                    .replace(/javascript:/gi, '')
                    .trim()
                    .substring(0, 1000);
            }
        }
    }

    next();
};

module.exports = {
    validateContactForm,
    validateAdminLogin,
    validatePasswordChange,
    validateMenuItem,
    validateBooking,
    handleValidationErrors,
    sanitizeInput
};
