import React, { useState, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useCart } from '../../contexts/CartContext';
import menuService from '../../services/menuService';
import BookingModal from '../BookingModal';
import { API_BASE_URL } from '../../config/api';

// Helper function to get the correct image URL
const getImageUrl = (item) => {
  // Priority 1: Use actual uploaded image from database
  if (item.image_url) {
    // If it's a relative path, prepend the API base URL
    if (item.image_url.startsWith('/')) {
      return `${API_BASE_URL}${item.image_url}`;
    }
    // If it's already a full URL, use it as is
    return item.image_url;
  }

  // Priority 2: Use sample image for local data
  if (item.image) {
    return item.image;
  }

  // Priority 3: Category-based fallback images from frontend
  const categoryImages = {
    'hot-beverages': '/images/hot-beverages.png',
    'cold-beverages': '/images/cold-beverages.png',
    'desserts': '/images/desserts.png',
    'special-combo': '/images/special-combo.png',
    'refreshments': '/images/refreshment.png'
  };

  return categoryImages[item.category] || '/images/hot-beverages.png';
};

// Menu data with real images
const sampleMenuItems = [
  // Hot Beverages
  {
    id: '1',
    name: 'Espresso',
    category: 'hot-beverages',
    price: 2.50,
    image: '/images/hot-beverages.png',
    available: true,
    description: 'Rich and bold espresso shot'
  },
  {
    id: '2',
    name: 'Cappuccino',
    category: 'hot-beverages',
    price: 4.50,
    image: '/images/hot-beverages.png',
    available: true,
    description: 'Espresso with steamed milk and foam'
  },
  {
    id: '3',
    name: 'Latte',
    category: 'hot-beverages',
    price: 4.00,
    image: '/images/hot-beverages.png',
    available: true,
    description: 'Smooth espresso with steamed milk'
  },
  // Cold Beverages
  {
    id: '4',
    name: 'Iced Coffee',
    category: 'cold-beverages',
    price: 3.50,
    image: '/images/cold-beverages.png',
    available: true,
    description: 'Refreshing cold brew coffee'
  },
  {
    id: '5',
    name: 'Frappuccino',
    category: 'cold-beverages',
    price: 5.50,
    image: '/images/cold-beverages.png',
    available: true,
    description: 'Blended coffee with ice and cream'
  },
  // Desserts
  {
    id: '6',
    name: 'Chocolate Cake',
    category: 'desserts',
    price: 6.00,
    image: '/images/desserts.png',
    available: true,
    description: 'Rich chocolate cake slice'
  },
  {
    id: '7',
    name: 'Cheesecake',
    category: 'desserts',
    price: 5.50,
    image: '/images/desserts.png',
    available: true,
    description: 'Creamy New York style cheesecake'
  },
  // Special Combo
  {
    id: '8',
    name: 'Coffee & Pastry Combo',
    category: 'special-combo',
    price: 8.50,
    image: '/images/special-combo.png',
    available: true,
    description: 'Coffee of choice with fresh pastry'
  },
  // Refreshments
  {
    id: '9',
    name: 'Fresh Juice',
    category: 'refreshments',
    price: 4.00,
    image: '/images/refreshment.png',
    available: true,
    description: 'Freshly squeezed seasonal juice'
  }
];

const Menu = () => {
  const { t } = useI18n();
  const { addItem, removeItem, updateQuantity, getTotalItems, isInCart, getItemQuantity } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [menuItems, setMenuItems] = useState(sampleMenuItems || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await menuService.getMenuItems({
          category: selectedCategory === 'all' ? undefined : selectedCategory,
          limit: 50
        });

        if (result.success) {
          setMenuItems(result.data);
          setError(null);
        } else {
          console.warn('Failed to fetch menu items, using fallback data');
          setError(result.error);
          // Use sample data as fallback
          setMenuItems(sampleMenuItems || []);
        }
      } catch (err) {
        console.error('Error fetching menu items:', err);
        setError('Failed to load menu items');
        // Use sample data as fallback
        setMenuItems(sampleMenuItems || []);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [selectedCategory]);

  const filteredItems = selectedCategory === 'all'
    ? (menuItems || [])
    : (menuItems || []).filter(item => item && item.category === selectedCategory);

  const totalCartItems = getTotalItems();

  const handleAddToCart = (item) => {
    // Check both available (sample data) and is_available (API data)
    if (item.available !== false && item.is_available !== 0) {
      addItem(item);
    }
  };

  return (
    <section id="menu" className="py-16 pb-32 text-dark relative" style={{
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
    }}>
      {/* Top gradient border */}
      <div className="absolute top-0 left-0 right-0 h-1" style={{
        background: 'linear-gradient(90deg, #3b141c, #f3961c)'
      }}></div>

      <div className="max-w-site mx-auto px-4">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-dark mb-8">{t('menu.title')}</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {t('menu.description')}
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <button
            onClick={() => setSelectedCategory('all')}
            style={{
              padding: '10px 18px',
              color: selectedCategory === 'all' ? '#3b141c' : '#fff',
              fontSize: '1.12rem',
              borderRadius: '30px',
              transition: '0.3s ease',
              background: selectedCategory === 'all' ? '#f3961c' : '#3b141c',
              border: 'none',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              if (selectedCategory !== 'all') {
                e.target.style.color = '#3b141c';
                e.target.style.background = '#f3961c';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedCategory !== 'all') {
                e.target.style.color = '#fff';
                e.target.style.background = '#3b141c';
              }
            }}
          >
            All Items
          </button>
          {['hot-beverages', 'cold-beverages', 'desserts', 'special-combo', 'refreshments'].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '10px 18px',
                color: selectedCategory === category ? '#3b141c' : '#fff',
                fontSize: '1.12rem',
                borderRadius: '30px',
                transition: '0.3s ease',
                background: selectedCategory === category ? '#f3961c' : '#3b141c',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                if (selectedCategory !== category) {
                  e.target.style.color = '#3b141c';
                  e.target.style.background = '#f3961c';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategory !== category) {
                  e.target.style.color = '#fff';
                  e.target.style.background = '#3b141c';
                }
              }}
            >
              {t(`menu.categories.${category}`)}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-16 text-center">
            <div className="inline-flex items-center px-6 py-3 bg-white rounded-full shadow-lg">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-gray-700">Loading menu items...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="mt-16 text-center">
            <div className="inline-flex items-center px-6 py-3 bg-red-50 text-red-700 rounded-full shadow-lg">
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Menu Items Grid */}
        {!loading && (
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.length > 0 ? filteredItems.map((item) => {
              const itemQuantity = getItemQuantity(item.id);
              const itemInCart = isInCart(item.id);

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border-2 cursor-pointer relative ${
                    itemInCart ? 'border-secondary bg-gradient-to-br from-white to-gray-50' : 'border-transparent hover:border-primary'
                  }`}
                >
                  {/* Cart Status Indicator */}
                  {itemInCart && (
                    <div className="absolute top-4 right-4 bg-secondary text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold z-10">
                      ✓
                    </div>
                  )}

                  {/* Item Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={getImageUrl(item)}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        console.log(`Image failed to load: ${e.target.src}`);
                        // Try category-based fallback
                        const categoryImages = {
                          'hot-beverages': '/images/hot-beverages.png',
                          'cold-beverages': '/images/cold-beverages.png',
                          'desserts': '/images/desserts.png',
                          'special-combo': '/images/special-combo.png',
                          'refreshments': '/images/refreshment.png'
                        };
                        const fallbackImage = categoryImages[item.category] || '/images/hot-beverages.png';
                        if (e.target.src !== fallbackImage) {
                          e.target.src = fallbackImage;
                        }
                      }}
                    />
                  </div>

                  {/* Item Details */}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-dark mb-2">
                      {item.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">
                        ${parseFloat(item.price || 0).toFixed(2)}
                      </span>

                      {/* Quantity Controls or Add Button */}
                      {itemInCart ? (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(item.id, itemQuantity - 1)}
                            className="quantity-btn"
                            style={{
                              background: '#3b141c',
                              color: '#fff',
                              border: 'none',
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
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
                            minWidth: '40px',
                            textAlign: 'center'
                          }}>
                            {itemQuantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, itemQuantity + 1)}
                            className="quantity-btn"
                            style={{
                              background: '#3b141c',
                              color: '#fff',
                              border: 'none',
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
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
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAddToCart(item)}
                          disabled={item.available === false}
                          className="add-to-cart-btn"
                          style={{
                            background: item.available === false ? '#ccc' : '#3b141c',
                            color: '#fff',
                            border: 'none',
                            padding: '0.6rem 1.2rem',
                            borderRadius: '8px',
                            fontWeight: '500',
                            cursor: item.available === false ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (item.available !== false) {
                              e.target.style.background = '#f3961c';
                              e.target.style.transform = 'translateY(-2px)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (item.available !== false) {
                              e.target.style.background = '#3b141c';
                              e.target.style.transform = 'translateY(0)';
                            }
                          }}
                        >
                          {item.available === false
                            ? t('menu.unavailable')
                            : t('menu.addToCart')
                          }
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="col-span-full text-center py-12">
                <div className="text-6xl mb-4">☕</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No menu items found</h3>
                <p className="text-gray-500">Try selecting a different category or check back later.</p>
              </div>
            )}
          </div>
        )}

        {/* Cart Summary */}
        {totalCartItems > 0 && (
          <div className="mt-16 text-center">
            <div className="inline-flex items-center bg-secondary text-white px-8 py-4 rounded-full shadow-lg">
              <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8" />
              </svg>
              <span className="font-semibold mr-4">
                {totalCartItems} {t('menu.itemsInCart')}
              </span>
              <button
                onClick={() => setIsBookingModalOpen(true)}
                className="view-cart-btn"
                style={{
                  background: '#fff',
                  color: '#3b141c',
                  border: '2px solid #fff',
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#fff';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#fff';
                  e.target.style.color = '#3b141c';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {t('menu.viewCart')}
              </button>
            </div>
          </div>
        )}

        {/* Booking Modal */}
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
        />
      </div>
    </section>
  );
};

export default Menu;
