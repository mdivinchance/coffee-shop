import axios from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3008';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased to 30 seconds for better reliability
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For session-based authentication
});

// Request interceptor for logging and auth
api.interceptors.request.use(
  (config) => {
    if (import.meta.env.VITE_ENABLE_LOGGING === 'true') {
      console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => {
    if (import.meta.env.VITE_ENABLE_LOGGING === 'true') {
      console.error('🚨 API Request Error:', error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    if (import.meta.env.VITE_ENABLE_LOGGING === 'true') {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    if (import.meta.env.VITE_ENABLE_LOGGING === 'true') {
      console.error('🚨 API Response Error:', error.response?.status, error.response?.data || error.message);

      // Handle common error cases
      if (error.response?.status === 401) {
        console.warn('🔒 Unauthorized access - redirecting to login');
        // Could redirect to login page here if needed
      } else if (error.response?.status === 500) {
        console.error('🔥 Server error occurred');
      } else if (error.code === 'ECONNABORTED') {
        console.error('⏰ Request timeout');
      } else if (error.code === 'ERR_NETWORK') {
        console.error('🌐 Network error - check if backend is running');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };
