import React from 'react'
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react'

function StatusBadge({ status }){
  if(status==='Verified') return <div className="text-green-600 flex items-center gap-2"><CheckCircle /> Verified</div>
  if(status==='Suspicious') return <div className="text-yellow-600 flex items-center gap-2"><AlertTriangle /> Suspicious</div>
  return <div className="text-red-600 flex items-center gap-2"><XCircle /> Expired</div>
}

export default function ProductDetails({ product }){
  if(!product) return (
    <div className="glass p-4 text-gray-600">No product scanned yet.</div>
  )

  return (
    <div className="glass p-4">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{product.name}</h3>
          <p className="text-sm text-gray-600">{product.brand} • {product.category}</p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div><strong>Manufactured:</strong><div>{product.mfgDate}</div></div>
            <div><strong>Expiry:</strong><div>{product.expiryDate}</div></div>
            <div><strong>Batch:</strong><div>{product.batch}</div></div>
            <div><strong>Price:</strong><div>₹{product.price}</div></div>
          </div>
        </div>

        <div className="w-40 text-center">
          <div className="rounded-lg p-4 bg-green-50">
            <StatusBadge status={product.verification} />
          </div>
        </div>
      </div>
    </div>
  )
}
