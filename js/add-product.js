// add-product.js
(() => {
  const startBtn = document.getElementById('btn-start-scan');
  const stopBtn = document.getElementById('btn-stop-scan');
  const scanInfo = document.getElementById('scan-info');
  const barcodeInput = document.getElementById('barcode');
  const verifyBtn = document.getElementById('btn-verify');
  const verifyStatus = document.getElementById('verify-status');
  const uploadBtn = document.getElementById('btn-upload');
  const uploadResult = document.getElementById('upload-result');

  let scanning = false;
  let verifiedUser = null;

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
      decoder: {
        readers: ['ean_reader','ean_8_reader','upc_reader','code_128_reader']
      },
      locate: true
    }, function(err) {
      if (err) {
        console.error('Quagga init error', err);
        scanInfo.textContent = 'Camera permission denied or not available';
        return;
      }
      Quagga.start();
      scanning = true;
      startBtn.disabled = true;
      stopBtn.disabled = false;
      scanInfo.textContent = 'Point your camera at the barcode';
    });

    Quagga.onDetected(onDetected);
  }

  function stopScanner() {
    if (!scanning) return;
    Quagga.stop();
    Quagga.offDetected(onDetected);
    scanning = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    scanInfo.textContent = 'Scanner stopped';
  }

  function onDetected(result) {
    try {
      const code = result && result.codeResult && result.codeResult.code;
      if (code) {
        barcodeInput.value = code;
        scanInfo.textContent = `Scanned: ${code}`;
        stopScanner();
      }
    } catch (e) {
      console.error('onDetected error', e);
    }
  }

  async function verifyUser() {
    verifyStatus.textContent = '';
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const phone = document.getElementById('user-phone').value.trim();

    if (!email && !phone) {
      verifyStatus.style.color = 'red';
      verifyStatus.textContent = 'Enter email or phone to verify';
      return;
    }

    verifyStatus.style.color = 'black';
    verifyStatus.textContent = 'Verifying...';

    try {
      const resp = await fetch('/api/users/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, phone })
      });
      const data = await resp.json();
      if (data && data.verified) {
        verifiedUser = data.user;
        verifyStatus.style.color = 'green';
        verifyStatus.textContent = `Verified: ${verifiedUser.name || verifiedUser.email}`;
        uploadBtn.disabled = false;
      } else {
        verifiedUser = null;
        verifyStatus.style.color = 'orange';
        verifyStatus.textContent = 'User not found — please register first';
        uploadBtn.disabled = true;
      }
    } catch (err) {
      console.error('Verify request failed', err);
      verifyStatus.style.color = 'red';
      verifyStatus.textContent = 'Verification failed';
    }
  }

  async function uploadProduct() {
    uploadResult.textContent = '';
    const name = document.getElementById('product-name').value.trim();
    const barcode = document.getElementById('barcode').value.trim();
    const originalPrice = document.getElementById('original-price').value;
    const quantity = document.getElementById('quantity').value || 1;
    const expiry = document.getElementById('expiry').value;
    const description = document.getElementById('description').value.trim();

    if (!verifiedUser) {
      uploadResult.style.color = 'red';
      uploadResult.textContent = 'Please verify user before uploading';
      return;
    }
    if (!name || !originalPrice || !expiry) {
      uploadResult.style.color = 'red';
      uploadResult.textContent = 'Fill product name, price and expiry';
      return;
    }

    const payload = {
      name,
      barcode,
      originalPrice: Number(originalPrice),
      quantity: Number(quantity),
      expiryTime: new Date(expiry).toISOString(),
      description,
      vendor: verifiedUser.name || verifiedUser.email || 'Unknown'
    };

    uploadBtn.disabled = true;
    uploadResult.style.color = 'black';
    uploadResult.textContent = 'Uploading...';

    try {
      const resp = await fetch('/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (data && data.success) {
        uploadResult.style.color = 'green';
        uploadResult.textContent = 'Product uploaded successfully';
        // Optionally clear form
      } else {
        uploadResult.style.color = 'red';
        uploadResult.textContent = (data && data.error) ? data.error : 'Upload failed';
      }
    } catch (err) {
      console.error('Upload failed', err);
      uploadResult.style.color = 'red';
      uploadResult.textContent = 'Upload request failed';
    } finally {
      uploadBtn.disabled = false;
    }
  }

  startBtn.addEventListener('click', startScanner);
  stopBtn.addEventListener('click', stopScanner);
  verifyBtn.addEventListener('click', verifyUser);
  uploadBtn.addEventListener('click', uploadProduct);

})();
