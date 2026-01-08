const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

if (!productId) {
	document.querySelector('.product-detail-container').innerHTML = "<p>Product not found.</p>";
} else {
	const db = firebase.firestore();
	db.collection('products').doc(productId).get().then(doc => {
		if (doc.exists) {
			const product = doc.data();
			document.title = product.Name || "Product Details";
			document.getElementById('Name').textContent = product.Name || "";
			const imageElem = document.getElementById('Image');
			const loader = document.getElementById('image-loader');

			// Log for debugging
			console.log('Product Image URL:', product.Image);
			console.log('Product Data:', product);
			console.warn('Image URL from Firebase:', product.Image);

			// Check if image URL exists
			if (!product.Image) {
				console.warn('No image URL found in database');
				if (loader) {
					loader.innerHTML = '📦 No Image Available';
					loader.style.display = 'flex';
				}
			} else {
				imageElem.src = product.Image;
				imageElem.alt = product.Name || "Product Image";

				// Show image when loaded
				imageElem.onload = function () {
					console.log('✓ Image loaded successfully from:', this.src);
					this.style.display = 'block';
					if (loader) loader.style.display = 'none';
				};

				// Fallback handler
				imageElem.onerror = function () {
					console.error('✗ Image failed to load from:', this.src);
					console.warn('Attempting fallback...');
					this.onerror = null;

					// First try with local fallback
					if (!this.src.includes('../images/logo_small.png')) {
						console.log('Trying fallback image: ../images/logo_small.png');
						this.src = '../images/logo_small.png';

						// Set up one more error handler for the fallback
						this.onerror = function () {
							console.error('Fallback image also failed to load');
							this.style.display = 'none';
							if (loader) {
								loader.innerHTML = '📦 Image Not Available';
								loader.style.display = 'flex';
							}
						};
					} else {
						// Fallback also failed
						console.error('Both original and fallback images failed');
						this.style.display = 'none';
						if (loader) {
							loader.innerHTML = '📦 Image Not Available';
							loader.style.display = 'flex';
						}
					}
				};
			}
			document.getElementById('Description').textContent = product.Description || "";
			document.getElementById('Price').textContent = product.Price ? `₹${product.Price}` : "";

			// Setup Add to Cart button
			const addToCartBtn = document.getElementById('add-to-cart-detail');
			addToCartBtn.addEventListener('click', function () {
				const productName = product.Name;
				const productPrice = product.Price;
				const productImage = product.Image;

				// Use shared cart function if available
				if (typeof addToCart === 'function') {
					addToCart(productName, productPrice, productImage);
				}

				// Visual feedback
				this.classList.add('added');
				this.textContent = 'Added to Cart ✓';

				setTimeout(() => {
					this.classList.remove('added');
					this.textContent = 'Add to Cart 🛒';
				}, 1500);
			});

			// Setup Add to Wishlist button
			const addToWishlistBtn = document.getElementById('add-to-wishlist-detail');
			if (addToWishlistBtn) {
				addToWishlistBtn.addEventListener('click', function () {
					const productName = product.Name;
					const productPrice = product.Price;
					const productImage = product.Image;
					const productDescription = product.Description;

					// Use wishlist function if available
					if (typeof addToWishlist === 'function') {
						addToWishlist(productId, productName, productPrice, productImage, productDescription);
					}

					// Visual feedback
					this.classList.add('added');
					this.textContent = 'Added to Wishlist ✓';

					setTimeout(() => {
						this.classList.remove('added');
						this.textContent = 'Add to Wishlist ❤️';
					}, 1500);
				});
			}
		} else {
			document.querySelector('.product-detail-container').innerHTML = "<p>Product not found.</p>";
		}
	}).catch(error => {
		document.querySelector('.product-detail-container').innerHTML = "<p>Error loading product.</p>";
		console.error(error);
	});
}

// Setup hamburger menu
document.addEventListener('DOMContentLoaded', function () {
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

	// Setup login button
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
			loginBtn.href = '../login.html';
		}
	}
});
