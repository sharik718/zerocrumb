async function fetchImpact(){
  try {
    const res = await fetch('/api/impact');
    return await res.json();
  } catch(e){ return {mealsSaved:1240,ngos:42,donations:512,co2:1200,families:340,volunteers:56,feed:[]}; }
}

function renderCounters(data){
  const root = document.getElementById('counters'); root.innerHTML='';
  const items = [ ['Meals Saved',data.mealsSaved], ['NGOs',data.ngos], ['Donations',data.donations], ['CO₂ kg',data.co2] ];
  items.forEach(i=>{ const el=document.createElement('div'); el.className='counter'; el.innerHTML=`<h2>${i[1]}</h2><div class='muted'>${i[0]}</div>`; root.appendChild(el); });
}

async function renderChart(data){
  const ctx = document.getElementById('impactChart').getContext('2d');
  new Chart(ctx,{type:'line',data:{labels:data.trend?.labels||['Mon','Tue','Wed','Thu','Fri'],datasets:[{label:'Meals Saved',data:data.trend?.values||[100,120,130,140,150],borderColor:'#10b981',fill:true}]},options:{responsive:true}});
}

async function renderFeed(data){ const feed = document.getElementById('feed'); feed.innerHTML=''; (data.feed||[]).forEach(f=>{ const el=document.createElement('div'); el.className='prediction-card'; el.innerHTML=`<strong>${f.title}</strong><div class='muted'>${f.desc}</div>`; feed.appendChild(el); }); }

(async function(){ const data = await fetchImpact(); renderCounters(data); renderChart(data); renderFeed(data); })();
