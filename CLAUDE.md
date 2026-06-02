# CLAUDE.md — `lms-games`

This file is the single source of truth for working in this repo. Read it fully before
making changes. It encodes design decisions that took a long time to reach; **treat the
"Invariants" section as non-negotiable** unless the human explicitly revisits a decision.

---

## 1. What this is

`lms-games` builds **generative, text-based educational RPGs** that run as a **culminating
activity inside an LMS**. A teacher assigns readings/lessons/materials; the unit then
"culminates" in playing a short narrative RPG generated from that same unit's content.

The product the games live inside is a personalized-learning + teacher-assistance LMS that
already generates courses, lessons, and materials. These games are the next generated
artifact type.

**The game is the unit's capstone, not its textbook.** It assumes the lessons happened. It
rewards *recall, application, and synthesis* of what was taught — and its analytics double
as formative assessment (which objectives landed, for whom). It is **not** direct
instruction and should not try to teach concepts cold.

### The actual innovation (keep this framing honest)

The game design (situated learning, narrative RPG, gamification) is **good but not novel**.
The disruptive part is **generative authoring**: educational games historically die because
they cost a fortune to build per-subject. Here the per-course cost collapses to a generation
call. **All defensibility and value live in the generation pipeline + the teacher trust/edit
loop** — i.e. the part not yet built. Do not over-invest in polish before the two things that
de-risk the thesis exist (see §11 probes).

---

## 2. Current status & roadmap

The repo contains **one complete reference game** (Beowulf, Act I), now built as a
**Vite + React + TypeScript** app under `games/beowulf/` (ported from the original single
static HTML file on 2026-06-02; the original is preserved as `games/beowulf/legacy.html`).
See `docs/superpowers/specs/2026-06-02-beowulf-react-port-design.md`.

**Important — the port pulled the engine/content *code* split forward (early), but NOT the
schema freeze.** The app already separates a content-agnostic engine (`src/state/`, `src/ui/`)
from a Beowulf content pack expressed as **typed TS modules** (`src/content/`). What remains
deferred to Phase 2 is freezing the content pack as a **JSON schema** + validator and lifting
the TS content into JSON packs — that still must be designed against *several* games, not one.

The journey from here:

- **Phase 1 — Hand-build a set of strong games (current).** First enrich the **Beowulf**
  reference until it is genuinely strong on *both* game design and educational value; then
  hand-build **several more games in other domains** — to stress-test how feasible good games
  are across subjects, not just game-shaped ones like Beowulf. Each new game is a new
  **TS content pack** in `src/content/` (never new engine code). The bar to clear before
  moving on: confidence that good games can *reliably* be crafted by hand.
- **Phase 2 — Freeze the schema, then prove it.** Once several good games exist, **freeze the
  content-pack JSON schema** (§7) plus a validator, and **lift each game's TS content pack into
  a JSON pack** (`beowulf.json`, …) the engine consumes. The TS `Game`/`State`/`Effect` types
  in `src/state/types.ts` are the *draft* of that schema. Re-plugging the real games as JSON is
  the proof the contract actually works — validated against multiple examples, not one. (The
  content-agnostic engine itself already exists from the React port; this phase hardens the
  *data contract*, not the renderer.)
- **Phase 3 — Generation pipeline.** Build `unit context → content pack (JSON)` generation,
  plus the teacher review/edit loop. This is where the real product value is. Not started
  until the engine is proven by Phase 2.
- **Phase 4 — Tests.** Generation-quality tests (can it emit valid, pedagogically-correct,
  well-tuned packs for varied subjects?) and learning-efficacy probes (does playing it
  actually consolidate learning?).

Repo structure (actual, post-port):

```
lms-games/
├── CLAUDE.md
├── games/
│   └── beowulf/                  # a Vite + React + TS app (one game today)
│       ├── index.html            #   thin entry (mounts #root; Google Fonts)
│       ├── legacy.html           #   the original single-file game (parity reference)
│       ├── package.json, vite.config.ts, tsconfig.json
│       └── src/
│           ├── main.tsx, styles.css   # styles.css = the ported skin, verbatim
│           ├── state/            # the content-agnostic ENGINE (the fixed half)
│           │   ├── types.ts          #   State, Effect (§7 union), Condition, Game (= schema draft)
│           │   ├── effects.ts        #   applyEffect: the §7 mutation switch
│           │   ├── conditions.ts     #   evalCondition: the predicate grammar
│           │   ├── engine.ts         #   transaction reducer + EngineApi + selectors
│           │   ├── map.ts            #   fog-of-war layout (pure)
│           │   └── store.tsx         #   React Context + intent dispatchers
│           ├── ui/               # the §6 fixed furniture (no subject strings)
│           │   └── …  SagaColumn (the ScenePresenter), Map, Sidebar, Modal, Intro, …
│           └── content/          # the Beowulf CONTENT PACK, as typed TS (future JSON pack)
│               └── nodes, npcs, gates, regions, faculties, style, intro, journal
├── schema/                       # Phase 2: content-pack.schema.json (frozen contract) — TODO
├── packs/                        # Phase 2: beowulf.json (TS content lifted to JSON) — TODO
├── pipeline/                     # Phase 3: unit-context → content-pack generator — TODO
└── docs/                         # design notes, decisions, specs
```

Tooling: `npm run dev` to play, `npm run build` for the static bundle (LMS-embeddable),
`npm run test` for the vitest suite (effects/conditions/map-fog/golden-path/fail-forward),
`npm run typecheck`. A new subject = a new TS content pack under `src/content/`, **never**
new engine code.

---

## 3. Architecture: the engine/content split

This split is the spine of the whole project. Hold it religiously. **It is now realized in
code** (React port): the engine is `src/state/` + `src/ui/`; the content pack is `src/content/`.
The seam is enforced *physically* — `state/` and `ui/` must never import a subject string;
everything Beowulf lives in `content/`. (A TS compiler can't enforce "no subject strings", so
file location is the contract; when ≥3 games exist, lifting `content/` → JSON is mechanical.)

- **The engine** is fixed, hand-built, reusable, and contains **zero subject-specific
  strings**. It owns: the screen layout/furniture, navigation/graph traversal, the verb
  system, gate resolvers, state (faculties/flags/inventory/currency/journal), the
  fog-of-war map renderer, modals, save/resume.
- **The content pack** describes one game: the world graph, prose, NPCs, items, gates,
  faculties, and the **style bible** (the skin). **Today it is typed TS modules** matching the
  `Game` interface in `src/state/types.ts`; in Phase 2 it becomes the **JSON** the generator
  emits per unit. Handlers are TS functions over an injected `EngineApi` (the "function-over-api"
  model) — mutations apply the §7 `Effect` union under the hood, while gate judges / conditional
  dialogue stay as code (not invented schema).
- **The generator** (Phase 3) turns a course unit into a valid content pack.

A new subject = a new content pack, **never** new engine code. If you find yourself adding
Beowulf-specific logic to the engine, stop — it belongs in the pack.

### Presentation-agnostic by design

v1 is **text-only**. This is deliberate, not a limitation: text makes the generator's entire
job "emit structured words," which is the one thing an LLM does reliably and cheaply, with
**no asset pipeline**. Comics and a 2D tile-map were explored and **deferred** (they reintroduce
the asset/coherent-art-generation cost text avoids). Keep the scene model
presentation-agnostic — `{locale, slots, exits}` data that a text frontend renders as grouped
lists today and a 2D/comic frontend could render later. The 2D version is a **future frontend,
not a new engine**, and must not require regenerating content packs. The reference game already
embodies this: each scene carries an image *prompt* (content), which the text frontend renders as
a placeholder box and a future visual frontend would render as an actual image — same pack, new
skin.

The React port makes this a real seam: **`ui/SagaColumn.tsx` is one `ScenePresenter`** — it
renders the derived node view and emits only intents (`activateSlot`/`useExit`), never content
logic. An approved future **8-bit 2D Phaser frontend** (`RoomViewport`) is the second presenter
behind the same interface; the store never knows which is mounted. See the spec note in
`docs/superpowers/specs/2026-06-02-beowulf-react-port-design.md` §4a.

---

## 4. Core design (the frozen model)

**Player fantasy.** You arrive a novice and become a master, where mastery *is the subject
knowledge* reframed as character power — perception, capability, access. You don't "study"
the domain; you live inside it as someone for whom understanding is literally strength.

**Core loop.** `Explore → Encounter → Grow → (perceive more) → Explore further.` Most playtime
is curiosity-driven, ungraded exploration; encounters (the minority) are where learning is
demonstrated; success grows faculties; higher faculties change what you can perceive/do,
which feeds more exploration.

**The five pillars (the spec every generated game must honor):**
1. **Knowledge is power, not interrogation.** Faculties = learning objectives; felt as growth.
2. **Perception, not questioning.** You see/say more as you know more; never *blocked* by
   ignorance, only *blind* to things until you learn them.
3. **Fail-forward, always.** No lose state. Wrong moves give in-fiction corrective feedback
   tied to the concept, then a retry. Always a no-penalty "ask to learn" path.
4. **Exploration-first.** Graded encounters are a small minority of interactions. Most
   examinables reward only lore/texture — that "wasted" content buys immersion.
5. **One number, two meanings.** Every game metric (a faculty bar, word-fame) is *also* a
   mastery dashboard the teacher reads.

**The eight verbs** (everything a player does is one of these): **Move, Examine, Perceive,
Converse, Apply, Compose, Decide, Consult.** If a subject can be expressed in these verbs, the
engine runs it unchanged.

**The six encounter types** (cognition ladder; each tagged to objective(s), raises matching
faculty on success, names a misconception on failure):

| Encounter | Cognitive level | Player does | Cost |
|---|---|---|---|
| Recognition gate | Remember/Understand | pick the option that correctly applies the concept | deterministic |
| Perception unlock | Understand | a faculty reveals hidden meaning (passive) | free |
| Application / Key | Apply | use the concept to open a gate / act | deterministic |
| Construction | Create | compose an artifact that follows a rule (pattern-checked) | cheap |
| Interpretation | Analyze/Evaluate | free-text reasoning scored against a rubric | **LLM at runtime** |
| Synthesis / Capstone | Evaluate/Create | combine several concepts in one decision | mixed |

**World = a nested graph (fractal).** Saga → regions → locales → interactions. A node is not a
screen; **a node is itself a sub-graph you move around inside**. This self-similarity is what
prevents "every node is a quiz" and is what makes the world generatable (the same node shape
repeats at every zoom). One traversal model serves every level.

**Gather → find the gate → apply** (the actual gameplay verb-cycle). A region is a
lock-and-key puzzle made of knowledge: scattered through it are **keys** (knowledge fragments
gathered via examinables/NPCs/perception — mostly ungraded), and somewhere inside sits a
**gate** that needs the right understanding to pass. *Learning happens in the gathering; the
gate is the climax that confirms it landed.* This inverts the quiz model (which front-loads
the test).

**Faculties.** = the unit's learning objectives, **renamed in-world**. They rise only by use,
gate content at thresholds, and continuously scale perception. Resolve the key/level
distinction explicitly: **keys are nouns you find; faculty level is the accumulated verb.**
Some gates require a specific gathered key; others require a faculty threshold.

**Currency.** A single progression currency (Beowulf: *word-fame*) unifies XP, reputation,
and theme.

**Items.** Dual-purpose: **trophies** (proof of deeds) and **keys** (understanding made into
access).

**NPCs.** Defined **globally by id**, referenced from many places (so an NPC can span regions
and acts). They have: persona, a relationship/regard meter, faculty-reveals (what a faculty
lets you perceive about them), a dialogue sub-graph, and a **state-driven arc** (how they
change toward you — the "world remembers you").

**Cross-weave.** Keys gathered in one region are deliberately spent in another (and across
acts). This makes a *world*, not a corridor. It is also the hardest thing for a generator to
produce well — flag it.

---

## 5. INVARIANTS — do not violate without explicit human sign-off

These are the load-bearing decisions. Breaking one silently is the worst thing you can do here.

1. **In-fiction purity.** The game **never breaks character to explain itself**. Faculties,
   satchel, journal, goal, help text, and the opening are all written as in-world character
   knowledge — no "learning objective," "lesson 3," "vocabulary gate," "XP," etc. visible to
   the player. The opening invocation teaches goal + controls *as fiction* ("Hwæt! …").
   - **Subtle but important:** domain concepts the unit teaches (e.g. *kenning*, *comitatus*,
     *alliteration*) **are allowed** in-world, framed as the craft-words of that world, taught
     by characters/objects — *not* as "today's vocabulary." The objective mapping
     (`objectiveRef`) is **teacher-side only** and never shown to the player.
2. **Engine/content split** (see §3). No subject strings in the engine; no engine logic in a
   pack.
3. **Frozen enum contract.** The set of gate `kind`s and effect `type`s (§7) is the API
   between generator and engine. Everything a game can do reduces to these enums. New
   pedagogy = a new resolver *in the engine*, not freeform per-pack code. Don't expand the
   enums casually.
4. **Fail-forward.** No game-over; wrong answers teach and allow retry; always a no-penalty
   "ask the companion / ask to learn" path.
5. **Exploration-first ratio.** Most interactions are ungraded gathering. Resist the
   temptation (especially when generating) to turn every examinable into a micro-quiz.
6. **Entities are global; placements are local.** NPCs and items are defined once by id and
   referenced. Never inline an NPC inside a node if it appears elsewhere.
7. **One number, two meanings.** Keep faculty/currency values simultaneously legible as game
   progression and as a teacher mastery signal.
8. **Modals never mutate the saga.** Hero/Satchel/Tale overlays must render without rebuilding
   or re-deriving the saga state underneath. (This was a real bug; see §9.)

---

## 6. UX / UI spec (the fixed furniture)

The engine owns this layout; the pack only supplies labels/skin. Full-viewport app:

- **Top bar:** game title + the progression currency (word-fame).
- **Main column (left):** the saga. Scrolls on its own. Three zones (there is **no breadcrumb** —
  removed in favor of the sidebar map, which now carries "where you are" at both region and
  locale zoom; see Map below):
  1. *What's here* — prose. **Implicit looking**: the prose sweeps the space and names what's
     notable; there is **no "look around" button** (everything is already a visible action).
     Pushed **perception** lines appear as highlighted callouts when a faculty crosses a
     threshold.
  2. *What you can do* — actions grouped **People / Look closer / Go**, each an explicit
     tappable button (no parser, no guess-the-verb, no dead ends). Visited/seen marks; exits
     show `new`/`visited`/`barred`.
  3. *Footer* — the companion (e.g. "Ask your scop") as a soft, in-fiction compass + how-to.
- **Right sidebar (fixed full height):**
  - **Map (~top 30%):** a **two-level fog-of-war graph**, one engine renderer at two zooms.
    *Realm* zoom = the region graph; *Here* zoom = the current region's **locale sub-graph**
    (the fractal — a node is itself a graph; §4). A header toggle (`◂ realm` / `region ▸`)
    flips zoom; it persists as you move and **snaps back to *Here*** when you enter a new region.
    Both zooms share the fog: only discovered nodes shown, `?` stubs for noticed-but-untaken
    paths, barred edges for gates. The **"you are here" marker is a person** (engine-level —
    every game has a self), pulsing; other nodes are landmark dots. The node you're standing in
    always renders even before it's marked visited (so the map is **never blank**, incl. the
    first scene). **Orientation only** — nodes are not click-to-travel (movement stays in the
    main column's *Go* actions; making the map navigable is an open fork). The skin (title, node
    colors by `placeType`) is generated; layout coords are optional — when absent the engine
    derives a stable layout from the exit graph (locales use this today). Fog + rendering are
    engine.
  - **"Hear the song again" / The Tale (top of the sidebar, above the map; compact):**
    always-visible button that opens the opening invocation (the "what is this / what do I do"
    reference) as a modal. This is a template-level affordance every game has.
  - **Journal (~middle 50%, scrollable):** live; current errand, regions discovered, "what
    you've come to understand."
  - **Hero + Satchel buttons (bottom, compact):** horizontal buttons (icon on the left) that
    open modals showing faculties and inventory.
- **Modals** (Hero / Satchel / Tale / action-outcome): rendered as **sibling components** from
  `activeModal` state (React port), shown/removed by state. They **never** rebuild the saga
  (Invariant 8) — now *structurally* impossible, since siblings don't re-render each other.
- **Opening invocation:** renders as a **50/50 split panel** (in-fiction text left, scene-image
  placeholder right) that fits the viewport with only the text column scrolling; stacks on narrow
  screens. The same invocation text (without the image) is what the "Hear the song again" modal
  reuses.
- **Scene-image placeholder:** every scene (and the opening) carries an in-world image *prompt*
  as content; the text frontend renders it as a labelled placeholder box (`🖼 Scene image ·
  placeholder`). This is the presentation-agnostic seam (§3) — a future visual frontend renders
  the same prompt as an actual image with no change to content packs. Prompt = content; the box +
  shared art-style skin = engine.
- **Other furniture:** revisit compression (full prose first visit, short on return);
  companion compass; in-fiction help.
- **Responsive:** on narrow screens the sidebar stacks below the main column and the page
  scrolls normally.

---

## 7. The content-pack schema (Phase 2 target)

First-pass shape; refine into `schema/content-pack.schema.json`. The generator emits this; the
engine consumes it.

**Top level:** `schemaVersion`, `meta` (incl. `scaleDial: "scene" | "region" | "saga"` — the
length knob), `style` (the style bible / skin), `goal`, `faculties[]`, `currencies[]`,
`regions[]`, `npcs[]`, `items[]`, `intro`, `journalSeed`.

**Style bible (`style`)** — all chrome the engine renders: `tone`, `palette`, `fonts`,
`mapTitle`, in-world `lexicon` (names for currency/satchel/companion/hero-sheet), and
`placeTypes` (map node colors). Engine code contains no skin strings.

**Faculty:** `id`, `name`, in-world `gloss`, `min/max/start`, `objectiveRef` (teacher-only),
`perception[]` (`{threshold, reveals}`).

**Region:** `id`, `name`, `placeType`, `map{mx,my}` (optional — see below), `entry` (node id),
`nodes[]`, `regionExits[]` (`{to, fromNode, gate?}`).

**Node (recursive):** `id`, `title`, `map{mx,my,placeType}`, `prose{long,short}`,
`perceptionReveals{revealId → {who,text}}`, `slots[]`, `exits[]`, `subEntry` (non-null ⇒
entering descends a nesting level into another `nodes[]`).

**Slot** (a verb instance): `verb` (`move|examine|perceive|converse|gate`), `group`
(`people|look|go`), `label`, `available` (condition), `doneFlag`, `outcome{prose, effects[]}`.

**Gate:** `id`, `kind`, `objectiveRef`, `prompt`, `requires` (condition), `check`
(kind-specific), `onPass{effects[]}`, `onFail{default, byMisconception[]}`, `safePath`.
Kind-specific `check`:
- recognition: `{choices:[{text, correct, misconception}]}`
- construction: `{fields, rule, params}`
- interpretation: `{field, rubric:[{criterion, weight}], minScore, fallback}` (runtime LLM)

**NPC:** `id`, `name`, `persona`, `regard{start}`, `facultyReveals[]`, `dialogue` (ref to a
dialogue node-tree — reuses the node/slot shape), `arc[]` (`{when:condition, becomes,
effects[]}`).

**Item:** `id`, name/desc (in-world), `key:bool`, trophy/spent semantics.

### Frozen enums (the contract — Invariant 3)
- **Gate kinds:** `recognition | construction | interpretation | apply | synthesis | perception`
- **Effect types:** `raiseFaculty | giveItem | setFlag | raiseCurrency | journal | revealExit |
  changeRegard | gotoNode`

### Condition grammar (keep small, sandbox-safe, non-Turing-complete)
A small predicate language: `allOf | anyOf | not` over leaf predicates
(`flag`, `item`, `faculty{min}`, `currency`, `regard`). Enough for everything designed;
nothing scriptable. The engine evaluates it safely.

### Map coordinates
`map.mx/my` are **optional**. If present, use them; if absent, the engine runs a force-layout.
Lets the generator be lazy while keeping the map readable.

### Course → game mapping (what the pipeline fills)
- Course → **Saga** · Unit → **Region** · Lesson → **Quest** · Objective → **Faculty** (+ its
  encounters) · Key concept → an **Examinable / Perception unlock / Apply-key** · Assessment →
  **Capstone** · Common misconception → an authored **wrong-path with correction** · Subject's
  feel → the **style bible**.

---

## 8. The reference implementation (Beowulf, Act I)

`games/beowulf/` is a complete game (Vite + React + TS) and the canonical example. The
content pack lives in `src/content/`; the original single-file version is kept as
`legacy.html` for reference.

- **Scope:** Act I of the poem (Grendel + Grendel's mother), Shore → Approach (with Wood &
  Watchtower branches) → Heorot (nested hub: Hrothgar, Unferth, Wealhtheow, the Scop) → Fens →
  Mere → ending (the scop sings your saga back; word-fame pays off as theme). Act III (the
  Dragon, 50 years later) is intentionally **deferred** (see §10).
- **Faculties:** Tongue-craft (kennings/old speech), Verse-sense (alliteration/meter), Lore
  (heroic code/comitatus), Insight (theme/motive). Each has a cross-region gather-trail.
- **Exercises the full taxonomy:** recognition (Hrothgar/kennings), construction
  (boast/alliteration), interpretation/free-text (Unferth flyting), ritual (Wealhtheow's cup),
  synthesis (Grendel; the Mere capstone), plus perception reveals.
- **NPC memory beat:** winning the flyting grants Hrunting, which then *thematically fails* in
  the Mere — an Act-spanning consequence (inherited reputation vs. earned deed).
- **Note:** engine and content are now **separated** (`src/state` + `src/ui` vs `src/content`);
  Phase 2 hardens that into a frozen JSON schema (see §2).

The Beowulf design backbone (faculty trails × NPC web × gather-trails) lived in chat; recreate
it in `docs/` if you need the full matrix.

---

## 9. Coding conventions (post React/TS port)

- **Stack: Vite + React + TypeScript.** `npm run dev` to play, `npm run build` for the static
  bundle, `npm run test` (vitest), `npm run typecheck`. No store library — `useReducer` +
  Context. Only external runtime deps: react/react-dom + Google Fonts; `puppeteer-core` is a
  dev-only screenshot tool.
- **Data-driven, seam by file location.** Content lives as typed TS modules in `src/content/`
  (`nodes/regions/npcs/gates/faculties/style/intro/journal`), matching the `Game` interface in
  `src/state/types.ts`. **`state/` and `ui/` must never import a Beowulf string** — that is the
  engine/content seam (§3), enforced by where files live, not by the type system.
- **State** is one typed `State` object (`fame, stats, flags, inv, journal, node, visited,
  firstVisit, view, feedback, nodeWhisper, activeModal, pendingChanges`). It is mutated only via
  the **transaction model** in `state/engine.ts`: clone → build an `EngineApi` over the draft →
  run the content handler (imperatively, like the old `S`) → commit. The §7 `Effect` union is
  applied in `state/effects.ts`.
- **Content handlers are functions over `EngineApi`** (the "function-over-api" model): `api.
  raiseFaculty/setFame/give/spend/flag/journal` (mutations), `api.examine/dialogue/forge/gotoNode/
  back/ending` (transitions), `api.win/learn/scopSays` (feedback). Derivation functions
  (`long/short/perceive/locked/done`, dialogue option-trees) take `(s: State)`. Handlers never
  touch the DOM or the store.
- **Rendering is declarative.** `ui/SagaColumn.tsx` (the ScenePresenter) switches on
  `state.view.kind` (node | examine | talk | forge | ending) and emits intents; the sidebar/map/
  modals are independent components. Authored prose is injected via the single `ui/Prose.tsx`
  (`dangerouslySetInnerHTML`); the map is the one place that injection is *avoided* (real JSX).
- **The skin** (bone/ink/gold/blood palette; Cinzel / Cormorant Garamond / MedievalSharp) lives
  verbatim in `src/styles.css`; in-world labels live in the content `style` bible
  (`content/style.ts`, incl. its `lexicon`). Keep CSS class names identical to the original so
  the skin transfers 1:1.
- **Always sanity-check before declaring done:** `npm run typecheck` (replaces the old
  `new Function` parse), `npm run test` (effects/conditions/map-fog + the reducer-driven
  **golden path → ending** and **fail-forward** sims in `src/golden.test.ts` — the parity gate),
  and a real render check (`npm run dev`, or the headless-Chrome + `puppeteer-core` screenshot
  approach used during the port). Cheap static + simulation checks catch the stale-ref / coupling
  bugs that bit the single-file version.

---

## 10. Open design questions (deferred forks — don't silently resolve)

1. **Faculty count: 4 vs 5.** Insight is overloaded (scene-level motive *and* saga-level
   theme/mortality). Splitting off a 5th faculty (**Wisdom**) maps the hero's youth→age arc
   onto the student. Beautiful, but adds load. Lean was *five*; not decided.
2. **Act III aging.** "You are now old; Wiglaf is who you were" is powerful but means the
   protagonist transforms mid-game; do faculties ever *decline*, or just recontextualize?
3. **NPC-memory "genius beats."** The matrix (persona/regard/reveals/arc/gate) generates;
   hand-crafted ironies (Hrunting failing thematically) may need teacher editing. The engine
   must express stateful arcs; be honest that the generator hits the same ceiling a human
   author would.
4. **Scale dial.** Same structure must generate a 20-minute single-region game or a multi-hour
   saga (`meta.scaleDial`). Design how the generator chooses.
5. **Key economy.** How many keys per gate, with how much redundancy (to avoid pixel-hunts and
   soft-locks while keeping it from being "a quiz with steps")? Fail-forward must operate at
   the *region* level (a gate can teach what it needs on a failed attempt).
6. **When does a node split into a sub-graph** vs. stay flat? A real authoring decision the
   generator must make, not dodge.
7. **The Interpretation gate is the riskiest, least-designed piece.** It needs runtime LLM,
   authored rubrics, fairness/consistency handling, and fail-forward feedback. Design it
   properly before relying on it.

---

## 11. What to build next & how to de-risk

The two probes that most de-risk the whole thesis (do these before adding more game polish):

1. **A tiny learning-efficacy probe.** Get a handful of students through the Beowulf slice with
   a simple before/after check on the actual objectives. Answers: is the fun *carrying*
   learning or *masking its absence*?
2. **An un-tuned second-subject generation test.** Take a deliberately un-game-shaped unit
   (e.g. photosynthesis, or the French Revolution), generate the content pack with minimal
   human fixing, and see how bad it is. This reveals the true cost/quality of the pipeline —
   where the disruption actually lives.

Engineering sequence remains: finish/refine Phase 1 (engine already extracted via the React
port; keep adding TS content packs) → freeze the JSON schema + validator and lift packs to JSON
(Phase 2) → build pipeline + teacher edit loop (Phase 3) → tests (Phase 4).

---

## 12. Working agreements for Claude Code

- Respect the **Invariants (§5)**. If a task seems to require breaking one, surface it and ask.
- Keep the **engine/content seam** clean and widening, never blurring, as you refactor.
- Prefer **small, verifiable steps**; sanity-check generated HTML/JS (parse + ref-resolution +
  a headless path test) before claiming completion.
- When adding engine features, ask "would this be identical for a chemistry game?" If not, it's
  content, not engine.
- Don't add subjects by editing the engine. Add a content pack.
- This file is the contract. Update it (and `docs/`) when a design decision genuinely changes —
  but flag the change explicitly.