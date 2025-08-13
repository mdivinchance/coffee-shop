// Authentication middleware
const requireAuth = (req, res, next) => {
    // Debug session information
    console.log(`[Auth Debug] ${req.method} ${req.path}`);
    console.log(`[Auth Debug] Session ID: ${req.sessionID}`);
    console.log(`[Auth Debug] Session exists: ${!!req.session}`);
    console.log(`[Auth Debug] Admin in session: ${!!(req.session && req.session.admin)}`);

    if (req.session && req.session.admin) {
        console.log(`[Auth Debug] Admin user: ${req.session.admin.username}`);
        return next();
    } else {
        console.log(`[Auth Debug] Authentication failed - no valid session`);
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }
};

// Check if user is already authenticated
const requireGuest = (req, res, next) => {
    if (req.session && req.session.admin) {
        return res.status(400).json({
            success: false,
            message: 'Already authenticated'
        });
    } else {
        return next();
    }
};

// Get current user info
const getCurrentUser = (req, res, next) => {
    if (req.session && req.session.admin) {
        req.currentUser = req.session.admin;
    }
    next();
};

module.exports = {
    requireAuth,
    requireGuest,
    getCurrentUser
};
