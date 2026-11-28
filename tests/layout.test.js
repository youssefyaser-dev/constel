import test from 'node:test';
import assert from 'node:assert/strict';
import { createGraph, step, settle, degree, components, neighbors } from '../src/layout.js';
import { nodes, edges } from '../src/data.js';

const mk = () => createGraph([{ id: 'a' }, { id: 'b' }, { id: 'c' }], [['a', 'b'], ['b', 'c']]);

test('rejects duplicate ids and unknown edge ends', () => {
  assert.throws(() => createGraph([{ id: 'a' }, { id: 'a' }], []));
  assert.throws(() => createGraph([{ id: 'a' }], [['a', 'z']]));
});
test('degree counts both ends', () => {
  const d = degree(mk());
  assert.equal(d.get('b'), 2); assert.equal(d.get('a'), 1);
});
test('repulsion pushes unlinked nodes apart', () => {
  const g = createGraph([{ id: 'a' }, { id: 'b' }], []);
  g.nodes[0].x = -5; g.nodes[1].x = 5; g.nodes[0].y = g.nodes[1].y = 0;
  step(g, { gravity: 0 });
  assert.ok(g.nodes[1].x - g.nodes[0].x > 10);
});
test('springs pull distant linked nodes closer', () => {
  const g = createGraph([{ id: 'a' }, { id: 'b' }], [['a', 'b']]);
  g.nodes[0].x = -400; g.nodes[1].x = 400; g.nodes[0].y = g.nodes[1].y = 0;
  step(g, { repulsion: 0, gravity: 0 });
  assert.ok(g.nodes[1].x - g.nodes[0].x < 800);
});
test('pinned nodes do not move', () => {
  const g = mk(); g.nodes[0].pinned = true; const { x, y } = g.nodes[0];
  for (let i = 0; i < 20; i++) step(g);
  assert.equal(g.nodes[0].x, x); assert.equal(g.nodes[0].y, y);
});
test('layout settles and stays finite', () => {
  const g = createGraph(nodes, edges);
  const n = settle(g, 900);
  assert.ok(n < 900);
  assert.ok(g.nodes.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
});
test('linked nodes end up closer than the average pair', () => {
  const g = createGraph(nodes, edges); settle(g, 900);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const linked = g.edges.reduce((s, [a, b]) => s + dist(a, b), 0) / g.edges.length;
  let all = 0, c = 0;
  for (let i = 0; i < g.nodes.length; i++) for (let j = i + 1; j < g.nodes.length; j++) { all += dist(g.nodes[i], g.nodes[j]); c++; }
  assert.ok(linked < all / c);
});
test('components finds islands', () => {
  const g = createGraph([{ id: 'a' }, { id: 'b' }, { id: 'c' }], [['a', 'b']]);
  assert.deepEqual(components(g), [['a', 'b'], ['c']]);
  assert.equal(components(createGraph(nodes, edges)).length, 1);
});
test('neighbors', () => {
  assert.deepEqual([...neighbors(mk(), 'b')].sort(), ['a', 'c']);
});
