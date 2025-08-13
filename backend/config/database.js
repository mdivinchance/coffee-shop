const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'Gold_coffee',
    waitForConnections: true,
    connectionLimit: 25, // Increased for better performance
    queueLimit: 0,
    acquireTimeout: 60000, // 60 seconds
    timeout: 60000, // 60 seconds
    // Removed invalid options: acquireTimeout, timeout, reconnect
    // These are not valid for mysql2 connection pools
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

// Initialize database and tables
async function initializeDatabase() {
    try {
        // Create database if it doesn't exist
        const tempConfig = { ...dbConfig };
        delete tempConfig.database;
        const tempPool = mysql.createPool(tempConfig);
        
        await tempPool.execute(`CREATE DATABASE IF NOT EXISTS Gold_coffee`);
        console.log('✅ Database Gold_coffee created/verified');
        
        await tempPool.end();
        
        // Test connection to the actual database
        await testConnection();
        
        return true;
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        return false;
    }
}

module.exports = {
    pool,
    testConnection,
    initializeDatabase
};
