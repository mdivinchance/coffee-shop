
/**
 * @fileoverview Notification service for email and SMS
 * @module NotificationService
 */

const nodemailer = require('nodemailer');
const twilio = require('twilio');
const config = require('../config/notification');

class NotificationService {
    constructor() {
        this.emailTransporter = null;
        this.twilioClient = null;
        this.testMode = config.testMode || !process.env.EMAIL_USER;
        this.initializeServices();
    }

    initializeServices() {
        // Initialize email service (using Gmail SMTP as example)
        // In production, use environment variables for credentials
        try {
            this.emailTransporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER || 'your-email@gmail.com',
                    pass: process.env.EMAIL_PASS || 'your-app-password'
                }
            });
            console.log('📧 Email service initialized');
        } catch (error) {
            console.error('❌ Failed to initialize email service:', error.message);
        }

        // Initialize SMS service (Twilio)
        try {
            if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
                this.twilioClient = twilio(
                    process.env.TWILIO_ACCOUNT_SID,
                    process.env.TWILIO_AUTH_TOKEN
                );
                console.log('📱 SMS service initialized');
            } else {
                console.log('⚠️ SMS service not configured (missing Twilio credentials)');
            }
        } catch (error) {
            console.error('❌ Failed to initialize SMS service:', error.message);
        }
    }

    // Send booking confirmation email
    async sendBookingConfirmationEmail(bookingData) {
        // Test mode - just log the email content
        if (this.testMode) {
            console.log('📧 TEST MODE - Email notification would be sent:');
            console.log(`To: ${bookingData.customer_email}`);
            console.log(`Subject: Booking Confirmation #${bookingData.id} - ${config.shop.name}`);
            console.log('Content:', this.generateBookingConfirmationText(bookingData));
            console.log('---');

            return {
                success: true,
                messageId: 'test-mode-' + Date.now(),
                message: 'Email logged in test mode'
            };
        }

        if (!this.emailTransporter) {
            console.log('⚠️ Email service not available, skipping email notification');
            return { success: false, message: 'Email service not configured' };
        }

        try {
            const emailHtml = this.generateBookingConfirmationEmail(bookingData);
            const emailText = this.generateBookingConfirmationText(bookingData);

            const mailOptions = {
                from: {
                    name: config.shop.name,
                    address: config.email.from.address
                },
                to: bookingData.customer_email,
                subject: `Booking Confirmation #${bookingData.id} - ${config.shop.name}`,
                html: emailHtml,
                text: emailText
            };

            const result = await this.emailTransporter.sendMail(mailOptions);
            console.log(`✅ Booking confirmation email sent to ${bookingData.customer_email}`);

            return {
                success: true,
                messageId: result.messageId,
                message: 'Email sent successfully'
            };
        } catch (error) {
            console.error('❌ Failed to send booking confirmation email:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Send booking confirmation SMS
    async sendBookingConfirmationSMS(bookingData) {
        // Test mode - just log the SMS content
        if (this.testMode) {
            console.log('📱 TEST MODE - SMS notification would be sent:');
            console.log(`To: ${bookingData.customer_phone}`);
            console.log('Message:', this.generateBookingConfirmationSMS(bookingData));
            console.log('---');

            return {
                success: true,
                messageSid: 'test-mode-' + Date.now(),
                message: 'SMS logged in test mode'
            };
        }

        if (!this.twilioClient) {
            console.log('⚠️ SMS service not available, skipping SMS notification');
            return { success: false, message: 'SMS service not configured' };
        }

        try {
            const smsMessage = this.generateBookingConfirmationSMS(bookingData);

            const message = await this.twilioClient.messages.create({
                body: smsMessage,
                from: config.sms.fromNumber,
                to: bookingData.customer_phone
            });

            console.log(`✅ Booking confirmation SMS sent to ${bookingData.customer_phone}`);

            return {
                success: true,
                messageSid: message.sid,
                message: 'SMS sent successfully'
            };
        } catch (error) {
            console.error('❌ Failed to send booking confirmation SMS:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Generate HTML email template
    generateBookingConfirmationEmail(bookingData) {
        const itemsHtml = bookingData.items.map(item => `
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px; text-align: left;">
                    <strong>${item.item_name}</strong>
                    ${item.item_description ? `<br><small style="color: #666;">${item.item_description}</small>` : ''}
                </td>
                <td style="padding: 12px; text-align: center;">${item.quantity}</td>
                <td style="padding: 12px; text-align: right;">$${parseFloat(item.unit_price).toFixed(2)}</td>
                <td style="padding: 12px; text-align: right;"><strong>$${parseFloat(item.total_price).toFixed(2)}</strong></td>
            </tr>
        `).join('');

        const totalAmount = bookingData.items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Booking Confirmation - Novaterra Coffee</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #8B4513, #D2691E); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-size: 28px;">☕ Novaterra Coffee</h1>
                <p style="margin: 10px 0 0 0; font-size: 18px;">Booking Confirmation</p>
            </div>
            
            <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
                <h2 style="color: #8B4513; margin-top: 0;">Thank you for your booking, ${bookingData.customer_name}!</h2>
                
                <p>We're excited to serve you at Novaterra Coffee. Your booking has been confirmed with the following details:</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #8B4513; margin-top: 0;">Booking Information</h3>
                    <p><strong>Confirmation Number:</strong> #${bookingData.id}</p>
                    <p><strong>Date:</strong> ${new Date(bookingData.booking_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <p><strong>Time:</strong> ${bookingData.booking_time}</p>
                    ${bookingData.notes ? `<p><strong>Special Notes:</strong> ${bookingData.notes}</p>` : ''}
                </div>

                <h3 style="color: #8B4513;">Your Order</h3>
                <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                    <thead>
                        <tr style="background: #8B4513; color: white;">
                            <th style="padding: 12px; text-align: left;">Item</th>
                            <th style="padding: 12px; text-align: center;">Qty</th>
                            <th style="padding: 12px; text-align: right;">Price</th>
                            <th style="padding: 12px; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                        <tr style="background: #f8f9fa; font-weight: bold;">
                            <td colspan="3" style="padding: 15px; text-align: right;">Total Amount:</td>
                            <td style="padding: 15px; text-align: right; color: #8B4513; font-size: 18px;">$${totalAmount.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>

                <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #28a745; margin-top: 0;">What's Next?</h3>
                    <ul style="margin: 0; padding-left: 20px;">
                        <li>Please arrive 5-10 minutes before your scheduled time</li>
                        <li>Bring this confirmation email or your booking ID</li>
                        <li>If you need to make changes, contact us at least 2 hours in advance</li>
                    </ul>
                </div>

                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #8B4513; margin-top: 0;">Contact Information</h3>
                    <p><strong>${process.env.SHOP_NAME || 'Novaterra Coffee'}</strong><br>
                    📍 ${process.env.SHOP_ADDRESS || '123 Coffee Street, Brew City'}<br>
                    📞 Phone: ${process.env.SHOP_PHONE || '(555) 123-BREW'}<br>
                    📧 Email: ${process.env.SHOP_EMAIL || 'info@novaterracoffee.com'}<br>
                    🌐 Website: ${process.env.SHOP_WEBSITE || 'www.novaterracoffee.com'}</p>
                </div>

                <p style="text-align: center; margin-top: 30px; color: #666;">
                    Thank you for choosing Novaterra Coffee!<br>
                    We look forward to serving you the perfect cup.
                </p>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This is an automated message. Please do not reply to this email.</p>
                <p>&copy; 2024 Novaterra Coffee. All rights reserved.</p>
            </div>
        </body>
        </html>
        `;
    }

    // Generate plain text email
    generateBookingConfirmationText(bookingData) {
        const itemsList = bookingData.items.map(item => 
            `- ${item.item_name} x${item.quantity} - $${parseFloat(item.total_price).toFixed(2)}`
        ).join('\n');

        const totalAmount = bookingData.items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);

        return `
NOVATERRA COFFEE - BOOKING CONFIRMATION

Dear ${bookingData.customer_name},

Thank you for your booking! Your reservation has been confirmed.

BOOKING DETAILS:
Confirmation Number: #${bookingData.id}
Date: ${new Date(bookingData.booking_date).toLocaleDateString()}
Time: ${bookingData.booking_time}
${bookingData.notes ? `Special Notes: ${bookingData.notes}` : ''}

YOUR ORDER:
${itemsList}

Total Amount: $${totalAmount.toFixed(2)}

WHAT'S NEXT:
- Please arrive 5-10 minutes before your scheduled time
- Bring this confirmation or your booking ID
- Contact us at least 2 hours in advance for changes

CONTACT INFORMATION:
${process.env.SHOP_NAME || 'Novaterra Coffee'}
${process.env.SHOP_ADDRESS || '123 Coffee Street, Brew City'}
Phone: ${process.env.SHOP_PHONE || '(555) 123-BREW'}
Email: ${process.env.SHOP_EMAIL || 'info@novaterracoffee.com'}

Thank you for choosing ${process.env.SHOP_NAME || 'Novaterra Coffee'}!

---
This is an automated message. Please do not reply.
        `.trim();
    }

    // Generate SMS message
    generateBookingConfirmationSMS(bookingData) {
        const totalAmount = bookingData.items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
        
        return `☕ ${process.env.SHOP_NAME || 'Novaterra Coffee'} - Booking Confirmed!

Hi ${bookingData.customer_name}! Your booking #${bookingData.id} is confirmed.

📅 ${new Date(bookingData.booking_date).toLocaleDateString()}
🕐 ${bookingData.booking_time}
💰 Total: $${totalAmount.toFixed(2)}

Please arrive 5-10 min early. Questions? Call ${process.env.SHOP_PHONE || '(555) 123-BREW'}

Thank you for choosing ${process.env.SHOP_NAME || 'Novaterra Coffee'}!`;
    }

    // Send both email and SMS notifications
    async sendBookingConfirmation(bookingData) {
        const results = {
            email: { success: false, message: 'Not attempted' },
            sms: { success: false, message: 'Not attempted' }
        };

        // Send email notification
        if (bookingData.customer_email) {
            results.email = await this.sendBookingConfirmationEmail(bookingData);
        }

        // Send SMS notification (if phone number provided)
        if (bookingData.customer_phone) {
            results.sms = await this.sendBookingConfirmationSMS(bookingData);
        }

        return results;
    }
}

module.exports = new NotificationService();
