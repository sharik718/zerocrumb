import React, { useState, useEffect } from 'react'
import RoleSelector from './components/RoleSelector'
import Html5Scanner from './components/Html5Scanner'
import ProductDetails from './components/ProductDetails'
import AIValidation from './components/AIValidation'
import ShopkeeperPanel from './components/ShopkeeperPanel'
import CustomerPanel from './components/CustomerPanel'
import HistoryPanel from './components/HistoryPanel'
import { SAMPLE_PRODUCTS } from './data/sampleProducts'

export default function App(){
  const [role, setRole] = useState('customer')
  const [scanning, setScanning] = useState(false)
  const [barcode, setBarcode] = useState('')
  const [product, setProduct] = useState(null)
  const [aiRunning, setAiRunning] = useState(false)
  const [aiScore, setAiScore] = useState(0)
  const [history, setHistory] = useState(SAMPLE_PRODUCTS)

  useEffect(()=>{
    if(!barcode) return;
    // simulate lookup
    const p = SAMPLE_PRODUCTS.find(s=> s.barcode === barcode)
    if(p) setProduct(p)
    else setProduct({ name: 'Unknown product', brand: '', category: 'Unknown', mfgDate:'-', expiryDate:'-', batch:'-', price:'-', verification:'Suspicious' })
  },[barcode])

  useEffect(()=>{
    let t
    if(aiRunning){
      setAiScore(0)
      t = setInterval(()=>{
        setAiScore(s => {
          const next = Math.min(95, s + Math.floor(Math.random()*15))
          return next
        })
      }, 600)
    }
    return ()=> clearInterval(t)
  },[aiRunning])

  function handleStartScan(){ setScanning(true); setAiRunning(true); setTimeout(()=>setAiRunning(false), 2500) }
  function handleStopScan(){ setScanning(false) }
  function handleAddProduct(){ alert('Open add product modal (not implemented)') }
  function handleReport(){ alert('Report submitted (demo)') }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-green-700">Smart Product Verification</h1>
            <p className="text-gray-600 mt-1">Verify product authenticity, expiry details, and safety using barcode scanning technology.</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Mode</div>
            <div className="text-lg font-semibold text-green-700">{role.charAt(0).toUpperCase()+role.slice(1)}</div>
          </div>
        </header>

        <section>
          <RoleSelector role={role} setRole={setRole} />
        </section>

        <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <Html5Scanner role={role} onProductFound={({code, product, found})=>{ setBarcode(code); setProduct(product || null) }} />

            <AIValidation running={aiRunning} score={aiScore} />

            {role==='shopkeeper' ? <ShopkeeperPanel onAdd={handleAddProduct} /> : <CustomerPanel onReport={handleReport} />}
          </div>

          <aside>
            <ProductDetails product={product} />
            <HistoryPanel items={history} />
          </aside>
        </section>
      </div>
    </div>
  )
}
