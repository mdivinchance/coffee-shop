const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

// Import database and models
const { initializeDatabase } = require('./config/database');
const Database = require('./models/database');

// Import routes
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const menuRoutes = require('./routes/menu');
const bookingRoutes = require('./routes/booking');
const notificationRoutes = require('./routes/notification');
const uploadRoutes = require('./routes/upload');

// Import middleware
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3008;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
            scriptSrcAttr: ["'unsafe-inline'"], // Allow inline event handlers
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "data:", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://fonts.gstatic.com"]
        }
    }
}));

// CORS configuration
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://yourdomain.com']
        : ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5500', 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting middleware
app.use('/api/', apiLimiter);

// Body parsing middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-super-secret-session-key',
    resave: false,
    saveUninitialized: false,
    name: 'goldcoffee.sid', // Custom session name
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days for better persistence
        sameSite: 'lax' // Allow cross-site requests for same domain
    },
    rolling: true // Reset expiration on each request
}));

// Session debugging middleware (only in development)
if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
        if (req.path.includes('/api/admin')) {
            console.log(`[Session Debug] ${req.method} ${req.path}`);
            console.log(`[Session Debug] Session ID: ${req.sessionID}`);
            console.log(`[Session Debug] Admin in session: ${!!req.session?.admin}`);
            if (req.session?.admin) {
                console.log(`[Session Debug] Admin user: ${req.session.admin.username}`);
            }
        }
        next();
    });
}

// Serve static files from the parent directory (frontend)
app.use(express.static(path.join(__dirname, '..')));

// Serve uploaded images with CORS headers
app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
}, express.static(path.join(__dirname, 'public/uploads')));

// Image fallback middleware - serves default image if requested image doesn't exist
app.use('/images', (req, res, next) => {
    // Add CORS headers for images
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    const imagePath = path.join(__dirname, '..', req.path);

    // Check if the requested image exists
    if (require('fs').existsSync(imagePath)) {
        // Serve the image with proper headers
        res.sendFile(imagePath);
    } else {
        // Fallback to default coffee image
        const defaultImage = path.join(__dirname, '..', 'coffee-hero-section.png');
        if (require('fs').existsSync(defaultImage)) {
            console.log(`⚠️ Image not found: ${req.path}, serving default image`);
            res.sendFile(defaultImage);
        } else {
            // If even default doesn't exist, return 404
            res.status(404).json({ error: 'Image not found' });
        }
    }
});

// API Routes
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/notification', notificationRoutes);
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Novaterra Coffee API is running with Nodemon!',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        port: PORT,
        nodemon: 'Auto-restart enabled! 🔄'
    });
});

// Test endpoint to demonstrate nodemon auto-restart
app.get('/api/test', (req, res) => {
    res.json({
        message: 'Nodemon test endpoint - changes will auto-restart the server!',
        timestamp: new Date().toISOString(),
        version: '1.0.1',
        restartCount: Math.floor(Math.random() * 1000),
        status: 'Nodemon auto-restart working! 🚀'
    });
});

// Serve frontend files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.get('/admin-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});

app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Global error handler:', error);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Initialize database and start server
async function startServer() {
    try {
        console.log('🚀 Starting Novaterra Coffee Backend Server...');
        
        // Initialize database
        console.log('📊 Initializing database...');
        let dbInitialized = false;
        let tablesInitialized = false;

        try {
            dbInitialized = await initializeDatabase();

            if (dbInitialized) {
                // Initialize tables and default admin
                console.log('🗃️ Setting up database tables...');
                tablesInitialized = await Database.initialize();

                // Run startup image fix to ensure reliable image URLs
                const { startupImageFix } = require('./startup-image-fix');
                await startupImageFix();
            }
        } catch (dbError) {
            console.warn('⚠️ Database connection failed:', dbError.message);
            console.log('📁 Server will use file-based storage as fallback');
        }
        
        // Start server regardless of database status
        app.listen(PORT, () => {
            console.log(`✅ Server is running on port ${PORT}`);
            console.log(`🌐 Frontend: http://localhost:${PORT}`);
            console.log(`🔧 Admin Login: http://localhost:${PORT}/admin-login`);
            console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
            console.log(`📝 Contact API: http://localhost:${PORT}/api/contact`);
            console.log('');

            if (dbInitialized && tablesInitialized) {
                console.log('✅ Database: Connected and ready');
                console.log('Default Admin Credentials:');
                console.log(`Username: ${process.env.DEFAULT_ADMIN_USERNAME || 'admin'}`);
                console.log(`Password: ${process.env.DEFAULT_ADMIN_PASSWORD || 'admin123'}`);
            } else {
                console.log('⚠️ Database: Using file-based fallback storage');
                console.log('📝 Contact messages will be saved to JSON files');
            }
        });
        
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down server gracefully...');
    process.exit(0);
});

// Start the server
startServer();
