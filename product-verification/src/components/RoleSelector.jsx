import React from 'react'
import { User, Users } from 'lucide-react'
import { motion } from 'framer-motion'

export default function RoleSelector({ role, setRole }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 mt-4">
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
        className={`glass p-6 flex items-center justify-between cursor-pointer ${role==='shopkeeper'? 'ring-4 ring-primary-100':''}`}
        onClick={()=>setRole('shopkeeper')}>
        <div>
          <h3 className="text-lg font-semibold">Verify as Shopkeeper</h3>
          <p className="text-sm text-gray-600 mt-1">Add and confirm product expiry, upload proof and issue badge.</p>
        </div>
        <User className="w-10 h-10 text-green-600" />
      </motion.button>

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
        className={`glass p-6 flex items-center justify-between cursor-pointer ${role==='customer'? 'ring-4 ring-primary-100':''}`}
        onClick={()=>setRole('customer')}>
        <div>
          <h3 className="text-lg font-semibold">Verify as Customer</h3>
          <p className="text-sm text-gray-600 mt-1">Quick safety check and report suspicious products.</p>
        </div>
        <Users className="w-10 h-10 text-green-600" />
      </motion.button>
    </div>
  )
}
