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
    bindReminderControls();
    // periodic check every 10 minutes while page is open
    setInterval(checkExpiringNotifications, 10 * 60 * 1000);
}

function bindPantryForm() {
    const addButton = document.querySelector('#pantry button[onclick="addItem()"]');
    if (!addButton) return;
    addButton.addEventListener('click', addItem);
}

function bindReminderControls() {
    const sel = document.getElementById('reminder-days');
    const btn = document.getElementById('enable-notifications');
    if (sel) {
        sel.value = getReminderDays().toString();
        sel.addEventListener('change', (e) => {
            setReminderDays(parseInt(e.target.value, 10));
            notify(`Notification preference saved: ${e.target.value} day(s) before expiry.`);
        });
    }
    if (btn) {
        btn.addEventListener('click', async () => {
            const granted = await requestNotificationPermission();
            if (granted) notify('Browser notifications enabled. You will receive expiry alerts.');
            else notify('Notifications not enabled — please allow notifications in your browser.');
        });
    }
}

function getReminderDays() {
    const v = parseInt(localStorage.getItem('reminderDays') || '3', 10);
    return isNaN(v) ? 3 : v;
}

function setReminderDays(n) {
    localStorage.setItem('reminderDays', String(n));
}

async function requestNotificationPermission() {
    if (!('Notification' in window)) return false;
    try {
        const p = await Notification.requestPermission();
        return p === 'granted';
    } catch (e) {
        return false;
    }
}

function sendBrowserNotification(title, body) {
    if (!('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;
    try {
        const n = new Notification(title, { body, badge: undefined });
        n.onclick = () => window.focus();
        return true;
    } catch (e) {
        console.warn('Notification failed', e);
        return false;
    }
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
    const daysBefore = getReminderDays();
    const urgent = items.filter(item => {
        const daysLeft = getDaysUntilExpiry(item.expiry);
        return daysLeft >= 0 && daysLeft <= daysBefore;
    });
    if (urgent.length) {
        const title = 'Expiry alert — ZeroCrumb';
        const names = urgent.map(i => `${i.name} (${getDaysUntilExpiry(i.expiry)}d)`).join(', ');
        const body = `${urgent.length} item${urgent.length === 1 ? '' : 's'} expiring within ${daysBefore} day(s): ${names}`;
        // try browser notification first
        const pushed = sendBrowserNotification(title, body);
        // always show in-app banner so user sees it in case notifications are blocked
        notify(`Warning: ${urgent.length} item${urgent.length === 1 ? '' : 's'} expiring within ${daysBefore} day(s).`);
        if (pushed) console.log('Expiry notification sent via Web Notification.');
    }
}
