# 8-bit 2D Room Frontend (Phaser 3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a second ScenePresenter to `games/beowulf/` — a Phaser 3 viewport where the student roams each node as a Zelda-like room (tap-to-move + keyboard), with prose in a dialogue box and encounters as React overlays — behind a `?ui=2d` URL switch, with zero changes to `state/` or `content/`.

**Architecture:** Spec: `docs/superpowers/specs/2026-06-02-2d-frontend-design.md`. A pure synthesizer (`room/synth.ts`) derives a `RoomModel` from the existing `deriveNodeView()` selector; a thin Phaser scene renders it and emits ONLY the existing intents (`activateSlot`/`useExit`). Truth stays in the React store — the scene holds no game state beyond sprite position. All new code is engine furniture (zero subject strings) under `src/room/`.

**Tech Stack:** Phaser 3 (new dep), React 18, TypeScript, vitest. v1 uses runtime-generated placeholder tiles (colored, themed by region `type`) — no binary assets; the CC0 tileset swap is future work.

**Working directory for all commands:** `games/beowulf/`

---

## File map

| File | Responsibility |
|---|---|
| Create `src/room/model.ts` | `RoomModel` types, FNV hash, mulberry32 PRNG, walkability |
| Create `src/room/path.ts` | BFS pathfinder + adjacency helpers (pure) |
| Create `src/room/synth.ts` | `synthesizeRoom(game, state)` → `RoomModel` (pure, deterministic) |
| Create `src/room/themes.ts` | placeType → tile color palette (closed engine vocabulary) |
| Create `src/room/RoomScene.ts` | Phaser scene: render RoomModel, movement, input → callbacks |
| Create `src/room/RoomViewport.tsx` | React wrapper owning the Phaser.Game lifecycle |
| Create `src/room/DialogueBox.tsx` | prose/perceive/whisper/feedback panel under the canvas |
| Create `src/room/RoomPresenter.tsx` | the 2nd ScenePresenter: viewport + dialogue + overlays |
| Create `src/room/model.test.ts`, `src/room/path.test.ts`, `src/room/synth.test.ts` | vitest |
| Modify `src/ui/App.tsx` | presenter switch (`?ui=2d`, lazy) |
| Modify `src/styles.css` | append `.room-*` styles |
| Modify `package.json` | add `phaser` |
| Modify `CLAUDE.md` (repo root) | flagged update: second presenter + state-ownership convention |

Reused untouched: `ExamineView`, `TalkView`, `ForgeView`, `EndingView`, `Feedback`, `Prose` (they already emit intents), `deriveNodeView`, the whole store.

---

### Task 1: Phaser dependency + presenter switch scaffold

**Files:**
- Modify: `games/beowulf/package.json` (via npm)
- Create: `games/beowulf/src/room/RoomPresenter.tsx` (placeholder)
- Modify: `games/beowulf/src/ui/App.tsx`

- [ ] **Step 1: Install Phaser**

Run: `npm install phaser`
Expected: `phaser` (^3.x) appears under `dependencies` in `package.json`.

- [ ] **Step 2: Create the placeholder presenter**

Create `src/room/RoomPresenter.tsx`:

```tsx
// The 2nd ScenePresenter (spec §4a): a Phaser room viewport. Placeholder while
// the room/ subsystem lands; replaced in Task 7.
export function RoomPresenter() {
  return <div className="body">2D presenter — under construction</div>;
}
```

- [ ] **Step 3: Add the `?ui=2d` switch to App.tsx**

Replace the full contents of `src/ui/App.tsx` with:

```tsx
import { lazy, Suspense } from 'react';
import { useGame } from '../state/store';
import { TopBar } from './TopBar';
import { SagaColumn } from './SagaColumn';
import { Sidebar } from './Sidebar';
import { Intro } from './Intro';
import { Modal } from './Modal';

// Presenter switch (spec §4a): ?ui=2d mounts the Phaser RoomPresenter instead
// of the text SagaColumn. Lazy import keeps Phaser out of the text bundle.
const RoomPresenter = lazy(() =>
  import('../room/RoomPresenter').then((m) => ({ default: m.RoomPresenter })),
);
const use2d = new URLSearchParams(window.location.search).get('ui') === '2d';

export function App() {
  const { state } = useGame();
  return (
    <div className="game">
      <TopBar />
      <div id="stage">
        {!state.started ? (
          <div className="panel intro-panel">
            <Intro />
          </div>
        ) : (
          <div className="layout">
            <main className="panel main">
              {use2d ? (
                <Suspense fallback={<div className="body" />}>
                  <RoomPresenter />
                </Suspense>
              ) : (
                <SagaColumn />
              )}
            </main>
            <aside className="sidebar">
              <Sidebar />
            </aside>
          </div>
        )}
      </div>
      <Modal />
    </div>
  );
}
```

- [ ] **Step 4: Verify**

Run: `npm run typecheck && npm run test`
Expected: typecheck clean; all existing vitest tests PASS (no behavior change without the query param).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/room/RoomPresenter.tsx src/ui/App.tsx
git commit -m "feat(2d): add phaser dep and ?ui=2d presenter switch (scaffold)"
```

---

### Task 2: `room/model.ts` — RoomModel types, hash, PRNG, walkability

**Files:**
- Create: `games/beowulf/src/room/model.ts`
- Test: `games/beowulf/src/room/model.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/room/model.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { hashStr, mulberry32, isWalkable, type RoomModel } from './model';

const tiny = (): RoomModel => ({
  nodeId: 'n',
  title: 'T',
  themeKey: 'hall',
  w: 4,
  h: 3,
  // walls all around, 2 floor cells in the middle row
  tiles: [
    ['wall', 'wall', 'wall', 'wall'],
    ['wall', 'floor', 'floor', 'wall'],
    ['wall', 'wall', 'wall', 'wall'],
  ],
  doors: [],
  props: [{ slotId: 'l#0', group: 'look', x: 2, y: 1, label: 'x', done: false, locked: false }],
  spawn: { x: 1, y: 1 },
});

describe('hashStr / mulberry32', () => {
  it('hash is deterministic and differs across inputs', () => {
    expect(hashStr('shore')).toBe(hashStr('shore'));
    expect(hashStr('shore')).not.toBe(hashStr('mere'));
  });
  it('prng is deterministic per seed and in [0,1)', () => {
    const a = mulberry32(42), b = mulberry32(42);
    const seq = [a(), a(), a()];
    expect(seq).toEqual([b(), b(), b()]);
    seq.forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); });
  });
});

describe('isWalkable', () => {
  it('floor is walkable; walls, props, out-of-bounds, doors are not', () => {
    const m = tiny();
    expect(isWalkable(m, 1, 1)).toBe(true);
    expect(isWalkable(m, 0, 0)).toBe(false); // wall
    expect(isWalkable(m, 2, 1)).toBe(false); // prop
    expect(isWalkable(m, -1, 1)).toBe(false); // oob
    m.tiles[1][1] = 'door';
    expect(isWalkable(m, 1, 1)).toBe(false); // doors are bump targets, not path cells
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run src/room/model.test.ts`
Expected: FAIL — `Cannot find module './model'`.

- [ ] **Step 3: Implement `model.ts`**

Create `src/room/model.ts`:

```ts
// ============================================================================
// room/model.ts — the RoomModel contract between the pure synthesizer and the
// Phaser scene, plus deterministic hash/PRNG. Engine furniture: zero subject
// strings. Truth lives in the store; a RoomModel is a derived projection.
// ============================================================================

export const ROOM_W = 20;
export const ROOM_H = 12;
export const TILE = 16; // px per tile at zoom 1

export type TileKind = 'floor' | 'floorAlt' | 'wall' | 'door' | 'doorLocked';
export type Side = 'N' | 'E' | 'S' | 'W';

export interface DoorSpec {
  exitId: string; // the DerivedExit id ('e#i') — what useExit() receives
  to: string;
  label: string;
  side: Side;
  x: number;
  y: number;
  locked: boolean;
  seen: boolean;
}

export interface PropSpec {
  slotId: string; // the DerivedSlot id ('p#i'/'a#i'/'l#i') — what activateSlot() receives
  group: 'people' | 'acts' | 'look';
  x: number;
  y: number;
  label: string;
  done: boolean;
  locked: boolean;
}

export interface RoomModel {
  nodeId: string;
  title: string;
  themeKey: string; // region placeType; resolved against themes.ts (closed vocab)
  w: number;
  h: number;
  tiles: TileKind[][]; // [y][x]
  doors: DoorSpec[];
  props: PropSpec[];
  spawn: { x: number; y: number };
}

// FNV-1a — stable across sessions (seeds room layout per node id).
export function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 — tiny deterministic PRNG.
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Walkable = in-bounds floor without a prop. Doors and walls are NOT walkable:
// doors are bump-to-exit targets, props are bump/tap-to-interact targets.
export function isWalkable(m: RoomModel, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false;
  const t = m.tiles[y][x];
  if (t !== 'floor' && t !== 'floorAlt') return false;
  return !m.props.some((p) => p.x === x && p.y === y);
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npx vitest run src/room/model.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add src/room/model.ts src/room/model.test.ts
git commit -m "feat(2d): RoomModel types, deterministic hash/PRNG, walkability"
```

---

### Task 3: `room/path.ts` — BFS pathfinder

**Files:**
- Create: `games/beowulf/src/room/path.ts`
- Test: `games/beowulf/src/room/path.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/room/path.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { findPath, adjacentWalkable } from './path';
import type { RoomModel, TileKind } from './model';

// 6×5 room: walls around, a wall stub at (3,1)-(3,2) forcing a detour.
function room(): RoomModel {
  const t = (s: string): TileKind[] =>
    s.split('').map((c) => (c === '#' ? 'wall' : 'floor'));
  return {
    nodeId: 'n', title: 'T', themeKey: 'hall', w: 6, h: 5,
    tiles: [t('######'), t('#..#.#'), t('#..#.#'), t('#....#'), t('######')],
    doors: [], props: [], spawn: { x: 1, y: 1 },
  };
}

describe('findPath', () => {
  it('finds the detour path around the stub', () => {
    const p = findPath(room(), { x: 1, y: 1 }, { x: 4, y: 1 });
    expect(p[p.length - 1]).toEqual({ x: 4, y: 1 });
    // must route through row 3 (the only opening)
    expect(p.some((c) => c.y === 3)).toBe(true);
    // contiguous 4-neighbor steps
    let prev = { x: 1, y: 1 };
    for (const c of p) {
      expect(Math.abs(c.x - prev.x) + Math.abs(c.y - prev.y)).toBe(1);
      prev = c;
    }
  });
  it('returns [] when target unreachable or same as start', () => {
    const m = room();
    expect(findPath(m, { x: 1, y: 1 }, { x: 0, y: 0 })).toEqual([]); // wall
    expect(findPath(m, { x: 1, y: 1 }, { x: 1, y: 1 })).toEqual([]);
  });
});

describe('adjacentWalkable', () => {
  it('lists walkable 4-neighbors of a cell', () => {
    const m = room();
    const adj = adjacentWalkable(m, { x: 3, y: 3 });
    expect(adj).toContainEqual({ x: 2, y: 3 });
    expect(adj).toContainEqual({ x: 4, y: 3 });
    expect(adj).not.toContainEqual({ x: 3, y: 2 }); // wall stub
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run src/room/path.test.ts`
Expected: FAIL — `Cannot find module './path'`.

- [ ] **Step 3: Implement `path.ts`**

Create `src/room/path.ts`:

```ts
// ============================================================================
// room/path.ts — BFS pathfinding on a RoomModel grid (pure; tap-to-move).
// ============================================================================
import { isWalkable, type RoomModel } from './model';

export interface Cell {
  x: number;
  y: number;
}

const DIRS: Cell[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

// Shortest path from `from` to `to` over walkable cells, excluding `from`.
// [] if unreachable, target not walkable, or already there.
export function findPath(m: RoomModel, from: Cell, to: Cell): Cell[] {
  if (from.x === to.x && from.y === to.y) return [];
  if (!isWalkable(m, to.x, to.y)) return [];
  const key = (c: Cell) => c.y * m.w + c.x;
  const prev = new Map<number, number>();
  prev.set(key(from), -1);
  const q: Cell[] = [from];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    for (const d of DIRS) {
      const n = { x: c.x + d.x, y: c.y + d.y };
      if (!isWalkable(m, n.x, n.y) || prev.has(key(n))) continue;
      prev.set(key(n), key(c));
      if (n.x === to.x && n.y === to.y) {
        const path: Cell[] = [];
        let k = key(n);
        while (k !== key(from)) {
          path.unshift({ x: k % m.w, y: Math.floor(k / m.w) });
          k = prev.get(k)!;
        }
        return path;
      }
      q.push(n);
    }
  }
  return [];
}

// Walkable 4-neighbors of a (possibly non-walkable) cell — where to stand to
// interact with a prop or bump a door.
export function adjacentWalkable(m: RoomModel, of: Cell): Cell[] {
  return DIRS.map((d) => ({ x: of.x + d.x, y: of.y + d.y })).filter((c) =>
    isWalkable(m, c.x, c.y),
  );
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npx vitest run src/room/path.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/room/path.ts src/room/path.test.ts
git commit -m "feat(2d): BFS pathfinder for tap-to-move"
```

---

### Task 4: `room/synth.ts` — node → RoomModel (pure, deterministic)

**Files:**
- Create: `games/beowulf/src/room/synth.ts`
- Test: `games/beowulf/src/room/synth.test.ts`

Spec §6: perimeter walls; doors on sides derived from region geometry (`regions[].mx/my`), stable hash fallback within a region; props placed by group bands via label-hash probing (stable even when other slots appear/disappear); seeded floor texture; everything reachable.

- [ ] **Step 1: Write the failing tests (against the real Beowulf pack)**

Create `src/room/synth.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { beowulf } from '../content';
import { initialState, makeReducer, deriveNodeView } from '../state/engine';
import { isWalkable, type RoomModel } from './model';
import { findPath, adjacentWalkable } from './path';
import { synthesizeRoom } from './synth';

const reducer = makeReducer(beowulf);
const started = () => reducer(initialState(beowulf), { type: 'start' });

function checkInvariants(m: RoomModel, exits: number, slots: number) {
  // perimeter is wall-or-door
  for (let x = 0; x < m.w; x++) {
    expect(['wall', 'door', 'doorLocked']).toContain(m.tiles[0][x]);
    expect(['wall', 'door', 'doorLocked']).toContain(m.tiles[m.h - 1][x]);
  }
  for (let y = 0; y < m.h; y++) {
    expect(['wall', 'door', 'doorLocked']).toContain(m.tiles[y][0]);
    expect(['wall', 'door', 'doorLocked']).toContain(m.tiles[y][m.w - 1]);
  }
  expect(m.doors).toHaveLength(exits);
  expect(m.props).toHaveLength(slots);
  // no two entities share a cell
  const cells = [...m.doors, ...m.props].map((e) => `${e.x},${e.y}`);
  expect(new Set(cells).size).toBe(cells.length);
  // spawn walkable; every door bumpable and every prop interactable from spawn
  expect(isWalkable(m, m.spawn.x, m.spawn.y)).toBe(true);
  for (const e of [...m.doors, ...m.props]) {
    const adj = adjacentWalkable(m, e);
    expect(adj.length).toBeGreaterThan(0);
    const reachable = adj.some(
      (a) =>
        (a.x === m.spawn.x && a.y === m.spawn.y) ||
        findPath(m, m.spawn, a).length > 0,
    );
    expect(reachable).toBe(true);
  }
}

describe('synthesizeRoom', () => {
  it('is deterministic for the same state', () => {
    const s = started();
    expect(synthesizeRoom(beowulf, s)).toEqual(synthesizeRoom(beowulf, s));
  });

  it('holds invariants on every reachable-at-start node', () => {
    const s = started();
    for (const id of Object.keys(beowulf.nodes)) {
      const sAt = { ...s, node: id, visited: { ...s.visited, [id]: true } };
      const vm = deriveNodeView(beowulf, sAt);
      const m = synthesizeRoom(beowulf, sAt);
      expect(m.nodeId).toBe(id);
      checkInvariants(
        m,
        vm.exits.length,
        vm.people.length + vm.acts.length + vm.look.length,
      );
    }
  });

  it('marks locked exits as doorLocked tiles', () => {
    const s = started();
    for (const id of Object.keys(beowulf.nodes)) {
      const sAt = { ...s, node: id, visited: { ...s.visited, [id]: true } };
      const m = synthesizeRoom(beowulf, sAt);
      for (const d of m.doors)
        expect(m.tiles[d.y][d.x]).toBe(d.locked ? 'doorLocked' : 'door');
    }
  });

  it('uses the region placeType as themeKey', () => {
    const s = started();
    const m = synthesizeRoom(beowulf, s);
    const region = beowulf.nodes[s.node].region;
    expect(m.themeKey).toBe(beowulf.regions[region].type);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run src/room/synth.test.ts`
Expected: FAIL — `Cannot find module './synth'`.

- [ ] **Step 3: Implement `synth.ts`**

Create `src/room/synth.ts`:

```ts
// ============================================================================
// room/synth.ts — the room synthesizer (spec §6): a pure, deterministic
// function from (Game, State) to RoomModel. Consumes ONLY the derived node
// view + region geometry; emits only ids the store already understands.
// ============================================================================
import type { Game, State } from '../state/types';
import { deriveNodeView, type DerivedExit } from '../state/engine';
import {
  ROOM_W,
  ROOM_H,
  hashStr,
  mulberry32,
  isWalkable,
  type DoorSpec,
  type PropSpec,
  type RoomModel,
  type Side,
  type TileKind,
} from './model';

const SIDES: Side[] = ['N', 'E', 'S', 'W'];

// Candidate anchor bands per group (spec §6: people central, acts lower
// central, look along the walls).
function candidates(group: PropSpec['group'], w: number, h: number) {
  const cells: { x: number; y: number }[] = [];
  const push = (x1: number, y1: number, x2: number, y2: number) => {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) cells.push({ x, y });
  };
  if (group === 'people') push(6, 3, w - 7, 5);
  else if (group === 'acts') push(5, 6, w - 6, h - 4);
  else {
    push(2, 2, w - 3, 2); // top inset row
    push(2, h - 3, w - 3, h - 3); // bottom inset row
    push(2, 3, 2, h - 4); // left inset col
    push(w - 3, 3, w - 3, h - 4); // right inset col
  }
  return cells;
}

export function synthesizeRoom(game: Game, s: State): RoomModel {
  const nodeId = s.node;
  const vm = deriveNodeView(game, s);
  const region = game.regions[game.nodes[nodeId].region];
  const w = ROOM_W;
  const h = ROOM_H;
  const rng = mulberry32(hashStr(nodeId));

  // perimeter walls; seeded floorAlt scatter for 8-bit texture
  const tiles: TileKind[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileKind[] = [];
    for (let x = 0; x < w; x++)
      row.push(
        x === 0 || y === 0 || x === w - 1 || y === h - 1
          ? 'wall'
          : rng() < 0.12
            ? 'floorAlt'
            : 'floor',
      );
    tiles.push(row);
  }

  // ---- doors: side from region geometry, stable hash fallback in-region ----
  const bySide: Record<Side, DerivedExit[]> = { N: [], E: [], S: [], W: [] };
  for (const e of vm.exits) {
    const toNode = game.nodes[e.to];
    let side: Side | null = null;
    if (toNode) {
      const toRegion = game.regions[toNode.region];
      if (toRegion !== region) {
        const dx = toRegion.mx - region.mx;
        const dy = toRegion.my - region.my; // smaller my = further "north"
        side = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : dy < 0 ? 'N' : 'S';
      }
    }
    if (side === null) side = SIDES[hashStr(nodeId + '|' + e.to) % 4];
    bySide[side].push(e);
  }
  const doors: DoorSpec[] = [];
  for (const side of SIDES) {
    const list = bySide[side];
    list.forEach((e, i) => {
      const span = side === 'N' || side === 'S' ? w : h;
      const lo = 2;
      const hi = span - 3;
      let pos = Math.min(Math.max(Math.round(((i + 1) * span) / (list.length + 1)), lo), hi);
      const at = (p: number) =>
        side === 'N' || side === 'S'
          ? { x: p, y: side === 'N' ? 0 : h - 1 }
          : { x: side === 'W' ? 0 : w - 1, y: p };
      while (pos <= hi && tiles[at(pos).y][at(pos).x] !== 'wall') pos++; // nudge off a taken cell
      const { x, y } = at(Math.min(pos, hi));
      tiles[y][x] = e.locked ? 'doorLocked' : 'door';
      doors.push({ exitId: e.id, to: e.to, label: e.label, side, x, y, locked: e.locked, seen: e.seen });
    });
  }

  // ---- props: label-hash probing into the group's candidate band -----------
  // Position depends on (nodeId, group, label), NOT on slot order, so a prop
  // keeps its spot when other slots appear/disappear with state.
  const props: PropSpec[] = [];
  const taken = new Set<string>(doors.map((d) => `${d.x},${d.y}`));
  // keep cells just inside each door free so a spawning player is never boxed in
  for (const d of doors)
    taken.add(
      `${d.x + (d.side === 'W' ? 1 : d.side === 'E' ? -1 : 0)},${d.y + (d.side === 'N' ? 1 : d.side === 'S' ? -1 : 0)}`,
    );
  const place = (group: PropSpec['group'], slots: typeof vm.people) => {
    const band = candidates(group, w, h);
    for (const slot of slots) {
      let i = hashStr(nodeId + '|' + group + '|' + slot.label) % band.length;
      let tries = 0;
      while (taken.has(`${band[i].x},${band[i].y}`) && tries < band.length) {
        i = (i + 1) % band.length;
        tries++;
      }
      const c = band[i];
      taken.add(`${c.x},${c.y}`);
      props.push({
        slotId: slot.id,
        group,
        x: c.x,
        y: c.y,
        label: slot.label,
        done: slot.done,
        locked: slot.locked,
      });
    }
  };
  place('people', vm.people);
  place('acts', vm.acts);
  place('look', vm.look);

  // ---- spawn: room center, probed outward to a free walkable cell ----------
  const model: RoomModel = {
    nodeId,
    title: vm.title,
    themeKey: region.type,
    w,
    h,
    tiles,
    doors,
    props,
    spawn: { x: Math.floor(w / 2), y: Math.floor(h / 2) },
  };
  outer: for (let r = 0; r < Math.max(w, h); r++) {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        const x = model.spawn.x + dx;
        const y = model.spawn.y + dy;
        if (isWalkable(model, x, y)) {
          model.spawn = { x, y };
          break outer;
        }
      }
  }
  return model;
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npx vitest run src/room/synth.test.ts`
Expected: PASS (4 tests). If the reachability invariant fails on a specific node (props walling off a door), widen that group's candidate band or extend the door-clearance rule — do not special-case any node id (engine purity).

- [ ] **Step 5: Run the whole suite**

Run: `npm run test && npm run typecheck`
Expected: all tests PASS, typecheck clean.

- [ ] **Step 6: Commit**

```bash
git add src/room/synth.ts src/room/synth.test.ts
git commit -m "feat(2d): deterministic room synthesizer (node -> RoomModel)"
```

---

### Task 5: `room/themes.ts` + `room/RoomScene.ts` + `room/RoomViewport.tsx` — static render

**Files:**
- Create: `games/beowulf/src/room/themes.ts`
- Create: `games/beowulf/src/room/RoomScene.ts`
- Create: `games/beowulf/src/room/RoomViewport.tsx`
- Modify: `games/beowulf/src/room/RoomPresenter.tsx`

No unit tests here — Phaser needs a real canvas (jsdom can't run it); the pure logic stayed in Tasks 2–4. Verification is visual via the dev server, then the Task 8 sweep.

- [ ] **Step 1: Create `themes.ts`**

```ts
// ============================================================================
// room/themes.ts — tile palettes per placeType. A CLOSED engine vocabulary the
// pack's region `type` strings select from (spec §5/§7); unknown types fall
// back to `default`. Colors only — no subject strings.
// ============================================================================
export interface TileTheme {
  floor: number;
  floorAlt: number;
  wall: number;
  wallTop: number;
  door: number;
  doorLocked: number;
}

export const THEMES: Record<string, TileTheme> = {
  hall:    { floor: 0x4a3a24, floorAlt: 0x544230, wall: 0x241a10, wallTop: 0x6b5436, door: 0xc9a227, doorLocked: 0x83342e },
  shore:   { floor: 0xb9a35f, floorAlt: 0xc4b06e, wall: 0x32445a, wallTop: 0x4a6586, door: 0xc9a227, doorLocked: 0x83342e },
  path:    { floor: 0x6e5a36, floorAlt: 0x7a653e, wall: 0x2c3a22, wallTop: 0x49603a, door: 0xc9a227, doorLocked: 0x83342e },
  wild:    { floor: 0x3f5230, floorAlt: 0x49603a, wall: 0x22301c, wallTop: 0x395028, door: 0xc9a227, doorLocked: 0x83342e },
  water:   { floor: 0x33424e, floorAlt: 0x3c4e5c, wall: 0x131c24, wallTop: 0x2a3a46, door: 0xc9a227, doorLocked: 0x83342e },
  default: { floor: 0x444444, floorAlt: 0x4e4e4e, wall: 0x222222, wallTop: 0x5a5a5a, door: 0xc9a227, doorLocked: 0x83342e },
};

export const GROUP_COLORS = { people: 0xd9b96a, acts: 0xa84a40, look: 0x7fa6c9 } as const;
export const theme = (key: string): TileTheme => THEMES[key] ?? THEMES.default;
```

- [ ] **Step 2: Create `RoomScene.ts` (render only; input comes in Task 6)**

```ts
// ============================================================================
// room/RoomScene.ts — the Phaser scene. DUMB VIEW: receives RoomModel via
// setRoom(), draws it, and (Task 6) emits intents through callbacks. Holds no
// game state beyond the player's transient grid position (spec §5).
// ============================================================================
import Phaser from 'phaser';
import { TILE, type RoomModel } from './model';
import { theme, GROUP_COLORS } from './themes';

export interface SceneCallbacks {
  onInteract(slotId: string): void;
  onExit(exitId: string): void;
}

export class RoomScene extends Phaser.Scene {
  private cb: SceneCallbacks;
  private model: RoomModel | null = null;
  private pendingSpawn: { x: number; y: number } | null = null;
  private ready = false;

  private world!: Phaser.GameObjects.Container; // tiles + doors + props
  private player!: Phaser.GameObjects.Container;
  pos = { x: 1, y: 1 }; // player grid cell (transient view state)

  constructor(cb: SceneCallbacks) {
    super('room');
    this.cb = cb;
  }

  create() {
    this.world = this.add.container(0, 0);
    this.player = this.buildPlayer();
    this.ready = true;
    if (this.model) this.rebuild();
  }

  // Called from React whenever the derived RoomModel changes. A new nodeId
  // (or explicit spawn) repositions the player; same-room updates keep them put.
  setRoom(model: RoomModel, spawn?: { x: number; y: number }) {
    const newRoom = !this.model || this.model.nodeId !== model.nodeId;
    this.model = model;
    this.pendingSpawn = spawn ?? (newRoom ? model.spawn : null);
    if (this.ready) this.rebuild();
  }

  private px(cx: number, cy: number) {
    return { x: cx * TILE + TILE / 2, y: cy * TILE + TILE / 2 };
  }

  private buildPlayer() {
    const c = this.add.container(0, 0);
    c.add(this.add.rectangle(0, 1, 10, 12, 0xe8dcc0)); // tunic
    c.add(this.add.rectangle(0, -5, 8, 6, 0xd9b96a)); // head
    c.setDepth(10);
    return c;
  }

  private rebuild() {
    const m = this.model!;
    const t = theme(m.themeKey);
    this.world.removeAll(true);

    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const k = m.tiles[y][x];
        const color =
          k === 'wall' ? (y > 0 && m.tiles[y - 1][x] !== 'wall' ? t.wallTop : t.wall)
          : k === 'door' ? t.door
          : k === 'doorLocked' ? t.doorLocked
          : k === 'floorAlt' ? t.floorAlt
          : t.floor;
        const p = this.px(x, y);
        this.world.add(this.add.rectangle(p.x, p.y, TILE, TILE, color));
        if (k === 'doorLocked') {
          const bar = this.add.rectangle(p.x, p.y, TILE - 6, 3, 0x1a1410);
          this.world.add(bar);
        }
      }

    for (const prop of m.props) {
      const p = this.px(prop.x, prop.y);
      const r = this.add.rectangle(p.x, p.y, 12, 12, GROUP_COLORS[prop.group]);
      r.setStrokeStyle(1, 0x1a1410);
      if (prop.done) r.setAlpha(0.45);
      this.world.add(r);
      const label = this.add
        .text(p.x, p.y - 12, prop.label, {
          fontFamily: 'monospace',
          fontSize: '7px',
          color: '#f2e8d0',
          backgroundColor: '#1a1410',
        })
        .setOrigin(0.5, 1)
        .setResolution(3)
        .setVisible(false)
        .setName('label:' + prop.slotId);
      this.world.add(label);
    }

    if (this.pendingSpawn) {
      this.pos = { ...this.pendingSpawn };
      this.pendingSpawn = null;
    }
    const pp = this.px(this.pos.x, this.pos.y);
    this.player.setPosition(pp.x, pp.y);
    this.updateLabels();
  }

  // Show labels of props adjacent to the player (the "telegraph" rule).
  protected updateLabels() {
    const m = this.model;
    if (!m) return;
    for (const prop of m.props) {
      const lbl = this.world.getByName('label:' + prop.slotId) as Phaser.GameObjects.Text | null;
      if (lbl)
        lbl.setVisible(Math.abs(prop.x - this.pos.x) + Math.abs(prop.y - this.pos.y) === 1);
    }
  }
}
```

- [ ] **Step 3: Create `RoomViewport.tsx`**

```tsx
// ============================================================================
// room/RoomViewport.tsx — owns the Phaser.Game lifecycle. One game per mount;
// rooms are swapped via scene.setRoom() (never by re-creating the canvas).
// ============================================================================
import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { ROOM_W, ROOM_H, TILE, type RoomModel } from './model';
import { RoomScene } from './RoomScene';

interface Props {
  model: RoomModel;
  spawn?: { x: number; y: number };
  onInteract: (slotId: string) => void;
  onExit: (exitId: string) => void;
}

export function RoomViewport({ model, spawn, onInteract, onExit }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<RoomScene | null>(null);
  const cbRef = useRef({ onInteract, onExit });
  cbRef.current = { onInteract, onExit };

  useEffect(() => {
    const scene = new RoomScene({
      onInteract: (id) => cbRef.current.onInteract(id),
      onExit: (id) => cbRef.current.onExit(id),
    });
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current!,
      width: ROOM_W * TILE,
      height: ROOM_H * TILE,
      pixelArt: true,
      backgroundColor: '#14100b',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene,
    });
    sceneRef.current = scene;
    return () => {
      sceneRef.current = null;
      game.destroy(true);
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setRoom(model, spawn);
  }, [model, spawn]);

  return <div className="room-canvas" ref={hostRef} />;
}
```

- [ ] **Step 4: Wire a minimal presenter to see it**

Replace `src/room/RoomPresenter.tsx` with:

```tsx
import { useMemo } from 'react';
import { useGame } from '../state/store';
import { synthesizeRoom } from './synth';
import { RoomViewport } from './RoomViewport';

// The 2nd ScenePresenter (spec §4a). Minimal version: viewport only;
// dialogue box + overlays land in Task 7.
export function RoomPresenter() {
  const { state, game, intents } = useGame();
  const model = useMemo(() => synthesizeRoom(game, state), [game, state]);
  return (
    <div className="room-presenter">
      <div className="room-title">{model.title}</div>
      <RoomViewport model={model} onInteract={intents.activateSlot} onExit={intents.useExit} />
    </div>
  );
}
```

- [ ] **Step 5: Append base styles to `src/styles.css`**

```css
/* ---- 2D room presenter (engine furniture; spec 2026-06-02-2d-frontend) ---- */
.room-presenter { display: flex; flex-direction: column; gap: 10px; height: 100%; }
.room-title { font-family: 'Cinzel', serif; font-size: 15px; letter-spacing: 0.08em; }
.room-canvas { width: 100%; aspect-ratio: 20 / 12; min-height: 0; }
.room-canvas canvas { image-rendering: pixelated; }
```

- [ ] **Step 6: Verify visually**

Run: `npm run dev`, open `http://localhost:5173/?ui=2d`, click Begin.
Expected: after the intro, a themed room renders (shore palette at the start node) with perimeter walls, gold/red door tiles, colored prop squares, and the player avatar at the center. No movement yet. Console free of Phaser errors. Then run `npm run typecheck`.

- [ ] **Step 7: Commit**

```bash
git add src/room/themes.ts src/room/RoomScene.ts src/room/RoomViewport.tsx src/room/RoomPresenter.tsx src/styles.css
git commit -m "feat(2d): phaser room scene renders synthesized rooms (static)"
```

---

### Task 6: Movement + interaction (keyboard grid-step, tap-to-move, intents)

**Files:**
- Modify: `games/beowulf/src/room/RoomScene.ts`

Spec §4: tap floor → BFS walk; tap prop/door → walk adjacent + trigger; keyboard arrows/WASD step, E/Enter interacts; bump a door → `useExit` (locked doors too — the store answers with the whisper, same fail-forward path as text).

- [ ] **Step 1: Add movement/input to `RoomScene.ts`**

Add imports at the top of `RoomScene.ts`:

```ts
import { isWalkable } from './model';
import { findPath, adjacentWalkable, type Cell } from './path';
```

Add fields to the class:

```ts
  private moving = false;
  private route: Cell[] = []; // remaining tap-to-move steps
  private arrival: (() => void) | null = null; // intent fired on route end
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E', Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private facing: Cell = { x: 0, y: 1 };
```

Append to `create()` (after `this.ready = true;` line, before the `if`):

```ts
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,E') as RoomScene['keys'];
    this.input.keyboard!.on('keydown-ENTER', () => this.tryInteract());
    this.keys.E.on('down', () => this.tryInteract());
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.onTap(p));
```

Add methods to the class:

```ts
  update() {
    if (this.moving || !this.model) return;
    const dir: Cell | null =
      this.cursors.up.isDown || this.keys.W.isDown ? { x: 0, y: -1 }
      : this.cursors.down.isDown || this.keys.S.isDown ? { x: 0, y: 1 }
      : this.cursors.left.isDown || this.keys.A.isDown ? { x: -1, y: 0 }
      : this.cursors.right.isDown || this.keys.D.isDown ? { x: 1, y: 0 }
      : null;
    if (dir) {
      this.route = []; // keyboard cancels tap route
      this.arrival = null;
      this.facing = dir;
      this.stepTo({ x: this.pos.x + dir.x, y: this.pos.y + dir.y });
    } else if (this.route.length) {
      const next = this.route.shift()!;
      this.facing = { x: next.x - this.pos.x, y: next.y - this.pos.y };
      this.stepTo(next, true);
    }
  }

  // One grid step. Walkable → tween-walk there. A door cell → bump-to-exit.
  // A prop cell (keyboard only) → bump shows its label (interact stays on E).
  private stepTo(c: Cell, fromRoute = false) {
    const m = this.model!;
    const door = m.doors.find((d) => d.x === c.x && d.y === c.y);
    if (door) {
      this.route = [];
      this.arrival = null;
      this.cb.onExit(door.exitId);
      return;
    }
    if (!isWalkable(m, c.x, c.y)) {
      if (!fromRoute) this.updateLabels();
      this.route = [];
      this.arrival = null;
      return;
    }
    this.moving = true;
    const p = this.px(c.x, c.y);
    this.tweens.add({
      targets: this.player,
      x: p.x,
      y: p.y,
      duration: 110,
      onComplete: () => {
        this.pos = { x: c.x, y: c.y };
        this.moving = false;
        this.updateLabels();
        if (!this.route.length && this.arrival) {
          const go = this.arrival;
          this.arrival = null;
          go();
        }
      },
    });
  }

  private onTap(p: Phaser.Input.Pointer) {
    const m = this.model;
    if (!m) return;
    const cx = Math.floor(p.worldX / TILE);
    const cy = Math.floor(p.worldY / TILE);
    const prop = m.props.find((pr) => pr.x === cx && pr.y === cy);
    const door = m.doors.find((d) => d.x === cx && d.y === cy);
    const target = prop ?? door;
    if (target) {
      // adjacent already? trigger now; else walk to nearest adjacent cell first
      if (Math.abs(target.x - this.pos.x) + Math.abs(target.y - this.pos.y) === 1) {
        this.trigger(prop ? { prop: prop.slotId } : { door: door!.exitId });
        return;
      }
      const adj = adjacentWalkable(m, target)
        .map((a) => ({ a, path: findPath(m, this.pos, a) }))
        .filter((r) => r.path.length || (r.a.x === this.pos.x && r.a.y === this.pos.y))
        .sort((r1, r2) => r1.path.length - r2.path.length)[0];
      if (!adj) return;
      this.route = adj.path;
      this.arrival = () => this.trigger(prop ? { prop: prop.slotId } : { door: door!.exitId });
      return;
    }
    this.arrival = null;
    this.route = findPath(m, this.pos, { x: cx, y: cy }); // re-tap re-routes (spec §11)
  }

  private trigger(t: { prop?: string; door?: string }) {
    if (t.prop) this.cb.onInteract(t.prop);
    else if (t.door) this.cb.onExit(t.door);
  }

  private tryInteract() {
    const m = this.model;
    if (!m || this.moving) return;
    const ahead = { x: this.pos.x + this.facing.x, y: this.pos.y + this.facing.y };
    const near = [ahead, ...neighbors4(this.pos)]; // facing-first, then the rest
    for (const c of near) {
      const prop = m.props.find((p) => p.x === c.x && p.y === c.y);
      if (prop) {
        this.cb.onInteract(prop.slotId);
        return;
      }
      const door = m.doors.find((d) => d.x === c.x && d.y === c.y);
      if (door) {
        this.cb.onExit(door.exitId);
        return;
      }
    }
  }
```

And add this module-level helper at the bottom of the file:

```ts
// 4-neighbors of a cell (facing-first ordering is handled by the caller).
function neighbors4(of: { x: number; y: number }) {
  return [
    { x: of.x, y: of.y - 1 },
    { x: of.x + 1, y: of.y },
    { x: of.x, y: of.y + 1 },
    { x: of.x - 1, y: of.y },
  ];
}
```

- [ ] **Step 2: Verify in the dev server**

Run: `npm run dev`, open `http://localhost:5173/?ui=2d`, Begin. Check each:
- Arrow keys / WASD walk tile-by-tile; walls and props block.
- Tap an empty floor tile → player BFS-walks there; tapping elsewhere mid-walk re-routes.
- Walk beside a prop → its label appears; press E → the action fires (state changes — fame/journal/modal appear in the surrounding UI).
- Tap a prop across the room → player walks adjacent, then the action fires.
- Bump or tap a door → node changes (sidebar map updates); bump a **locked** door (e.g. a barred exit at the start) → `nodeWhisper` is set (visible in Task 7's dialogue box; for now confirm no crash and no navigation).

- [ ] **Step 3: Typecheck + suite**

Run: `npm run typecheck && npm run test`
Expected: clean; tests PASS.

- [ ] **Step 4: Commit**

```bash
git add src/room/RoomScene.ts
git commit -m "feat(2d): grid movement, tap-to-move, bump-to-exit, E/tap interact"
```

---

### Task 7: DialogueBox + overlays + return-door spawn (full presenter)

**Files:**
- Create: `games/beowulf/src/room/DialogueBox.tsx`
- Modify: `games/beowulf/src/room/RoomPresenter.tsx`
- Modify: `games/beowulf/src/styles.css`

- [ ] **Step 1: Create `DialogueBox.tsx`**

```tsx
// ============================================================================
// room/DialogueBox.tsx — the JRPG text panel under the canvas (spec §3):
// node prose (long/short already resolved by deriveNodeView), perception
// callout, the barred-door whisper, and the win/learn/scop feedback line.
// ============================================================================
import { useGame } from '../state/store';
import type { NodeViewModel } from '../state/engine';
import { Prose } from '../ui/Prose';
import { Feedback } from '../ui/Feedback';

export function DialogueBox({ vm }: { vm: NodeViewModel }) {
  const { state, game, intents } = useGame();
  return (
    <div className="room-dialogue">
      {/* persistent companion access (spec §9 — fail-forward "ask" path) */}
      <button className="room-ask" onClick={() => intents.askCompanion()}>
        {game.style.companionName} · {game.style.lexicon.askToolSub}
      </button>
      <Prose html={vm.prose} />
      {vm.perceive && (
        <div className="perceive">
          <span className="who">{vm.perceive.who}</span>
          {vm.perceive.text}
        </div>
      )}
      {state.nodeWhisper && (
        <div className="whisper">
          <span className="who">{state.nodeWhisper.who}</span>
          {state.nodeWhisper.msg}
        </div>
      )}
      <Feedback />
    </div>
  );
}
```

- [ ] **Step 2: Replace `RoomPresenter.tsx` with the full presenter**

```tsx
// ============================================================================
// room/RoomPresenter.tsx — the 2nd ScenePresenter (spec §4a). Renders the
// Phaser viewport + dialogue box for the node view; examine/talk/forge views
// reuse the text components as overlays OVER the canvas (spec §3). Emits only
// the same intents as SagaColumn. Holds one piece of transient view state:
// the previous node id, to spawn the player at the door they came through.
// ============================================================================
import { useEffect, useMemo, useRef } from 'react';
import { useGame } from '../state/store';
import { deriveNodeView } from '../state/engine';
import { ExamineView } from '../ui/ExamineView';
import { TalkView } from '../ui/TalkView';
import { ForgeView } from '../ui/ForgeView';
import { EndingView } from '../ui/EndingView';
import { synthesizeRoom } from './synth';
import { RoomViewport } from './RoomViewport';
import { DialogueBox } from './DialogueBox';

export function RoomPresenter() {
  const { state, game, intents } = useGame();
  const model = useMemo(() => synthesizeRoom(game, state), [game, state]);
  const vm = useMemo(() => deriveNodeView(game, state), [game, state]);

  // Spawn at the door that leads back where we came from (one tile inward).
  const prevNode = useRef<string | null>(null);
  const spawn = useMemo(() => {
    const back = model.doors.find((d) => d.to === prevNode.current);
    if (!back) return model.spawn;
    return {
      x: back.x + (back.side === 'W' ? 1 : back.side === 'E' ? -1 : 0),
      y: back.y + (back.side === 'N' ? 1 : back.side === 'S' ? -1 : 0),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.nodeId]);
  useEffect(() => {
    prevNode.current = state.node;
  }, [state.node]);

  const v = state.view;
  if (v.kind === 'ending') return <EndingView />;

  return (
    <div className="room-presenter">
      <div className="room-title">{model.title}</div>
      <div className="room-stage">
        <RoomViewport
          model={model}
          spawn={spawn}
          onInteract={intents.activateSlot}
          onExit={intents.useExit}
        />
        {v.kind !== 'node' && (
          <div className="room-overlay">
            <div className="room-overlay-panel">
              {v.kind === 'examine' && <ExamineView view={v} />}
              {v.kind === 'talk' && <TalkView view={v} />}
              {v.kind === 'forge' && <ForgeView view={v} />}
            </div>
          </div>
        )}
      </div>
      <DialogueBox vm={vm} />
    </div>
  );
}
```

- [ ] **Step 3: Append overlay/dialogue styles to `src/styles.css`**

```css
.room-stage { position: relative; min-height: 0; }
.room-overlay {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  background: rgba(10, 8, 5, 0.78); z-index: 5;
}
.room-overlay-panel {
  max-width: 560px; width: 92%; max-height: 94%; overflow-y: auto;
  background: var(--panel, #1a1410); border: 1px solid rgba(201, 162, 39, 0.35);
  border-radius: 6px; padding: 16px 18px;
}
.room-dialogue {
  flex: 1; min-height: 120px; overflow-y: auto;
  border-top: 1px solid rgba(201, 162, 39, 0.25); padding-top: 10px;
}
.room-ask {
  float: right; font-size: 12px; padding: 4px 10px; margin-left: 10px;
  background: none; border: 1px solid rgba(201, 162, 39, 0.35); border-radius: 4px;
  color: inherit; cursor: pointer; min-height: 44px; /* touch target (spec §4) */
}
/* Tablet portrait: stack — canvas keeps its aspect, dialogue scrolls below */
@media (orientation: portrait), (max-width: 760px) {
  .room-presenter { gap: 6px; }
  .room-dialogue { min-height: 90px; }
}
```

(If `--panel` doesn't exist in `styles.css` vars, use the value of the existing panel background color found at the top of `styles.css` — keep the overlay visually identical to the text panels.)

- [ ] **Step 4: Verify the full loop in the dev server**

Run: `npm run dev`, open `http://localhost:5173/?ui=2d`, Begin. Walk the golden path's first stretch:
- Node prose appears in the dialogue box; short prose on revisits (leave a room and return — also confirm the player spawns at the return door, not the center).
- Talk to an NPC prop → talk view appears as an overlay over the room; finish → overlay closes, room intact (canvas was never unmounted — check no WebGL context warnings in console).
- An examine and the forge (boast) overlay both work; the action-outcome modal and sidebar still behave (Invariant 8 intact).
- Bump a locked door → whisper appears in the dialogue box.

- [ ] **Step 5: Typecheck + suite**

Run: `npm run typecheck && npm run test`
Expected: clean; all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/room/DialogueBox.tsx src/room/RoomPresenter.tsx src/styles.css
git commit -m "feat(2d): dialogue box, encounter overlays, return-door spawn"
```

---

### Task 8: Verification sweep + flagged CLAUDE.md update

**Files:**
- Modify: `CLAUDE.md` (repo root)

- [ ] **Step 1: Full automated verification**

Run (in `games/beowulf/`): `npm run test && npm run build`
Expected: all vitest tests PASS; `tsc --noEmit` clean; vite build succeeds. Confirm the build code-split Phaser: the `dist/assets/` listing should show a separate chunk (≈1MB+) that the entry JS does not import eagerly.

- [ ] **Step 2: Manual parity checklist (dev server, `?ui=2d`)**

Walk the same critical path the golden test covers, in 2D: shore landing → approach → Heorot (Hrothgar recognition gate via overlay) → boast forge → a locked door whisper → revisit a room (short prose + return-door spawn). Then load the plain URL (no `?ui=2d`) and confirm the text game is byte-identical in behavior (it imports nothing from `room/`).

- [ ] **Step 3: Touch check**

In browser devtools device emulation (iPad), verify: tap-to-move, tap-prop interact, overlay buttons and dialogue scrolling work by touch; portrait orientation stacks canvas above dialogue.

- [ ] **Step 4: Flagged CLAUDE.md update**

In root `CLAUDE.md`: in §6 (UX spec) add a short subsection, and in §5 nothing changes (no invariant touched). Add to §6:

```markdown
### Second presenter: the 2D room frontend (added 2026-06-02)

`?ui=2d` mounts an 8-bit Phaser presenter instead of the text SagaColumn (spec:
`docs/superpowers/specs/2026-06-02-2d-frontend-design.md`). Each node renders as a
Zelda-like room synthesized deterministically from the same derived node view
(`src/room/synth.ts` — pure, unit-tested); encounters reuse the text views as overlays.
**Hard convention:** truth lives in the store; the Phaser scene receives a derived
`RoomModel` and emits only the same intents (`activateSlot`/`useExit`) as the text
presenter. No game state in Phaser objects beyond transient sprite position. The
tile-theme vocabulary in `src/room/themes.ts` is a closed engine vocabulary that pack
`placeType`s select from — packs gained no required fields.
```

- [ ] **Step 5: Commit**

```bash
git add ../../CLAUDE.md
git commit -m "docs: flag 2D room presenter in CLAUDE.md (state-ownership convention)"
```

---

## Out of scope (per spec §12)

- Real CC0 tileset graphics (Kenney swap) — v1 ships generated color tiles; the `themes.ts` seam is where bitmaps plug in later.
- Virtual D-pad; rendering pack scene-image prompts as images; scrolling region maps; any `state/`/`content/` changes.

## Post-verification

After Task 8, run the superpowers:verification-before-completion skill before claiming done, and superpowers:requesting-code-review for the branch.
