// seller-dashboard.js - simple seller UI to create and manage listings
async function api(path, opts){
  try{ const r = await fetch(path, opts); return await r.json(); }catch(e){ console.error('api error',e); return { error: String(e) }; }
}

document.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('connect-btn').addEventListener('click', loadSellerListings);
  document.getElementById('create-product').addEventListener('click', createProduct);
});

async function loadSellerListings(){
  const sellerId = document.getElementById('seller-id').value.trim();
  if (!sellerId) return alert('Enter Seller ID');
  const res = await api(`/api/discounts/seller/${encodeURIComponent(sellerId)}`);
  const listEl = document.getElementById('my-listings');
  if (!Array.isArray(res) || res.length===0){ listEl.innerHTML = '<div class="muted">No listings</div>'; return; }
  listEl.innerHTML = res.map(it=>`<div class="item"><div class="thumb">${it.image?`<img src="${it.image}" style="width:78px;height:78px;border-radius:10px;object-fit:cover">`:it.emoji||'🍱'}</div><div class="info"><div class="title">${it.title||it.name}</div><div class="meta">Qty: ${it.quantity} • ₹${it.discountedPrice||it.sellPrice||it.currentPrice}</div><div class="actions"><button class="btn" onclick="editListing('${it._id||it.id}')">Edit</button><button class="btn" onclick="deleteListing('${it._id||it.id}')">Delete</button></div></div></div>`).join('');
}

async function createProduct(){
  const sellerId = document.getElementById('seller-id').value.trim();
  const sellerName = document.getElementById('seller-name').value.trim();
  const sellerType = document.getElementById('seller-type').value;
  if (!sellerId || !sellerName) return alert('Enter seller id and name');
  const payload = {
    sellerId, sellerName, sellerType,
    title: document.getElementById('p-name').value,
    category: document.getElementById('p-category').value,
    originalPrice: Number(document.getElementById('p-op').value) || 0,
    discountedPrice: Number(document.getElementById('p-dp').value) || 0,
    discount: Number(document.getElementById('p-discount').value) || 0,
    expiryDate: document.getElementById('p-exp').value,
    quantity: Number(document.getElementById('p-qty').value) || 1,
    pickupLocation: document.getElementById('p-loc').value,
    image: document.getElementById('p-img').value
  };
  const r = await api('/api/discounts', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  if (r && r.success) { alert('Created'); loadSellerListings(); } else alert(r.error||'Failed');
}

async function deleteListing(id){ if(!confirm('Delete listing?')) return; const r = await api(`/api/discounts/${id}`, { method:'DELETE' }); if (r && r.success) alert('Deleted'); loadSellerListings(); }

window.editListing = async function(id){ const newQty = prompt('New quantity'); if (newQty===null) return; const r = await api(`/api/discounts/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quantity: Number(newQty) }) }); if (r && r.success) alert('Updated'); loadSellerListings(); }
