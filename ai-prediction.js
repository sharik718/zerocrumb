const ctx = document.getElementById('riskChart').getContext('2d');
let riskChart = new Chart(ctx, { type:'doughnut', data:{ labels:['Safe','At Risk','Urgent'], datasets:[{ data:[60,25,15], backgroundColor:['#10b981','#f59e0b','#ef4444'] }] }, options:{responsive:true} });

document.getElementById('runPredict').addEventListener('click', async ()=>{
  try {
    const res = await fetch('/api/predict-waste',{method:'POST'});
    const data = await res.json();
    // update chart and cards
    riskChart.data.datasets[0].data = [data.safePercent||50,data.atRiskPercent||30,data.urgentPercent||20];
    riskChart.update();
    const cards = document.getElementById('predictionCards'); cards.innerHTML='';
    (data.predictions||[]).forEach(p=>{ const el=document.createElement('div'); el.className='prediction-card'; el.innerHTML=`<strong>${p.item}</strong><div class='muted'>Risk: ${p.risk}% • ${p.advice}</div>`; cards.appendChild(el); });
  } catch (e) { alert('Prediction failed'); }
});
