// smart-scan.js
(function(){
  const startBtn = document.getElementById('btn-start-scan');
  const stopBtn = document.getElementById('btn-stop-scan');
  const scanInfo = document.getElementById('scan-info');
  const barcodeInput = document.getElementById('barcode');
  const fetchBtn = document.getElementById('btn-fetch');
  const productCard = document.getElementById('product-card');
  const productName = document.getElementById('product-name');
  const productBrand = document.getElementById('product-brand');
  const productIngredients = document.getElementById('product-ingredients');
  const productImage = document.getElementById('product-image');
  const verifyBtn = document.getElementById('btn-verify');
  const verifyResult = document.getElementById('verify-result');

  let scanning = false;
  let lastProduct = null;

  function startScanner() {
    if (scanning) return;
    scanInfo.textContent = '';
    if (!window.Quagga) {
      scanInfo.textContent = 'Scanner library not loaded';
      return;
    }

    Quagga.init({
      inputStream: {
        name: 'Live',
        type: 'LiveStream',
        target: document.querySelector('#scanner'),
        constraints: { facingMode: 'environment' }
      },
      decoder: { readers: ['ean_reader','ean_8_reader','upc_reader','code_128_reader'] },
      locate: true
    }, function(err){
      if (err) { scanInfo.textContent = 'Camera unavailable'; console.error(err); return; }
      Quagga.start(); scanning = true; startBtn.disabled = true; stopBtn.disabled = false; scanInfo.textContent = 'Point camera at barcode';
    });
    Quagga.onDetected(onDetected);
  }

  function stopScanner(){ if(!scanning) return; Quagga.stop(); Quagga.offDetected(onDetected); scanning=false; startBtn.disabled=false; stopBtn.disabled=true; scanInfo.textContent='Scanner stopped'; }

  function onDetected(result){
    const code = result && result.codeResult && result.codeResult.code;
    if (code) {
      barcodeInput.value = code;
      scanInfo.textContent = `Scanned: ${code}`;
      stopScanner();
    }
  }

  async function fetchProduct() {
    const code = barcodeInput.value && barcodeInput.value.trim();
    if (!code) return;
    productCard.style.display = 'none';
    verifyBtn.disabled = true;
    verifyResult.textContent = 'Looking up product...';

    try {
      // Use OpenFoodFacts API for product metadata
      const url = `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(code)}.json`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (data && data.status === 1 && data.product) {
        const p = data.product;
        lastProduct = p;
        productName.textContent = p.product_name || p.generic_name || 'Unknown product';
        productBrand.textContent = p.brands || '';
        productIngredients.textContent = p.ingredients_text || '';
        productImage.src = (p.image_small_url || '') ;
        productImage.style.display = productImage.src ? 'block' : 'none';
        productCard.style.display = 'block';
        verifyBtn.disabled = false;
        verifyResult.textContent = 'Product loaded — review details and submit verification.';
      } else {
        lastProduct = null;
        productCard.style.display = 'none';
        verifyBtn.disabled = false; // allow verification even if lookup failed
        verifyResult.textContent = 'Product not found in OpenFoodFacts. You can still verify manually.';
      }
    } catch (err) {
      console.error('Lookup failed', err);
      verifyResult.textContent = 'Lookup failed — network or CORS issue';
      verifyBtn.disabled = false;
    }
  }

  async function submitVerification(){
    verifyResult.textContent = '';
    const barcode = barcodeInput.value && barcodeInput.value.trim();
    const expiry = document.getElementById('expiry').value || null;
    const packagingIntact = document.getElementById('packagingIntact').checked;
    const smellOk = document.getElementById('smellOk').checked;
    const textureOk = document.getElementById('textureOk').checked;
    const notes = document.getElementById('notes').value || '';

    if (!barcode) { verifyResult.textContent = 'Provide or scan a barcode'; return; }

    const payload = {
      barcode,
      productData: lastProduct || null,
      expiryDate: expiry ? new Date(expiry).toISOString() : null,
      qualityChecks: { packagingIntact, smellOk, textureOk, notes },
      verifiedBy: { name: 'Anonymous', email: '' }
    };

    verifyBtn.disabled = true;
    verifyResult.textContent = 'Submitting...';

    try {
      const resp = await fetch('/api/smart-scan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (data && data.success) {
        verifyResult.style.color = 'green';
        verifyResult.textContent = 'Verification saved';
      } else {
        verifyResult.style.color = 'red';
        verifyResult.textContent = (data && data.error) ? data.error : 'Save failed';
      }
    } catch (err) {
      console.error('Save failed', err);
      verifyResult.style.color = 'red';
      verifyResult.textContent = 'Save request failed';
    } finally {
      verifyBtn.disabled = false;
    }
  }

  startBtn.addEventListener('click', startScanner);
  stopBtn.addEventListener('click', stopScanner);
  fetchBtn.addEventListener('click', fetchProduct);
  verifyBtn.addEventListener('click', submitVerification);

})();
