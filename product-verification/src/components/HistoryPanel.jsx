import React from 'react'

export default function HistoryPanel({ items }){
  return (
    <div className="glass p-4 mt-4">
      <h4 className="font-semibold">Recent Verification History</h4>
      <div className="mt-2 space-y-2 max-h-48 overflow-auto">
        {items.map((it, idx)=> (
          <div key={idx} className="p-2 border rounded bg-white/60 flex justify-between items-center">
            <div>
              <div className="font-medium">{it.name}</div>
              <div className="text-xs text-gray-600">{it.barcode} • {it.verification}</div>
            </div>
            <div className="text-sm text-gray-500">{it.expiryDate}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
