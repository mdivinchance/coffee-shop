import api from '../config/api';

class MenuService {
  /**
   * Get all available menu items
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number (default: 1)
   * @param {number} params.limit - Items per page (default: 50)
   * @param {string} params.category - Filter by category (optional)
   * @returns {Promise<Object>} API response with menu items
   */
  async getMenuItems(params = {}) {
    try {
      const { page = 1, limit = 50, category } = params;
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (category && category !== 'all') {
        queryParams.append('category', category);
      }

      const response = await api.get(`/api/menu?${queryParams}`);
      return {
        success: true,
        data: response.data.data || [],
        pagination: response.data.pagination || {},
      };
    } catch (error) {
      console.error('❌ Error fetching menu items:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch menu items',
        data: [],
      };
    }
  }

  /**
   * Get menu item by ID
   * @param {string|number} id - Menu item ID
   * @returns {Promise<Object>} API response with menu item
   */
  async getMenuItemById(id) {
    try {
      const response = await api.get(`/api/menu/${id}`);
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      console.error(`❌ Error fetching menu item ${id}:`, error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch menu item',
        data: null,
      };
    }
  }

  /**
   * Get menu items by category
   * @param {string} category - Category name
   * @param {Object} params - Additional parameters
   * @returns {Promise<Object>} API response with filtered menu items
   */
  async getMenuItemsByCategory(category, params = {}) {
    return this.getMenuItems({ ...params, category });
  }

  /**
   * Get all available categories
   * @returns {Promise<Object>} API response with categories
   */
  async getCategories() {
    try {
      const response = await api.get('/api/menu/categories');
      return {
        success: true,
        data: response.data.data || [],
      };
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      // Fallback to default categories if API fails
      return {
        success: true,
        data: [
          'hot-beverages',
          'cold-beverages',
          'desserts',
          'special-combo',
          'refreshments'
        ],
      };
    }
  }

  /**
   * Search menu items
   * @param {string} query - Search query
   * @param {Object} params - Additional parameters
   * @returns {Promise<Object>} API response with search results
   */
  async searchMenuItems(query, params = {}) {
    try {
      const { page = 1, limit = 50 } = params;
      const queryParams = new URLSearchParams({
        q: query,
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await api.get(`/api/menu/search?${queryParams}`);
      return {
        success: true,
        data: response.data.data || [],
        pagination: response.data.pagination || {},
      };
    } catch (error) {
      console.error('❌ Error searching menu items:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to search menu items',
        data: [],
      };
    }
  }
}

export default new MenuService();
