import React from 'react'
import { motion } from 'framer-motion'

export default function AIValidation({ running, score }){
  return (
    <div className="glass p-4 mt-4">
      <h4 className="font-semibold">AI Security Check</h4>
      <p className="text-sm text-gray-600">Cross-checking database records, expiry authenticity and barcode validity.</p>

      <div className="mt-3 flex items-center gap-4">
        <div className="flex-1">
          <div className="h-3 bg-gray-200 rounded overflow-hidden">
            <motion.div animate={{ width: running? `${score}%` : 0 }} className="h-3 bg-green-500" />
          </div>
          <div className="text-sm text-gray-600 mt-2">Security score: <strong>{score}%</strong></div>
        </div>

        <div className="w-20 text-right text-sm">
          {running? <span className="text-green-600">Running…</span> : <span className="text-gray-500">Idle</span>}
        </div>
      </div>
    </div>
  )
}
