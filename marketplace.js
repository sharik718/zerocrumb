// Marketplace Page JavaScript - Manages food listings with dynamic pricing

let marketplaceData = [];
let wishlist = [];

// Initialize page on load
document.addEventListener('DOMContentLoaded', () => {
    loadWishlist();
    fetchMarketplaceListings();
    setupEventListeners();
});

/**
 * Fetch marketplace listings from server
 */
async function fetchMarketplaceListings() {
    try {
        const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
        const response = await fetch(`${origin}/marketplace`);
        if (!response.ok) throw new Error('Failed to fetch listings');
        marketplaceData = await response.json();
    } catch (error) {
        console.log('Using sample marketplace data');
        marketplaceData = getSampleMarketplaceData();
    }
    
    // Add dynamic pricing based on expiry
    marketplaceData.forEach(listing => {
        updateDynamicPrice(listing);
    });
    
    displayListings();
    updateListingCounts();
}

/**
 * Get sample marketplace data
 */
function getSampleMarketplaceData() {
    return [
        {
            id: 1,
            name: "Chocolate Cake Box",
            category: "bakery",
            vendor: "Sweet Dreams Bakery",
            originalPrice: 500,
            description: "Fresh chocolate cake - 2 slices",
            expiryTime: new Date(Date.now() + 90 * 60000), // 90 minutes
            quantity: 2,
            emoji: "🎂",
            discount: 60
        },
        {
            id: 2,
            name: "Margherita Pizza",
            category: "prepared",
            vendor: "Pizza Paradise",
            originalPrice: 400,
            description: "Fresh pizza - 2 slices left",
            expiryTime: new Date(Date.now() + 120 * 60000), // 120 minutes
            quantity: 1,
            emoji: "🍕",
            discount: 40
        },
        {
            id: 3,
            name: "Mixed Vegetables",
            category: "produce",
            vendor: "Fresh Market Co.",
            originalPrice: 200,
            description: "Seasonal vegetables - 2kg",
            expiryTime: new Date(Date.now() + 240 * 60000), // 240 minutes
            quantity: 3,
            emoji: "🥬",
            discount: 20
        },
        {
            id: 4,
            name: "Paneer Butter Masala",
            category: "prepared",
            vendor: "Taj Flavors",
            originalPrice: 350,
            description: "Ready-to-eat paneer curry - 2 servings",
            expiryTime: new Date(Date.now() + 60 * 60000), // 60 minutes
            quantity: 2,
            emoji: "🍛",
            discount: 50
        },
        {
            id: 5,
            name: "Milk Bottles (1L)",
            category: "dairy",
            vendor: "Local Dairy",
            originalPrice: 80,
            description: "Fresh cow milk - expires in 2 days",
            expiryTime: new Date(Date.now() + 1440 * 60000), // 1440 minutes (1 day)
            quantity: 3,
            emoji: "🥛",
            discount: 15
        },
        {
            id: 6,
            name: "Sourdough Bread",
            category: "bakery",
            vendor: "Artisan Bread House",
            originalPrice: 150,
            description: "Whole wheat sourdough - 1 loaf",
            expiryTime: new Date(Date.now() + 180 * 60000), // 180 minutes
            quantity: 2,
            emoji: "🥖",
            discount: 35
        },
        {
            id: 7,
            name: "Fried Rice Combo",
            category: "prepared",
            vendor: "Dragon Wok",
            originalPrice: 300,
            description: "Vegetable fried rice with egg - 2 servings",
            expiryTime: new Date(Date.now() + 45 * 60000), // 45 minutes
            quantity: 2,
            emoji: "🍚",
            discount: 45
        },
        {
            id: 8,
            name: "Mixed Salad Box",
            category: "produce",
            vendor: "Healthy Greens",
            originalPrice: 250,
            description: "Fresh mixed greens salad - ready to eat",
            expiryTime: new Date(Date.now() + 30 * 60000), // 30 minutes
            quantity: 1,
            emoji: "🥗",
            discount: 55
        },
        {
            id: 9,
            name: "Croissants (6pcs)",
            category: "bakery",
            vendor: "Sweet Dreams Bakery",
            originalPrice: 200,
            description: "Fresh butter croissants - box of 6",
            expiryTime: new Date(Date.now() + 120 * 60000), // 120 minutes
            quantity: 2,
            emoji: "🥐",
            discount: 30
        },
        {
            id: 10,
            name: "Fruit Juice Pack",
            category: "grocery",
            vendor: "Fresh Juice Co.",
            originalPrice: 120,
            description: "Orange juice - 1L bottle, expires tomorrow",
            expiryTime: new Date(Date.now() + 360 * 60000), // 360 minutes
            quantity: 4,
            emoji: "🧃",
            discount: 25
        }
    ];
}

/**
 * Update dynamic price based on expiry
 */
function updateDynamicPrice(listing) {
    const expiry = new Date(listing.expiryTime);
    const timeLeft = expiry - Date.now();
    const minutesLeft = timeLeft / (1000 * 60);
    
    // base price: seller's desired sellPrice if provided, otherwise originalPrice
    const basePrice = (typeof listing.sellPrice === 'number' && listing.sellPrice > 0) ? listing.sellPrice : listing.originalPrice;

    let discountMultiplier = (listing.discount || 0) / 100;
    
    // Increase discount as expiry approaches
    if (minutesLeft < 30) {
        discountMultiplier = 0.70; // 70% off for urgent sales
    } else if (minutesLeft < 60) {
        discountMultiplier = 0.60; // 60% off
    } else if (minutesLeft < 120) {
        discountMultiplier = 0.50; // 50% off
    } else if (minutesLeft < 240) {
        discountMultiplier = 0.35; // 35% off
    }
    
    listing.currentDiscount = Math.floor(discountMultiplier * 100);
    listing.currentPrice = Math.floor(basePrice * (1 - discountMultiplier));
    listing.savings = Math.max(0, listing.originalPrice - listing.currentPrice);
    // delivery charge = 10% of the discount amount (savings)
    listing.delivery = Math.ceil(listing.savings * 0.10);
    listing.totalPrice = listing.currentPrice + listing.delivery;
    listing.minutesLeft = Math.floor(minutesLeft);
}

/**
 * Format time remaining
 */
function formatTimeRemaining(minutes) {
    if (minutes < 1) return "Expired";
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
}

/**
 * Display listings
 */
function displayListings() {
    const container = document.getElementById('marketplace-listings');
    
    if (marketplaceData.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; grid-column: 1/-1;">No listings available</p>';
        return;
    }
    
    container.innerHTML = marketplaceData.map(listing => {
        const isInWishlist = wishlist.some(item => item.id === listing.id);
        const isFlashDeal = listing.minutesLeft < 60;
        
        return `
            <div class="listing-card ${isFlashDeal ? 'flash-deal-indicator' : ''}">
                <div class="listing-image">
                    ${listing.emoji}
                    <div class="price-badge">
                        ${listing.currentDiscount}% OFF
                    </div>
                    <div class="expiry-timer">
                        ⏱️ ${formatTimeRemaining(listing.minutesLeft)}
                    </div>
                </div>
                
                <div class="listing-content">
                    <div class="listing-category">${listing.category.toUpperCase()}</div>
                    
                    <div class="listing-header">
                        <div class="listing-name">${listing.name}</div>
                    </div>
                    
                    <div class="listing-vendor">🏪 ${listing.vendor}</div>
                    
                    <div class="listing-details">
                        <div class="listing-details-item">📝 ${listing.description}</div>
                        <div class="listing-details-item">📦 ${listing.quantity} available</div>
                    </div>
                    
                    <div class="price-section">
                        <div>
                            <div class="original-price">₹${listing.originalPrice}</div>
                            <div class="current-price">₹${listing.currentPrice}</div>
                            <div class="delivery-charge">Delivery: ₹${listing.delivery}</div>
                            <div class="total-price">Total: ₹${listing.totalPrice}</div>
                        </div>
                        <div class="discount-percentage">Save ₹${listing.savings}</div>
                    </div>
                    
                    <div class="listing-actions">
                        <button class="reserve-btn" onclick="reserveListing(${listing.id})">
                            🎁 Reserve Meal
                        </button>
                        <button class="wishlist-btn ${isInWishlist ? 'added' : ''}" onclick="toggleWishlist(${listing.id}, event)">
                            ${isInWishlist ? '❤️' : '🤍'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Handle Add Product form submission
 */
async function handleAddProduct() {
    const name = document.getElementById('product-name').value.trim();
    const emoji = document.getElementById('product-emoji').value.trim() || '🍱';
    const category = document.getElementById('product-category').value;
    const quantity = parseInt(document.getElementById('product-quantity').value || '1', 10);
    const price = parseInt(document.getElementById('product-price').value || '0', 10);
    const expiryDate = document.getElementById('product-expiry-date').value;
    const expiryTime = document.getElementById('product-expiry-time').value || '23:59';
    const vendor = document.getElementById('product-vendor').value.trim() || 'My Kitchen';
    const description = document.getElementById('product-description').value.trim() || '';

    if (!name || !expiryDate || !price) {
        alert('Please provide a name, expiry date and price');
        return;
    }

    // Build expiry timestamp
    const expiryISO = new Date(`${expiryDate}T${expiryTime}`).toISOString();

    // Calculate days until expiry
    const daysLeft = (new Date(expiryISO) - Date.now()) / (1000 * 60 * 60 * 24);

    // Default discount rules: larger discount when closer to expiry (within 4 days)
    let baseDiscount = 0;
    if (daysLeft <= 0) {
        baseDiscount = 80; // already expired or same day - heavy discount
    } else if (daysLeft <= 1) {
        baseDiscount = 60;
    } else if (daysLeft <= 2) {
        baseDiscount = 45;
    } else if (daysLeft <= 3) {
        baseDiscount = 30;
    } else if (daysLeft <= 4) {
        baseDiscount = 20;
    } else {
        baseDiscount = 0;
    }

    const sellPriceInput = parseInt((document.getElementById('product-sell-price') || {}).value || '0', 10);

    const listing = {
        id: Date.now(),
        name,
        emoji,
        category,
        vendor,
        description,
        originalPrice: price,
        sellPrice: sellPriceInput > 0 ? sellPriceInput : undefined,
        quantity,
        expiryTime: expiryISO,
        discount: baseDiscount
    };

    // Optimistically add to local state for immediate feedback
    updateDynamicPrice(listing);
    marketplaceData.unshift(listing);
    displayListings();
    updateListingCounts();

    // Try to persist to backend
    try {
        const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
        const res = await fetch(`${origin}/marketplace`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(listing)
        });

        if (!res.ok) {
            console.warn('Failed to save listing to server');
        }
    } catch (e) {
        console.warn('Could not reach backend to save listing', e);
    }

    // Reset form
    document.getElementById('add-product-form').reset();
    alert('✅ Product added to marketplace (visible immediately).');
}

/**
 * Reserve listing
 */
function reserveListing(listingId) {
    const listing = marketplaceData.find(l => l.id === listingId);
    
    if (listing.minutesLeft <= 0) {
        alert('❌ This listing has expired!');
        return;
    }
    
    const confirmed = confirm(`
✅ Reserve Meal?

${listing.emoji} ${listing.name}
Vendor: ${listing.vendor}

Original Price: ₹${listing.originalPrice}
Your Price: ₹${listing.currentPrice}
Delivery: ₹${listing.delivery}
Total: ₹${listing.totalPrice}
You Save: ₹${listing.savings}!

Expires in: ${formatTimeRemaining(listing.minutesLeft)}
    `);
    
    if (confirmed) {
        // Create reservation
        const reservation = {
            id: Date.now(),
            listingId: listingId,
            name: listing.name,
            vendor: listing.vendor,
            price: listing.totalPrice,
            originalPrice: listing.originalPrice,
            savings: listing.savings,
            delivery: listing.delivery,
            status: 'reserved',
            timestamp: new Date().toISOString(),
            pickupTime: new Date(Date.now() + 30 * 60000) // 30 mins from now
        };
        
        // Save to local storage
        const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
        reservations.push(reservation);
        localStorage.setItem('reservations', JSON.stringify(reservations));
        
        // Update total savings
        updateSavings();
        
        alert(`🎉 Meal Reserved Successfully!

Pickup Time: ${reservation.pickupTime.toLocaleTimeString()}
Location: ${listing.vendor}

Your QR Code for pickup has been sent to your email!`);
        
        // Remove from listings (simulated)
        listing.quantity--;
    }
}

/**
 * Toggle wishlist
 */
function toggleWishlist(listingId, event) {
    event.preventDefault();
    
    const listing = marketplaceData.find(l => l.id === listingId);
    const index = wishlist.findIndex(item => item.id === listingId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push({
            id: listing.id,
            name: listing.name,
            vendor: listing.vendor,
            price: listing.totalPrice || (listing.currentPrice + (listing.delivery || 0))
        });
    }
    
    saveWishlist();
    displayListings();
}

/**
 * Save wishlist to local storage
 */
function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

/**
 * Load wishlist from local storage
 */
function loadWishlist() {
    wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
}

/**
 * Update savings count
 */
function updateSavings() {
    const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    const totalSavings = reservations.reduce((sum, res) => sum + res.savings, 0);
    document.getElementById('savings-count').textContent = `₹${totalSavings}`;
}

/**
 * Update listing counts
 */
function updateListingCounts() {
    document.getElementById('listings-count').textContent = marketplaceData.filter(l => l.minutesLeft > 0).length;
    updateSavings();
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Search functionality
    document.getElementById('marketplace-search').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = marketplaceData.filter(listing => 
            listing.name.toLowerCase().includes(searchTerm) ||
            listing.vendor.toLowerCase().includes(searchTerm) ||
            listing.description.toLowerCase().includes(searchTerm)
        );
        displayFilteredListings(filtered);
    });
    
    // Category filter
    document.getElementById('category-filter').addEventListener('change', (e) => {
        const category = e.target.value;
        const filtered = category === 'all'
            ? marketplaceData
            : marketplaceData.filter(l => l.category === category);
        displayFilteredListings(filtered);
    });
    
    // Price filter
    document.getElementById('price-filter').addEventListener('change', (e) => {
        const priceRange = e.target.value;
        let filtered = marketplaceData;
        
        if (priceRange === 'under-200') {
            filtered = marketplaceData.filter(l => l.currentPrice < 200);
        } else if (priceRange === '200-500') {
            filtered = marketplaceData.filter(l => l.currentPrice >= 200 && l.currentPrice <= 500);
        } else if (priceRange === 'above-500') {
            filtered = marketplaceData.filter(l => l.currentPrice > 500);
        }
        
        displayFilteredListings(filtered);
    });
    
    // Update prices every minute
    setInterval(() => {
        marketplaceData.forEach(listing => updateDynamicPrice(listing));
        displayListings();
        updateListingCounts();
    }, 60000);

    // Add product form handler (if present)
    const addBtn = document.getElementById('add-product-btn');
    if (addBtn) addBtn.addEventListener('click', handleAddProduct);
}

/**
 * Display filtered listings
 */
function displayFilteredListings(filtered) {
    const container = document.getElementById('marketplace-listings');
    
    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; grid-column: 1/-1;">No listings match your search</p>';
        return;
    }
    
    container.innerHTML = filtered.map(listing => {
        const isInWishlist = wishlist.some(item => item.id === listing.id);
        const isFlashDeal = listing.minutesLeft < 60;
        
        return `
            <div class="listing-card ${isFlashDeal ? 'flash-deal-indicator' : ''}">
                <div class="listing-image">
                    ${listing.emoji}
                    <div class="price-badge">
                        ${listing.currentDiscount}% OFF
                    </div>
                    <div class="expiry-timer">
                        ⏱️ ${formatTimeRemaining(listing.minutesLeft)}
                    </div>
                </div>
                
                <div class="listing-content">
                    <div class="listing-category">${listing.category.toUpperCase()}</div>
                    
                    <div class="listing-header">
                        <div class="listing-name">${listing.name}</div>
                    </div>
                    
                    <div class="listing-vendor">🏪 ${listing.vendor}</div>
                    
                    <div class="listing-details">
                        <div class="listing-details-item">📝 ${listing.description}</div>
                        <div class="listing-details-item">📦 ${listing.quantity} available</div>
                    </div>
                    
                    <div class="price-section">
                        <div>
                            <div class="original-price">₹${listing.originalPrice}</div>
                            <div class="current-price">₹${listing.currentPrice}</div>
                            <div class="delivery-charge">Delivery: ₹${listing.delivery}</div>
                            <div class="total-price">Total: ₹${listing.totalPrice}</div>
                        </div>
                        <div class="discount-percentage">Save ₹${listing.savings}</div>
                    </div>
                    
                    <div class="listing-actions">
                        <button class="reserve-btn" onclick="reserveListing(${listing.id})">
                            🎁 Reserve Meal
                        </button>
                        <button class="wishlist-btn ${isInWishlist ? 'added' : ''}" onclick="toggleWishlist(${listing.id}, event)">
                            ${isInWishlist ? '❤️' : '🤍'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}
