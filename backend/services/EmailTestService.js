/**
 * @fileoverview Email testing service to verify email sending functionality
 * @module EmailTestService
 */

const NotificationService = require('./NotificationService');
const EmailValidationService = require('./EmailValidationService');

class EmailTestService {
    constructor() {
        this.testResults = {
            lastTest: null,
            history: []
        };
    }

    /**
     * Test email sending functionality
     * @param {string} testEmail - Email to send test to
     * @returns {Promise<Object>} Test results
     */
    async testEmailSending(testEmail = null) {
        const testResult = {
            timestamp: new Date().toISOString(),
            success: false,
            tests: {
                configuration: false,
                validation: false,
                sending: false
            },
            details: {},
            errors: [],
            warnings: []
        };

        try {
            // 1. Test email configuration
            console.log('🧪 Testing email configuration...');
            testResult.tests.configuration = this.testEmailConfiguration();
            testResult.details.configuration = {
                hasEmailUser: !!process.env.EMAIL_USER,
                hasEmailPass: !!process.env.EMAIL_PASS,
                testMode: NotificationService.testMode
            };

            if (!testResult.tests.configuration) {
                testResult.errors.push('Email configuration incomplete');
            }

            // 2. Test email validation service
            if (testEmail) {
                console.log(`🧪 Testing email validation for: ${testEmail}`);
                const validationResult = await EmailValidationService.validateEmail(testEmail);
                testResult.tests.validation = validationResult.isValid;
                testResult.details.validation = validationResult;

                if (!validationResult.isValid) {
                    testResult.errors.push(`Email validation failed: ${validationResult.errors.join(', ')}`);
                }
                if (validationResult.warnings.length > 0) {
                    testResult.warnings.push(...validationResult.warnings);
                }
            } else {
                testResult.tests.validation = true; // Skip if no email provided
            }

            // 3. Test email sending
            if (testEmail && testResult.tests.configuration) {
                console.log(`🧪 Testing email sending to: ${testEmail}`);
                const mockBookingData = this.createMockBookingData(testEmail);
                const sendResult = await NotificationService.sendBookingConfirmationEmail(mockBookingData);
                
                testResult.tests.sending = sendResult.success;
                testResult.details.sending = sendResult;

                if (!sendResult.success) {
                    testResult.errors.push(`Email sending failed: ${sendResult.message}`);
                }
            } else {
                testResult.warnings.push('Email sending test skipped (no email provided or configuration incomplete)');
            }

            // Overall success
            testResult.success = testResult.tests.configuration && 
                               testResult.tests.validation && 
                               (testResult.tests.sending || !testEmail);

            // Store test result
            this.testResults.lastTest = testResult;
            this.testResults.history.push(testResult);

            // Keep only last 10 test results
            if (this.testResults.history.length > 10) {
                this.testResults.history = this.testResults.history.slice(-10);
            }

            console.log('🧪 Email test completed:', testResult.success ? '✅ PASSED' : '❌ FAILED');
            return testResult;

        } catch (error) {
            testResult.errors.push(`Test error: ${error.message}`);
            console.error('🧪 Email test error:', error);
            return testResult;
        }
    }

    /**
     * Test email configuration
     * @returns {boolean} Configuration is valid
     */
    testEmailConfiguration() {
        const hasEmailUser = !!process.env.EMAIL_USER && process.env.EMAIL_USER !== 'test@example.com';
        const hasEmailPass = !!process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'test-password';
        
        return hasEmailUser && hasEmailPass;
    }

    /**
     * Create mock booking data for testing
     * @param {string} email - Test email
     * @returns {Object} Mock booking data
     */
    createMockBookingData(email) {
        return {
            id: 'TEST-' + Date.now(),
            customer_name: 'Test Customer',
            customer_email: email,
            customer_phone: '+1234567890',
            booking_date: new Date().toISOString().split('T')[0],
            booking_time: '14:30',
            special_requests: 'This is a test booking for email functionality',
            status: 'confirmed',
            total_amount: 25.50,
            created_at: new Date().toISOString(),
            items: [
                {
                    name: 'Test Coffee',
                    quantity: 2,
                    unit_price: 8.50,
                    total_price: 17.00
                },
                {
                    name: 'Test Pastry',
                    quantity: 1,
                    unit_price: 8.50,
                    total_price: 8.50
                }
            ]
        };
    }

    /**
     * Get test results
     * @returns {Object} Test results
     */
    getTestResults() {
        return this.testResults;
    }

    /**
     * Get email system status
     * @returns {Object} System status
     */
    getEmailSystemStatus() {
        return {
            configured: this.testEmailConfiguration(),
            testMode: NotificationService.testMode,
            lastTest: this.testResults.lastTest,
            environment: {
                hasEmailUser: !!process.env.EMAIL_USER,
                hasEmailPass: !!process.env.EMAIL_PASS,
                emailUser: process.env.EMAIL_USER ? 
                    process.env.EMAIL_USER.replace(/(.{2}).*(@.*)/, '$1***$2') : 
                    'Not configured'
            }
        };
    }

    /**
     * Send test email with custom content
     * @param {string} toEmail - Recipient email
     * @param {string} subject - Email subject
     * @param {string} content - Email content
     * @returns {Promise<Object>} Send result
     */
    async sendCustomTestEmail(toEmail, subject = 'Test Email', content = 'This is a test email.') {
        try {
            // Validate email first
            const validation = await EmailValidationService.validateEmail(toEmail);
            if (!validation.isValid) {
                return {
                    success: false,
                    message: `Invalid email: ${validation.errors.join(', ')}`
                };
            }

            // Create mock transporter if needed
            if (NotificationService.testMode) {
                console.log('📧 TEST MODE - Custom test email would be sent:');
                console.log(`To: ${toEmail}`);
                console.log(`Subject: ${subject}`);
                console.log(`Content: ${content}`);
                return {
                    success: true,
                    messageId: 'test-mode-' + Date.now(),
                    message: 'Test email logged in test mode'
                };
            }

            // Send actual email
            if (!NotificationService.emailTransporter) {
                return {
                    success: false,
                    message: 'Email service not configured'
                };
            }

            const mailOptions = {
                from: {
                    name: process.env.SHOP_NAME || 'Novaterra Coffee',
                    address: process.env.EMAIL_USER
                },
                to: toEmail,
                subject: subject,
                text: content,
                html: `<p>${content.replace(/\n/g, '<br>')}</p>`
            };

            const result = await NotificationService.emailTransporter.sendMail(mailOptions);
            return {
                success: true,
                messageId: result.messageId,
                message: 'Test email sent successfully'
            };

        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
}

module.exports = new EmailTestService();
