// ============================================================================
// state/types.ts — the engine's type contract. ZERO subject-specific strings.
// This is the future Phase-2 content-pack shape, drafted in TypeScript. The
// effect union below is the draft of the §7 frozen-enum contract.
// ============================================================================

export interface Faculty {
  v: number;
  name: string;
  gloss: string;
}

export interface Item {
  id: string;
  ico: string;
  name: string;
  desc: string;
  key?: boolean;
  spent?: boolean;
}

export interface JournalEntry {
  title: string;
  text: string;
}

// ---- Effects (the §7 effect-type union, drafted) ---------------------------
// `spendItem` is a pragmatic addition beyond the §7 list (Beowulf spends
// Hrunting); flag it as a candidate enum member when the schema is frozen.
export type Effect =
  | { type: 'raiseFaculty'; id: string }
  | { type: 'raiseCurrency'; by: number }
  | { type: 'giveItem'; item: Item }
  | { type: 'spendItem'; id: string }
  | { type: 'setFlag'; flag: string }
  | { type: 'journal'; title: string; text: string }
  | { type: 'gotoNode'; id: string };

// ---- Conditions (small predicate grammar, sandbox-safe) --------------------
export type Condition =
  | { allOf: Condition[] }
  | { anyOf: Condition[] }
  | { not: Condition }
  | { flag: string }
  | { item: string }
  | { faculty: string; min: number }
  | { currency: number };

// ---- "What changed" records, consumed by the action-outcome modal ----------
export type PendingChange =
  | { kind: 'faculty'; name: string; to: number }
  | { kind: 'item'; ico: string; name: string; key: boolean }
  | { kind: 'spent'; ico: string; name: string }
  | { kind: 'fame'; by: number; to: number }
  | { kind: 'journal'; title: string };

// ---- Feedback (the in-scene toast / corrective line) -----------------------
export interface Continuation {
  label: string;
  go: (api: EngineApi) => void;
}
export type Feedback =
  | { kind: 'win' | 'learn'; html: string; next?: Continuation }
  | { kind: 'scop'; html: string }
  | null;

// ---- Scene views (replaces the old `S.scene` closure) ----------------------
export interface Choice {
  text: string;
  meta?: string;
  run: (api: EngineApi) => void;
}

export type TalkRole = 'npc' | 'scop';
export interface TalkTurn {
  from: 'npc' | 'you' | 'scop';
  html: string;
}
export interface TalkOption {
  text: string;
  meta?: string;
  say?: string | false; // your bubble; defaults to `text`, false = no bubble
  learn?: (api: EngineApi) => void;
  reply?: string | ((s: State) => string);
  scop?: boolean; // render reply as the companion speaking
  go?: (api: EngineApi) => void; // takeover; skips the turn machinery
}
export interface TalkState {
  who: string;
  art: string | null;
  role: TalkRole;
  log: TalkTurn[];
  options: TalkOption[] | ((s: State) => TalkOption[]);
}

export interface ForgeField {
  id: string;
  ph: string;
}
export interface ForgeCfg {
  label: string;
  template?: string;
  hint: string;
  fields: ForgeField[];
  art?: string;
  scop?: string; // a quiet word from the companion (fail-forward hint)
  judge: (values: string[], api: EngineApi) => void;
}

export type View =
  | { kind: 'node' }
  | { kind: 'examine'; title: string; body: string; art?: string; choices: Choice[] }
  | { kind: 'talk'; talk: TalkState }
  | { kind: 'forge'; title: string; body: string; cfg: ForgeCfg }
  | { kind: 'ending' };

export type Modal =
  | { kind: 'hero' }
  | { kind: 'satchel' }
  | { kind: 'tale' }
  | { kind: 'actionOutcome'; prose: string; changes: PendingChange[]; next?: Continuation };

// ---- The single game state object (the old `S`, typed) ---------------------
export interface State {
  fame: number;
  stats: Record<string, Faculty>;
  flags: Record<string, boolean>;
  inv: Item[];
  journal: JournalEntry[];
  started: boolean;
  node: string;
  visited: Record<string, boolean>;
  firstVisit: boolean; // was the current node unvisited when entered (long vs short prose)
  view: View;
  feedback: Feedback;
  nodeWhisper: { who: string; msg: string } | null; // inline "not yet"/"barred" whisper
  activeModal: Modal | null;
  pendingChanges: PendingChange[];
}

// ============================================================================
// The EngineApi — the bridge content handlers receive. They never touch the
// DOM or the store; they call these methods (mutations apply §7 effects under
// the hood; transitions set the view; feedback drives the toast/modal).
// ============================================================================
export interface EngineApi {
  // reads (reflect mutations made earlier in the same handler)
  readonly state: State;
  has(id: string): boolean;
  faculty(id: string): number;
  flagged(flag: string): boolean;
  readonly fame: number;
  cond(c: Condition): boolean;
  // mutations
  apply(effect: Effect): void;
  raiseFaculty(id: string): void;
  setFame(by: number): void;
  give(item: Item): void;
  spend(id: string): void;
  flag(flag: string): void;
  journal(title: string, text: string): void;
  // transitions
  examine(title: string, body: string, choices: Choice[], art?: string): void;
  dialogue(
    who: string,
    opening: string,
    options: TalkState['options'],
    art?: string | null,
    role?: TalkRole,
  ): void;
  forge(title: string, body: string, cfg: ForgeCfg): void;
  gotoNode(id: string): void;
  back(): void;
  ending(): void;
  // feedback
  win(html: string, next?: Continuation): void;
  learn(html: string, next?: Continuation): void;
  scopSays(line: string): void;
}

// ============================================================================
// Content interfaces (structural — shapes, not strings, so they live here).
// A node is recursive-capable; Beowulf is currently flat.
// ============================================================================
export interface SlotDef {
  id: string;
  label: string;
  meta?: string;
  done?: (s: State) => boolean;
  run: (api: EngineApi) => void;
}
export interface ActDef extends SlotDef {
  locked?: boolean | ((s: State) => boolean);
  lockMsg?: string;
}
export interface ExitDef {
  to: string;
  label: string;
  meta?: string;
  locked?: (s: State) => boolean;
  lockMsg?: string;
}
export interface NodeDef {
  region: string;
  title: string;
  art?: string | ((s: State) => string);
  artSrc?: string;
  long: (s: State) => string;
  short: (s: State) => string;
  perceive?: (s: State) => { who: string; text: string } | null;
  people?: (s: State) => SlotDef[];
  acts?: (s: State) => ActDef[];
  look?: (s: State) => SlotDef[];
  go: (s: State) => ExitDef[];
}
export interface RegionDef {
  name: string;
  mx: number;
  my: number;
  type: string;
  links: string[];
}
export interface FacultySeed {
  id: string;
  name: string;
  gloss: string;
  v: number;
}

// The style bible (chrome the engine renders; no engine string is a skin).
export interface StyleBible {
  title: string; // top-bar game title
  heroTag: string; // top-bar hero descriptor
  currencyLabel: string; // "Word-fame"
  mapTitle: string;
  companionName: string; // "Your scop"
  companionMeta: string;
  companionArt: string;
  actionModalTitle: string;
  artStyle: string;
  portraitStyle: string;
  lexicon: Lexicon;
}

// In-world names for the fixed furniture (hero sheet, satchel, tale). The
// engine renders these; none are hard-coded in ui/.
export interface Lexicon {
  heroToolLabel: string;
  heroTitle: string;
  heroNote: string;
  satchelToolLabel: string;
  satchelTitle: string;
  satchelEmpty: string;
  satchelNote: string;
  askToolSub: string;
  taleTitle: string;
  taleButton: string;
  taleButtonSub: string;
}

export interface JournalErrand {
  title: string;
  text: string;
}

export interface IntroDef {
  art: string;
  artSrc?: string;
  body: string; // the invocation prose (without the Begin button)
}

// The whole content pack the engine consumes.
export interface Game {
  startNode: string;
  startFame: number;
  faculties: FacultySeed[];
  nodes: Record<string, NodeDef>;
  regions: Record<string, RegionDef>;
  style: StyleBible;
  intro: IntroDef;
  errand: (s: State) => JournalErrand;
  ask: (api: EngineApi) => void; // opens the companion ("ask the scop")
}
