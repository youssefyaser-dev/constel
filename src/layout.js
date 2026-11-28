// Force-directed layout: repulsion between all nodes, springs on edges, gentle pull to center.
export function createGraph(nodes, edges) {
  const ids = new Set();
  for (const n of nodes) {
    if (ids.has(n.id)) throw new Error('duplicate node ' + n.id);
    ids.add(n.id);
  }
  for (const [a, b] of edges) if (!ids.has(a) || !ids.has(b)) throw new Error('unknown node in edge ' + a + '-' + b);
  const ns = nodes.map((n, i) => {
    const ang = (i / nodes.length) * Math.PI * 2;
    return { ...n, x: Math.cos(ang) * 100, y: Math.sin(ang) * 100, vx: 0, vy: 0, pinned: false };
  });
  const byId = new Map(ns.map(n => [n.id, n]));
  return { nodes: ns, edges: edges.map(([a, b]) => [byId.get(a), byId.get(b)]), byId };
}

export function degree(g) {
  const d = new Map(g.nodes.map(n => [n.id, 0]));
  for (const [a, b] of g.edges) { d.set(a.id, d.get(a.id) + 1); d.set(b.id, d.get(b.id) + 1); }
  return d;
}

export function step(g, o = {}) {
  const { repulsion = 2400, spring = 0.04, rest = 70, gravity = 0.012, damping = 0.82 } = o;
  const ns = g.nodes;
  for (let i = 0; i < ns.length; i++) {
    for (let j = i + 1; j < ns.length; j++) {
      let dx = ns[j].x - ns[i].x, dy = ns[j].y - ns[i].y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) { dx = 1; dy = 0.5; d2 = 1.25; }
      const d = Math.sqrt(d2), f = repulsion / d2;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      ns[i].vx -= fx; ns[i].vy -= fy; ns[j].vx += fx; ns[j].vy += fy;
    }
  }
  for (const [a, b] of g.edges) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const f = (d - rest) * spring, fx = (dx / d) * f, fy = (dy / d) * f;
    a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
  }
  let energy = 0;
  for (const n of ns) {
    n.vx -= n.x * gravity; n.vy -= n.y * gravity;
    if (n.pinned) { n.vx = n.vy = 0; continue; }
    n.vx *= damping; n.vy *= damping;
    n.x += n.vx; n.y += n.vy;
    energy += n.vx * n.vx + n.vy * n.vy;
  }
  return energy;
}

export function settle(g, maxSteps = 600, threshold = 0.05) {
  let i = 0;
  for (; i < maxSteps; i++) if (step(g) < threshold) break;
  return i;
}

export function components(g) {
  const adj = new Map(g.nodes.map(n => [n.id, []]));
  for (const [a, b] of g.edges) { adj.get(a.id).push(b.id); adj.get(b.id).push(a.id); }
  const seen = new Set(), out = [];
  for (const n of g.nodes) {
    if (seen.has(n.id)) continue;
    const comp = [], q = [n.id]; seen.add(n.id);
    while (q.length) { const c = q.pop(); comp.push(c); for (const m of adj.get(c)) if (!seen.has(m)) { seen.add(m); q.push(m); } }
    out.push(comp.sort());
  }
  return out;
}

export function neighbors(g, id) {
  const s = new Set();
  for (const [a, b] of g.edges) { if (a.id === id) s.add(b.id); if (b.id === id) s.add(a.id); }
  return s;
}
