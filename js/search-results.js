import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyBrVZa9LRKYURVw8t7sqWGbQYuqlrnfEZ8",
    authDomain: "test-ecommerce-a7d42.firebaseapp.com",
    projectId: "test-ecommerce-a7d42",
    storageBucket: "test-ecommerce-a7d42.appspot.com",
    messagingSenderId: "202120303178",
    appId: "1:202120303178:web:a80663199b8a4a78808cb3",
    measurementId: "G-FYPBLT6XDH"
};

// Init Firebase + Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let allProducts = [];

// Get search query from URL
function getSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
}

// Filter products by search query
function searchProducts(query, products) {
    if (!query.trim()) {
        return [];
    }

    const searchTerm = query.toLowerCase().trim();

    return products.filter(product => {
        const name = (product.Name || '').toLowerCase();
        const description = (product.Description || '').toLowerCase();
        const category = (product.Category || '').toLowerCase();
        const price = (product.Price || '').toString();

        // Search in name, description, category, and price
        return (
            name.includes(searchTerm) ||
            description.includes(searchTerm) ||
            category.includes(searchTerm) ||
            price.includes(searchTerm)
        );
    });
}

// Render search results
function renderSearchResults(query, results) {
    const searchQueryEl = document.getElementById('search-query');
    const noResultsEl = document.getElementById('no-results');
    const resultsListEl = document.getElementById('search-results-list');
    const resultsCountEl = document.getElementById('results-count');
    const noResultsQueryEl = document.getElementById('no-results-query');

    searchQueryEl.textContent = query;
    noResultsQueryEl.textContent = query;

    if (results.length === 0) {
        noResultsEl.style.display = 'block';
        resultsListEl.innerHTML = '';
        resultsCountEl.textContent = 'No products found.';
        return;
    }

    noResultsEl.style.display = 'none';
    resultsCountEl.textContent = `Found ${results.length} product${results.length !== 1 ? 's' : ''}`;

    resultsListEl.innerHTML = results.map(product => `
    <div class="product-card">
      <img src="${product.Image || 'images/logo_small.png'}" 
           alt="${product.Name}">
      <div class="product-title">${product.Name || 'No Name'}</div>
      <div class="product-price">₹${product.Price ?? 'N/A'}</div>
      <div class="product-desc">${product.Description || 'No description available'}</div>
      <a href="html/product.html?id=${product.id}" class="view-details-btn">View Details</a>
      <div class="product-actions">
        <button class="add-to-cart" data-name="${product.Name}" data-price="${product.Price}" data-image="${product.Image || 'images/logo_small.png'}">Add to Cart</button>
        <button class="add-to-wishlist-card" data-id="${product.id}" data-name="${product.Name}" data-price="${product.Price}" data-image="${product.Image}" data-desc="${product.Description}">❤️ Wishlist</button>
      </div>
    </div>
  `).join('');

    // Add-to-cart functionality
    const cartIcon = document.getElementById('cart-icon');
    document.querySelectorAll('.add-to-cart').forEach((btn) => {
        btn.addEventListener('click', function () {
            const productName = this.getAttribute('data-name');
            const productPrice = parseFloat(this.getAttribute('data-price'));
            const productImage = this.getAttribute('data-image');

            // Use shared cart function
            if (typeof addToCart === 'function') {
                addToCart(productName, productPrice, productImage);
            }

            // Visual feedback
            this.classList.add('added');

            setTimeout(() => {
                this.classList.remove('added');
            }, 350);

            // Cart icon bounce
            if (cartIcon) {
                cartIcon.classList.add('cart-bounce');
                setTimeout(() => cartIcon.classList.remove('cart-bounce'), 400);
            }
        });
    });

    // Add-to-wishlist functionality
    const wishlistIcon = document.getElementById('wishlist-icon');
    document.querySelectorAll('.add-to-wishlist-card').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = btn.getAttribute('data-id');
            const productName = btn.getAttribute('data-name');
            const productPrice = parseFloat(btn.getAttribute('data-price'));
            const productImage = btn.getAttribute('data-image');
            const productDesc = btn.getAttribute('data-desc');

            // Use wishlist function
            if (typeof addToWishlist === 'function') {
                addToWishlist(productId, productName, productPrice, productImage, productDesc);
            }

            // Visual feedback
            btn.classList.add('added');
            btn.textContent = '✓ Added';
            setTimeout(() => {
                btn.classList.remove('added');
                btn.textContent = '❤️ Wishlist';
            }, 1500);

            // Wishlist icon bounce
            if (wishlistIcon) {
                wishlistIcon.classList.add('cart-bounce');
                setTimeout(() => wishlistIcon.classList.remove('cart-bounce'), 400);
            }
        });
    });
}

// Setup search form on results page
function setupSearchForm() {
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');

    if (searchForm && searchInput) {
        // Pre-fill with current search query
        const currentQuery = getSearchQuery();
        searchInput.value = currentQuery;

        searchForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const newQuery = searchInput.value.trim();
            if (newQuery) {
                window.location.href = `search-results.html?q=${encodeURIComponent(newQuery)}`;
            }
        });
    }
}

// Handle login button state
function setupLoginButton() {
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

// Handle hamburger menu
function setupMenuToggle() {
    const menuBtn = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');

    if (menuBtn && navbar) {
        menuBtn.addEventListener('click', function (e) {
            e.preventDefault();
            navbar.classList.toggle('active');
            const expanded = navbar.classList.contains('active');
            menuBtn.setAttribute('aria-expanded', expanded);

            // Change hamburger icon when menu is open
            if (expanded) {
                menuBtn.innerHTML = '✕';
            } else {
                menuBtn.innerHTML = '☰';
            }
        });

        // Close menu when clicking on a link
        const navLinks = navbar.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbar.classList.remove('active');
                menuBtn.setAttribute('aria-expanded', 'false');
                menuBtn.innerHTML = '☰';
            });
        });
    }
}

// Scroll to top button
function setupScrollToTop() {
    const scrollBtn = document.getElementById("scrollTopBtn");

    window.addEventListener("scroll", () => {
        if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
            scrollBtn.style.display = "flex";
        } else {
            scrollBtn.style.display = "none";
        }
    });

    scrollBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// Show intro overlay for 2s, then fade out
function setupIntroOverlay() {
    const overlay = document.getElementById('intro-overlay');
    setTimeout(() => {
        overlay.classList.add('hide');
        setTimeout(() => {
            overlay.style.display = 'none';
            document.body.classList.add('intro-done');
        }, 700);
    }, 2000);
}

// Main initialization
document.addEventListener('DOMContentLoaded', () => {
    setupMenuToggle();
    setupLoginButton();
    setupSearchForm();

    const searchQuery = getSearchQuery();

    // Load products from Firestore and search
    const productsRef = collection(db, "products");
    onSnapshot(productsRef, snapshot => {
        allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Perform search
        const results = searchProducts(searchQuery, allProducts);
        renderSearchResults(searchQuery, results);
    });
});
