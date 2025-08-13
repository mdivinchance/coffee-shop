const { pool } = require('./config/database');
const fs = require('fs');
const path = require('path');

async function performImageHealthCheck() {
    console.log('🔍 PERFORMING COMPREHENSIVE IMAGE HEALTH CHECK...');
    console.log('');

    try {
        // 1. Check database image URLs
        console.log('📊 Checking database image URLs...');
        const [menuItems] = await pool.execute('SELECT id, name, category, image_url FROM menu_items');
        
        let healthyImages = 0;
        let brokenImages = 0;
        let externalImages = 0;
        
        for (const item of menuItems) {
            if (!item.image_url) {
                console.log(`❌ ${item.name}: No image URL`);
                brokenImages++;
                continue;
            }
            
            if (item.image_url.startsWith('http')) {
                console.log(`⚠️ ${item.name}: External URL (unreliable) - ${item.image_url}`);
                externalImages++;
                continue;
            }
            
            // Check if local image exists
            const imagePath = path.join(__dirname, '..', item.image_url);
            if (fs.existsSync(imagePath)) {
                console.log(`✅ ${item.name}: Local image OK - ${item.image_url}`);
                healthyImages++;
            } else {
                console.log(`❌ ${item.name}: Local image missing - ${item.image_url}`);
                brokenImages++;
            }
        }
        
        console.log('');
        console.log('📈 DATABASE IMAGE SUMMARY:');
        console.log(`✅ Healthy local images: ${healthyImages}`);
        console.log(`⚠️ External images (unreliable): ${externalImages}`);
        console.log(`❌ Broken/missing images: ${brokenImages}`);
        console.log('');

        // 2. Check category fallback images
        console.log('🎨 Checking category fallback images...');
        const categoryImages = {
            'hot-beverages': 'hot-beverages.png',
            'cold-beverages': 'cold-beverages.png',
            'desserts': 'desserts.png',
            'special-combo': 'special-combo.png',
            'refreshments': 'refreshment.png'
        };
        
        let availableFallbacks = 0;
        let missingFallbacks = 0;
        
        for (const [category, imageName] of Object.entries(categoryImages)) {
            const imagePath = path.join(__dirname, '..', imageName);
            if (fs.existsSync(imagePath)) {
                console.log(`✅ ${category}: ${imageName} available`);
                availableFallbacks++;
            } else {
                console.log(`❌ ${category}: ${imageName} missing`);
                missingFallbacks++;
            }
        }
        
        console.log('');
        console.log('📈 FALLBACK IMAGE SUMMARY:');
        console.log(`✅ Available fallbacks: ${availableFallbacks}`);
        console.log(`❌ Missing fallbacks: ${missingFallbacks}`);
        console.log('');

        // 3. Check ultimate fallback
        console.log('🛡️ Checking ultimate fallback image...');
        const ultimateFallback = path.join(__dirname, '..', 'coffee-hero-section.png');
        if (fs.existsSync(ultimateFallback)) {
            console.log('✅ Ultimate fallback image available: coffee-hero-section.png');
        } else {
            console.log('❌ CRITICAL: Ultimate fallback image missing!');
        }
        
        console.log('');
        console.log('🎯 OVERALL HEALTH STATUS:');
        
        if (brokenImages === 0 && externalImages === 0 && missingFallbacks === 0) {
            console.log('🟢 EXCELLENT: All images are healthy and reliable');
        } else if (availableFallbacks > 0 && fs.existsSync(ultimateFallback)) {
            console.log('🟡 GOOD: Some issues detected but fallbacks are available');
        } else {
            console.log('🔴 CRITICAL: Major image issues detected, user experience may be affected');
        }
        
        console.log('');
        console.log('💡 RECOMMENDATIONS:');
        
        if (externalImages > 0) {
            console.log('• Replace external URLs with local images for better reliability');
        }
        
        if (brokenImages > 0) {
            console.log('• Fix broken image references in database');
        }
        
        if (missingFallbacks > 0) {
            console.log('• Add missing category fallback images');
        }
        
        if (!fs.existsSync(ultimateFallback)) {
            console.log('• URGENT: Add ultimate fallback image (coffee-hero-section.png)');
        }
        
        console.log('');
        console.log('✅ Image health check completed!');
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Health check failed:', error);
        process.exit(1);
    }
}

performImageHealthCheck();
