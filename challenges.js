const challenges = [
  { id:1, title:'Donate 3 meals this week', progress:1, target:3 },
  { id:2, title:'Rescue food 5 days in a row', progress:2, target:5 },
  { id:3, title:'Reduce personal waste by 20%', progress:0, target:1 }
];

function renderChallenges(){ const root = document.getElementById('challengeList'); root.innerHTML=''; challenges.forEach(c=>{ const el=document.createElement('div'); el.className='challenge'; el.innerHTML=`<strong>${c.title}</strong><div class='muted'>Progress: ${c.progress}/${c.target}</div><div style='height:8px;background:rgba(255,255,255,0.03);border-radius:6px;margin-top:6px'><div style='width:${(c.progress/c.target)*100}%;height:8px;background:#10b981;border-radius:6px'></div></div>`; root.appendChild(el); }); }

function renderProgress(){ const p = document.getElementById('progress'); p.innerHTML=`<h2>Eco Points: 1240</h2><div class='muted'>Current Streak: 4 days</div>`; }

renderChallenges(); renderProgress();
