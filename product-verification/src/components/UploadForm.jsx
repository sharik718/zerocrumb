import React, { useEffect, useState } from 'react'

export default function UploadForm({ role='customer', lastResult, onSaved }){
  const [form, setForm] = useState({ barcode: '', name:'', brand:'', price:'', stock:1, expiryDate:'', image:'' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(()=>{
    if(lastResult && lastResult.code){
      setForm(f => ({ ...f, barcode: lastResult.code, name: lastResult.product?.name || f.name, brand: lastResult.product?.brand || f.brand, price: lastResult.product?.price || f.price, expiryDate: lastResult.product?.expiryDate || f.expiryDate }))
    }
  },[lastResult])

  async function handleSubmit(e){
    e.preventDefault()
    setSaving(true); setError(null)
    try{
      const payload = { ...form }
      const resp = await fetch('/api/products', { method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })
      if(!resp.ok) throw new Error('Save failed')
      const data = await resp.json()
      onSaved && onSaved(data.product)
      alert('Product saved')
    }catch(e){ console.error(e); setError('Save failed') }
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-3 border rounded">
      <div className="flex items-center justify-between mb-2 text-sm text-gray-600">
        <div className="font-semibold">{role==='shopkeeper' ? 'Add / Update Product' : 'Quick Actions'}</div>
      </div>

      {role==='shopkeeper' ? (
        <div className="space-y-2">
          <input required value={form.barcode} onChange={e=>setForm({...form, barcode:e.target.value})} placeholder="Barcode" className="w-full border px-2 py-1 rounded" />
          <input required value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder="Product name" className="w-full border px-2 py-1 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <input value={form.brand} onChange={e=>setForm({...form, brand:e.target.value})} placeholder="Brand" className="border px-2 py-1 rounded" />
            <input value={form.price} onChange={e=>setForm({...form, price:e.target.value})} placeholder="Price" className="border px-2 py-1 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={form.stock} onChange={e=>setForm({...form, stock: parseInt(e.target.value||0)})} className="border px-2 py-1 rounded" />
            <input type="date" value={form.expiryDate} onChange={e=>setForm({...form, expiryDate:e.target.value})} className="border px-2 py-1 rounded" />
          </div>
          <input value={form.image} onChange={e=>setForm({...form, image:e.target.value})} placeholder="Image URL (optional)" className="w-full border px-2 py-1 rounded" />
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="px-3 py-2 bg-green-600 text-white rounded">{saving? 'Saving…' : 'Save Product'}</button>
            <button type="button" onClick={()=>navigator.clipboard?.writeText(form.barcode)} className="px-3 py-2 border rounded">Copy barcode</button>
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
        </div>
      ) : (
        <div className="space-y-2 text-sm text-gray-600">
          <button type="button" onClick={()=>alert('View details (demo)')} className="w-full text-left px-3 py-2 border rounded">View product details</button>
          <button type="button" onClick={()=>alert('Add to cart (demo)')} className="w-full text-left px-3 py-2 bg-green-600 text-white rounded">Add to cart</button>
        </div>
      )}
    </form>
  )
}
