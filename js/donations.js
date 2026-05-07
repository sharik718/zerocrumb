// donations.js
// Donations module for ZeroCrumb
function initDonationsPage() {
    // Initialize existing dashboard donation summary if present
    renderDonationList();
    document.getElementById('donation-form')?.addEventListener('submit', handleDonationSubmit);
    document.getElementById('filter-location')?.addEventListener('input', renderDonationList);

    // If this is the full donations page, initialize map and extra UI
    if (document.getElementById('donation-map')) {
        initDonationMap();
        loadNearbyNGOs();
        loadNeedyLocations();
        setupDonationPageHandlers();
    }
}

function handleDonationSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('donation-name').value.trim();
    const quantity = document.getElementById('donation-quantity').value.trim();
    const location = document.getElementById('donation-location').value.trim();

    if (!name || !quantity || !location) {
        alert('Fill in all donation fields before submitting.');
        return;
    }

    const donations = getDonations();
    donations.unshift({
        id: Date.now(),
        name,
        quantity,
        location,
        status: 'Available',
        createdAt: new Date().toISOString()
    });
    saveDonations(donations);
    updateStats({ donationsMade: getStats().donationsMade + 1 });
    renderDonationList();
    document.getElementById('donation-form').reset();
    alert('Donation added successfully!');
}

function renderDonationList() {
    const filterValue = document.getElementById('filter-location')?.value.trim().toLowerCase();
    const donations = getDonations();
    const listEl = document.getElementById('donation-list');

    if (!listEl) return;
    const filtered = donations.filter(donation => {
        if (!filterValue) return true;
        return donation.location.toLowerCase().includes(filterValue);
    });

    if (!filtered.length) {
        listEl.innerHTML = '<p class="empty-state">No donations found for this location filter.</p>';
        return;
    }

    listEl.innerHTML = filtered.map(donation => `
        <div class="donation-card ${donation.status === 'Accepted' ? 'accepted' : ''}">
            <div>
                <strong>${donation.name}</strong>
                <p>${donation.quantity} units • ${donation.location}</p>
                <span class="donation-status">${donation.status}</span>
            </div>
            <div class="donation-actions">
                <button class="action-btn" onclick="acceptDonation(${donation.id})">Accept</button>
                <button class="action-btn secondary" onclick="requestDonation(${donation.id})">Request</button>
            </div>
        </div>
    `).join('');
}

function acceptDonation(id) {
    const donations = getDonations();
    const donation = donations.find(item => item.id === id);
    if (!donation) return;
    donation.status = 'Accepted';
    saveDonations(donations);
    renderDonationList();
    alert('Donation request accepted. Thank you for helping!');
}

function requestDonation(id) {
    const donations = getDonations();
    const donation = donations.find(item => item.id === id);
    if (!donation) return;
    donation.status = 'Requested';
    saveDonations(donations);
    renderDonationList();
    alert('Donation request sent. The donor will be notified soon.');
}

function initDonationSummary() {
    const donations = getDonations();
    const badgeCountEl = document.getElementById('donation-count');
    if (badgeCountEl) badgeCountEl.textContent = donations.length;
}

// -----------------------------
// Full donations page helpers
// -----------------------------

let donationMap, donationMarkers = [];
let userMarker = null;
let ngoMarkerMap = new Map();
let donationRouteLayer = null;

function initDonationMap() {
    try {
        donationMap = L.map('donation-map').setView([30.7333, 76.7794], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(donationMap);

        // click handler to open popup of nearest marker
        donationMap.on('click', () => {});

    } catch (e) {
        console.error('Leaflet init error', e);
    }
}

async function loadNearbyNGOs() {
    const listEl = document.getElementById('ngo-list');
    if (!listEl) return;
    listEl.innerHTML = '<div class="loading">Loading nearby NGOs…</div>';

    try {
        // get user location if available
        let latlng = null;
        if (navigator.geolocation) {
            latlng = await new Promise((resolve) => {
                navigator.geolocation.getCurrentPosition(pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => resolve(null), { maximumAge:60000 });
            });
        }

        // default center if geolocation not allowed (Chandigarh fallback)
        if (!latlng) {
            latlng = { lat: 30.7333, lng: 76.7794 };
        } else {
            // show user marker
            showUserLocation(latlng.lat, latlng.lng);
        }

        const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
        const url = `${origin}/api/nearby-ngos?lat=${latlng.lat}&lng=${latlng.lng}&radius=5000`;
        const res = await fetch(url);
        const ngos = await res.json();

        if (!Array.isArray(ngos) || ngos.length === 0) {
            listEl.innerHTML = '<div class="empty-state">No nearby NGOs found.</div>';
            return;
        }

        listEl.innerHTML = ngos.map(ngo => {
            const d = ngo.distance ? `${ngo.distance.toFixed(2)} km` : '';
            return `
                <div class="ngo-item">
                    <div>
                        <strong>${ngo.name}</strong>
                        <div class="muted">${ngo.address} • ${d}</div>
                    </div>
                    <div class="actions">
                        <button class="secondary" onclick="focusOnNGO(${ngo.lat}, ${ngo.lon})">Navigate</button>
                        <button class="primary" onclick='requestPickupFromNGO(${ngo.id})'>Request Pickup</button>
                        <div class="muted">${ngo.phone?`<button class=\"secondary\" onclick=\"window.open('tel:${ngo.phone}')\">Call</button>`:''} ${ngo.website?`<button class=\"secondary\" onclick=\"window.open('${ngo.website}','_blank')\">Website</button>`:''}</div>
                    </div>
                </div>
            `;
        }).join('');

        displayNGOMarkers(ngos);

    } catch (err) {
        console.error(err);
        listEl.innerHTML = '<div class="empty-state">Failed to load NGOs</div>';
    }
}

function displayNGOMarkers(ngos) {
    // clear existing
    donationMarkers.forEach(m => donationMap.removeLayer(m));
    donationMarkers = [];
    ngoMarkerMap.forEach(m => { try { donationMap.removeLayer(m); } catch(e){} });
    ngoMarkerMap.clear();
    if (donationRouteLayer) { donationMap.removeLayer(donationRouteLayer); donationRouteLayer = null; }

    ngos.forEach(ngo => {
        const lat = ngo.lat || (ngo.location && ngo.location.lat);
        const lon = ngo.lon || (ngo.location && ngo.location.lng);
        const popup = `<b>${ngo.name}</b><br>${ngo.address || ''}<br>${ngo.phone?('Phone: '+ngo.phone):''}<br>${ngo.website?('<a href=\"'+ngo.website+'\" target=\"_blank\">Website</a>'):''}<br><button onclick=\"requestPickupFromNGO(${ngo.id})\">Request Pickup</button>`;
        const marker = L.marker([lat, lon]).addTo(donationMap).bindPopup(popup);
        marker.on('click', () => drawRouteTo(lat, lon));
        ngoMarkerMap.set(ngo.id, marker);
        donationMarkers.push(marker);
    });
}

function drawRouteTo(lat, lng) {
    if (!userMarker || !donationMap) return;
    const userLatLng = userMarker.getLatLng();
    if (donationRouteLayer) donationMap.removeLayer(donationRouteLayer);
    donationRouteLayer = L.polyline([[userLatLng.lat, userLatLng.lng], [lat, lng]], { color: '#28a745', weight: 4, dashArray:'6 6' }).addTo(donationMap);
    donationMap.fitBounds(donationRouteLayer.getBounds(), { padding: [60,60] });
}

// expose focus used by buttons in list
window.focusOnNGO = (lat, lng) => {
    if (!donationMap) return;
    donationMap.setView([lat, lng], 15);
    // find marker by coords and open popup
    for (const m of donationMarkers) {
        const ll = m.getLatLng();
        if (Math.abs(ll.lat - lat) < 0.0005 && Math.abs(ll.lng - lng) < 0.0005) { m.openPopup(); break; }
    }
    drawRouteTo(lat, lng);
};

function showUserLocation(lat, lng) {
    if (!donationMap) return;
    if (userMarker) donationMap.removeLayer(userMarker);
    const icon = L.divIcon({ className: 'user-marker', html: '<div class="pulse"></div><div class="dot"></div>', iconSize: [18,18] });
    userMarker = L.marker([lat, lng], { icon }).addTo(donationMap).bindPopup('You are here');
    donationMap.setView([lat, lng], 14);
}

function focusOnNGO(lat, lng) {
    if (!donationMap) return;
    donationMap.setView([lat, lng], 15, { animate: true });
}

async function loadNeedyLocations() {
    const listEl = document.getElementById('needy-list');
    if (!listEl) return;
    listEl.innerHTML = '<div class="loading">Loading needy locations…</div>';

    try {
        const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
        const res = await fetch(`${origin}/needy`);
        const needy = await res.json();

        listEl.innerHTML = needy.map(n => `
            <div class="needy-item">
                <div>
                    <strong>${n.name}</strong>
                    <div class="muted">${n.type} • ${n.address}</div>
                    <div class="muted">Urgency: <span class="badge">${n.urgency}</span></div>
                </div>
                <div class="actions">
                    <button class="secondary" onclick="focusOnNGO(${n.location.lat}, ${n.location.lng})">Navigate</button>
                    <button class="primary" onclick="contactNeedy('${n.contact}')">Contact</button>
                </div>
            </div>
        `).join('');

        // Add markers for needy locations as well
        if (donationMap) {
            needy.forEach(n => {
                const m = L.circleMarker([n.location.lat, n.location.lng], { radius:8, color: '#ff6b6b' })
                    .addTo(donationMap)
                    .bindPopup(`<b>${n.name}</b><br>${n.type}<br>${n.address}<br>Urgency: ${n.urgency}`);
                donationMarkers.push(m);
            });
        }

    } catch (err) {
        console.error(err);
        listEl.innerHTML = '<div class="empty-state">Failed to load needy locations</div>';
    }
}

function contactNeedy(contact) {
    alert('Contact: ' + contact + '\nOpen phone or messaging app to reach out.');
}

function setupDonationPageHandlers() {
    document.getElementById('use-location')?.addEventListener('click', async () => {
        if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
        navigator.geolocation.getCurrentPosition(pos => {
            const lat = pos.coords.latitude, lng = pos.coords.longitude;
            document.getElementById('user-location').value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            if (donationMap) donationMap.setView([lat, lng], 14);
        }, err => alert('Unable to get location'));
    });

    document.getElementById('find-ngos')?.addEventListener('click', () => {
        // scroll to NGO list
        document.getElementById('ngo-list')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('find-needy')?.addEventListener('click', () => {
        document.getElementById('needy-list')?.scrollIntoView({ behavior: 'smooth' });
    });

    // donate now handler (sends to backend POST /donate)
    document.getElementById('donation-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const payload = {
            foodName: document.getElementById('food-name').value,
            quantity: parseInt(document.getElementById('food-quantity').value,10) || 1,
            freshness: document.getElementById('freshness').value,
            expiry: document.getElementById('expiry').value,
            type: document.getElementById('food-type').value,
            pickupAvailable: document.getElementById('pickup-available').checked,
            location: document.getElementById('user-location').value,
            notes: document.getElementById('notes').value
        };

        try {
            const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
            const res = await fetch(`${origin}/donate`, {
                method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                alert('Donation recorded — thank you!');
                form.reset();
            } else {
                alert('Failed to record donation');
            }
        } catch (err) {
            console.error(err); alert('Network error while sending donation');
        }
    });
}

// Request Pickup proxy
async function requestPickupFromNGO(ngoId) {
    try {
        const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
        const res = await fetch(`${origin}/pickup-request`, {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ ngoId, preferredTime: null })
        });
        const data = await res.json();
        if (data.success && data.pickup) {
            // show tracker
            showPickupTracker(data.pickup);
            return data.pickup;
        } else {
            alert('Pickup request failed');
            return null;
        }
    } catch (err) { console.error(err); alert('Pickup network error'); return null; }
}

function showPickupTracker(pickup) {
    const containerId = `pickup-tracker-${pickup.id}`;
    let container = document.getElementById(containerId);
    if (!container) {
        container = document.createElement('div');
        container.id = containerId;
        container.className = 'card tracking-card';
        container.innerHTML = `
            <h4>Pickup Tracking</h4>
            <div class="tracker-body">ID: ${pickup.id} — Status: <span class="status">${pickup.status}</span></div>
            <div class="tracker-actions"><button class="secondary" onclick="openPickupDetails(${pickup.id})">Details</button></div>
        `;
        const ngosCard = document.querySelector('.ngos-card');
        ngosCard?.parentNode.insertBefore(container, ngosCard.nextSibling);
    }

    const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
    // Try server-sent events (SSE) for real-time updates; fallback to polling
    let es = null;
    if (window.EventSource) {
        try {
            es = new EventSource(`${origin}/pickup/subscribe/${pickup.id}`);
            es.onmessage = (evt) => {
                try {
                    const data = JSON.parse(evt.data);
                    const statusEl = container.querySelector('.status');
                    statusEl.textContent = data.status;
                    if (data.status === 'delivered') {
                        es.close();
                    }
                } catch (e) { console.error('SSE parse error', e); }
            };
            es.onerror = (e) => { console.warn('SSE error, will fallback to polling', e); es.close(); es = null; };
        } catch (e) { console.warn('SSE not available', e); es = null; }
    }

    if (!es) {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(`${origin}/pickup/${pickup.id}`);
                const data = await res.json();
                const statusEl = container.querySelector('.status');
                statusEl.textContent = data.status;
                if (data.status === 'delivered') {
                    clearInterval(interval);
                    statusEl.textContent = data.status;
                }
            } catch (err) { console.error('polling pickup error', err); clearInterval(interval); }
        }, 2500);
    }
}

function openPickupDetails(id) {
    (async ()=>{
        try {
            const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
            const res = await fetch(`${origin}/pickup/${id}`);
            const data = await res.json();
            alert(`Pickup ${data.id}\nStatus: ${data.status}\nVolunteer: ${data.volunteer?data.volunteer.name+' '+data.volunteer.phone:'N/A'}`);
        } catch (err) { alert('Failed to fetch pickup details'); }
    })();
}

