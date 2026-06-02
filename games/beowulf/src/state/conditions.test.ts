import { describe, it, expect } from 'vitest';
import { evalCondition } from './conditions';
import type { State } from './types';

function base(): State {
  return {
    fame: 4,
    stats: { tongue: { v: 2, name: 'Tongue-craft', gloss: '' } },
    flags: { readOE: true },
    inv: [
      { id: 'old_speech', ico: '📜', name: 'The Old Speech', desc: '', key: true },
      { id: 'hrunting', ico: '🗡️', name: 'Hrunting', desc: '', spent: true },
    ],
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

describe('evalCondition', () => {
  it('flag', () => {
    const s = base();
    expect(evalCondition(s, { flag: 'readOE' })).toBe(true);
    expect(evalCondition(s, { flag: 'missing' })).toBe(false);
  });

  it('item counts only unspent', () => {
    const s = base();
    expect(evalCondition(s, { item: 'old_speech' })).toBe(true);
    expect(evalCondition(s, { item: 'hrunting' })).toBe(false); // spent
  });

  it('faculty min threshold', () => {
    const s = base();
    expect(evalCondition(s, { faculty: 'tongue', min: 2 })).toBe(true);
    expect(evalCondition(s, { faculty: 'tongue', min: 3 })).toBe(false);
    expect(evalCondition(s, { faculty: 'verse', min: 1 })).toBe(false); // absent → 0
  });

  it('currency threshold', () => {
    const s = base();
    expect(evalCondition(s, { currency: 4 })).toBe(true);
    expect(evalCondition(s, { currency: 5 })).toBe(false);
  });

  it('allOf / anyOf / not compose', () => {
    const s = base();
    expect(evalCondition(s, { allOf: [{ flag: 'readOE' }, { faculty: 'tongue', min: 2 }] })).toBe(true);
    expect(evalCondition(s, { allOf: [{ flag: 'readOE' }, { flag: 'missing' }] })).toBe(false);
    expect(evalCondition(s, { anyOf: [{ flag: 'missing' }, { currency: 4 }] })).toBe(true);
    expect(evalCondition(s, { not: { flag: 'missing' } })).toBe(true);
  });
});
