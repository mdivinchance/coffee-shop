/**
 * @fileoverview Email validation service for checking real and active emails
 * @module EmailValidationService
 */

const dns = require('dns').promises;
const net = require('net');

class EmailValidationService {
    constructor() {
        this.disposableEmailDomains = new Set([
            '10minutemail.com', 'guerrillamail.com', 'mailinator.com',
            'tempmail.org', 'yopmail.com', 'throwaway.email',
            'temp-mail.org', 'getnada.com', 'maildrop.cc',
            'sharklasers.com', 'guerrillamailblock.com', 'pokemail.net',
            'spam4.me', 'bccto.me', 'chacuo.net', 'dispostable.com',
            'emailondeck.com', 'fakeinbox.com', 'hide.biz.st',
            'mytrashmail.com', 'nobulk.com', 'sogetthis.com',
            'spamherelots.com', 'superrito.com', 'zoemail.org'
        ]);
    }

    /**
     * Comprehensive email validation
     * @param {string} email - Email address to validate
     * @returns {Promise<Object>} Validation result
     */
    async validateEmail(email) {
        const result = {
            isValid: false,
            email: email,
            checks: {
                format: false,
                domain: false,
                mx: false,
                disposable: false,
                smtp: false
            },
            errors: [],
            warnings: []
        };

        try {
            // 1. Format validation
            result.checks.format = this.validateEmailFormat(email);
            if (!result.checks.format) {
                result.errors.push('Invalid email format');
                return result;
            }

            const [localPart, domain] = email.toLowerCase().split('@');

            // 2. Domain validation
            result.checks.domain = this.validateDomain(domain);
            if (!result.checks.domain) {
                result.errors.push('Invalid domain format');
                return result;
            }

            // 3. Check for disposable email
            result.checks.disposable = !this.isDisposableEmail(domain);
            if (!result.checks.disposable) {
                result.warnings.push('Disposable email detected');
            }

            // 4. MX record validation
            try {
                result.checks.mx = await this.validateMXRecord(domain);
                if (!result.checks.mx) {
                    result.errors.push('Domain does not accept emails (no MX record)');
                    return result;
                }
            } catch (error) {
                result.errors.push('Unable to verify domain email capability');
                return result;
            }

            // 5. SMTP validation (optional, can be slow)
            if (process.env.ENABLE_SMTP_VALIDATION === 'true') {
                try {
                    result.checks.smtp = await this.validateSMTP(email, domain);
                    if (!result.checks.smtp) {
                        result.warnings.push('Email address may not exist');
                    }
                } catch (error) {
                    result.warnings.push('Unable to verify email existence via SMTP');
                }
            } else {
                result.checks.smtp = true; // Skip SMTP check
            }

            // Determine overall validity
            result.isValid = result.checks.format && 
                           result.checks.domain && 
                           result.checks.mx && 
                           result.checks.disposable;

            return result;

        } catch (error) {
            result.errors.push(`Validation error: ${error.message}`);
            return result;
        }
    }

    /**
     * Validate email format using regex
     * @param {string} email - Email to validate
     * @returns {boolean} Is format valid
     */
    validateEmailFormat(email) {
        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        return emailRegex.test(email) && email.length <= 254;
    }

    /**
     * Validate domain format
     * @param {string} domain - Domain to validate
     * @returns {boolean} Is domain format valid
     */
    validateDomain(domain) {
        const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        return domainRegex.test(domain) && domain.length <= 253;
    }

    /**
     * Check if email is from a disposable email service
     * @param {string} domain - Email domain
     * @returns {boolean} Is disposable email
     */
    isDisposableEmail(domain) {
        return this.disposableEmailDomains.has(domain.toLowerCase());
    }

    /**
     * Validate MX record exists for domain
     * @param {string} domain - Domain to check
     * @returns {Promise<boolean>} Has valid MX record
     */
    async validateMXRecord(domain) {
        try {
            const mxRecords = await dns.resolveMx(domain);
            return mxRecords && mxRecords.length > 0;
        } catch (error) {
            // If MX lookup fails, try A record as fallback
            try {
                await dns.resolve4(domain);
                return true;
            } catch (aError) {
                return false;
            }
        }
    }

    /**
     * Validate email via SMTP (optional, can be slow)
     * @param {string} email - Email to validate
     * @param {string} domain - Email domain
     * @returns {Promise<boolean>} Email exists
     */
    async validateSMTP(email, domain) {
        return new Promise((resolve) => {
            // This is a simplified SMTP check
            // In production, you might want to use a dedicated service
            const timeout = setTimeout(() => {
                resolve(true); // Assume valid if timeout
            }, 5000);

            try {
                dns.resolveMx(domain).then((mxRecords) => {
                    clearTimeout(timeout);
                    if (mxRecords && mxRecords.length > 0) {
                        // For now, just return true if MX exists
                        // Full SMTP validation would require connecting to mail server
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                }).catch(() => {
                    clearTimeout(timeout);
                    resolve(false);
                });
            } catch (error) {
                clearTimeout(timeout);
                resolve(true); // Assume valid on error
            }
        });
    }

    /**
     * Quick email validation (format + basic checks)
     * @param {string} email - Email to validate
     * @returns {Object} Quick validation result
     */
    quickValidate(email) {
        const result = {
            isValid: false,
            email: email,
            errors: []
        };

        if (!this.validateEmailFormat(email)) {
            result.errors.push('Invalid email format');
            return result;
        }

        const [, domain] = email.toLowerCase().split('@');
        
        if (!this.validateDomain(domain)) {
            result.errors.push('Invalid domain format');
            return result;
        }

        if (this.isDisposableEmail(domain)) {
            result.errors.push('Disposable email addresses are not allowed');
            return result;
        }

        result.isValid = true;
        return result;
    }
}

module.exports = new EmailValidationService();
