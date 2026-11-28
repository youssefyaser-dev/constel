import { createGraph, step, settle, degree, components, neighbors } from './src/layout.js';
import { nodes, edges } from './src/data.js';

const COLORS = { core: '#6d5efc', security: '#ff6f91', shop: '#ffb020', billing: '#22c55e', infra: '#38bdf8', data: '#a855f7', ui: '#f472b6', insight: '#14b8a6', ops: '#f97316' };
const g = createGraph(nodes, edges), deg = degree(g);
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const root = document.documentElement;
let W, H, hover = null, drag = null, query = '', off = new Set(), dpr = Math.min(devicePixelRatio || 1, 2);

function size() { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; }
const toWorld = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H / 2 }; };
const radius = (n) => 6 + deg.get(n.id) * 1.6;
const vis = (n) => !off.has(n.group);
const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2, H / 2);
  const near = hover ? neighbors(g, hover.id) : null;
  const match = (n) => !query || n.id.includes(query);
  ctx.lineWidth = 1.2;
  for (const [a, b] of g.edges) {
    if (!vis(a) || !vis(b)) continue;
    const hot = hover && (a === hover || b === hover);
    ctx.strokeStyle = hot ? COLORS[hover.group] : css('--edge');
    ctx.globalAlpha = hover && !hot ? .25 : 1; ctx.lineWidth = hot ? 2.2 : 1.2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const n of g.nodes) {
    if (!vis(n)) continue;
    const dim = (hover && n !== hover && !near.has(n.id)) || !match(n);
    ctx.globalAlpha = dim ? .22 : 1;
    const r = radius(n), c = COLORS[n.group];
    const grd = ctx.createRadialGradient(n.x - r / 3, n.y - r / 3, 1, n.x, n.y, r * 1.3);
    grd.addColorStop(0, '#fff'); grd.addColorStop(.25, c); grd.addColorStop(1, c);
    ctx.shadowColor = c; ctx.shadowBlur = n === hover ? 24 : 10;
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    if (n.pinned) { ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = css('--ink'); ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(n.id, n.x, n.y + r + 15);
  }
  ctx.globalAlpha = 1;
}
function frame() { step(g); draw(); requestAnimationFrame(frame); }

function pick(p) { let best = null; for (const n of g.nodes) if (vis(n) && Math.hypot(n.x - p.x, n.y - p.y) < radius(n) + 6) best = n; return best; }
function detail(n) {
  const el = document.getElementById('detail');
  if (!n) { el.innerHTML = '<h2>Selection</h2><p class="muted">Hover a module to see what it connects to.</p>'; return; }
  const list = [...neighbors(g, n.id)].sort().map(x => `<li>${x}</li>`).join('');
  el.innerHTML = `<h2>Selection</h2><h3>${n.id}</h3><span class="tag" style="background:${COLORS[n.group]}">${n.group}</span><ul>${list}</ul>`;
}
cv.addEventListener('pointermove', (e) => { const p = toWorld(e); if (drag) { drag.x = p.x; drag.y = p.y; } const h = drag || pick(p); if (h !== hover) { hover = h; detail(h); } });
cv.addEventListener('pointerdown', (e) => { drag = pick(toWorld(e)); if (drag) drag.pinned = true; });
addEventListener('pointerup', () => { if (drag) { drag.pinned = drag.keep || false; drag = null; } });
cv.addEventListener('dblclick', (e) => { const n = pick(toWorld(e)); if (n) { n.keep = !n.keep; n.pinned = n.keep; } });
document.getElementById('q').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); });
document.getElementById('theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; });

const lg = document.getElementById('legend');
for (const k of Object.keys(COLORS)) {
  const b = document.createElement('button'); b.className = 'chip'; b.innerHTML = `<i style="background:${COLORS[k]}"></i>${k}`;
  b.onclick = () => { off.has(k) ? off.delete(k) : off.add(k); b.classList.toggle('off'); };
  lg.appendChild(b);
}
document.getElementById('sN').textContent = g.nodes.length;
document.getElementById('sE').textContent = g.edges.length;
document.getElementById('sC').textContent = components(g).length;
size(); addEventListener('resize', size); settle(g, 700); frame(); window.__ready = true;
