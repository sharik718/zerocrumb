// Logistics Page JavaScript - Manages order tracking and delivery

let allOrders = [];

// Initialize page on load
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    displayOrders();
    simulateDeliveryUpdates();
});

/**
 * Load orders from various sources (reservations, orders, donations)
 */
function loadOrders() {
    allOrders = [];
    
    // Load marketplace reservations
    const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    reservations.forEach(res => {
        allOrders.push({
            id: `MKT-${res.id}`,
            type: 'marketplace',
            item: res.name,
            vendor: res.vendor,
            price: res.price,
            status: 'pending',
            createdAt: new Date(res.timestamp),
            pickupTime: res.pickupTime || new Date(Date.now() + 45 * 60000)
        });
    });
    
    // Load restaurant orders
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.forEach(order => {
        allOrders.push({
            id: `RES-${order.id}`,
            type: 'restaurant',
            item: order.item,
            vendor: order.restaurantName,
            discount: order.discount,
            quantity: order.quantity,
            status: 'pending',
            createdAt: new Date(order.timestamp)
        });
    });
    
    // Load donations
    const donations = JSON.parse(localStorage.getItem('donations') || '[]');
    donations.forEach(don => {
        allOrders.push({
            id: `DON-${don.ngoId}-${Date.now()}`,
            type: 'donation',
            items: don.items,
            vendor: don.ngoName,
            status: 'pending',
            createdAt: new Date(don.timestamp)
        });
    });
    
    // Sort by creation date (newest first)
    allOrders.sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Create test order for demonstration
 */
function createTestOrder() {
    const testOrder = {
        id: `TEST-${Date.now()}`,
        type: 'marketplace',
        item: '🍕 Margherita Pizza',
        vendor: 'Pizza Paradise',
        price: 240,
        originalPrice: 400,
        status: 'confirmed',
        createdAt: new Date(),
        pickupTime: new Date(Date.now() + 30 * 60000),
        driverName: 'Rajesh Kumar',
        driverRating: 4.8,
        driverPhone: '+91-98765-43210',
        estimatedTime: new Date(Date.now() + 25 * 60000),
        progress: 35
    };
    
    allOrders.unshift(testOrder);
    displayOrders();
    alert('✅ Test order created! Check Active Orders to track it.');
}

/**
 * Simulate delivery updates
 */
function simulateDeliveryUpdates() {
    setInterval(() => {
        allOrders.forEach(order => {
            if (order.status === 'confirmed' || order.status === 'in-transit') {
                // Simulate progress
                if (!order.progress) order.progress = 20;
                order.progress += Math.random() * 15;
                
                if (order.progress >= 100) {
                    order.status = 'delivered';
                    order.deliveredAt = new Date();
                } else if (order.progress >= 50) {
                    order.status = 'in-transit';
                }
            }
        });
        
        displayOrders();
    }, 8000); // Update every 8 seconds
}

/**
 * Switch between tabs
 */
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const tabElement = document.getElementById(`${tabName}-tab`);
    if (tabElement) {
        tabElement.classList.add('active');
    }
    
    // Add active class to button
    event.target.classList.add('active');
}

/**
 * Display orders
 */
function displayOrders() {
    const activeOrders = allOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
    const completedOrders = allOrders.filter(o => o.status === 'delivered');
    
    displayOrderList('active-orders-list', activeOrders);
    displayOrderList('completed-orders-list', completedOrders);
    displayOrderList('history-orders-list', allOrders);
    
    updateOrderCounts();
}

/**
 * Display order list
 */
function displayOrderList(containerId, orders) {
    const container = document.getElementById(containerId);
    
    if (orders.length === 0) {
        let emptyMessage = '📭 No orders';
        if (containerId.includes('completed')) {
            emptyMessage = '✅ No completed orders yet';
        } else if (containerId.includes('history')) {
            emptyMessage = '📜 No order history';
        }
        
        container.innerHTML = `
            <div class="empty-state">
                <p>${emptyMessage}</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = orders.map(order => createOrderCard(order)).join('');
}

/**
 * Create order card HTML
 */
function createOrderCard(order) {
    const statusColors = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'in-transit': 'status-in-transit',
        'delivered': 'status-delivered',
        'cancelled': 'status-cancelled'
    };
    
    const statusLabels = {
        'pending': '⏳ Pending',
        'confirmed': '✔️ Confirmed',
        'in-transit': '🚗 In Transit',
        'delivered': '✅ Delivered',
        'cancelled': '❌ Cancelled'
    };
    
    let itemDisplay = '';
    if (order.type === 'donation') {
        itemDisplay = `${order.items.map(i => i.name).join(', ')}`;
    } else {
        itemDisplay = order.item;
    }
    
    const timelineHTML = createTimeline(order);
    const driverHTML = order.driverName ? createDriverInfo(order) : '';
    const progressHTML = order.progress ? createProgressBar(order) : '';
    
    return `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">Order #${order.id}</div>
                    <p style="font-size: 0.85rem; color: #666; margin-top: 4px;">
                        Placed ${formatDate(order.createdAt)}
                    </p>
                </div>
                <span class="order-status ${statusColors[order.status]}">
                    ${statusLabels[order.status]}
                </span>
            </div>
            
            <div class="order-content">
                <div class="order-item">
                    <div class="item-info">
                        <h4>${itemDisplay}</h4>
                        <p>from ${order.vendor}</p>
                    </div>
                    ${order.price ? `<div class="item-price">₹${order.price}</div>` : ''}
                </div>
                
                <div class="delivery-info">
                    <div class="delivery-info-item">
                        <strong>📍 Location:</strong>
                        <span>${order.vendor}</span>
                    </div>
                    <div class="delivery-info-item">
                        <strong>⏱️ Pickup Time:</strong>
                        <span>${order.pickupTime ? formatTime(order.pickupTime) : 'TBD'}</span>
                    </div>
                    ${order.estimatedTime ? `
                        <div class="delivery-info-item">
                            <strong>🕐 ETA:</strong>
                            <span>${formatTime(order.estimatedTime)}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${progressHTML}
                ${driverHTML}
                ${timelineHTML}
                
                <div class="order-actions">
                    <button class="action-btn track-btn" onclick="trackOrder('${order.id}')">
                        📍 Track Order
                    </button>
                    ${order.status !== 'delivered' ? `
                        <button class="action-btn contact-btn" onclick="contactSupport('${order.id}')">
                            💬 Support
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

/**
 * Create progress bar
 */
function createProgressBar(order) {
    const progress = Math.min(order.progress || 0, 100);
    return `
        <div class="progress-container">
            <div class="progress-label">Delivery Progress: ${Math.floor(progress)}%</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        </div>
    `;
}

/**
 * Create driver info
 */
function createDriverInfo(order) {
    if (!order.driverName) return '';
    
    return `
        <div class="driver-info">
            <div class="driver-header">
                <div class="driver-avatar">🚗</div>
                <div class="driver-details">
                    <h4>${order.driverName}</h4>
                    <p>📞 ${order.driverPhone}</p>
                    <div class="driver-rating">
                        ${Array(5).fill('').map((_, i) => 
                            `<span class="star">${i < Math.floor(order.driverRating) ? '★' : '☆'}</span>`
                        ).join('')}
                        <span>${order.driverRating} rating</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Create timeline
 */
function createTimeline(order) {
    const events = [
        { label: 'Order Placed', time: order.createdAt, completed: true },
        { label: 'Confirmed', time: order.confirmedAt, completed: order.status !== 'pending' },
        { label: 'Preparing', time: null, completed: order.status === 'in-transit' || order.status === 'delivered' },
        { label: 'In Transit', time: order.inTransitTime, completed: order.status === 'delivered' },
        { label: 'Delivered', time: order.deliveredAt, completed: order.status === 'delivered' }
    ];
    
    return `
        <div class="timeline">
            ${events.map((event, index) => `
                <div class="timeline-item ${event.completed ? 'completed' : ''}">
                    <div class="timeline-marker"></div>
                    <div class="timeline-content">
                        <h4>${event.label}</h4>
                        ${event.time ? `<div class="timeline-time">${formatTime(event.time)}</div>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

/**
 * Track order
 */
function trackOrder(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;
    
    alert(`
📍 TRACKING ORDER #${orderId}

Status: ${order.status.toUpperCase()}
Item: ${order.item}
Vendor: ${order.vendor}

${order.driverName ? `
Driver: ${order.driverName}
Rating: ⭐ ${order.driverRating}
Phone: ${order.driverPhone}

${order.progress ? `Progress: ${Math.floor(order.progress)}%` : ''}
${order.estimatedTime ? `ETA: ${formatTime(order.estimatedTime)}` : ''}
` : 'Driver assigned soon!'}
    `);
}

/**
 * Contact support
 */
function contactSupport(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;
    
    const issue = prompt('What is your issue?\n1. Driver not assigned\n2. Incorrect delivery address\n3. Other concerns');
    
    if (issue) {
        alert(`✅ Support ticket created for order #${orderId}\n\nOur team will contact you within 5 minutes.`);
    }
}

/**
 * Format date
 */
function formatDate(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString();
}

/**
 * Format time
 */
function formatTime(date) {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Update order counts
 */
function updateOrderCounts() {
    const active = allOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;
    const completed = allOrders.filter(o => o.status === 'delivered').length;
    
    document.getElementById('active-orders').textContent = active;
    document.getElementById('completed-orders').textContent = completed;
}

/**
 * Simulate order confirmation after 5 seconds
 */
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        allOrders.forEach(order => {
            if (order.status === 'pending') {
                order.status = 'confirmed';
                order.confirmedAt = new Date();
                order.driverName = ['Rajesh Kumar', 'Priya Singh', 'Amit Patel', 'Kavya Sharma'][Math.floor(Math.random() * 4)];
                order.driverRating = (4 + Math.random()).toFixed(1);
                order.driverPhone = '+91-' + Math.floor(Math.random() * 90000000000 + 10000000000);
                order.progress = 20;
            }
        });
        displayOrders();
    }, 5000);
});
