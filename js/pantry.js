// pantry.js
// Pantry management for ZeroCrumb dashboard
function notify(message) {
    const banner = document.getElementById('notification-banner');
    if (!banner) {
        alert(message);
        return;
    }
    banner.textContent = message;
    banner.classList.add('show-notification');
    setTimeout(() => banner.classList.remove('show-notification'), 4500);
}

function initPantryDashboard() {
    renderPantry();
    updateDashboardStats();
    bindPantryForm();
    renderRecipeList('#recipe-suggestions', getPantryItems().map(item => item.name));
    checkExpiringNotifications();
}

function bindPantryForm() {
    const addButton = document.querySelector('#pantry button[onclick="addItem()"]');
    if (!addButton) return;
    addButton.addEventListener('click', addItem);
}

function addItem() {
    const nameInput = document.getElementById('item-name');
    const expiryInput = document.getElementById('expiry-date');
    const quantityInput = document.getElementById('item-quantity');

    const name = nameInput.value.trim();
    const quantity = quantityInput ? quantityInput.value.trim() : '1';
    const expiry = expiryInput.value;

    if (!name || !expiry) {
        notify('Please enter both name and expiry date to save an item.');
        return;
    }

    const items = getPantryItems();
    const newItem = {
        id: Date.now(),
        name,
        quantity: quantity || '1',
        expiry,
        createdAt: new Date().toISOString()
    };

    items.push(newItem);
    savePantryItems(items);
    renderPantry();
    updateDashboardStats();
    renderRecipeList('#recipe-suggestions', items.map(item => item.name));
    notify('Pantry item added successfully.');
    nameInput.value = '';
    expiryInput.value = '';
    if (quantityInput) quantityInput.value = '1';
}

function updateItem(id) {
    const items = getPantryItems();
    const item = items.find(item => item.id === id);
    if (!item) return;

    const name = prompt('Update food name:', item.name);
    if (!name) return;
    const quantity = prompt('Update quantity:', item.quantity);
    if (!quantity) return;
    const expiry = prompt('Update expiry date (YYYY-MM-DD):', item.expiry);
    if (!expiry) return;

    item.name = name.trim();
    item.quantity = quantity.trim();
    item.expiry = expiry;
    savePantryItems(items);
    renderPantry();
    updateDashboardStats();
    renderRecipeList('#recipe-suggestions', items.map(item => item.name));
    notify('Pantry item updated.');
}

function deleteItem(id) {
    const items = getPantryItems().filter(item => item.id !== id);
    savePantryItems(items);
    renderPantry();
    updateDashboardStats();
    renderRecipeList('#recipe-suggestions', items.map(item => item.name));
    notify('Pantry item removed.');
}

function getDaysUntilExpiry(expiryDate) {
    const now = new Date();
    const expiry = new Date(expiryDate + 'T23:59:59');
    return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
}

function renderPantry() {
    const list = document.getElementById('pantry-list');
    const items = getPantryItems();
    list.innerHTML = '';

    if (!items.length) {
        list.innerHTML = '<p class="empty-state">Your pantry is empty. Add items to start saving food.</p>';
        return;
    }

    items.forEach(item => {
        const daysLeft = getDaysUntilExpiry(item.expiry);
        const isExpired = daysLeft < 0;
        const isUrgent = !isExpired && daysLeft <= 2;
        const statusText = isExpired ? 'Expired' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`;

        const row = document.createElement('div');
        row.className = `pantry-item ${isExpired ? 'expired' : ''} ${isUrgent ? 'urgent' : ''}`;
        row.innerHTML = `
            <div class="item-info">
                <strong>${item.name}</strong>
                <span>${item.quantity} pcs</span>
                <div class="expiry">${statusText} • ${new Date(item.expiry).toDateString()}</div>
            </div>
            <div class="item-actions">
                <button class="action-btn" onclick="updateItem(${item.id})">Update</button>
                <button class="action-btn delete" onclick="deleteItem(${item.id})">Delete</button>
            </div>
        `;
        list.appendChild(row);
    });
}

function updateDashboardStats() {
    const items = getPantryItems();
    const expiring = items.filter(item => {
        const daysLeft = getDaysUntilExpiry(item.expiry);
        return !isNaN(daysLeft) && daysLeft >= 0 && daysLeft <= 2;
    }).length;
    const stats = updateStats({
        totalSaved: items.length,
        expiringItems: expiring
    });

    const totalSavedEl = document.getElementById('total-saved');
    const expiringItemsEl = document.getElementById('expiring-items');
    const donationsMadeEl = document.getElementById('donations-made');

    if (totalSavedEl) totalSavedEl.textContent = stats.totalSaved;
    if (expiringItemsEl) expiringItemsEl.textContent = stats.expiringItems;
    if (donationsMadeEl) donationsMadeEl.textContent = stats.donationsMade;
}

function checkExpiringNotifications() {
    const items = getPantryItems();
    const urgent = items.filter(item => {
        const daysLeft = getDaysUntilExpiry(item.expiry);
        return daysLeft >= 0 && daysLeft <= 2;
    });
    if (urgent.length) {
        notify(`Warning: ${urgent.length} item${urgent.length === 1 ? '' : 's'} expiring soon.`);
    }
}
