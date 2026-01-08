// Wishlist Management
class WishlistManager {
    constructor() {
        this.wishlistKey = 'pixelport_wishlist';
        this.loadWishlist();
        this.initializeUI();
    }

    // Load wishlist from localStorage
    loadWishlist() {
        const saved = localStorage.getItem(this.wishlistKey);
        this.items = saved ? JSON.parse(saved) : [];
    }

    // Save wishlist to localStorage
    saveWishlist() {
        localStorage.setItem(this.wishlistKey, JSON.stringify(this.items));
        this.updateBadge();
    }

    // Add item to wishlist
    addToWishlist(product) {
        // Check if item already exists
        const exists = this.items.some(item => item.id === product.id);

        if (!exists) {
            this.items.push(product);
            this.saveWishlist();
            return true;
        }
        return false;
    }

    // Remove item from wishlist
    removeFromWishlist(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveWishlist();
        return true;
    }

    // Check if item is in wishlist
    isInWishlist(productId) {
        return this.items.some(item => item.id === productId);
    }

    // Get all wishlist items
    getWishlistItems() {
        return this.items;
    }

    // Update wishlist badge
    updateBadge() {
        const badge = document.getElementById('wishlist-badge');
        if (badge) {
            const count = this.items.length;
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    // Initialize UI elements
    initializeUI() {
        // Update badge on page load
        this.updateBadge();

        // Set up menu toggle
        this.setupMenuToggle();

        // Set up login button
        this.setupLoginButton();

        // Set up search form
        this.setupSearchForm();

        // Set up scroll to top button
        this.setupScrollToTop();

        // Render wishlist items if on wishlist page
        if (document.getElementById('wishlist-items')) {
            this.renderWishlistPage();
        }
    }

    // Render wishlist page
    renderWishlistPage() {
        const container = document.getElementById('wishlist-items');
        const emptyState = document.getElementById('empty-wishlist');
        const countElement = document.getElementById('wishlist-count');

        if (this.items.length === 0) {
            container.innerHTML = '';
            container.style.display = 'none';
            emptyState.style.display = 'block';
            countElement.textContent = 'You have 0 items in your wishlist';
        } else {
            emptyState.style.display = 'none';
            container.style.display = 'grid';
            countElement.textContent = `You have ${this.items.length} item${this.items.length !== 1 ? 's' : ''} in your wishlist`;

            container.innerHTML = this.items.map(item => `
                <div class="wishlist-item">
                    <div class="wishlist-item-image">
                        <img src="${item.image || 'images/logo_small.png'}" alt="${item.name}" onerror="this.src='images/logo_small.png'">
                    </div>
                    <div class="wishlist-item-info">
                        <h3 class="wishlist-item-name">${item.name}</h3>
                        <p class="wishlist-item-price">₹${item.price}</p>
                        <p class="wishlist-item-description">${item.description || 'No description available'}</p>
                        <div class="wishlist-item-actions">
                            <button class="wishlist-btn" onclick="addToCartFromWishlist('${item.id}', '${item.name}', ${item.price})">Add to Cart</button>
                            <button class="remove-wishlist-btn" onclick="removeFromWishlistUI('${item.id}')">Remove</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // Setup menu toggle
    setupMenuToggle() {
        const menuBtn = document.querySelector('.menu-toggle');
        const navLinks = document.querySelector('.nav-links');

        if (menuBtn && navLinks) {
            menuBtn.addEventListener('click', function () {
                navLinks.classList.toggle('active');
                const expanded = navLinks.classList.contains('active');
                menuBtn.setAttribute('aria-expanded', expanded);
            });
        }
    }

    // Setup login button
    setupLoginButton() {
        const loginBtn = document.querySelector('.login-btn');
        if (loginBtn) {
            const user = localStorage.getItem('user');
            if (user) {
                loginBtn.textContent = 'Logout';
                loginBtn.href = '#';
                loginBtn.addEventListener('click', function (e) {
                    e.preventDefault();
                    localStorage.removeItem('user');
                    window.location.reload();
                });
            } else {
                loginBtn.textContent = 'Login';
                loginBtn.href = 'login.html';
            }
        }
    }

    // Setup search form
    setupSearchForm() {
        const searchForm = document.getElementById('search-form');
        if (searchForm) {
            searchForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const searchQuery = document.getElementById('search-input').value.trim();
                if (searchQuery) {
                    window.location.href = `search-results.html?q=${encodeURIComponent(searchQuery)}`;
                }
            });
        }
    }

    // Setup scroll to top button
    setupScrollToTop() {
        const scrollBtn = document.getElementById('scrollTopBtn');

        if (scrollBtn) {
            window.addEventListener('scroll', () => {
                if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
                    scrollBtn.style.display = 'flex';
                } else {
                    scrollBtn.style.display = 'none';
                }
            });

            scrollBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }
}

// Initialize wishlist manager
const wishlistManager = new WishlistManager();

// Function to add item to wishlist (called from product pages)
function addToWishlist(productId, productName, productPrice, productImage, productDescription) {
    const product = {
        id: productId,
        name: productName,
        price: productPrice,
        image: productImage,
        description: productDescription
    };

    if (wishlistManager.addToWishlist(product)) {
        // Show success message
        showNotification(`${productName} added to wishlist!`, 'success');
    } else {
        showNotification(`${productName} is already in your wishlist!`, 'info');
    }
}

// Function to remove item from wishlist (called from wishlist page)
function removeFromWishlistUI(productId) {
    wishlistManager.removeFromWishlist(productId);
    wishlistManager.renderWishlistPage();
    showNotification('Item removed from wishlist', 'success');
}

// Function to add to cart from wishlist
function addToCartFromWishlist(productId, productName, productPrice) {
    if (typeof addToCart === 'function') {
        addToCart(productName, productPrice);
        showNotification(`${productName} added to cart!`, 'success');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 2 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2000);
}

// Add slide animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
