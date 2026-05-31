# lms-games

**Generative, text-based educational RPGs that run as the culminating activity of an LMS unit.**

A teacher assigns a unit's lessons and materials; the unit then *culminates* in a short
narrative role-playing game generated from that same content. You don't take a quiz — you walk
into the world the unit describes and become someone for whom understanding the subject is
literally power.

> **The interesting part isn't the game — it's that the game is *generated*.** Narrative
> educational games are well understood; what's historically killed them is the cost of
> hand-building one per subject. Here, authoring a new game is a generation call. The value and
> defensibility live in the **generation pipeline + teacher edit loop**, not in any single game.

---

## What it is

- A **capstone**, not a textbook. It assumes the lessons happened and rewards recall,
  application, and synthesis of them.
- A **formative assessment in disguise**. The same numbers that read as character progression
  to the student read as a per-objective mastery dashboard to the teacher ("one number, two
  meanings").
- **Text-only (v1)** and proud of it — text is the one medium an LLM can author reliably and
  cheaply, with no art/asset pipeline. The engine is kept presentation-agnostic so a richer
  frontend can come later without regenerating content.
- Built on an **engine / content split**: a fixed, subject-agnostic engine renders a JSON
  **content pack**. New subject = new pack, never new engine code.

## What it isn't

- Not direct instruction. It won't teach a concept cold; it consolidates concepts already
  taught.
- Not a quiz with a story skin. Most of the playtime is ungraded exploration; the graded
  "encounters" are a minority, and there's no lose state — wrong moves teach and let you retry.
- Not a one-off. Every design decision is made at the **template level** so it generalizes
  across subjects.

---

## Repo structure

```
lms-games/
├── CLAUDE.md                 # the design contract + operating guide — READ THIS FIRST
├── README.md
├── games/
│   └── beowulf/
│       └── index.html        # Phase 1: the complete reference game (static, no build)
├── engine/                   # Phase 2: the fixed, content-agnostic renderer
├── schema/
│   └── content-pack.schema.json
├── packs/
│   └── beowulf.json          # Phase 2: Beowulf re-expressed as data
├── pipeline/                 # Phase 3: unit-context → content-pack generator
└── docs/                     # design notes, decisions, open questions
```

## How to run

Phase 1 is a single static HTML file with no build step:

```sh
npx --yes live-server games/beowulf --port=8080 --entry-file=index.html
```

It needs only a browser (Google Fonts load from the network for the full look).

---

## The core idea in one diagram

```
 course unit (lessons, objectives, key concepts, misconceptions, assessment)
          │
          ▼  generation pipeline  (Phase 3)
 ┌──────────────────────────┐
 │   content pack  (JSON)    │   world graph · prose · NPCs · items · gates
 │                          │   faculties · currency · style bible
 └──────────────────────────┘
          │  consumed by
          ▼
 ┌──────────────────────────┐
 │   the engine  (fixed)     │   layout · navigation · verbs · gate resolvers
 │                          │   state · fog-of-war map · modals
 └──────────────────────────┘
          │  produces
          ▼
   a playable game  ──►  student progression  ≡  teacher mastery dashboard
```

## Design at a glance

- **Loop:** Explore → Encounter → Grow → perceive more → explore further.
- **Verbs (8):** Move, Examine, Perceive, Converse, Apply, Compose, Decide, Consult.
- **Encounters (6):** Recognition · Perception unlock · Application/Key · Construction ·
  Interpretation (runtime-LLM, rubric-scored) · Synthesis/Capstone.
- **World:** a nested, fractal graph — Saga ▸ Region ▸ Locale ▸ interactions — where a node is
  itself a sub-graph you move inside.
- **Faculties** = the unit's objectives, renamed in-world; they rise by use, gate content at
  thresholds, and scale what you can perceive.
- **In-fiction purity:** the game never breaks character to explain itself — no "objectives,"
  "XP," or "lesson 3" ever surface; the teacher-facing mapping stays teacher-side.

Full design rationale, the non-negotiable invariants, the schema sketch, conventions, and the
open questions are in **[`CLAUDE.md`](./CLAUDE.md)**.

---

## Contributing / working here

Read `CLAUDE.md` first. The short version: keep the engine subject-agnostic, add subjects as
content packs (never by editing the engine), honor the invariants (in-fiction purity,
fail-forward, exploration-first, the frozen gate/effect enums), and sanity-check generated
HTML/JS before calling anything done.