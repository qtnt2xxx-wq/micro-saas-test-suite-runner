document.getElementById('runBtn').addEventListener('click', async () => {
  const url = document.getElementById('url').value;
  const method = document.getElementById('method').value;
  let headers = {};
  try { headers = JSON.parse(document.getElementById('headers').value || '{}'); } catch(e){ alert('Headers must be valid JSON'); return; }
  const body = document.getElementById('body').value;
  const payload = {url, method, headers, body};
  const start = performance.now();
  const resp = await fetch('/run-test', {method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
  const latency = (performance.now() - start).toFixed(2);
  const data = await resp.json();
  data.latency = latency + ' ms';
  document.getElementById('result').textContent = JSON.stringify(data, null, 2);
  // store for diff
  window.lastResponse = data;
  document.getElementById('compareBtn').disabled = false;
});

document.getElementById('compareBtn').addEventListener('click', () => {
  if(!window.lastResponse || !window.prevResponse) { alert('Run test twice to compare'); return; }
  const diff = jsonDiff(window.prevResponse, window.lastResponse);
  document.getElementById('diff').textContent = JSON.stringify(diff, null, 2);
});

// simple shallow diff
function jsonDiff(a,b){ const diff={}; for(const k in a){ if(JSON.stringify(a[k])!==JSON.stringify(b[k])) diff[k]={old:a[k],new:b[k]}; }
 for(const k in b){ if(!(k in a)) diff[k]={old:undefined,new:b[k]}; }
 return diff; }

// keep previous after each run
(function(){ const orig = window.runBtn?.onclick; })();
