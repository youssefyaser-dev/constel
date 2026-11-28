# Constel

A dependency graph explorer. The layout engine is written from scratch (pairwise repulsion, edge springs, centre gravity, damping) and drawn on a canvas with hover highlighting, search, group filters, dragging and pinning.

The data is a sample: the module map of an imaginary online shop.

## Run

```
npm test
npm start   # http://localhost:8820
```

## Layout

- `src/layout.js` force simulation, degree, components, neighbors
- `src/data.js` sample modules and links
- `app.js` canvas renderer and interactions
- `tests/` node:test suite

![light](docs/screenshots/graph.png)
![dark](docs/screenshots/graph-dark.png)
