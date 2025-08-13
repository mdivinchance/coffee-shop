// Mobile menu functionality
const navLinks = document.querySelectorAll(".nav-menu .nav-link");
const menuOpenButton = document.querySelector("#menu-open-button");
const menuCloseButton = document.querySelector("#menu-close-button");

menuOpenButton.addEventListener("click", () => {
    // Toggle mobile menu visibility
    document.body.classList.toggle("show-mobile-menu");
});

// Close menu when the close button is clicked
menuCloseButton.addEventListener("click", () => menuOpenButton.click());

// Close menu when the nav link is clicked
navLinks.forEach(link => {
    link.addEventListener("click", () => menuOpenButton.click());
});

// Contact form functionality
const contactForm = document.getElementById('contact-form');
const contactMessage = document.getElementById('contact-message');

function showContactMessage(text, type) {
    contactMessage.textContent = text;
    contactMessage.className = `contact-message ${type}`;
    contactMessage.style.display = 'block';

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            contactMessage.style.display = 'none';
        }, 5000);
    }
}

function hideContactMessage() {
    contactMessage.style.display = 'none';
}

if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideContactMessage();

        // Get form data
        const formData = new FormData(this);
        const data = {
            name: formData.get('name').trim(),
            email: formData.get('email').trim(),
            message: formData.get('message').trim()
        };

        // Client-side validation
        if (!data.name) {
            showContactMessage('Please enter your name', 'error');
            this.querySelector('input[name="name"]').focus();
            return;
        }

        if (!data.email) {
            showContactMessage('Please enter your email', 'error');
            this.querySelector('input[name="email"]').focus();
            return;
        }

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showContactMessage('Please enter a valid email address', 'error');
            this.querySelector('input[name="email"]').focus();
            return;
        }

        if (!data.message || data.message.length < 10) {
            showContactMessage('Please enter a message (at least 10 characters)', 'error');
            this.querySelector('textarea[name="message"]').focus();
            return;
        }

        // Submit form
        const submitButton = this.querySelector('.submit-button');
        const originalText = submitButton.textContent;

        try {
            submitButton.textContent = 'Sending...';
            submitButton.disabled = true;

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showContactMessage(result.message, 'success');
                contactForm.reset();
            } else {
                showContactMessage(result.message || 'Failed to send message. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Contact form error:', error);
            showContactMessage('Network error. Please check your connection and try again.', 'error');
        } finally {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80, // Adjust for fixed header
                behavior: 'smooth'
            });
        }
    });
});

// Admin access keyboard shortcut (Ctrl+Shift+A)
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        window.location.href = '/admin-login';
    }
});

// Check if user is logged in as admin and show admin panel link
async function checkAdminStatus() {
    try {
        const response = await fetch('/api/admin/check', {
            credentials: 'include'
        });
        const result = await response.json();

        if (result.success && result.authenticated) {
            showAdminPanelLink();
        }
    } catch (error) {
        // Silently fail - user is not admin or not logged in
    }
}

function showAdminPanelLink() {
    // Create admin panel button in the header
    const header = document.querySelector('.header');
    if (header && !document.querySelector('.admin-panel-btn')) {
        const adminBtn = document.createElement('a');
        adminBtn.href = '/admin-dashboard';
        adminBtn.className = 'admin-panel-btn';
        adminBtn.innerHTML = '⚙️ Admin Panel';
        adminBtn.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            text-decoration: none;
            font-size: 14px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
        `;

        adminBtn.addEventListener('mouseenter', function() {
            this.style.background = 'var(--secondary-color)';
            this.style.transform = 'translateY(-2px)';
        });

        adminBtn.addEventListener('mouseleave', function() {
            this.style.background = 'var(--primary-color)';
            this.style.transform = 'translateY(0)';
        });

        document.body.appendChild(adminBtn);
    }
}

// Check admin status when page loads
document.addEventListener('DOMContentLoaded', function() {
    checkAdminStatus();
    initializeNavigation();
});

// Gallery image zoom effect
const galleryImages = document.querySelectorAll('.gallery-image');
galleryImages.forEach(image => {
    image.addEventListener('click', function() {
        // Create modal for image zoom
        const modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.zIndex = '1000';
        modal.style.cursor = 'pointer';
        
        const modalImage = document.createElement('img');
        modalImage.src = this.src;
        modalImage.style.maxWidth = '90%';
        modalImage.style.maxHeight = '90%';
        modalImage.style.borderRadius = '8px';
        
        modal.appendChild(modalImage);
        document.body.appendChild(modal);
        
        // Close modal on click
        modal.addEventListener('click', function() {
            document.body.removeChild(modal);
        });
    });
});

// Navigation improvements
function initializeNavigation() {
    // Back to top button functionality
    const backToTopBtn = document.getElementById('backToTop');

    // Show/hide navigation elements based on scroll position
    window.addEventListener('scroll', function() {
        const scrollPosition = window.pageYOffset;

        // Back to top button
        if (scrollPosition > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }

        // Update active navigation link based on scroll position
        updateActiveNavLink();
    });

    // Back to top button click handler
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Smooth scrolling for all navigation links (main nav and buttons)
    const navLinks = document.querySelectorAll('.nav-link[href^="#"], .button[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');

            if (targetId === '#') {
                // Home link - scroll to top
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            } else {
                // Section link - scroll to section
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = targetSection.offsetTop - headerHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// Update active navigation link based on current section
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const headerHeight = document.querySelector('header').offsetHeight;

    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - headerHeight - 50;
        const sectionHeight = section.offsetHeight;

        if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });

    // If we're at the top of the page, highlight home
    if (window.pageYOffset < 100) {
        currentSection = 'home';
    }

    // Update active class on navigation links
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');

        if ((href === '#' && currentSection === 'home') ||
            (href === `#${currentSection}` && currentSection !== '')) {
            link.classList.add('active');
        }
    });
}

// Update active navigation link on scroll
window.addEventListener('scroll', updateActiveNavLink);
updateActiveNavLink(); // Call once on page load

// Dynamic Menu Loading and Booking System
let menuItems = [];
let bookingCart = [];

// Load menu items from API
async function loadMenuItems() {
    const menuList = document.querySelector('.menu-list');
    if (!menuList) return;

    try {
        // Show loading state
        showMenuLoading();

        const response = await fetch('/api/menu');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
            console.log('🍽️ Raw menu data received:', result.data);
            menuItems = result.data.filter(item => item.is_available);
            console.log('🍽️ Available menu items:', menuItems);

            // Add a small delay to show loading animation
            setTimeout(() => {
                displayMenuItems();
            }, 500);
        } else {
            throw new Error(result.message || 'Failed to load menu items');
        }
    } catch (error) {
        console.error('Error loading menu items:', error);
        showMenuError(error.message);
    }
}

// Show loading state for menu
function showMenuLoading() {
    const menuList = document.querySelector('.menu-list');
    if (!menuList) return;

    menuList.innerHTML = `
        <div class="menu-loading">
            <div class="loading-spinner"></div>
            <div class="loading-message">Loading our delicious menu...</div>
            <div class="loading-submessage">Please wait while we fetch the latest items</div>
        </div>
    `;
}

// Show skeleton loading for menu
function showMenuSkeleton() {
    const menuList = document.querySelector('.menu-list');
    if (!menuList) return;

    const skeletonItems = Array.from({ length: 6 }, (_, i) => `
        <li class="skeleton-item">
            <div class="skeleton-image"></div>
            <div class="skeleton-title"></div>
            <div class="skeleton-description"></div>
            <div class="skeleton-description"></div>
            <div class="skeleton-footer">
                <div class="skeleton-price"></div>
                <div class="skeleton-button"></div>
            </div>
        </li>
    `).join('');

    menuList.innerHTML = `<div class="menu-skeleton">${skeletonItems}</div>`;
}

// Show error state for menu
function showMenuError(errorMessage) {
    const menuList = document.querySelector('.menu-list');
    if (!menuList) return;

    menuList.innerHTML = `
        <div class="menu-error">
            <div class="menu-error-icon">☕</div>
            <div class="menu-error-message">Oops! Couldn't load the menu</div>
            <div class="menu-error-submessage">${errorMessage}</div>
            <button class="retry-button" onclick="loadMenuItems()">
                <i class="fas fa-redo"></i> Try Again
            </button>
        </div>
    `;
}

// Display menu items in the menu section
function displayMenuItems() {
    const menuList = document.querySelector('.menu-list');
    if (!menuList) return;

    // Handle empty menu state
    if (menuItems.length === 0) {
        menuList.innerHTML = `
            <div class="menu-error">
                <div class="menu-error-icon">🍽️</div>
                <div class="menu-error-message">No menu items available</div>
                <div class="menu-error-submessage">Our menu is currently being updated. Please check back soon!</div>
                <button class="retry-button" onclick="loadMenuItems()">
                    <i class="fas fa-redo"></i> Refresh Menu
                </button>
            </div>
        `;
        return;
    }

    menuList.innerHTML = '';

    // Display all items in a single unified list (no category grouping)
    menuItems.forEach(item => {
        const cartItem = bookingCart.find(c => c.menuItemId === item.id);
        const isInCart = !!cartItem;
        const quantity = cartItem ? cartItem.quantity : 0;

        const menuItemElement = document.createElement('li');
        menuItemElement.className = `menu-item ${isInCart ? 'in-cart' : ''}`;
        menuItemElement.setAttribute('data-item-id', item.id);

        menuItemElement.innerHTML = `
            <img src="${getReliableImageUrl(item.image_url, item.category)}"
                 alt="${item.name}"
                 class="menu-image"
                 onerror="handleImageError(this, '${item.category}')"
            <div class="menu-content">
                <div class="menu-header">
                    <h3 class="name">${item.name}</h3>
                </div>
                <p class="text">${item.description || 'Delicious coffee shop item'}</p>
                <div class="menu-footer">
                    <span class="price">$${parseFloat(item.price).toFixed(2)}</span>
                    <button class="add-to-cart-btn ${isInCart ? 'added' : ''}"
                            onclick="addToCart(${item.id})"
                            ${!item.is_available ? 'disabled' : ''}>
                        ${!item.is_available ?
                            (window.i18nThemeManager ? window.i18nThemeManager.translate('menu.unavailable') : 'Unavailable') :
                            isInCart ?
                                (window.i18nThemeManager ? window.i18nThemeManager.translate('menu.addMore') : 'Add More') :
                                (window.i18nThemeManager ? window.i18nThemeManager.translate('menu.addToCart') : 'Add to Cart')
                        }
                    </button>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-display">${quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `;
        menuList.appendChild(menuItemElement);
    });
}

// Add item to booking cart
function addToCart(itemId) {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return;

    const existingItem = bookingCart.find(c => c.menuItemId === itemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        bookingCart.push({
            menuItemId: itemId,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }

    updateCartDisplay();
    updateMenuItemDisplay(itemId);

    // Show visual feedback
    showAddToCartFeedback(itemId);

    // Auto-show booking modal for first item
    if (bookingCart.length === 1 && bookingCart[0].quantity === 1) {
        setTimeout(() => showBookingModal(), 500);
    }
}

// Update quantity of item in cart
function updateQuantity(itemId, change) {
    const existingItem = bookingCart.find(c => c.menuItemId === itemId);
    if (!existingItem) return;

    existingItem.quantity += change;

    if (existingItem.quantity <= 0) {
        // Remove item from cart
        const index = bookingCart.findIndex(c => c.menuItemId === itemId);
        bookingCart.splice(index, 1);
    }

    updateCartDisplay();
    updateMenuItemDisplay(itemId);
}

// Update individual menu item display
function updateMenuItemDisplay(itemId) {
    const menuItemElement = document.querySelector(`[data-item-id="${itemId}"]`);
    if (!menuItemElement) return;

    const cartItem = bookingCart.find(c => c.menuItemId === itemId);
    const isInCart = !!cartItem;
    const quantity = cartItem ? cartItem.quantity : 0;

    // Update classes
    menuItemElement.className = `menu-item ${isInCart ? 'in-cart' : ''}`;

    // Update button text and state
    const addBtn = menuItemElement.querySelector('.add-to-cart-btn');
    addBtn.className = `add-to-cart-btn ${isInCart ? 'added' : ''}`;
    addBtn.textContent = isInCart ?
        (window.i18nThemeManager ? window.i18nThemeManager.translate('menu.addMore') : 'Add More') :
        (window.i18nThemeManager ? window.i18nThemeManager.translate('menu.addToCart') : 'Add to Cart');

    // Update quantity display
    const quantityDisplay = menuItemElement.querySelector('.quantity-display');
    if (quantityDisplay) {
        quantityDisplay.textContent = quantity;
    }
}

// Show visual feedback when item is added
function showAddToCartFeedback(itemId) {
    const menuItemElement = document.querySelector(`[data-item-id="${itemId}"]`);
    if (!menuItemElement) return;

    // Add animation class
    menuItemElement.style.transform = 'scale(1.05)';
    menuItemElement.style.transition = 'transform 0.2s ease';

    setTimeout(() => {
        menuItemElement.style.transform = '';
    }, 200);
}

// Update cart display
function updateCartDisplay() {
    const cartCount = bookingCart.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = bookingCart.reduce((total, item) => total + (item.price * item.quantity), 0);

    // Update cart summary in menu section
    const cartSummary = document.getElementById('cart-summary');
    const cartCountElement = document.getElementById('cart-count');

    if (cartSummary && cartCountElement) {
        cartCountElement.textContent = cartCount;
        cartSummary.style.display = cartCount > 0 ? 'flex' : 'none';

        // Update cart summary styling
        if (cartCount > 0) {
            cartSummary.style.background = 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))';
            cartSummary.style.color = 'white';
            cartSummary.style.padding = '1rem 1.5rem';
            cartSummary.style.borderRadius = '25px';
            cartSummary.style.boxShadow = '0 4px 15px rgba(139, 69, 19, 0.3)';
            cartSummary.style.alignItems = 'center';
            cartSummary.style.gap = '1rem';
            cartSummary.style.marginTop = '1rem';
        }
    }

    // Update cart items display in modal
    const cartItems = document.getElementById('cart-items');
    if (cartItems) {
        if (bookingCart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        } else {
            cartItems.innerHTML = '';
            bookingCart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <span class="item-name">${item.name}</span>
                    <div class="item-controls">
                        <button onclick="updateCartQuantity(${item.menuItemId}, -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button onclick="updateCartQuantity(${item.menuItemId}, 1)">+</button>
                        <span class="item-total">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });
        }
    }

    // Update total
    const cartTotalElement = document.getElementById('cart-total');
    if (cartTotalElement) {
        cartTotalElement.textContent = `$${cartTotal.toFixed(2)}`;
    }
}

// Update cart item quantity
function updateCartQuantity(itemId, change) {
    const item = bookingCart.find(c => c.menuItemId === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        bookingCart = bookingCart.filter(c => c.menuItemId !== itemId);
    }

    updateCartDisplay();
}

// Enhanced Booking Modal Functions
function showBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (modal && bookingCart.length > 0) {
        modal.style.display = 'block';
        showStep(1);
        updateCartDisplay();
    } else if (bookingCart.length === 0) {
        alert('Please add items to your cart before booking.');
    }
}

function hideBookingModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
        modal.style.display = 'none';
        resetBookingForm();
    }
}

function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.booking-step').forEach(step => {
        step.classList.remove('active');
    });

    // Hide all step indicators
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });

    // Show current step
    document.getElementById(`step-${stepNumber}`).classList.add('active');
    document.querySelector(`[data-step="${stepNumber}"]`).classList.add('active');

    // Update modal title
    const titles = {
        1: 'Your Order',
        2: 'Booking Details',
        3: 'Confirm Booking'
    };
    document.getElementById('booking-modal-title').textContent = titles[stepNumber] || 'Booking';
}

function nextStep(stepNumber) {
    if (stepNumber === 2) {
        showStep(2);
        setMinBookingDate();
    }
}

function previousStep(stepNumber) {
    showStep(stepNumber);
}

function resetBookingForm() {
    document.getElementById('booking-form').reset();
    clearValidationErrors();
    showStep(1);
}

// Enhanced Submit Booking Function
async function submitBooking() {
    if (bookingCart.length === 0) {
        alert('Please add items to your cart before booking.');
        return;
    }

    const form = document.getElementById('booking-form');
    const formData = new FormData(form);

    const bookingData = {
        customerName: formData.get('customerName'),
        customerEmail: formData.get('customerEmail'),
        customerPhone: formData.get('customerPhone') || '',
        bookingDate: formData.get('bookingDate'),
        bookingTime: formData.get('bookingTime'),
        notes: formData.get('notes') || '',
        items: bookingCart.map(item => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity
        }))
    };

    const submitButton = document.getElementById('final-submit-btn');
    const originalText = submitButton.textContent;

    try {
        submitButton.textContent = 'Processing...';
        submitButton.disabled = true;

        const response = await fetch('/api/booking', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();

        if (result.success) {
            showBookingSuccess(result.bookingId, result.totalAmount);
        } else {
            alert(`Booking failed: ${result.message}`);
        }
    } catch (error) {
        console.error('Booking error:', error);
        alert('Failed to create booking. Please check your connection and try again.');
    } finally {
        submitButton.textContent = originalText;
        submitButton.disabled = false;
    }
}

function showBookingSuccess(bookingId, totalAmount) {
    // Hide all steps
    document.querySelectorAll('.booking-step').forEach(step => {
        step.classList.remove('active');
    });

    // Show success step
    document.getElementById('step-success').classList.add('active');

    // Update success details
    document.getElementById('success-booking-id').textContent = `#${bookingId}`;

    // Update modal title
    document.getElementById('booking-modal-title').textContent = 'Booking Confirmed!';

    // Hide step indicators
    document.querySelector('.booking-steps').style.display = 'none';
}

function closeBookingSuccess() {
    // Reset everything
    bookingCart = [];
    updateCartDisplay();
    hideBookingModal();

    // Show step indicators again
    document.querySelector('.booking-steps').style.display = 'flex';

    // Scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Enhanced Booking Validation and Review Functions
function validateBookingForm() {
    clearValidationErrors();
    let isValid = true;

    // Validate customer name
    const customerName = document.getElementById('customerName').value.trim();
    if (!customerName) {
        showValidationError('customerName', 'Full name is required');
        isValid = false;
    } else if (customerName.length < 2) {
        showValidationError('customerName', 'Name must be at least 2 characters');
        isValid = false;
    }

    // Validate email
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customerEmail) {
        showValidationError('customerEmail', 'Email address is required');
        isValid = false;
    } else if (!emailRegex.test(customerEmail)) {
        showValidationError('customerEmail', 'Please enter a valid email address');
        isValid = false;
    }

    // Validate phone (optional but if provided, should be valid)
    const customerPhone = document.getElementById('customerPhone').value.trim();
    if (customerPhone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(customerPhone.replace(/[\s\-\(\)]/g, ''))) {
            showValidationError('customerPhone', 'Please enter a valid phone number');
            isValid = false;
        }
    }

    // Validate booking date
    const bookingDate = document.getElementById('bookingDate').value;
    if (!bookingDate) {
        showValidationError('bookingDate', 'Booking date is required');
        isValid = false;
    } else {
        const selectedDate = new Date(bookingDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            showValidationError('bookingDate', 'Booking date cannot be in the past');
            isValid = false;
        }
    }

    // Validate booking time
    const bookingTime = document.getElementById('bookingTime').value;
    if (!bookingTime) {
        showValidationError('bookingTime', 'Booking time is required');
        isValid = false;
    }

    return isValid;
}

function showValidationError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}-error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    const field = document.getElementById(fieldId);
    if (field) {
        field.style.borderColor = '#dc3545';
    }
}

function clearValidationErrors() {
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
        error.textContent = '';
    });

    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.style.borderColor = '';
    });
}

function reviewBooking() {
    if (!validateBookingForm()) {
        return;
    }

    // Populate confirmation step
    populateBookingConfirmation();
    showStep(3);
}

function populateBookingConfirmation() {
    // Populate order items
    const finalOrderItems = document.getElementById('final-order-items');
    finalOrderItems.innerHTML = '';

    let total = 0;
    bookingCart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const orderItem = document.createElement('div');
        orderItem.className = 'final-order-item';
        orderItem.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <span> × ${item.quantity}</span>
            </div>
            <span>$${itemTotal.toFixed(2)}</span>
        `;
        finalOrderItems.appendChild(orderItem);
    });

    document.getElementById('final-total-amount').textContent = `$${total.toFixed(2)}`;

    // Populate booking details
    document.getElementById('confirm-name').textContent = document.getElementById('customerName').value;
    document.getElementById('confirm-email').textContent = document.getElementById('customerEmail').value;

    const phone = document.getElementById('customerPhone').value;
    document.getElementById('confirm-phone').textContent = phone || 'Not provided';

    const date = new Date(document.getElementById('bookingDate').value);
    document.getElementById('confirm-date').textContent = date.toLocaleDateString();

    const timeValue = document.getElementById('bookingTime').value;
    const timeText = document.querySelector(`#bookingTime option[value="${timeValue}"]`).textContent;
    document.getElementById('confirm-time').textContent = timeText;

    const notes = document.getElementById('notes').value.trim();
    const notesRow = document.getElementById('confirm-notes-row');
    if (notes) {
        document.getElementById('confirm-notes').textContent = notes;
        notesRow.style.display = 'flex';
    } else {
        notesRow.style.display = 'none';
    }
}

function setMinBookingDate() {
    const bookingDateInput = document.getElementById('bookingDate');
    if (bookingDateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        bookingDateInput.min = tomorrow.toISOString().split('T')[0];
    }
}

// Initialize menu loading when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Show initial loading state
    showMenuLoading();

    // Load menu items
    loadMenuItems();
    setMinBookingDate();

    // Update cart display on page load
    updateCartDisplay();
});

// ===== INTERNATIONALIZATION INTEGRATION =====

// Listen for language changes to update dynamic content
document.addEventListener('languageChanged', (event) => {
    const { language, translations } = event.detail;
    updateDynamicContent(translations);
});

// Update dynamic content that's generated by JavaScript
function updateDynamicContent(t) {
    // Update menu items if they're loaded
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        const addToCartBtn = item.querySelector('.add-to-cart-btn');
        if (addToCartBtn && !addToCartBtn.disabled) {
            const isInCart = addToCartBtn.classList.contains('added');
            addToCartBtn.textContent = isInCart ? t.menu.addMore : t.menu.addToCart;
        } else if (addToCartBtn && addToCartBtn.disabled) {
            addToCartBtn.textContent = t.menu.unavailable;
        }
    });

    // Update cart summary
    const cartSummary = document.getElementById('cart-summary');
    if (cartSummary && cartSummary.style.display !== 'none') {
        const itemsText = cartSummary.querySelector('[data-i18n="menu.itemsInCart"]');
        if (itemsText) itemsText.textContent = t.menu.itemsInCart;

        const viewCartBtn = cartSummary.querySelector('.view-cart-btn');
        if (viewCartBtn) viewCartBtn.textContent = t.menu.viewCart;
    }

    // Update booking modal if it exists
    updateBookingModalTranslations(t);
}

// Update booking modal translations
function updateBookingModalTranslations(t) {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    // Update modal title
    const modalTitle = modal.querySelector('.modal-title');
    if (modalTitle) modalTitle.textContent = t.booking.title;

    // Update form labels and placeholders
    const customerNameLabel = modal.querySelector('label[for="customerName"]');
    if (customerNameLabel) customerNameLabel.textContent = t.booking.customerName;

    const emailLabel = modal.querySelector('label[for="email"]');
    if (emailLabel) emailLabel.textContent = t.booking.email;

    const phoneLabel = modal.querySelector('label[for="phone"]');
    if (phoneLabel) phoneLabel.textContent = t.booking.phone;

    // Update buttons
    const submitBtn = modal.querySelector('.btn-primary');
    if (submitBtn) submitBtn.textContent = t.booking.submitBooking;

    const cancelBtn = modal.querySelector('.btn-secondary');
    if (cancelBtn) cancelBtn.textContent = t.booking.cancel;
}

// ===== IMAGE HANDLING FUNCTIONS =====

// Get reliable image URL with fallbacks
function getReliableImageUrl(imageUrl, category) {
    // If no image URL provided, use category-based fallback
    if (!imageUrl || imageUrl === '') {
        return getCategoryImage(category);
    }

    // If external URL (unreliable), use local fallback
    if (imageUrl.startsWith('http')) {
        console.warn('External image URL detected, using local fallback:', imageUrl);
        return getCategoryImage(category);
    }

    // Return the local image URL as-is
    return imageUrl;
}

// Get category-specific image
function getCategoryImage(category) {
    const categoryImages = {
        'hot-beverages': '/hot-beverages.png',
        'cold-beverages': '/cold-beverages.png',
        'desserts': '/desserts.png',
        'special-combo': '/special-combo.png',
        'refreshments': '/refreshment.png'
    };

    return categoryImages[category] || '/coffee-hero-section.png';
}

// Handle image loading errors
function handleImageError(imgElement, category) {
    console.warn('Image failed to load:', imgElement.src);

    // Try category-specific fallback
    const fallbackUrl = getCategoryImage(category);

    if (imgElement.src !== fallbackUrl) {
        console.log('Trying category fallback:', fallbackUrl);
        imgElement.src = fallbackUrl;
        return;
    }

    // If category fallback also fails, use ultimate fallback
    const ultimateFallback = '/coffee-hero-section.png';
    if (imgElement.src !== ultimateFallback) {
        console.log('Using ultimate fallback:', ultimateFallback);
        imgElement.src = ultimateFallback;
        return;
    }

    // If all else fails, hide the image and show a placeholder
    imgElement.style.display = 'none';
    imgElement.parentElement.classList.add('no-image');
    console.error('All image fallbacks failed for category:', category);
}
