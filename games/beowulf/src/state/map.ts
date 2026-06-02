// ============================================================================
// state/map.ts — computeMapLayout: the fog-of-war graph layout, ported 1:1 from
// the original mapWorld(). Pure (game + state → geometry), so it is unit-tested
// and the Map component is a thin renderer. Content-agnostic.
//
// FLAT scene graph: every locale is a node, every go() connection an arc.
// Deterministic depth-from-entry layout (row = depth, centred per row). Only
// VISITABLE nodes are shown — visited nodes plus whatever is reachable through
// currently OPEN passages; gated-off nodes stay hidden until the gate opens.
// ============================================================================
import type { Game, State } from './types';

const ROW_GAP = 72,
  COL_GAP = 118,
  MAP_PAD = 58;

export interface MapNode {
  id: string;
  x: number;
  y: number;
  label: string;
  current: boolean;
  visited: boolean;
  placeType: string;
}
export interface MapEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  locked: boolean;
  both: boolean; // both endpoints visited (drawn gold/solid)
}
export interface MapLayout {
  nodes: MapNode[];
  edges: MapEdge[];
  W: number;
  H: number;
}

interface Edge {
  a: string;
  b: string;
  locked: boolean;
}

const leafLabel = (game: Game, id: string) => game.nodes[id].title.replace(/^.*· /, '');

export function computeMapLayout(game: Game, s: State): MapLayout {
  const isV = (id: string) => !!s.visited[id];
  const ids = Object.keys(game.nodes);

  // undirected node graph from go() exits, carrying current locked state
  const adj: Record<string, Edge[]> = {};
  ids.forEach((id) => (adj[id] = []));
  const edges: Edge[] = [];
  const eix: Record<string, number> = {};
  ids.forEach((id) => {
    let go: ReturnType<Game['nodes'][string]['go']> = [];
    try {
      go = game.nodes[id].go(s) || [];
    } catch {
      /* ignore */
    }
    go.forEach((g) => {
      if (!game.nodes[g.to]) return;
      const k = [id, g.to].sort().join('|');
      const lk = !!(g.locked && g.locked(s));
      if (eix[k] === undefined) {
        eix[k] = edges.length;
        edges.push({ a: id, b: g.to, locked: lk });
      } else if (lk) edges[eix[k]].locked = true;
    });
  });
  edges.forEach((e) => {
    adj[e.a].push(e);
    adj[e.b].push(e);
  });
  const other = (e: Edge, id: string) => (e.a === id ? e.b : e.a);

  // stable depth from the entry over the FULL graph (locks ignored)
  const root = game.nodes[game.startNode] ? game.startNode : ids[0];
  const depth: Record<string, number> = { [root]: 0 };
  const q: string[] = [root];
  const dseen = new Set<string>([root]);
  for (let h = 0; h < q.length; h++) {
    const id = q[h];
    adj[id].forEach((e) => {
      const n = other(e, id);
      if (!dseen.has(n)) {
        dseen.add(n);
        depth[n] = depth[id] + 1;
        q.push(n);
      }
    });
  }
  ids.forEach((id) => {
    if (!dseen.has(id)) {
      depth[id] = 0;
      q.push(id);
    }
  });
  const ord: Record<string, number> = {};
  q.forEach((id, i) => (ord[id] = i));

  // VISITABLE set: flood from visited∪current through OPEN (unlocked) edges only
  const shown = new Set<string>();
  ids.forEach((id) => {
    if (isV(id)) shown.add(id);
  });
  if (game.nodes[s.node]) shown.add(s.node);
  const fq = [...shown];
  for (let h = 0; h < fq.length; h++) {
    adj[fq[h]].forEach((e) => {
      if (e.locked) return;
      const n = other(e, fq[h]);
      if (!shown.has(n)) {
        shown.add(n);
        fq.push(n);
      }
    });
  }
  if (!shown.size) shown.add(root);

  // layout the shown nodes; y by absolute depth (stable), x centred per row
  const layers: Record<number, string[]> = {};
  shown.forEach((id) => {
    (layers[depth[id]] = layers[depth[id]] || []).push(id);
  });
  const rows = Object.keys(layers)
    .map(Number)
    .sort((a, b) => a - b);
  rows.forEach((d) => layers[d].sort((a, b) => ord[a] - ord[b]));
  let maxCols = 0;
  rows.forEach((d) => (maxCols = Math.max(maxCols, layers[d].length)));
  const maxDepth = Math.max.apply(null, rows);
  const W = MAP_PAD * 2 + (maxCols - 1) * COL_GAP,
    midX = W / 2,
    H = MAP_PAD * 2 + maxDepth * ROW_GAP;
  const pos: Record<string, { x: number; y: number }> = {};
  rows.forEach((d) => {
    const arr = layers[d],
      n = arr.length;
    arr.forEach((id, i) => {
      pos[id] = { x: midX + (i - (n - 1) / 2) * COL_GAP, y: MAP_PAD + d * ROW_GAP };
    });
  });

  const outEdges: MapEdge[] = [];
  edges.forEach((e) => {
    if (!shown.has(e.a) || !shown.has(e.b)) return;
    const A = pos[e.a],
      B = pos[e.b];
    if (A && B) outEdges.push({ x1: A.x, y1: A.y, x2: B.x, y2: B.y, locked: e.locked, both: isV(e.a) && isV(e.b) });
  });

  const outNodes: MapNode[] = [];
  shown.forEach((id) => {
    const p = pos[id];
    if (!p) return;
    const curr = id === s.node;
    outNodes.push({
      id,
      x: p.x,
      y: p.y,
      label: isV(id) || curr ? leafLabel(game, id) : '?',
      current: curr,
      visited: isV(id),
      placeType: game.regions[game.nodes[id].region].type,
    });
  });

  return { nodes: outNodes, edges: outEdges, W, H };
}
