import { describe, it, expect } from 'vitest';
import { applyEffect } from './effects';
import type { State } from './types';

function base(): State {
  return {
    fame: 3,
    stats: { tongue: { v: 1, name: 'Tongue-craft', gloss: '' }, insight: { v: 4, name: 'Insight', gloss: '' } },
    flags: {},
    inv: [],
    journal: [],
    started: true,
    node: 'n',
    visited: {},
    firstVisit: false,
    view: { kind: 'node' },
    feedback: null,
    nodeWhisper: null,
    activeModal: null,
    pendingChanges: [],
  };
}

describe('applyEffect', () => {
  it('raiseFaculty increments and reports the change', () => {
    const s = base();
    const ch = applyEffect(s, { type: 'raiseFaculty', id: 'tongue' });
    expect(s.stats.tongue.v).toBe(2);
    expect(ch).toEqual({ kind: 'faculty', name: 'Tongue-craft', to: 2 });
  });

  it('raiseFaculty caps at 5 and reports no change at the cap', () => {
    const s = base();
    s.stats.insight.v = 5;
    const ch = applyEffect(s, { type: 'raiseFaculty', id: 'insight' });
    expect(s.stats.insight.v).toBe(5);
    expect(ch).toBeNull();
  });

  it('raiseCurrency adds fame', () => {
    const s = base();
    const ch = applyEffect(s, { type: 'raiseCurrency', by: 2 });
    expect(s.fame).toBe(5);
    expect(ch).toEqual({ kind: 'fame', by: 2, to: 5 });
  });

  it('giveItem dedups by id', () => {
    const s = base();
    const item = { id: 'k_whale', ico: '🌊', name: 'whale-road', desc: '', key: false };
    expect(applyEffect(s, { type: 'giveItem', item })).toEqual({
      kind: 'item',
      ico: '🌊',
      name: 'whale-road',
      key: false,
    });
    expect(applyEffect(s, { type: 'giveItem', item })).toBeNull();
    expect(s.inv).toHaveLength(1);
  });

  it('spendItem marks an owned item spent once', () => {
    const s = base();
    s.inv.push({ id: 'hrunting', ico: '🗡️', name: 'Hrunting', desc: '' });
    expect(applyEffect(s, { type: 'spendItem', id: 'hrunting' })).toEqual({
      kind: 'spent',
      ico: '🗡️',
      name: 'Hrunting',
    });
    expect(s.inv[0].spent).toBe(true);
    expect(applyEffect(s, { type: 'spendItem', id: 'hrunting' })).toBeNull();
  });

  it('setFlag is silent', () => {
    const s = base();
    expect(applyEffect(s, { type: 'setFlag', flag: 'readOE' })).toBeNull();
    expect(s.flags.readOE).toBe(true);
  });

  it('journal adds new and updates existing by title', () => {
    const s = base();
    expect(applyEffect(s, { type: 'journal', title: 'A', text: 'one' })).toEqual({
      kind: 'journal',
      title: 'A',
    });
    applyEffect(s, { type: 'journal', title: 'A', text: 'two' });
    expect(s.journal).toHaveLength(1);
    expect(s.journal[0].text).toBe('two');
  });
});
