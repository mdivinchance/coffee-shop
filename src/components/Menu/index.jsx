import React, { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useCart } from '../../contexts/CartContext';

// Sample menu data
const sampleMenuItems = [
  {
    id: '1',
    name: 'Espresso',
    category: 'hot-beverages',
    price: 2.50,
    image: '/api/placeholder/300/200',
    available: true,
    description: 'Rich and bold espresso shot'
  },
  {
    id: '2',
    name: 'Cappuccino',
    category: 'hot-beverages',
    price: 4.50,
    image: '/api/placeholder/300/200',
    available: true,
    description: 'Espresso with steamed milk and foam'
  },
  {
    id: '3',
    name: 'Iced Coffee',
    category: 'cold-beverages',
    price: 3.50,
    image: '/api/placeholder/300/200',
    available: true,
    description: 'Refreshing cold brew coffee'
  }
];

const Menu = () => {
  const { t } = useI18n();
  const { addItem, getTotalItems } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredItems = selectedCategory === 'all' 
    ? sampleMenuItems 
    : sampleMenuItems.filter(item => item.category === selectedCategory);

  const totalCartItems = getTotalItems();

  const handleAddToCart = (item) => {
    if (item.available) {
      addItem(item);
    }
  };

  return (
    <section id="menu" className="py-20 bg-gray-50 dark:bg-gray-800">
      <div className="max-w-site mx-auto px-4">
        <div className="text-center">
          <h2 className="section-title dark:text-white">{t('menu.title')}</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {t('menu.description')}
          </p>
        </div>

        {/* Menu Items Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-700 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              {/* Item Image */}
              <div className="relative h-48 bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                <svg className="w-16 h-16 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
              </div>

              {/* Item Details */}
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {item.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                  {item.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary dark:text-secondary">
                    ${parseFloat(item.price || 0).toFixed(2)}
                  </span>
                  
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="btn-primary px-4 py-2 text-sm hover:scale-105 transform transition-all duration-300"
                  >
                    {t('menu.addToCart')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        {totalCartItems > 0 && (
          <div className="mt-16 text-center">
            <div className="inline-flex items-center bg-secondary text-white px-8 py-4 rounded-full shadow-lg">
              <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8" />
              </svg>
              <span className="font-semibold">
                {totalCartItems} {t('menu.itemsInCart')}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Menu;
