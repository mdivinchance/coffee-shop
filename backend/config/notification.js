// Notification configuration
module.exports = {
    email: {
        // For testing, you can use a service like Ethereal Email or Gmail
        // Gmail setup:
        // 1. Enable 2-factor authentication
        // 2. Generate an app password
        // 3. Use your Gmail address and app password
        
        service: 'gmail', // or 'ethereal' for testing
        auth: {
            user: process.env.EMAIL_USER || 'test@example.com',
            pass: process.env.EMAIL_PASS || 'test-password'
        },
        from: {
            name: process.env.SHOP_NAME || 'Novaterra Coffee',
            address: process.env.EMAIL_USER || 'noreply@novaterracoffee.com'
        }
    },
    
    sms: {
        // Twilio configuration
        accountSid: process.env.TWILIO_ACCOUNT_SID,
        authToken: process.env.TWILIO_AUTH_TOKEN,
        fromNumber: process.env.TWILIO_PHONE_NUMBER || '+1234567890'
    },
    
    shop: {
        name: process.env.SHOP_NAME || 'Novaterra Coffee',
        address: process.env.SHOP_ADDRESS || '123 Coffee Street, Brew City',
        phone: process.env.SHOP_PHONE || '(555) 123-BREW',
        email: process.env.SHOP_EMAIL || 'info@novaterracoffee.com',
        website: process.env.SHOP_WEBSITE || 'www.novaterracoffee.com'
    },
    
    // For testing without real email/SMS services
    testMode: process.env.NODE_ENV === 'test' || process.env.NOTIFICATION_TEST_MODE === 'true'
};
