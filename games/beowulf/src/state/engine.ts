// ============================================================================
// state/engine.ts — the content-agnostic engine: state init, the transaction
// model (clone → run handler against draft → commit), the EngineApi factory,
// derived selectors for the presenters, and the reducer (closed over a Game).
//
// Transaction model: content handlers are imperative (the old `S` mutation
// style). To preserve those exact semantics we clone the data into a draft,
// build an api bound to that draft, run the handler (which mutates + reads the
// draft live), then return the draft as the next state. Functions held in
// `view`/`feedback` are carried by reference (never structuredClone'd).
// ============================================================================
import { applyEffect } from "./effects";
import { evalCondition } from "./conditions";
import type { ActDef, EngineApi, Game, PendingChange, State } from "./types";

// ---- init ------------------------------------------------------------------
export function initialState(game: Game): State {
  const stats: State["stats"] = {};
  for (const f of game.faculties)
    stats[f.id] = { v: f.v, name: f.name, gloss: f.gloss };
  return {
    fame: game.startFame,
    stats,
    flags: {},
    inv: [],
    journal: [],
    started: false,
    node: game.startNode,
    visited: {},
    firstVisit: true,
    view: { kind: "node" },
    feedback: null,
    nodeWhisper: null,
    activeModal: null,
    pendingChanges: [],
  };
}

function clone(s: State): State {
  return {
    ...s,
    stats: Object.fromEntries(
      Object.entries(s.stats).map(([k, v]) => [k, { ...v }]),
    ),
    flags: { ...s.flags },
    inv: s.inv.map((i) => ({ ...i })),
    journal: s.journal.map((j) => ({ ...j })),
    visited: { ...s.visited },
    pendingChanges: [...s.pendingChanges],
    // view / feedback / activeModal carried by reference; replaced wholesale on change.
  };
}

// Entering a node recomputes firstVisit (long vs short prose) BEFORE marking
// visited, and clears any scene/feedback/whisper. This is the one place
// navigation lives (cf. effects.ts gotoNode note).
function enterNode(draft: State, id: string): void {
  draft.firstVisit = !draft.visited[id];
  draft.visited = { ...draft.visited, [id]: true };
  draft.node = id;
  draft.view = { kind: "node" };
  draft.feedback = null;
  draft.nodeWhisper = null;
}

const stripAward = (html: string) =>
  html.replace(/<span class="award">[\s\S]*?<\/span>/, "").trim();

function setFeedback(
  draft: State,
  kind: "win" | "learn",
  html: string,
  next?: { label: string; go: (api: EngineApi) => void },
): void {
  draft.feedback = { kind, html, next };
  const changes = draft.pendingChanges;
  draft.pendingChanges = [];
  if (changes.length) {
    draft.activeModal = {
      kind: "actionOutcome",
      prose: stripAward(html),
      changes,
      next,
    };
  }
}

// ---- the EngineApi bound to a draft ----------------------------------------
export function createApi(draft: State): EngineApi {
  const push = (ch: PendingChange | null) => {
    if (ch) draft.pendingChanges.push(ch);
  };
  return {
    get state() {
      return draft;
    },
    has: (id) => !!draft.inv.find((i) => i.id === id && !i.spent),
    faculty: (id) => draft.stats[id]?.v ?? 0,
    flagged: (f) => !!draft.flags[f],
    get fame() {
      return draft.fame;
    },
    cond: (c) => evalCondition(draft, c),

    apply: (e) => push(applyEffect(draft, e)),
    raiseFaculty: (id) =>
      push(applyEffect(draft, { type: "raiseFaculty", id })),
    setFame: (by) => push(applyEffect(draft, { type: "raiseCurrency", by })),
    give: (item) => push(applyEffect(draft, { type: "giveItem", item })),
    spend: (id) => push(applyEffect(draft, { type: "spendItem", id })),
    flag: (f) => {
      applyEffect(draft, { type: "setFlag", flag: f });
    },
    journal: (title, text) =>
      push(applyEffect(draft, { type: "journal", title, text })),

    examine: (title, body, choices, art) => {
      draft.view = { kind: "examine", title, body, choices, art };
    },
    dialogue: (who, opening, options, art, role) => {
      const r = role || "npc";
      draft.view = {
        kind: "talk",
        talk: {
          who,
          art: art ?? null,
          role: r,
          log: [{ from: r, html: opening }],
          options: options || [],
        },
      };
    },
    forge: (title, body, cfg) => {
      draft.view = { kind: "forge", title, body, cfg };
    },
    gotoNode: (id) => enterNode(draft, id),
    back: () => {
      draft.view = { kind: "node" };
      draft.feedback = null;
      draft.nodeWhisper = null;
    },
    ending: () => {
      draft.view = { kind: "ending" };
      draft.feedback = null;
    },
    win: (html, next) => setFeedback(draft, "win", html, next),
    learn: (html, next) => setFeedback(draft, "learn", html, next),
    scopSays: (line) => {
      draft.feedback = { kind: "scop", html: line };
    },
  };
}

// ============================================================================
// Derived selectors (read-only) — what the presenters render. No `run` handlers
// are exposed; presenters emit intents (activateSlot / useExit) that the
// reducer resolves back to handlers. This is the §4a ScenePresenter seam.
// ============================================================================
const GROUP_PFX = { people: "p", acts: "a", look: "l" } as const;
type Group = keyof typeof GROUP_PFX;

export interface DerivedSlot {
  id: string;
  label: string;
  meta?: string;
  done: boolean;
  locked: boolean;
  lockMsg?: string;
}
export interface DerivedExit {
  id: string;
  to: string;
  label: string;
  meta: string; // the right-aligned tag text
  locked: boolean;
  seen: boolean;
}
export interface NodeViewModel {
  title: string;
  art: string | null;
  artSrc: string | null;
  prose: string;
  perceive: { who: string; text: string } | null;
  people: DerivedSlot[];
  acts: DerivedSlot[];
  look: DerivedSlot[];
  exits: DerivedExit[];
}

function slotList(
  game: Game,
  s: State,
  group: Group,
): (
  | ActDef
  | { id?: string; label: string; meta?: string; done?: (s: State) => boolean }
)[] {
  const n = game.nodes[s.node];
  if (group === "people") return n.people?.(s) ?? [];
  if (group === "acts") return n.acts?.(s) ?? [];
  return n.look?.(s) ?? [];
}

function deriveGroup(game: Game, s: State, group: Group): DerivedSlot[] {
  return slotList(game, s, group).map((slot, i) => {
    const act = slot as ActDef;
    const locked =
      typeof act.locked === "function" ? act.locked(s) : !!act.locked;
    return {
      id: `${GROUP_PFX[group]}#${i}`,
      label: slot.label,
      meta: slot.meta,
      done: slot.done ? !!slot.done(s) : false,
      locked,
      lockMsg: act.lockMsg,
    };
  });
}

export function deriveNodeView(game: Game, s: State): NodeViewModel {
  const n = game.nodes[s.node];
  const art = typeof n.art === "function" ? n.art(s) : (n.art ?? null);
  const exits: DerivedExit[] = n.go(s).map((e, i) => {
    const locked = e.locked ? e.locked(s) : false;
    const seen = !!s.visited[e.to];
    return {
      id: `e#${i}`,
      to: e.to,
      label: e.label,
      meta: locked ? "barred" : seen ? "visited" : e.meta || "new",
      locked,
      seen,
    };
  });
  return {
    title: n.title,
    art,
    artSrc: n.artSrc ?? null,
    prose: s.firstVisit ? n.long(s) : n.short(s),
    perceive: n.perceive?.(s) ?? null,
    people: deriveGroup(game, s, "people"),
    acts: deriveGroup(game, s, "acts"),
    look: deriveGroup(game, s, "look"),
    exits,
  };
}

export function discoveredRegions(game: Game, s: State): string[] {
  const set = new Set<string>();
  for (const id of Object.keys(s.visited)) {
    if (s.visited[id] && game.nodes[id]) set.add(game.nodes[id].region);
  }
  return [...set];
}

// ============================================================================
// Actions + reducer (closed over the Game so state/ imports no content).
// ============================================================================
export type Action =
  | { type: "start" }
  | { type: "reset" }
  | { type: "openModal"; modal: NonNullable<State["activeModal"]> }
  | { type: "closeModal" }
  | { type: "activateSlot"; slotId: string }
  | { type: "useExit"; exitId: string }
  | { type: "back" }
  | { type: "choose"; index: number }
  | { type: "talkPick"; index: number }
  | { type: "forgeSubmit"; values: string[] }
  | { type: "forgeScop" }
  | { type: "continue" }
  | { type: "askCompanion" };

function resolveSlot(
  game: Game,
  s: State,
  slotId: string,
): { run: (api: EngineApi) => void; locked: boolean; lockMsg?: string } | null {
  const [pfx, idxs] = slotId.split("#");
  const i = Number(idxs);
  const group: Group = pfx === "p" ? "people" : pfx === "a" ? "acts" : "look";
  const slot = slotList(game, s, group)[i] as ActDef | undefined;
  if (!slot) return null;
  const locked =
    typeof slot.locked === "function" ? slot.locked(s) : !!slot.locked;
  return { run: slot.run, locked, lockMsg: slot.lockMsg };
}

export function makeReducer(game: Game) {
  return function reducer(state: State, action: Action): State {
    switch (action.type) {
      case "start": {
        const d = clone(state);
        d.started = true;
        enterNode(d, d.node);
        return d;
      }
      case "reset":
        return initialState(game);
      case "openModal":
        return { ...state, activeModal: action.modal };
      case "closeModal":
        return { ...state, activeModal: null };

      case "activateSlot": {
        const d = clone(state);
        const r = resolveSlot(game, d, action.slotId);
        if (!r) return d;
        if (r.locked) {
          d.nodeWhisper = { who: "not yet", msg: r.lockMsg || "" };
          return d;
        }
        r.run(createApi(d));
        return d;
      }
      case "useExit": {
        const d = clone(state);
        const n = game.nodes[d.node];
        const i = Number(action.exitId.split("#")[1]);
        const exit = n.go(d)[i];
        if (!exit) return d;
        if (exit.locked && exit.locked(d)) {
          d.nodeWhisper = {
            who: "the way is barred",
            msg: "🔒 " + (exit.lockMsg || ""),
          };
          return d;
        }
        enterNode(d, exit.to);
        return d;
      }
      case "back": {
        const d = clone(state);
        createApi(d).back();
        return d;
      }
      case "choose": {
        const d = clone(state);
        if (d.view.kind !== "examine") return d;
        const choice = d.view.choices[action.index];
        if (!choice) return d;
        choice.run(createApi(d));
        return d;
      }
      case "talkPick": {
        const d = clone(state);
        if (d.view.kind !== "talk") return d;
        const talk = d.view.talk;
        const opts =
          typeof talk.options === "function" ? talk.options(d) : talk.options;
        const o = opts[action.index];
        if (!o) return d;
        if (o.go) {
          o.go(createApi(d));
          return d;
        }
        const say = o.say !== undefined ? o.say : o.text;
        const log = [...talk.log];
        if (say) log.push({ from: "you", html: say });
        const api = createApi(d);
        if (o.learn) o.learn(api);
        const rep = typeof o.reply === "function" ? o.reply(d) : o.reply;
        if (rep) log.push({ from: o.scop ? "scop" : talk.role, html: rep });
        // chat gathers show their award in the bubble, NOT the action modal
        d.pendingChanges = [];
        // api.learn may have transitioned the view (e.g. go); only update the
        // talk log if we're still in this talk.
        if (d.view.kind === "talk")
          d.view = { kind: "talk", talk: { ...talk, log } };
        return d;
      }
      case "forgeSubmit": {
        const d = clone(state);
        if (d.view.kind !== "forge") return d;
        d.view.cfg.judge(action.values, createApi(d));
        return d;
      }
      case "forgeScop": {
        const d = clone(state);
        if (d.view.kind !== "forge" || !d.view.cfg.scop) return d;
        d.feedback = { kind: "scop", html: d.view.cfg.scop };
        return d;
      }
      case "continue": {
        const d = clone(state);
        const next =
          d.feedback && "next" in d.feedback ? d.feedback.next : undefined;
        if (d.activeModal?.kind === "actionOutcome") d.activeModal = null;
        d.feedback = null;
        if (next) next.go(createApi(d));
        return d;
      }
      case "askCompanion": {
        const d = clone(state);
        game.ask(createApi(d));
        return d;
      }
    }
  };
}
