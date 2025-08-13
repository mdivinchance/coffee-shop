// Simple in-memory rate limiter
// In production, use Redis or a proper rate limiting service

const rateLimitStore = new Map();

// Clean up old entries every 15 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, data] of rateLimitStore.entries()) {
        if (now - data.resetTime > 900000) { // 15 minutes
            rateLimitStore.delete(key);
        }
    }
}, 900000);

// General API rate limiter
const createRateLimiter = (options = {}) => {
    const {
        windowMs = 15 * 60 * 1000, // 15 minutes
        maxRequests = 100, // limit each IP to 100 requests per windowMs
        message = 'Too many requests from this IP, please try again later.',
        skipSuccessfulRequests = false,
        skipFailedRequests = false
    } = options;

    return (req, res, next) => {
        const key = req.ip || req.connection.remoteAddress;
        const now = Date.now();
        
        if (!rateLimitStore.has(key)) {
            rateLimitStore.set(key, {
                count: 1,
                resetTime: now + windowMs,
                firstRequest: now
            });
            return next();
        }

        const data = rateLimitStore.get(key);
        
        // Reset if window has passed
        if (now > data.resetTime) {
            data.count = 1;
            data.resetTime = now + windowMs;
            data.firstRequest = now;
            rateLimitStore.set(key, data);
            return next();
        }

        // Check if limit exceeded
        if (data.count >= maxRequests) {
            return res.status(429).json({
                success: false,
                message: message,
                retryAfter: Math.ceil((data.resetTime - now) / 1000)
            });
        }

        // Increment counter
        data.count++;
        rateLimitStore.set(key, data);
        
        // Set rate limit headers
        res.set({
            'X-RateLimit-Limit': maxRequests,
            'X-RateLimit-Remaining': Math.max(0, maxRequests - data.count),
            'X-RateLimit-Reset': new Date(data.resetTime).toISOString()
        });

        next();
    };
};

// Specific rate limiters for different endpoints
const apiLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // 100 requests per 15 minutes
    message: 'Too many API requests, please try again later.'
});

const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 login attempts per 15 minutes
    message: 'Too many login attempts, please try again later.'
});

const contactLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3, // 3 contact form submissions per hour
    message: 'Too many contact form submissions, please try again later.'
});

const bookingLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: process.env.NODE_ENV === 'development' ? 50 : 5, // Higher limit for development
    message: 'Too many booking attempts, please try again later.'
});

module.exports = {
    createRateLimiter,
    apiLimiter,
    authLimiter,
    contactLimiter,
    bookingLimiter
};
