const express = require('express')
const fs = require('fs')
const path = require('path')
const router = express.Router()

const DATA_FILE = path.join(__dirname, '..', 'data', 'products.json')

function readProducts(){
  try{
    if(!fs.existsSync(DATA_FILE)) return []
    const txt = fs.readFileSync(DATA_FILE,'utf8')
    return JSON.parse(txt || '[]')
  }catch(e){ console.error('Read products failed', e); return [] }
}

function writeProducts(list){
  try{ fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2)) }catch(e){ console.error('Write products failed', e) }
}

// Lookup by barcode
router.get('/api/products/:barcode', (req, res)=>{
  try{
    const barcode = req.params.barcode
    const list = readProducts()
    const found = list.find(p=>String(p.barcode)===String(barcode))
    if(found) return res.json({ found:true, product: found })
    return res.status(404).json({ found:false })
  }catch(e){ console.error(e); res.status(500).json({ error:'lookup failed' }) }
})

// Create or update a product
router.post('/api/products', (req, res)=>{
  try{
    const body = req.body || {}
    if(!body.barcode || !body.name) return res.status(400).json({ error: 'barcode and name required' })
    const list = readProducts()
    const existing = list.find(p=>String(p.barcode)===String(body.barcode))
    if(existing){
      Object.assign(existing, body, { updatedAt: new Date().toISOString() })
      writeProducts(list)
      return res.json({ success:true, product: existing })
    }

    const product = { id: Date.now(), createdAt: new Date().toISOString(), ...body }
    list.unshift(product)
    writeProducts(list)
    return res.json({ success:true, product })
  }catch(e){ console.error('save failed', e); res.status(500).json({ error:'save failed' }) }
})

module.exports = router
