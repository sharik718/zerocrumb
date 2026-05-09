import React, { useEffect, useRef, useState } from 'react'
import ScannedPreview from './ScannedPreview'
import UploadForm from './UploadForm'

export default function Html5Scanner({ role = 'customer', onProductFound }){
  const qrRef = useRef(null)
  const scannerRef = useRef(null)
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastResult, setLastResult] = useState(null)

  useEffect(()=>{
    return ()=>{ if(scannerRef.current){ try{ scannerRef.current.stop().catch(()=>{}); }catch(e){} } }
  },[])

  async function loadHtml5Qrcode(){
    // Try dynamic import first (if installed), otherwise load CDN script
    try{
      const m = await import('html5-qrcode')
      return m && (m.Html5Qrcode || m.default?.Html5Qrcode || m)
    }catch(e){
      // load from unpkg CDN
      if(window.Html5Qrcode) return window.Html5Qrcode
      await new Promise((resolve, reject)=>{
        const s = document.createElement('script')
        s.src = 'https://unpkg.com/html5-qrcode@2.3.8/minified/html5-qrcode.min.js'
        s.onload = resolve
        s.onerror = reject
        document.head.appendChild(s)
      })
      return window.Html5Qrcode
    }
  }

  async function startCamera(){
    setError(null)
    setLoading(true)
    try{
      const Html5QrcodeLib = await loadHtml5Qrcode()
      const regionId = qrRef.current
      const html5Qr = new Html5QrcodeLib(regionId)
      scannerRef.current = html5Qr

      const cameras = await Html5QrcodeLib.getCameras()
      const cameraId = (cameras && cameras[0] && cameras[0].id) || null

      await html5Qr.start(
        cameraId,
        { fps: 10, qrbox: { width: 300, height: 180 }, facingMode: 'environment' },
        (decodedText, decodedResult) => {
          // scan success
          setLastResult({ code: decodedText, timestamp: Date.now() })
          handleLookup(decodedText)
        },
        (errorMessage) => {
          // ignore per-frame errors
        }
      )

      setScanning(true)
    }catch(e){
      console.error('Camera start failed', e)
      setError('Camera start failed — check permissions and try again')
    } finally { setLoading(false) }
  }

  async function stopCamera(){
    setLoading(true)
    try{
      if(scannerRef.current){
        await scannerRef.current.stop()
        await scannerRef.current.clear()
      }
    }catch(e){ console.warn('stop error', e) }
    setScanning(false)
    setLoading(false)
  }

  async function handleLookup(code){
    setLoading(true)
    try{
      // call backend product lookup
      const resp = await fetch(`/api/products/${encodeURIComponent(code)}`)
      if(resp.ok){
        const data = await resp.json()
        setLastResult(prev => ({...prev, product: data.product, found: data.found}))
        onProductFound && onProductFound({ code, product: data.product, found: data.found })
      } else {
        // when not found, fallback to unknown
        setLastResult(prev => ({...prev, product: null, found: false}))
        onProductFound && onProductFound({ code, product: null, found: false })
      }
    }catch(e){
      console.error('Lookup failed', e)
      setError('Lookup failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div ref={qrRef} id="reader" className="w-full h-64 bg-black rounded-md overflow-hidden flex items-center justify-center text-white">
            {!scanning && <div className="text-center px-4">
              <div className="text-lg font-semibold">Camera idle</div>
              <div className="text-sm text-gray-300 mt-1">Allow camera access to scan barcodes or QR codes</div>
            </div>}
            {scanning && <div className="w-full h-full" />}
          </div>

          <div className="mt-3 flex gap-2">
            <button onClick={startCamera} disabled={scanning || loading} className="px-3 py-2 bg-green-600 text-white rounded shadow">Start Camera</button>
            <button onClick={stopCamera} disabled={!scanning || loading} className="px-3 py-2 bg-gray-100 border rounded">Stop</button>
            {loading && <div className="px-3 py-2 text-sm text-gray-500">Loading…</div>}
            {error && <div className="text-sm text-red-600">{error}</div>}
          </div>

          <div className="mt-4 text-sm text-gray-600">Scan success triggers a preview and (for shopkeepers) pre-fills the upload form. Mobile-friendly, uses rear camera.</div>
        </div>

        <div className="w-full lg:w-96">
          <div className="p-3 border rounded">
            <h3 className="font-semibold mb-2">Scanned Preview</h3>
            {lastResult ? (
              <ScannedPreview result={lastResult} />
            ) : (
              <div className="text-sm text-gray-500">No scan yet</div>
            )}
          </div>

          <div className="mt-3">
            <UploadForm role={role} lastResult={lastResult} onSaved={(p)=>setLastResult(prev=>({...prev, saved:true, product:p}))} />
          </div>
        </div>
      </div>
    </div>
  )
}
