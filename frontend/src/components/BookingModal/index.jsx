import React, { useState, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useCart } from '../../contexts/CartContext';
import bookingService from '../../services/bookingService';

const BookingModal = ({ isOpen, onClose }) => {
  const { t } = useI18n();
  const { items, getTotalPrice, clearCart, updateQuantity, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    bookingDate: '',
    bookingTime: '',
    notes: ''
  });

  // Get tomorrow's date as minimum booking date
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Fetch available time slots when date changes
  useEffect(() => {
    if (formData.bookingDate) {
      const fetchTimeSlots = async () => {
        const result = await bookingService.getAvailableTimeSlots(formData.bookingDate);
        if (result.success) {
          setAvailableTimeSlots(result.data);
        }
      };
      fetchTimeSlots();
    }
  }, [formData.bookingDate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear field-specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setErrors({});

    try {
      // Format booking data
      const bookingData = bookingService.formatBookingData(items, formData);
      
      // Submit booking
      const result = await bookingService.createBooking(bookingData);
      
      if (result.success) {
        setSuccess(true);
        clearCart();
        
        // Close modal after 3 seconds
        setTimeout(() => {
          setSuccess(false);
          onClose();
          // Reset form
          setFormData({
            customerName: '',
            customerEmail: '',
            customerPhone: '',
            bookingDate: '',
            bookingTime: '',
            notes: ''
          });
        }, 3000);
      } else {
        setError(result.error);
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (err) {
      console.error('Booking error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('booking.title')}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#3b141c',
              fontSize: '1.5rem',
              cursor: 'pointer',
              transition: '0.3s ease',
              padding: '5px',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#f3961c';
              e.target.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'none';
              e.target.style.color = '#3b141c';
            }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-green-700 font-medium">{t('messages.bookingSuccess')}</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-red-700">{error}</span>
              </div>
            </div>
          )}

          {/* Cart Summary */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t('booking.cartSummary')}
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-600 last:border-b-0">
                  <div className="flex-1">
                    <span className="font-medium text-gray-900 dark:text-white block">{item.name}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">${parseFloat(item.price || 0).toFixed(2)} each</span>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3 mx-4">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="quantity-btn"
                      style={{
                        background: '#3b141c',
                        color: '#fff',
                        border: 'none',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#f3961c';
                        e.target.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#3b141c';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      -
                    </button>
                    <span className="quantity-display" style={{
                      background: '#f8f9fa',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '15px',
                      fontWeight: '600',
                      minWidth: '32px',
                      textAlign: 'center',
                      color: '#3b141c'
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="quantity-btn"
                      style={{
                        background: '#3b141c',
                        color: '#fff',
                        border: 'none',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#f3961c';
                        e.target.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#3b141c';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      title="Remove item"
                      style={{
                        background: '#dc3545',
                        color: '#fff',
                        border: 'none',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        marginLeft: '8px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#c82333';
                        e.target.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#dc3545';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="font-semibold text-primary dark:text-secondary">
                      ${(parseFloat(item.price || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
              <div className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {t('booking.total')}
                  </span>
                  <span className="text-lg font-bold text-primary dark:text-secondary">
                    ${getTotalPrice().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Name */}
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('booking.customerName')}
                </label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  required
                  className={`input-field ${errors.customerName ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder={t('booking.customerName')}
                />
                {errors.customerName && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>
                )}
              </div>

              {/* Customer Email */}
              <div>
                <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('booking.email')}
                </label>
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleInputChange}
                  required
                  className={`input-field ${errors.customerEmail ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder={t('booking.email')}
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerEmail}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Phone */}
              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('booking.phone')}
                </label>
                <input
                  type="tel"
                  id="customerPhone"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleInputChange}
                  required
                  className={`input-field ${errors.customerPhone ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder={t('booking.phone')}
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-sm text-red-600">{errors.customerPhone}</p>
                )}
              </div>

              {/* Booking Date */}
              <div>
                <label htmlFor="bookingDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('booking.bookingDate')}
                </label>
                <input
                  type="date"
                  id="bookingDate"
                  name="bookingDate"
                  value={formData.bookingDate}
                  onChange={handleInputChange}
                  min={getTomorrowDate()}
                  required
                  className={`input-field ${errors.bookingDate ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
                {errors.bookingDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.bookingDate}</p>
                )}
              </div>
            </div>

            {/* Booking Time */}
            <div>
              <label htmlFor="bookingTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('booking.bookingTime')}
              </label>
              <select
                id="bookingTime"
                name="bookingTime"
                value={formData.bookingTime}
                onChange={handleInputChange}
                required
                className={`input-field ${errors.bookingTime ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">{t('booking.bookingTime')}</option>
                {availableTimeSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              {errors.bookingTime && (
                <p className="mt-1 text-sm text-red-600">{errors.bookingTime}</p>
              )}
            </div>

            {/* Special Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('booking.specialRequests')}
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="input-field resize-vertical"
                placeholder={t('booking.specialRequests')}
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1"
                style={{
                  background: '#ccc',
                  color: '#252525',
                  border: 'none',
                  padding: '0.8rem 1.5rem',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#bbb';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#ccc';
                }}
              >
                {t('booking.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1"
                style={{
                  background: loading ? '#ccc' : '#3b141c',
                  color: '#fff',
                  border: 'none',
                  padding: '0.8rem 1.5rem',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.background = '#f3961c';
                    e.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.background = '#3b141c';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('messages.loading')}
                  </div>
                ) : (
                  t('booking.submitBooking')
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
