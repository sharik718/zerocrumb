// storage.js
// Local storage helpers for ZeroCrumb data persistence
const STORAGE_KEYS = {
    pantry: 'zerocrumb_pantry',
    donations: 'zerocrumb_donations',
    stats: 'zerocrumb_stats'
};

function safeParse(value, fallback) {
    try {
        return JSON.parse(value) || fallback;
    } catch (error) {
        return fallback;
    }
}

function getPantryItems() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.pantry), []);
}

function savePantryItems(items) {
    localStorage.setItem(STORAGE_KEYS.pantry, JSON.stringify(items));
}

function getDonations() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.donations), []);
}

function saveDonations(items) {
    localStorage.setItem(STORAGE_KEYS.donations, JSON.stringify(items));
}

function getStats() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.stats), {
        totalSaved: 0,
        expiringItems: 0,
        donationsMade: 0
    });
}

function saveStats(stats) {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
}

function updateStats(updates) {
    const current = getStats();
    const merged = { ...current, ...updates };
    saveStats(merged);
    return merged;
}
