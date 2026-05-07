// ai-donation.js - Donation-specific AI assistant
document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'ai-send') {
        sendDonationAI();
    }
});

async function sendDonationAI() {
    const input = document.getElementById('ai-input-donation');
    const box = document.getElementById('ai-box');
    const text = input.value && input.value.trim();
    if (!text) return;
    box.innerHTML += `<div class="user-msg">${escapeHtml(text)}</div>`;
    input.value = '';
    box.scrollTop = box.scrollHeight;

    try {
        const res = await fetch('/api/ai-donation-help', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ message: text })
        });
        const data = await res.json();
        const reply = data.reply || 'AI did not respond';
        box.innerHTML += `<div class="bot-msg">${escapeHtml(reply)}</div>`;
        box.scrollTop = box.scrollHeight;
    } catch (err) {
        console.error(err);
        box.innerHTML += `<div class="bot-msg">AI server error</div>`;
    }
}

function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, s=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;" })[s]);
}
