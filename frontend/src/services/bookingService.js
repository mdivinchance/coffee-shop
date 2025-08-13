import api from '../config/api';

class BookingService {
  /**
   * Create a new booking
   * @param {Object} bookingData - Booking data
   * @param {string} bookingData.customerName - Customer name
   * @param {string} bookingData.customerEmail - Customer email
   * @param {string} bookingData.customerPhone - Customer phone
   * @param {string} bookingData.bookingDate - Booking date (YYYY-MM-DD)
   * @param {string} bookingData.bookingTime - Booking time (HH:MM)
   * @param {string} bookingData.notes - Special notes (optional)
   * @param {Array} bookingData.items - Array of menu items with quantities
   * @returns {Promise<Object>} API response
   */
  async createBooking(bookingData) {
    try {
      console.log('📅 Creating booking:', bookingData);
      
      // Validate required fields
      const validation = this.validateBookingData(bookingData);
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Validation failed',
          errors: validation.errors,
        };
      }

      const response = await api.post('/api/booking', bookingData);

      return {
        success: true,
        message: response.data.message || 'Booking created successfully!',
        bookingId: response.data.bookingId,
        data: response.data.data,
      };
    } catch (error) {
      console.error('❌ Error creating booking:', error);
      
      // Handle specific error cases
      if (error.response?.status === 400) {
        return {
          success: false,
          error: error.response.data.message || 'Invalid booking data',
          errors: error.response.data.errors || {},
        };
      } else if (error.response?.status === 409) {
        return {
          success: false,
          error: 'Time slot not available. Please choose a different time.',
        };
      } else if (error.response?.status === 429) {
        // Rate limit exceeded
        const retryAfter = error.response.data.retryAfter || 0;
        const minutes = Math.ceil(retryAfter / 60);
        return {
          success: false,
          error: `Too many booking attempts. Please try again in ${minutes} minute${minutes !== 1 ? 's' : ''}.`,
          retryAfter: retryAfter,
        };
      } else if (error.response?.status === 500) {
        return {
          success: false,
          error: 'Server error. Please try again later.',
        };
      }

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create booking. Please try again.',
      };
    }
  }

  /**
   * Get booking by ID
   * @param {string|number} bookingId - Booking ID
   * @returns {Promise<Object>} API response with booking details
   */
  async getBookingById(bookingId) {
    try {
      const response = await api.get(`/api/booking/${bookingId}`);
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      console.error(`❌ Error fetching booking ${bookingId}:`, error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch booking details',
        data: null,
      };
    }
  }

  /**
   * Get available time slots for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Object>} API response with available time slots
   */
  async getAvailableTimeSlots(date) {
    try {
      const response = await api.get(`/api/booking/available-slots?date=${date}`);
      return {
        success: true,
        data: response.data.data || [],
      };
    } catch (error) {
      console.error('❌ Error fetching available time slots:', error);
      // Return default time slots if API fails
      return {
        success: true,
        data: [
          '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
          '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
          '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
          '18:00', '18:30', '19:00', '19:30', '20:00'
        ],
      };
    }
  }

  /**
   * Validate booking data
   * @param {Object} bookingData - Booking data to validate
   * @returns {Object} Validation result
   */
  validateBookingData(bookingData) {
    const errors = {};
    const {
      customerName,
      customerEmail,
      customerPhone,
      bookingDate,
      bookingTime,
      items
    } = bookingData;

    // Customer name validation
    if (!customerName || customerName.trim().length < 2) {
      errors.customerName = 'Customer name must be at least 2 characters long';
    }

    // Email validation
    if (!customerEmail || customerEmail.trim().length === 0) {
      errors.customerEmail = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customerEmail.trim())) {
        errors.customerEmail = 'Please enter a valid email address';
      }
    }

    // Phone validation
    if (!customerPhone || customerPhone.trim().length < 10) {
      errors.customerPhone = 'Please enter a valid phone number';
    }

    // Date validation
    if (!bookingDate) {
      errors.bookingDate = 'Booking date is required';
    } else {
      const selectedDate = new Date(bookingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        errors.bookingDate = 'Booking date cannot be in the past';
      }
    }

    // Time validation
    if (!bookingTime) {
      errors.bookingTime = 'Booking time is required';
    }

    // Items validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      errors.items = 'At least one menu item must be selected';
    } else {
      items.forEach((item, index) => {
        if (!item.menuItemId || !item.quantity || item.quantity <= 0) {
          errors[`item_${index}`] = 'Invalid item data';
        }
      });
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  /**
   * Format booking data for API submission
   * @param {Object} cartItems - Cart items from context
   * @param {Object} customerData - Customer form data
   * @returns {Object} Formatted booking data
   */
  formatBookingData(cartItems, customerData) {
    return {
      customerName: customerData.customerName,
      customerEmail: customerData.customerEmail,
      customerPhone: customerData.customerPhone,
      bookingDate: customerData.bookingDate,
      bookingTime: customerData.bookingTime,
      notes: customerData.notes || '',
      items: cartItems.map(item => ({
        menuItemId: item.id,
        quantity: item.quantity,
        price: item.price,
      })),
    };
  }
}

export default new BookingService();
