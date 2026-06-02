import { describe, it, expect } from 'vitest';
import { beowulf } from './content';
import { initialState, makeReducer, type Action } from './state/engine';

// Headless driver: runs the real reducer (the same path the UI dispatches
// through) so we can assert parity behaviour without a browser.
function driver() {
  const reducer = makeReducer(beowulf);
  let s = initialState(beowulf);
  return {
    do(a: Action) {
      s = reducer(s, a);
      return s;
    },
    get state() {
      return s;
    },
  };
}

describe('scene loop: shore_surf → tide-line → rune-stick gather', () => {
  it('gathers whale-road, pops the action modal, and marks the look done', () => {
    const g = driver();
    g.do({ type: 'start' });
    expect(g.state.started).toBe(true);
    expect(g.state.node).toBe('shore_surf');
    expect(g.state.view.kind).toBe('node');
    expect(g.state.firstVisit).toBe(true);

    // Go: "Pick along the tide-line" (first exit).
    g.do({ type: 'useExit', exitId: 'e#0' });
    expect(g.state.node).toBe('shore_wrack');

    // Look closer: the rune-carved stick (first look slot) → examine view.
    g.do({ type: 'activateSlot', slotId: 'l#0' });
    expect(g.state.view.kind).toBe('examine');

    // Choose: "Take the word into your keeping".
    g.do({ type: 'choose', index: 0 });
    expect(g.state.stats.tongue.v).toBe(2);
    expect(g.state.inv.some((i) => i.id === 'k_whale')).toBe(true);
    expect(g.state.journal.some((j) => j.title === "The poets' way of naming")).toBe(true);
    expect(g.state.fame).toBe(3); // no fame change on this gather
    expect(g.state.feedback?.kind).toBe('win');
    expect(g.state.activeModal?.kind).toBe('actionOutcome');
    if (g.state.activeModal?.kind === 'actionOutcome') {
      const kinds = g.state.activeModal.changes.map((c) => c.kind).sort();
      expect(kinds).toEqual(['faculty', 'item', 'journal']);
    }

    // Continue: back to the node, modal cleared, the look now shows done.
    g.do({ type: 'continue' });
    expect(g.state.activeModal).toBeNull();
    expect(g.state.view.kind).toBe('node');
    const look = beowulf.nodes['shore_wrack'].look!(g.state);
    expect(look[0].done!(g.state)).toBe(true);

    // Re-entering shows short prose (firstVisit false).
    g.do({ type: 'useExit', exitId: 'e#0' }); // back to surf-line
    g.do({ type: 'useExit', exitId: 'e#0' }); // tide-line again
    expect(g.state.node).toBe('shore_wrack');
    expect(g.state.firstVisit).toBe(false);
  });
});
