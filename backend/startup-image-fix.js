const { pool } = require('./config/database');
const fs = require('fs');
const path = require('path');

/**
 * Startup Image Fix Script
 * 
 * This script runs automatically when the server starts to ensure
 * all menu item images are using reliable local paths instead of
 * external URLs that may fail after system restarts.
 */

async function startupImageFix() {
    try {
        console.log('🔧 Running startup image fix...');

        // Define reliable local images for each category
        const categoryImages = {
            'hot-beverages': '/hot-beverages.png',
            'cold-beverages': '/cold-beverages.png', 
            'desserts': '/desserts.png',
            'special-combo': '/special-combo.png',
            'refreshments': '/refreshment.png'
        };

        // Get all menu items with potentially problematic images
        const [rows] = await pool.execute(`
            SELECT id, name, category, image_url 
            FROM menu_items 
            WHERE image_url LIKE 'http%' 
               OR image_url IS NULL 
               OR image_url = ''
        `);

        if (rows.length === 0) {
            console.log('✅ All menu item images are already using reliable local paths');
            return;
        }

        console.log(`🔧 Found ${rows.length} menu items with unreliable image URLs`);

        let fixedCount = 0;

        for (const item of rows) {
            let newImageUrl = null;

            // Try to use category-specific image
            const categoryImage = categoryImages[item.category];
            if (categoryImage) {
                const imagePath = path.join(__dirname, '..', categoryImage);
                if (fs.existsSync(imagePath)) {
                    newImageUrl = categoryImage;
                }
            }

            // Fallback to default image
            if (!newImageUrl) {
                const defaultImage = '/coffee-hero-section.png';
                const defaultPath = path.join(__dirname, '..', 'coffee-hero-section.png');
                if (fs.existsSync(defaultPath)) {
                    newImageUrl = defaultImage;
                }
            }

            // Update database if we found a suitable image
            if (newImageUrl) {
                await pool.execute(
                    'UPDATE menu_items SET image_url = ? WHERE id = ?',
                    [newImageUrl, item.id]
                );
                fixedCount++;
                console.log(`✅ Fixed "${item.name}": ${item.image_url} → ${newImageUrl}`);
            } else {
                console.log(`⚠️ Could not find suitable image for "${item.name}"`);
            }
        }

        if (fixedCount > 0) {
            console.log(`✅ Fixed ${fixedCount} menu item images with reliable local paths`);
        }

    } catch (error) {
        console.error('❌ Startup image fix failed:', error.message);
        // Don't throw - we don't want to prevent server startup
    }
}

module.exports = { startupImageFix };
