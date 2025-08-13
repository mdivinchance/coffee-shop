import api from '../config/api';

class ContactService {
  /**
   * Submit contact form
   * @param {Object} contactData - Contact form data
   * @param {string} contactData.name - Customer name
   * @param {string} contactData.email - Customer email
   * @param {string} contactData.subject - Message subject (optional)
   * @param {string} contactData.message - Message content
   * @returns {Promise<Object>} API response
   */
  async submitContactForm(contactData) {
    try {
      console.log('📧 Submitting contact form:', contactData);
      
      // Validate required fields
      const { name, email, message } = contactData;
      if (!name || !email || !message) {
        return {
          success: false,
          error: 'Name, email, and message are required fields',
        };
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return {
          success: false,
          error: 'Please enter a valid email address',
        };
      }

      const response = await api.post('/api/contact', {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        subject: contactData.subject?.trim() || '',
      });

      return {
        success: true,
        message: response.data.message || 'Message sent successfully!',
        id: response.data.id,
      };
    } catch (error) {
      console.error('❌ Error submitting contact form:', error);
      
      // Handle specific error cases
      if (error.response?.status === 429) {
        return {
          success: false,
          error: 'Too many messages sent. Please wait before sending another message.',
        };
      } else if (error.response?.status === 400) {
        return {
          success: false,
          error: error.response.data.message || 'Invalid form data. Please check your inputs.',
        };
      } else if (error.response?.status === 500) {
        return {
          success: false,
          error: 'Server error. Please try again later.',
        };
      } else if (error.code === 'ERR_NETWORK') {
        return {
          success: false,
          error: 'Network error. Please check your connection and try again.',
        };
      }

      return {
        success: false,
        error: error.response?.data?.message || 'Failed to send message. Please try again.',
      };
    }
  }

  /**
   * Validate contact form data
   * @param {Object} contactData - Contact form data to validate
   * @returns {Object} Validation result
   */
  validateContactForm(contactData) {
    const errors = {};
    const { name, email, message } = contactData;

    // Name validation
    if (!name || name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    } else if (name.trim().length > 100) {
      errors.name = 'Name must be less than 100 characters';
    }

    // Email validation
    if (!email || email.trim().length === 0) {
      errors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errors.email = 'Please enter a valid email address';
      } else if (email.trim().length > 255) {
        errors.email = 'Email must be less than 255 characters';
      }
    }

    // Message validation
    if (!message || message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long';
    } else if (message.trim().length > 1000) {
      errors.message = 'Message must be less than 1000 characters';
    }

    // Subject validation (optional)
    if (contactData.subject && contactData.subject.trim().length > 200) {
      errors.subject = 'Subject must be less than 200 characters';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }
}

export default new ContactService();
