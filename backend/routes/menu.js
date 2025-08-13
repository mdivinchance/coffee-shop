const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const { requireAuth } = require('../middleware/auth');
const { validateMenuItem, handleValidationErrors, sanitizeInput } = require('../middleware/validation');

// GET /api/menu - Get all available menu items (public)
router.get('/', async (req, res) => {
    try {
        console.log('🍽️ Frontend requesting menu items');
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const offset = (page - 1) * limit;
        const category = req.query.category;

        let result;
        if (category) {
            console.log('🍽️ Filtering by category:', category);
            result = await MenuItem.getByCategory(category, limit, offset);
        } else {
            console.log('🍽️ Getting all available menu items');
            result = await MenuItem.getAvailable(limit, offset);
        }

        const countResult = await MenuItem.getCount();

        if (result.success) {
            console.log('🍽️ Returning', result.data.length, 'menu items');

            // Log each menu item with its category for debugging
            console.log('🍽️ Menu items from database:');
            result.data.forEach(item => {
                console.log(`  - ID: ${item.id}, Name: "${item.name}", Category: "${item.category}"`);
            });

            console.log('🍽️ Categories in response:', [...new Set(result.data.map(item => item.category || 'Other'))]);

            res.json({
                success: true,
                data: result.data,
                pagination: {
                    page,
                    limit,
                    total: countResult.count,
                    totalPages: Math.ceil(countResult.count / limit)
                }
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get menu items error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch menu items'
        });
    }
});

// GET /api/menu/categories - Get all categories (public)
router.get('/categories', async (req, res) => {
    try {
        const result = await MenuItem.getCategories();
        
        if (result.success) {
            res.json({
                success: true,
                data: result.data
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        });
    }
});

// GET /api/menu/:id - Get menu item by ID (public)
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid menu item ID'
            });
        }
        
        const result = await MenuItem.getById(id);
        
        if (result.success && result.data) {
            res.json({
                success: true,
                data: result.data
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }
    } catch (error) {
        console.error('Get menu item error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch menu item'
        });
    }
});

// Admin routes (protected)

// GET /api/menu/admin/all - Get all menu items including unavailable (admin only)
router.get('/admin/all', requireAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const offset = (page - 1) * limit;
        
        const result = await MenuItem.getAll(limit, offset);
        const countResult = await MenuItem.getCount();
        
        if (result.success) {
            res.json({
                success: true,
                data: result.data,
                pagination: {
                    page,
                    limit,
                    total: countResult.count,
                    totalPages: Math.ceil(countResult.count / limit)
                }
            });
        } else {
            res.status(500).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Get all menu items error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch menu items'
        });
    }
});

// POST /api/menu/admin - Create new menu item (admin only)
router.post('/admin',
    requireAuth,
    sanitizeInput,
    validateMenuItem,
    handleValidationErrors,
    async (req, res) => {
        try {
            const { name, description, price, category, imageUrl } = req.body;
            
            const menuItem = new MenuItem(name, description, price, category, imageUrl);
            const result = await menuItem.save();
            
            if (result.success) {
                res.status(201).json({
                    success: true,
                    message: result.message,
                    id: result.id
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: result.message
                });
            }
        } catch (error) {
            console.error('Create menu item error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create menu item'
            });
        }
    }
);

// PUT /api/menu/admin/:id - Update menu item (admin only)
router.put('/admin/:id',
    requireAuth,
    sanitizeInput,
    validateMenuItem,
    handleValidationErrors,
    async (req, res) => {
        try {
            const id = parseInt(req.params.id);
            console.log(`📝 PUT request for menu item ${id}`);
            console.log(`📝 Request body:`, req.body);

            if (!id || id <= 0) {
                console.log(`❌ Invalid menu item ID: ${id}`);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid menu item ID'
                });
            }

            const { name, description, price, category, imageUrl, isAvailable } = req.body;
            
            // First check if the menu item exists
            const existingItem = await MenuItem.getById(id);
            if (!existingItem.success) {
                return res.status(404).json({
                    success: false,
                    message: 'Menu item not found - it may have been deleted'
                });
            }

            const result = await MenuItem.update(id, {
                name,
                description,
                price,
                category,
                imageUrl,
                isAvailable: isAvailable !== undefined ? isAvailable : true
            });

            if (result.success) {
                res.json({
                    success: true,
                    message: result.message
                });
            } else {
                res.status(404).json({
                    success: false,
                    message: result.message
                });
            }
        } catch (error) {
            console.error('Update menu item error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to update menu item'
            });
        }
    }
);

// DELETE /api/menu/admin/:id - Delete menu item (admin only)
router.delete('/admin/:id', requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (!id || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid menu item ID'
            });
        }
        
        const result = await MenuItem.deleteById(id);
        
        if (result.success) {
            res.json({
                success: true,
                message: result.message
            });
        } else {
            res.status(404).json({
                success: false,
                message: result.message
            });
        }
    } catch (error) {
        console.error('Delete menu item error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete menu item'
        });
    }
});

// Temporary route to fix image URLs
router.post('/admin/fix-images', requireAuth, async (req, res) => {
    try {
        // Update menu items with broken image URLs to use placeholder images
        const placeholderImages = {
            'Hot Beverages': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300',
            'Cold Beverages': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300',
            'Premium Coffee': 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=300',
            'Food': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300',
            'Desserts': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=300',
            'Snacks': 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=300'
        };

        // Get all menu items with broken image URLs
        const [items] = await pool.execute(`
            SELECT id, name, category, image_url
            FROM menu_items
            WHERE image_url LIKE '%menu-%.jpg' OR image_url IS NULL OR image_url = ''
        `);

        for (const item of items) {
            const newImageUrl = placeholderImages[item.category] || placeholderImages['Food'];
            await pool.execute(
                'UPDATE menu_items SET image_url = ? WHERE id = ?',
                [newImageUrl, item.id]
            );
        }

        res.json({
            success: true,
            message: `Fixed ${items.length} menu item images`,
            updatedItems: items.length
        });
    } catch (error) {
        console.error('Error fixing images:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fix images'
        });
    }
});

module.exports = router;
