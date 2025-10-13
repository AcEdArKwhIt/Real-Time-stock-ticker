/*
  Minimal JS to:
   - connect to ws://localhost (works if you run server.js)
   - fall back to a simulated feed if WS fails
   - update DOM: price, delta, sparkline
*/

const DEFAULT_SYMBOLS = {
  AAPL: 175.00,
  GOOGL: 135.50,
  MSFT: 330.25,
  TSLA: 270.00,
  AMZN: 145.30,
  NVDA: 980.65,
  META: 320.10
};

let tbody;
let statusDot;
let statusText;
let connLabel;

let rows = {}; // symbol -> {el, lastPrice, spark:[]}
let ws;

/* create initial rows */
function initRows(initial) {
  tbody.innerHTML = '';
  rows = {};
  Object.keys(initial).forEach(sym => {
    const tr = document.createElement('tr');
    tr.tabIndex = 0;
    tr.innerHTML = `
      <td><span class="symbol">${sym}</span><div class="meta" style="margin-top:6px">NASDAQ</div></td>
      <td><div class="price" data-symbol="${sym}">${Number(initial[sym]).toFixed(2)}</div></td>
      <td><div class="chg neutral" data-chg="${sym}">—</div></td>
      <td><div class="spark" id="spark-${sym}" aria-hidden="true"></div></td>
    `;
    tbody.appendChild(tr);
    rows[sym] = { el: tr, lastPrice: Number(initial[sym]), spark: [Number(initial[sym])] };
    drawTinySpark(sym, rows[sym].spark);
  });
}

/* format util */
function fmt(n){ return Number(n).toFixed(2); }

/* draw sparkline - simple canvas */
function drawTinySpark(symbol, data){
  const container = document.getElementById('spark-' + symbol);
  if(!container) return;
  let canvas = container.querySelector('canvas');
  if(!canvas){
    canvas = document.createElement('canvas');
    canvas.width = 140;
    canvas.height = 28;
    canvas.style.width = '140px';
    canvas.style.height = '28px';
    container.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const pad = 4;
  const w = canvas.width - pad*2;
  const h = canvas.height - pad*2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  ctx.beginPath();
  data.forEach((v, i) => {
    const x = pad + (i / Math.max(1, data.length - 1)) * w;
    const y = pad + h - ((v - min) / range) * h;
    if(i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();

  // last dot
  const lastX = pad + ((data.length - 1) / Math.max(1, data.length - 1)) * w;
  const lastY = pad + h - ((data[data.length-1] - min) / range) * h;
  ctx.beginPath();
  ctx.arc(lastX, lastY, 2.2, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
}

/* apply updates to UI */
function applyUpdate(sym, newPrice){
  const r = rows[sym];
  if(!r) return;
  const old = r.lastPrice;
  const diff = newPrice - old;
  const pct = (diff / old) * 100;

  r.lastPrice = newPrice;
  r.spark.push(newPrice);
  if(r.spark.length > 18) r.spark.shift();

  const priceEl = document.querySelector('.price[data-symbol="'+sym+'"]');
  const chgEl = document.querySelector('.chg[data-chg="'+sym+'"]');

  if(priceEl) priceEl.textContent = fmt(newPrice);
  if(chgEl){
    const sign = diff > 0 ? '+' : (diff < 0 ? '' : '');
    chgEl.textContent = `${diff >= 0 ? '+' : ''}${fmt(diff)} (${sign}${Math.abs(pct).toFixed(2)}%)`;
    chgEl.classList.remove('up','down','neutral');
    if(diff > 0.0001) chgEl.classList.add('up');
    else if(diff < -0.0001) chgEl.classList.add('down');
    else chgEl.classList.add('neutral');
  }

  // animate row
  r.el.style.transform = diff > 0 ? 'translateY(-6px)' : (diff < 0 ? 'translateY(3px)' : 'translateY(0)');
  setTimeout(()=> r.el.style.transform = '', 130);

  drawTinySpark(sym, r.spark);
}

/* simulate feed (random walk) */
function simulateStep(){
  Object.keys(rows).forEach(sym => {
    const old = rows[sym].lastPrice;
    const pct = (Math.random() - 0.5) * 0.012; // ±0.6% roughly
    const next = +(old * (1 + pct)).toFixed(2);
    applyUpdate(sym, next);
  });
}

/* try to connect to WebSocket server; fallback to simulate */
function startLive(){
  // determine ws url same-host
  const wsProto = location.protocol === 'https:' ? 'wss' : 'ws';
  const url = wsProto + '://' + location.host;

  let connectedOnce = false;
  try {
    ws = new WebSocket(url);
  } catch(e){
    // immediate fallback if invalid (e.g., file://)
    setStatus('No WS', true);
    setTimeout(()=> setStatus('Simulated', false), 300);
    setInterval(simulateStep, 1000);
    return;
  }

  ws.addEventListener('open', () => {
    connectedOnce = true;
    setStatus('Connected', false, true);
    connLabel.textContent = 'WS';
  });

  ws.addEventListener('message', ev => {
    // expected formats:
    // { type: 'snapshot', data: [{symbol:'AAPL', price:123.45}, ...] }
    // { type: 'ticker', data: [{symbol:'AAPL', price:124.11}, ...] }
    try {
      const msg = JSON.parse(ev.data);
      if(msg.type === 'snapshot' && Array.isArray(msg.data)){
        msg.data.forEach(i => {
          if(rows[i.symbol]) {
            rows[i.symbol].lastPrice = Number(i.price);
            const el = document.querySelector('.price[data-symbol="'+i.symbol+'"]');
            if(el) el.textContent = Number(i.price).toFixed(2);
            rows[i.symbol].spark = [Number(i.price)];
            drawTinySpark(i.symbol, rows[i.symbol].spark);
          }
        });
      } else if(msg.type === 'ticker' && Array.isArray(msg.data)){
        msg.data.forEach(i => {
          if(rows[i.symbol]) applyUpdate(i.symbol, Number(i.price));
        });
      }
    } catch(err){
      console.warn('Invalid WS message', err);
    }
  });

  ws.addEventListener('close', () => {
    setStatus('Disconnected', true);
    connLabel.textContent = 'None';
    // fallback to simulate if we had never connected
    if(!connectedOnce){
      setTimeout(()=> {
        setStatus('Simulated', false);
        setInterval(simulateStep, 1000);
      }, 400);
    } else {
      // attempt to simulate while server down
      setTimeout(()=> {
        setStatus('Simulated', false);
        setInterval(simulateStep, 1000);
      }, 600);
    }
  });

  ws.addEventListener('error', () => {
    setStatus('Error', true);
    connLabel.textContent = 'Err';
  });
}

/* update connection status UI */
function setStatus(text, isBad=false, isGood=false){
  statusText.textContent = text;
  if(isGood){
    statusDot.classList.remove('disconnected');
    statusText.style.color = '#9ae6b4';
  } else if(isBad){
    statusDot.classList.add('disconnected');
    statusText.style.color = '#fca5a5';
  } else {
    statusDot.classList.remove('disconnected');
    statusText.style.color = 'var(--muted)';
  }
}

/* boot — wait for DOM to be ready so element lookups succeed */
document.addEventListener('DOMContentLoaded', () => {
  tbody = document.getElementById('tbody');
  statusDot = document.getElementById('statusDot');
  statusText = document.getElementById('statusText');
  connLabel = document.getElementById('connLabel');

  initRows(DEFAULT_SYMBOLS);
  setStatus('Starting…', false);
  startLive();
});