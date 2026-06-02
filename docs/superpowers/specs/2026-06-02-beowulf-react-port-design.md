# Beowulf → React/TS port — design

**Date:** 2026-06-02
**Status:** Approved (design); implementation plan pending
**Phase:** 1 (hand-build strong games). This is a tooling/structure change, **not** Phase 2 engine extraction.

---

## 1. Problem

The reference game (`games/beowulf/index.html`, ~934 lines) interleaves CSS, state/helpers,
content (`REGIONS`/`NODES`/NPC & gate functions), and the render+map engine in a single file.
Two confirmed pains:

1. **File-collision friction.** Working with multiple agents on one monolith is slow and
   error-prone — every edit touches the same file; diffs are unreviewable.
2. **Rendering ergonomics.** Hand-rolled `draw()`/`renderNode()`/`innerHTML` plumbing produces
   redraw bugs (the canonical one being Invariant 8: modals rebuilding the saga underneath).

## 2. Decision

Port Beowulf to a **Vite + React + TypeScript** single-game app. Keep all subject strings in a
`content/` layer separate from a `state/` + `ui/` layer — but **do not** freeze a schema or make
the engine content-agnostic yet. That remains Phase 2, to be designed against several games, not
one.

### Why this is allowed (not an invariant break)

"Single self-contained static HTML file" lives in CLAUDE.md **§9 Coding conventions**, not §5
**Invariants**. The load-bearing invariants (in-fiction purity, engine/content split, frozen
enums, fail-forward, "modals never mutate the saga") are framework-agnostic and are **preserved
or strengthened** by this move. So this is an open convention call, made deliberately.

### Why not the alternatives

- **Extract the engine now (Phase 2 early):** rejected. CLAUDE.md requires the engine be
  "validated against multiple examples, not one." Freezing a schema against the only game bakes
  in Beowulf-isms.
- **No framework (ES modules + tiny reactive store):** rejected. Solves the file-collision pain
  but keeps hand-rolling the reactivity that causes the redraw bugs we just confirmed.

## 3. Project shape

```
games/beowulf/
├── index.html            # thin Vite entry — mounts #root
├── package.json
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── state/            # the future engine, today (no Beowulf strings)
│   │   ├── store.ts          # useReducer + Context; S object → typed state
│   │   ├── actions.ts        # bump/setFame/give/spend/flag/note as actions
│   │   ├── effects.ts        # §7 effect types applied to state
│   │   └── types.ts          # State, Effect (discriminated union), Condition
│   ├── ui/               # §6 fixed furniture — pure components, no subject strings
│   │   ├── App.tsx
│   │   ├── TopBar.tsx
│   │   ├── SagaColumn.tsx     # prose + grouped actions (People/Look/Go) + footer
│   │   │                      #   = the text impl of the ScenePresenter seam (§4a)
│   │   ├── Sidebar.tsx
│   │   ├── Map.tsx           # two-level fog-of-war graph renderer
│   │   ├── Modal.tsx, HeroModal.tsx, SatchelModal.tsx, TaleModal.tsx
│   │   └── Intro.tsx         # 50/50 invocation panel
│   └── content/          # ALL Beowulf strings (the future pack, as TS data)
│       ├── nodes.ts, regions.ts, npcs.ts, gates.ts, faculties.ts
│       └── style.ts          # palette/fonts/lexicon — future style bible
└── (packs/ added in Phase 2: content/ lifted to beowulf.json)
```

**Seam discipline (enforces Invariant 2 without a schema):** `ui/` and `state/` MUST NOT import
a literal Beowulf string — they read everything from `content/`. Files live where they live to
make the seam physical. When 3 games exist, lifting `content/` → JSON is mechanical.

## 4. State & rendering

- **`useReducer` + Context, no store library.** The existing `S` object is already
  reducer-shaped; near-1:1 port, zero extra deps. Zustand/Redux is overkill for one game.
- **Effects as data.** §7 effect types (`raiseFaculty`, `giveItem`, `setFlag`, `raiseCurrency`,
  `journal`, `revealExit`, `changeRegard`, `gotoNode`) become a TS discriminated union the
  reducer switches on. This also drafts the Phase 2 contract for free.
- **Conditions** (`allOf|anyOf|not` over `flag/item/faculty/currency/regard`) ported as a small
  typed predicate evaluator in `state/`.
- **Modals are components** rendered from `activeModal` state. Invariant 8 stops being a rule to
  enforce and becomes structurally impossible — sibling components don't re-render each other.

### 4a. ScenePresenter seam (added 2026-06-02; see `2026-06-02-2d-frontend-design.md`)

An approved future **8-bit 2D frontend** will render scenes as roamable Phaser rooms. To make
that swap cheap, the port must build the scene presentation as a seam from day one:

- `SagaColumn` is **one implementation of a `ScenePresenter`** — a component that receives the
  current node's derived view data and dispatches intents. The future `RoomViewport` (Phaser)
  is the second implementation. No other component knows which presenter is mounted.
- **Single dispatch path:** slot activation and exit traversal go through one action creator
  (e.g. `activateSlot(slotId)` / `useExit(exitId)`), never presenter-local logic. Both
  presenters emit identical intents; the store never knows which frontend produced them.
- This adds no work to the port beyond naming and placement discipline — it is the same
  components, behind an interface.

## 5. Migration strategy

Incremental, against the live game — **not** big-bang:

1. Scaffold Vite + React + TS; mount an empty `#root`.
2. Port `state/` (types, store, actions, effects, conditions).
3. Port `content/` data modules (nodes/regions/npcs/gates/faculties/style) as typed objects.
4. Port one scene end-to-end (`SagaColumn`) to prove the loop.
5. Port `Sidebar` + `Map` (fog-of-war renderer).
6. Port modals (Hero/Satchel/Tale) + `Intro`.
7. Reach parity, diff behavior against old `index.html`, then delete the monolith.

The old `index.html` stays untouched until the React version reaches parity, so we can compare
behavior at each step.

## 6. Accepted trade-off

"Open the file, it runs" is gone: `npm install` once, then `npm run dev` to play / `npm run
build` for the static bundle. The **static-embeddable-in-LMS** property survives (Vite emits a
static bundle); the **zero-tooling** property does not. Signed off.

## 7. Out of scope

- Freezing `schema/content-pack.schema.json` (Phase 2).
- Making the engine content-agnostic / building `packs/beowulf.json` (Phase 2).
- Any new game content or design changes — this is a faithful port to parity.
- Additional games (Phase 1 continues after this in separate work).
