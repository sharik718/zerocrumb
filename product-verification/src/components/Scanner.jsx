import React, { useEffect, useRef, useState } from 'react'
import { Camera, Image, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Scanner({ onProductFound }){
  const [scanning, setScanning] = useState(false)
  const [barcode, setBarcode] = useState('')
  const [scanned, setScanned] = useState([])
  const previewRef = useRef(null)

  useEffect(()=>{
    // cleanup on unmount
    return ()=>{
      if (window.Quagga && window.Quagga.running) try{ window.Quagga.stop(); }catch(e){}
    }
  },[])

  function startScanner(){
    if (!window.Quagga) {
      alert('Scanner library not available');
      return
    }

    const target = previewRef.current
    window.Quagga.init({
      inputStream: {
        name: 'Live',
        type: 'LiveStream',
        target: target,
        constraints: { facingMode: 'environment' }
      },
      decoder: { readers: ['ean_reader','ean_8_reader','upc_reader','code_128_reader'] },
      locate: true
    }, function(err){
      if (err) { console.error('Quagga init error', err); alert('Camera unavailable'); return }
      window.Quagga.start();
      setScanning(true)
    })

    window.Quagga.onDetected(handleDetected)
  }

  function stopScanner(){
    if (window.Quagga && window.Quagga.running) {
      try{ window.Quagga.stop(); }catch(e){console.warn(e)}
    }
    window.Quagga && window.Quagga.offDetected(handleDetected)
    setScanning(false)
  }

  function handleDetected(result){
    try{
      const code = result && result.codeResult && result.codeResult.code
      if (code) {
        // avoid duplicates
        setScanned(prev => {
          if (prev.find(p=>p.code===code)) return prev
          const item = { code, time: new Date().toISOString(), status: 'pending', product: null }
          // notify parent
          lookupAndAnnotate(item)
          return [item, ...prev]
        })
      }
    }catch(e){console.error(e)}
  }

  async function lookupAndAnnotate(item){
    // fetch product details from OpenFoodFacts
    try{
      const url = `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(item.code)}.json`
      const resp = await fetch(url)
      const data = await resp.json()
      let product = null
      let status = 'Suspicious'
      if (data && data.status===1 && data.product){
        const p = data.product
        product = {
          barcode: item.code,
          name: p.product_name || p.generic_name || 'Unknown',
          brand: p.brands || '',
          mfgDate: p.manufacturing_date || '',
          expiryDate: p.expiration_date || p.expired_date || '',
          batch: p.batch || p.packaging_code || '',
          category: (p.categories || '').split(',')[0] || '',
          price: p.price || 0
        }
        // basic expiry check if expiryDate exists
        if (product.expiryDate){
          const ex = new Date(product.expiryDate)
          if (!isNaN(ex) && ex < new Date()) status = 'Expired'
          else status = 'Verified'
        } else {
          status = 'Verified'
        }
      } else {
        product = { barcode: item.code, name: 'Not found', brand: '', mfgDate:'', expiryDate:'', batch:'', category:'', price:0 }
        status = 'Suspicious'
      }

      // update scanned list
      setScanned(prev => prev.map(p => p.code===item.code ? ({...p, status, product}) : p))

      // inform parent of the most recent product found
      onProductFound && onProductFound({ code: item.code, product, status })
    }catch(e){
      console.error('Lookup error', e)
      setScanned(prev => prev.map(p => p.code===item.code ? ({...p, status:'Suspicious'}) : p))
    }
  }

  function removeScanned(code){
    setScanned(prev => prev.filter(p=>p.code!==code))
  }

  async function saveVerification(scannedItem){
    // post to backend /api/smart-scan and /marketplace
    try{
      const payload = {
        barcode: scannedItem.code,
        productData: scannedItem.product,
        expiryDate: scannedItem.product && scannedItem.product.expiryDate ? scannedItem.product.expiryDate : null,
        qualityChecks: {},
        verifiedBy: { name: 'Demo', email: '' }
      }

      await fetch('/api/smart-scan', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })

      // add to marketplace (server expects name, originalPrice, expiryTime etc.)
      const mp = {
        name: scannedItem.product?.name || `Item ${scannedItem.code}`,
        category: scannedItem.product?.category || 'grocery',
        vendor: scannedItem.product?.brand || 'Unknown Vendor',
        originalPrice: scannedItem.product?.price || 0,
        quantity: 1,
        expiryTime: scannedItem.product?.expiryDate || new Date(Date.now()+24*3600*1000).toISOString(),
        description: '',
        emoji: '📦'
      }

      await fetch('/marketplace', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(mp) })

      // mark saved
      setScanned(prev => prev.map(p=> p.code===scannedItem.code ? ({...p, saved:true}) : p))
      alert('Saved verification and added to marketplace (demo)')
    }catch(e){ console.error('Save failed', e); alert('Save failed') }
  }

  return (
    <div className="glass p-4">
      <div ref={previewRef} className="relative bg-gray-900 rounded-md overflow-hidden" style={{height:360}}>
        <div className={`absolute inset-0 flex items-center justify-center text-white/60 ${scanning? 'animate-pulse':''}`}>
          {scanning? <div className="text-center">Scanning...<br/><small className="text-xs">Point camera at barcode</small></div> : <div className="text-center">Camera idle</div>}
        </div>
        <div className="absolute left-1 top-1 p-2">
          <motion.button whileTap={{scale:0.95}} onClick={scanning? stopScanner : startScanner}
            className="bg-white/90 text-green-700 px-3 py-2 rounded-md shadow-sm flex items-center gap-2">
            <Camera className="w-4 h-4" /> {scanning? 'Stop' : 'Start Scanning'}
          </motion.button>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex gap-2 items-center">
          <input value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Barcode or scan result" className="flex-1 border rounded px-3 py-2" />
          <label className="bg-white/90 rounded p-2 cursor-pointer">
            <Image className="w-5 h-5 text-green-600" />
            <input type="file" accept="image/*" className="hidden" onChange={()=>alert('Image upload scan not implemented in demo')} />
          </label>
        </div>

        <div className="mt-3">
          <h4 className="text-sm font-semibold">Scanned Codes</h4>
          <div className="mt-2 space-y-2">
            {scanned.map(s=> (
              <div key={s.code} className="p-2 border rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{s.product?.name || 'Unknown product'}</div>
                  <div className="text-xs text-gray-600">{s.code} • {s.status}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="text-sm text-green-600 border px-2 py-1 rounded" onClick={()=>saveVerification(s)}>{s.saved? 'Saved' : 'Verify & Add'}</button>
                  <button className="p-2 text-red-600" onClick={()=>removeScanned(s.code)}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
            {scanned.length===0 && <div className="text-sm text-gray-500">No codes scanned yet — start the camera and scan product barcodes.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
