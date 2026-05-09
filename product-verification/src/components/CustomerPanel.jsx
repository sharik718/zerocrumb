import React from 'react'

export default function CustomerPanel({ onReport }){
  return (
    <div className="glass p-4 mt-4">
      <h4 className="font-semibold">Customer Tools</h4>
      <p className="text-sm text-gray-600">Quick safety checks and reporting for suspicious products.</p>

      <div className="mt-3 flex gap-2">
        <button className="bg-white border border-green-600 text-green-600 py-2 px-3 rounded">Seller Trust Score</button>
        <button className="bg-red-600 text-white py-2 px-3 rounded" onClick={onReport}>Report Suspicious Product</button>
      </div>
    </div>
  )
}
