# 8-bit 2D frontend (Phaser 3) — design

**Date:** 2026-06-02
**Status:** Approved (design); implementation deferred until the React/TS port reaches parity
**Phase:** future frontend per CLAUDE.md §3 — this design opens the deferred 2D fork
deliberately. It is **not** a new engine and **must not** require regenerating content packs.

---

## 1. Decision summary

Build an **8-bit 2D RPG frontend** in which the student roams Zelda-like rooms and interacts
by touch (primary) or keyboard, as a **parallel scene presenter** alongside the existing text
frontend — same React app, same state, same content packs.

| Decision | Choice |
|---|---|
| Role | Parallel frontend on the same content packs (text remains valid output) |
| Assets | Fixed engine tileset (CC0, Kenney-class); zero per-game asset generation |
| Space model | Node = one room/screen (Zelda-like); engine derives geometry from `{slots, exits}` |
| Text in 2D | JRPG dialogue box for prose/converse; gates as React overlays over the canvas |
| Library | Phaser 3, embedded in one React component (official template / EventBus pattern) |
| Input | Tap-to-move + tap-to-interact (touch primary, ~70% of users on tablets); keyboard equivalent |
| Sequencing | React/TS port first, with 2D-aware seams; 2D implementation after parity |

## 2. Position in the architecture

The 2D frontend is an alternate **scene presenter** inside the React app from the port design
(`2026-06-02-beowulf-react-port-design.md`) — not a new app. The port gains a `ScenePresenter`
seam: `SagaColumn` (text) and `RoomViewport` (Phaser) are two implementations of it.

- `state/`, `content/`, effects, conditions: **untouched**.
- Everything 2D-specific is engine furniture with **zero subject strings** (Invariant 2).
- The generator's job does not grow: generation still emits only words plus skin *choices*
  from a closed vocabulary (§6 below). This preserves the no-asset-pipeline thesis.

## 3. Screen layout

The Phaser canvas replaces only the "what's here" prose zone and Go-movement. Kept around it:
top bar (currency), sidebar (fog map, journal, Hero/Satchel/Tale buttons), all modals.

- **Dialogue box** (React): bottom of the viewport; typewriter text, portrait slot; renders
  node prose, converse lines, perception callouts. Tap (or key) to advance.
- **Gate overlays** (React): recognition choices, construction fields, free-text interpretation
  render *over* the canvas, reusing the text frontend's encounter machinery.
- **Phaser draws only the world — all text UI stays React.**
- **Tablet-first responsive:** landscape = viewport + sidebar; portrait = viewport on top,
  collapsible sidebar below. HTML inputs mean the on-screen keyboard behaves natively.

## 4. Input model

Input is **intent-based** with two first-class sources mapping to the same intents
(`interact(slotId)`, `useExit(exitId)`, movement):

- **Touch (primary):** tap floor tile → BFS walk there (trivial on a ~20×12 grid); tap
  object/NPC/door → walk adjacent + trigger. Touch targets ≥44px at render scale.
- **Keyboard (desktop):** arrows/WASD move, E/Enter interacts, soft highlight on the facing
  interactable.

No virtual D-pad in v1. The Phaser scene owns hit-testing and pathing; dispatched intents are
identical across devices — the store and both presenters never know which input produced them.

## 5. State ownership (hard convention)

**Truth lives in the store.** The Phaser scene receives a derived `RoomModel` (tile grid,
entity placements, door states) and emits only intents. Both presenters dispatch through the
same action path, so a slot activation is identical regardless of frontend. No game state
inside Phaser objects beyond transient sprite position/animation.

This is the Invariant-8 lesson generalized: two renderers must never fight over state. Write
this convention into CLAUDE.md when the 2D work lands.

## 6. Room synthesis (the one new engine subsystem)

A **pure, deterministic** function `node → RoomModel`:

- Picks a room template by `placeType`.
- Places slots as objects/NPCs: People near center, Look-closer at walls/features.
- Assigns exits to door positions with stable directions derived from the region graph, so
  geography feels consistent across rooms.
- Barred exits render as visibly locked doors.
- **Perception reveals = objects that appear** when a faculty crosses its threshold —
  pillar 2 ("blind until you learn") becomes literal.
- Seeded by node id → stable across visits and saves.
- Pure function → fully unit-testable without Phaser.

## 7. Assets & skin

- One curated **CC0 8-bit tileset** (Kenney-class) ships with the engine.
- The style bible grows two optional fields: `tileTheme` per placeType and a palette tint.
- Player avatar is engine-level (every game has a self — same rationale as the map's person
  marker).
- **No per-game asset generation.** The pack's existing scene-image prompts remain the seam
  for any future richer art; they are unused by this frontend's v1.

## 8. Pack impact: none required

`placeType` already exists per node; everything else is derived. Optional additions only
(`tileTheme`, palette tint — skin-level). The Phase 3 generator is unaffected. That is the
proof the presentation-agnostic seam (§3 of CLAUDE.md) held.

## 9. Pedagogical parity

- Revisit compression → dialogue box shows `prose.short` on re-entry.
- Companion → persistent "ask" key/button in the viewport chrome.
- Fail-forward, exploration-first ratio, in-fiction purity: unchanged — encounters reuse the
  text machinery (Invariants 1, 4, 5).

## 10. Sequencing & deliverables

1. **Now:** amend the React-port design with the `ScenePresenter` seam and single dispatch
   path (done in the same commit as this doc). The next implementation plan remains the
   **port's**, now seam-aware.
2. **After port parity:** implement this design — Phaser viewport, room synthesizer, dialogue
   box, touch/keyboard input.
3. Per CLAUDE.md §11, the two de-risking probes (learning-efficacy, second-subject generation)
   still outrank this fork in priority; this design exists to make the fork cheap when its
   time comes.

## 11. Risks

- **Game feel is the real unknown.** Rooms must telegraph what's interactable or roaming
  becomes pixel-hunting (the spirit of open question §10.5). Budget explicit feel iteration.
- **Tap-pathing must feel snappy** — tuned walk speed, instant cancel on re-tap — or roaming
  feels like a slideshow. Feel-test on a real tablet early.
- **Phaser bundle** ≈ 300KB gzipped inside an LMS iframe: acceptable; lazy-load the 2D
  presenter so the text frontend pays nothing.
- **Phaser wants to own state**; the §5 convention is load-bearing and must be enforced in
  review.

## 12. Out of scope

- Virtual D-pad (revisit only if tap-to-move fails feel-testing).
- Generated/per-game pixel art; rendering the pack's scene-image prompts as actual images.
- Any change to content packs, the schema plan, or the Phase 3 generator.
- Scrolling continuous region maps (node = one screen in v1).
