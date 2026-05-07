document.getElementById('seedDemo').addEventListener('click', async ()=>{
  try {
    const res = await fetch('/api/seed-demo',{method:'POST'});
    const data = await res.json();
    alert(data.message||'Seeded');
  } catch (e) { alert('Failed'); }
});

async function loadSummary(){
  try {
    const res = await fetch('/api/impact'); const d = await res.json(); document.getElementById('summary').innerHTML = `<div>Meals Saved: ${d.mealsSaved}</div><div>NGOs: ${d.ngos}</div><div>Donations: ${d.donations}</div>`;
  } catch (e) { document.getElementById('summary').textContent='Failed to load'; }
}

loadSummary();
