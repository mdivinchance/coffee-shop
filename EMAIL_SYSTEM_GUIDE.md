# Email System Guide

## Overview

The coffee website now includes a comprehensive email system with advanced validation and testing capabilities. This system ensures that:

1. **Email addresses are real and active** before accepting bookings
2. **Booking confirmation emails** are sent to customers
3. **Email functionality can be tested** during development
4. **Disposable emails are blocked** to prevent spam

## Features

### ✅ Email Validation
- **Format validation**: Checks proper email format
- **Domain validation**: Verifies domain exists and can receive emails
- **MX record validation**: Confirms domain has mail servers
- **Disposable email detection**: Blocks temporary/throwaway emails
- **SMTP validation**: Optional real-time email existence check

### ✅ Email Sending
- **Booking confirmations**: Automatic emails sent after successful bookings
- **HTML and text formats**: Professional email templates
- **Test mode**: Safe testing without sending real emails
- **Error handling**: Graceful fallbacks when email fails

### ✅ Testing Interface
- **Email system status**: Check configuration and connectivity
- **Email validation testing**: Test any email address
- **Email sending testing**: Send test emails to verify functionality
- **Development-only access**: Testing interface only available in development

## Configuration

### 1. Environment Variables

Add these to your `backend/.env` file:

```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Email Validation Settings
ENABLE_FULL_EMAIL_VALIDATION=true
ENABLE_SMTP_VALIDATION=false

# Shop Information
SHOP_NAME=Novaterra Coffee
SHOP_EMAIL=info@novaterracoffee.com
SHOP_PHONE=(555) 123-BREW
SHOP_ADDRESS=123 Coffee Street, Brew City
SHOP_WEBSITE=www.novaterracoffee.com
```

### 2. Gmail Setup (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Use the app password** (not your regular Gmail password) in `EMAIL_PASS`

### 3. Alternative Email Services

You can also use:
- **SendGrid**: Professional email service
- **Mailgun**: Developer-friendly email API
- **AWS SES**: Amazon's email service
- **Ethereal Email**: Testing-only email service

## Usage

### 1. Booking Flow with Email Validation

When a customer makes a booking:

1. **Email is validated** using multiple checks:
   - Format validation
   - Domain existence
   - MX record verification
   - Disposable email detection

2. **If validation passes**:
   - Booking is created
   - Confirmation email is sent
   - Customer receives booking details

3. **If validation fails**:
   - Booking is rejected
   - User sees specific error message
   - No email is sent

### 2. Testing Email Functionality

#### Access the Testing Interface

Visit: `http://localhost:5174/email-test` (development only)

#### Available Tests

1. **Email System Status**
   - Check if email is configured
   - View test mode status
   - See last test results

2. **Email Validation**
   - Test any email address
   - See detailed validation results
   - Check all validation steps

3. **Email Sending**
   - Send test booking confirmation
   - Verify email delivery
   - Check for errors

### 3. API Endpoints (Development Only)

```bash
# Check email system status
GET /api/booking/debug/email-status

# Validate an email address
POST /api/booking/debug/validate-email
{
  "email": "test@example.com"
}

# Test email sending
POST /api/booking/debug/test-email
{
  "email": "test@example.com"
}
```

## Email Validation Levels

### Level 1: Quick Validation (Always Enabled)
- Format validation
- Domain format check
- Disposable email detection

### Level 2: Full Validation (Optional)
- MX record verification
- Domain existence check
- Enhanced error reporting

### Level 3: SMTP Validation (Optional)
- Real-time email existence check
- Connects to mail servers
- Slower but most accurate

## Configuration Options

### Enable Full Email Validation
```env
ENABLE_FULL_EMAIL_VALIDATION=true
```
- Enables MX record and domain checks
- Recommended for production
- May slow down booking process slightly

### Enable SMTP Validation
```env
ENABLE_SMTP_VALIDATION=true
```
- Most thorough validation
- Can be slow (5+ seconds)
- May be blocked by some mail servers
- Use with caution

## Troubleshooting

### Common Issues

1. **"Email service not configured"**
   - Check `EMAIL_USER` and `EMAIL_PASS` in `.env`
   - Verify Gmail app password is correct
   - Ensure 2FA is enabled on Gmail

2. **"Invalid email format"**
   - Email doesn't match standard format
   - Contains invalid characters
   - Too long (>254 characters)

3. **"Domain does not accept emails"**
   - Domain has no MX records
   - Domain doesn't exist
   - DNS resolution failed

4. **"Disposable email detected"**
   - Email is from a temporary email service
   - Update disposable domains list if needed

### Debug Steps

1. **Check email system status**:
   ```bash
   curl http://localhost:3008/api/booking/debug/email-status
   ```

2. **Test email validation**:
   ```bash
   curl -X POST http://localhost:3008/api/booking/debug/validate-email \
     -H "Content-Type: application/json" \
     -d '{"email":"test@gmail.com"}'
   ```

3. **Check server logs** for detailed error messages

## Security Considerations

- **App passwords**: Use Gmail app passwords, not regular passwords
- **Environment variables**: Never commit real credentials to version control
- **Rate limiting**: Email validation is subject to booking rate limits
- **Production**: Disable testing endpoints in production
- **SMTP validation**: Use carefully to avoid being blocked by mail servers

## Production Deployment

1. **Set production environment**:
   ```env
   NODE_ENV=production
   ```

2. **Configure real email service**:
   - Use professional email service (SendGrid, Mailgun, etc.)
   - Set up proper SPF/DKIM records
   - Monitor email delivery rates

3. **Enable full validation**:
   ```env
   ENABLE_FULL_EMAIL_VALIDATION=true
   ENABLE_SMTP_VALIDATION=false
   ```

4. **Test thoroughly** before going live

## Support

If you encounter issues:
1. Check the testing interface at `/email-test`
2. Review server logs for error details
3. Verify environment configuration
4. Test with known good email addresses
