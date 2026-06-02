// ============================================================================
// state/effects.ts — applyEffect: the single mutation point. The reducer's §7
// switch. Mutates the passed draft (a fresh clone made by the store) and
// returns the "what changed" record the action-outcome modal shows (or null
// for silent effects like setFlag). This is the old bump/give/spend/flag/
// setFame/note, lifted out of the DOM and made data-driven.
// ============================================================================
import type { Effect, PendingChange, State } from './types';

const FACULTY_MAX = 5;

export function applyEffect(draft: State, e: Effect): PendingChange | null {
  switch (e.type) {
    case 'raiseFaculty': {
      const f = draft.stats[e.id];
      if (!f) return null;
      const before = f.v;
      f.v = Math.min(FACULTY_MAX, before + 1);
      return f.v !== before ? { kind: 'faculty', name: f.name, to: f.v } : null;
    }
    case 'raiseCurrency': {
      draft.fame += e.by;
      return e.by ? { kind: 'fame', by: e.by, to: draft.fame } : null;
    }
    case 'giveItem': {
      if (!draft.inv.find((i) => i.id === e.item.id)) {
        draft.inv.push({ ...e.item });
        return { kind: 'item', ico: e.item.ico, name: e.item.name, key: !!e.item.key };
      }
      return null;
    }
    case 'spendItem': {
      const it = draft.inv.find((i) => i.id === e.id);
      if (it && !it.spent) {
        it.spent = true;
        return { kind: 'spent', ico: it.ico, name: it.name };
      }
      return null;
    }
    case 'setFlag': {
      draft.flags[e.flag] = true;
      return null; // flags are silent (no journal/award line)
    }
    case 'journal': {
      const ex = draft.journal.find((j) => j.title === e.title);
      if (ex) ex.text = e.text;
      else draft.journal.push({ title: e.title, text: e.text });
      return { kind: 'journal', title: e.title };
    }
    case 'gotoNode':
      // Navigation is owned by the store's enterNode() (it must also recompute
      // firstVisit / visited); routed through api.gotoNode, not applyEffect.
      return null;
  }
}
