// smart-discount.js - frontend logic for Smart Discount & Food Rescue
const API = window.location.origin;

async function fetchDiscounts(){
  try{ const r = await fetch('/api/discounts'); const j = await r.json(); return j; }catch(e){ console.warn('fetchDiscounts failed', e); return []; }
}

async function fetchRescues(){
  try{ const r = await fetch('/api/rescues'); const j = await r.json(); return j; }catch(e){ console.warn('fetchRescues failed', e); return []; }
}

function daysLeft(date){ const d = Math.ceil((new Date(date) - new Date())/ (1000*60*60*24)); return d; }

function renderMarketplace(items){
  const el = document.getElementById('marketplace-list'); if(!el) return;
  if (!items || items.length===0) { el.innerHTML = '<div class="muted">No items</div>'; return; }
  el.innerHTML = items.map(it=>{
    const dl = daysLeft(it.expiryDate || it.expiryTime || it.expiryDate);
    const urgency = dl<=2?'<span class="badge">Expires in '+dl+' days</span>':'';
    const stock = it.quantity<=3?'<span class="badge">Limited Stock</span>':'';
    return `<div class="item"><div class="thumb">${it.image?`<img src="${it.image}" style="width:78px;height:78px;border-radius:10px;object-fit:cover">`:it.emoji||'🍱'}</div><div class="info"><div class="title">${it.title||it.name}</div><div class="meta">Seller: ${it.sellerName||it.vendor||'Local'} ${it.sellerType?('• '+it.sellerType):''} • ₹${it.discountedPrice||it.currentPrice||it.sellPrice} <span style="text-decoration:line-through;color:#aaa;margin-left:8px;">₹${it.originalPrice||it.currentPrice||''}</span></div><div class="badges">${urgency}${stock}${it.discount&&it.discount>40?'<span class="badge">Best Deal</span>':''}</div><div class="actions"><button class="btn" onclick="openOSMDirections(${it.lat||it.location?.lat||30.7333}, ${it.lon||it.location?.lon||76.7794})">Navigate</button><button class="btn" onclick="reserve(${it._id||it.id})">Reserve Now</button><button class="btn primary" onclick="addToCart(${it._id||it.id})">Add to Cart</button></div></div></div>`;
  }).join('');
}

function renderRescues(items){
  const el = document.getElementById('rescue-list'); if(!el) return;
  if (!items || items.length===0){ el.innerHTML = '<div class="muted">No rescue offers</div>'; return; }
  el.innerHTML = items.map(it=>{
    const pickup = new Date(it.pickupTime||it.pickupTime||it.pickupTime);
    const timeLeft = Math.max(0, Math.floor((pickup - new Date())/60000));
    const timer = timeLeft>0?`<span class="badge">Pickup in ${timeLeft} min</span>`:'<span class="badge">Pickup passed</span>';
    return `<div class="item"><div class="thumb">${it.image?`<img src="${it.image}" style="width:78px;height:78px;border-radius:10px;object-fit:cover">`:'🍜'}</div><div class="info"><div class="title">${it.title}</div><div class="meta">${it.restaurantName||it.vendor||''} • ₹${it.price||'Free'}</div><div class="badges">${timer}${it.servings&&it.servings<4?'<span class="badge">Selling Fast</span>':''}${it.freshness?'<span class="badge">'+it.freshness+'</span>':''}</div><div class="actions"><button class="btn" onclick="openOSMDirections(${it.location?.lat||30.7333}, ${it.location?.lon||76.7794})">Navigate</button><button class="btn primary" onclick="reserveRescue(${it._id||it.id})">Reserve</button><button class="btn" onclick="donateRescue(${it._id||it.id})">Donate</button></div></div></div>`;
  }).join('');
}

window.reserve = async function(id){ try{ const r = await fetch(`/api/discounts/${id}/reserve`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quantity:1 }) }); const j=await r.json(); if (j.success) alert('Reserved'); else alert(j.error||'Failed'); }catch(e){alert('Failed to reserve');} }
window.reserveRescue = async function(id){ try{ alert('Rescue reserved (demo)'); }catch(e){alert('Error');} }
window.donateRescue = async function(id){ try{ const ngo = prompt('Enter NGO id to notify (demo)'); if (!ngo) return; const r=await fetch(`/api/rescues/${id}/donate`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ngoId: ngo }) }); const j=await r.json(); if (j.success) alert('NGO notified'); else alert('Failed'); }catch(e){alert('Error');} }

window.addToCart = function(id){ alert('Added to cart: ' + id); }

// simple create listing modal
function showListingForm(){
  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h3>Create Listing</h3>
    <label>Title <input id="f-title"></label>
    <label>Seller Name <input id="f-seller" placeholder="Shop or wholesaler name"></label>
    <label>Seller Type <select id="f-sellertype"><option value="shopkeeper">Shopkeeper</option><option value="wholesaler">Wholesaler</option><option value="supermarket">Supermarket</option><option value="vendor">Vendor</option></select></label>
    <label>Category <select id="f-category"><option value="grocery">Grocery</option><option value="ghee">Ghee</option><option value="butter">Butter</option><option value="dal">Dal</option><option value="bakery">Bakery</option><option value="prepared">Prepared</option></select></label>
    <label>Original Price <input id="f-op" type="number"></label>
    <label>Discounted Price <input id="f-dp" type="number"></label>
    <label>Expiry Date <input id="f-exp" type="date"></label>
    <label>Quantity <input id="f-qty" type="number" value="1"></label>
    <label>Pickup Location <input id="f-loc"></label>
    <div style="margin-top:10px"><button id="create-listing" class="primary">Create</button></div>
  `;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('create-listing').onclick = async ()=>{
    const payload = {
      title:document.getElementById('f-title').value,
      sellerName:document.getElementById('f-seller').value,
      sellerType:document.getElementById('f-sellertype').value,
      category:document.getElementById('f-category').value,
      originalPrice:document.getElementById('f-op').value,
      discountedPrice:document.getElementById('f-dp').value,
      expiryDate:document.getElementById('f-exp').value,
      quantity:document.getElementById('f-qty').value,
      pickupLocation:document.getElementById('f-loc').value
    };
    try{ const r=await fetch('/api/discounts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); const j=await r.json(); if (j.success){ alert('Listing created'); loadAll(); document.getElementById('modal').classList.add('hidden'); } else alert(j.error||'Failed'); }catch(e){alert('Failed');}
  };
}

function initMap(){
  try{
    const map = L.map('sd-map').setView([30.7333,76.7794],13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution:'&copy; OpenStreetMap contributors' }).addTo(map);
    setTimeout(()=>map.invalidateSize(),200);
  }catch(e){console.warn('map init failed', e)}
}

async function loadAll(){
  const d = await fetchDiscounts();
  const r = await fetchRescues();

  // apply client-side filters
  const cat = (document.getElementById('category-filter') && document.getElementById('category-filter').value) || 'all';
  const sellerF = (document.getElementById('seller-filter') && document.getElementById('seller-filter').value) || 'all';
  const q = (document.getElementById('search-input') && document.getElementById('search-input').value || '').toLowerCase().trim();

  let filtered = Array.isArray(d) ? d.slice() : [];
  if (cat && cat !== 'all') filtered = filtered.filter(x => (x.category || x.category === cat) ? String(x.category).toLowerCase()===cat.toLowerCase() : false);
  if (sellerF && sellerF !== 'all') filtered = filtered.filter(x => String(x.sellerType || '').toLowerCase()===sellerF.toLowerCase());
  if (q) filtered = filtered.filter(x => (String(x.title||x.name||'')+String(x.sellerName||x.vendor||'')+String(x.description||'')).toLowerCase().includes(q));

  renderMarketplace(filtered);
  renderRescues(r);
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadAll(); initMap();
  document.getElementById('new-listing-btn').addEventListener('click', showListingForm);
  document.getElementById('new-rescue-btn').addEventListener('click', ()=>alert('Use restaurant dashboard to add rescues (demo)'));
  document.getElementById('modal-close').addEventListener('click', ()=>document.getElementById('modal').classList.add('hidden'));
  // filter controls
  document.getElementById('category-filter')?.addEventListener('change', ()=>loadAll());
  document.getElementById('seller-filter')?.addEventListener('change', ()=>loadAll());
  document.getElementById('search-input')?.addEventListener('input', ()=>loadAll());
});
