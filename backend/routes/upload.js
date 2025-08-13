const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        // Generate unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, 'menu-' + uniqueSuffix + extension);
    }
});

// File filter to only allow images
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20MB limit
    }
});

// POST /api/upload/image - Upload menu item image (admin only)
router.post('/image', requireAuth, upload.single('image'), async (req, res) => {
    try {
        console.log('🖼️ Image upload request received');

        if (!req.file) {
            console.log('❌ No image file provided');
            return res.status(400).json({
                success: false,
                message: 'No image file provided'
            });
        }

        console.log('📁 Original file:', req.file.originalname);
        console.log('📁 File size:', req.file.size, 'bytes');
        console.log('📁 File type:', req.file.mimetype);

        // Process image with Sharp (resize and optimize)
        const processedFilename = `processed-${req.file.filename}`;
        const processedPath = path.join(uploadsDir, processedFilename);

        // Determine output format based on input
        const outputFormat = req.file.mimetype === 'image/png' ? 'png' : 'jpeg';

        let sharpInstance = sharp(req.file.path)
            .resize(400, 300, {
                fit: 'cover',
                position: 'center'
            });

        // Apply format-specific optimization
        if (outputFormat === 'png') {
            sharpInstance = sharpInstance.png({
                quality: 90,
                compressionLevel: 6
            });
        } else {
            sharpInstance = sharpInstance.jpeg({
                quality: 85,
                progressive: true
            });
        }

        await sharpInstance.toFile(processedPath);

        // Delete the original unprocessed file
        fs.unlinkSync(req.file.path);

        // Return the URL path for the processed image
        const imageUrl = `/uploads/${processedFilename}`;

        console.log('✅ Image processed and uploaded:', imageUrl);

        res.json({
            success: true,
            message: 'Image uploaded and processed successfully',
            imageUrl: imageUrl,
            filename: processedFilename,
            originalName: req.file.originalname
        });
    } catch (error) {
        console.error('❌ Image upload error:', error);

        // Clean up files on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: 'Failed to upload and process image: ' + error.message
        });
    }
});

// DELETE /api/upload/image/:filename - Delete uploaded image (admin only)
router.delete('/image/:filename', requireAuth, (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(uploadsDir, filename);

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        // Delete the file
        fs.unlinkSync(filePath);

        console.log('🗑️ Deleted image:', filename);

        res.json({
            success: true,
            message: 'Image deleted successfully'
        });
    } catch (error) {
        console.error('Image delete error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete image'
        });
    }
});

// GET /api/upload/cleanup - Clean up unused images (admin only)
router.post('/cleanup', requireAuth, async (req, res) => {
    try {
        const { pool } = require('../config/database');

        // Get all image URLs from database
        const [menuItems] = await pool.execute('SELECT image_url FROM menu_items WHERE image_url IS NOT NULL');
        const usedImages = menuItems.map(item => path.basename(item.image_url)).filter(Boolean);

        // Get all files in uploads directory
        const uploadedFiles = fs.readdirSync(uploadsDir);

        // Find unused files
        const unusedFiles = uploadedFiles.filter(file =>
            !usedImages.includes(file) &&
            file.startsWith('processed-') // Only clean up processed files
        );

        // Delete unused files
        let deletedCount = 0;
        for (const file of unusedFiles) {
            const filePath = path.join(uploadsDir, file);
            try {
                fs.unlinkSync(filePath);
                deletedCount++;
                console.log('🗑️ Cleaned up unused image:', file);
            } catch (error) {
                console.error('Failed to delete file:', file, error);
            }
        }

        res.json({
            success: true,
            message: `Cleanup completed. Deleted ${deletedCount} unused images.`,
            deletedCount,
            unusedFiles
        });
    } catch (error) {
        console.error('Cleanup error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cleanup images'
        });
    }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large. Maximum size is 20MB.'
            });
        }
    }
    
    if (error.message === 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.') {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
    
    res.status(500).json({
        success: false,
        message: 'Upload failed'
    });
});

module.exports = router;
