import React from 'react'

export default function ShopkeeperPanel({ onAdd }){
  return (
    <div className="glass p-4 mt-4">
      <h4 className="font-semibold">Shopkeeper Tools</h4>
      <p className="text-sm text-gray-600">Add product, confirm expiry and upload proof images.</p>

      <div className="mt-3 grid sm:grid-cols-2 gap-2">
        <button className="bg-green-600 text-white py-2 rounded" onClick={onAdd}>Add Product Manually</button>
        <button className="bg-white border border-green-600 text-green-600 py-2 rounded">Generate Verification Badge</button>
      </div>
    </div>
  )
}
