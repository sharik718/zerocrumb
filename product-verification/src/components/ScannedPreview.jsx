import React from 'react'

export default function ScannedPreview({ result }){
  if(!result) return null

  const p = result.product
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center text-gray-400">{p && p.image ? <img src={p.image} alt="product" className="w-full h-full object-cover rounded" /> : '📦'}</div>
        <div>
          <div className="font-semibold">{p?.name || 'Unknown product'}</div>
          <div className="text-xs text-gray-500">{result.code}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Price</div>
          <div className="font-medium">{p?.price ? `₹${p.price}` : 'N/A'}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Stock</div>
          <div className="font-medium">{p?.stock ?? '—'}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Expiry</div>
          <div className="font-medium">{p?.expiryDate || '—'}</div>
        </div>
        <div className="p-2 bg-gray-50 rounded">
          <div className="text-xs text-gray-500">Brand</div>
          <div className="font-medium">{p?.brand || '—'}</div>
        </div>
      </div>

      <div className="pt-2">
        <div className={`text-sm font-medium ${result.found ? 'text-green-600' : 'text-yellow-700'}`}>{result.found ? 'Product found in database' : 'Not found — create new product'}</div>
      </div>
    </div>
  )
}
