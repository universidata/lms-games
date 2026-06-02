import { describe, it, expect } from 'vitest';
import { beowulf } from './index';
import { initialState } from '../state/engine';
import type { State } from '../state/types';

// Drive node exit-lists under both a fresh state and an all-flags-set state so
// conditional exits (e.g. the Heorot night-watch / high door north) are covered.
function states(): State[] {
  const fresh = initialState(beowulf);
  const all = initialState(beowulf);
  ['readOE', 'kenningOK', 'flyteOK', 'cupOK', 'boastOK', 'grendelSlain', 'motherSlain'].forEach(
    (f) => (all.flags[f] = true),
  );
  return [fresh, all];
}

describe('content ref-resolution', () => {
  it('start node exists', () => {
    expect(beowulf.nodes[beowulf.startNode]).toBeDefined();
  });

  it('every exit target resolves to a node', () => {
    const bad: string[] = [];
    for (const [id, node] of Object.entries(beowulf.nodes)) {
      for (const s of states()) {
        for (const exit of node.go(s)) {
          if (!beowulf.nodes[exit.to]) bad.push(`${id} → ${exit.to}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('every node region exists in REGIONS', () => {
    const bad: string[] = [];
    for (const [id, node] of Object.entries(beowulf.nodes)) {
      if (!beowulf.regions[node.region]) bad.push(`${id} (region ${node.region})`);
    }
    expect(bad).toEqual([]);
  });

  it('every faculty raised by a slot exists (start node sanity)', () => {
    // smoke: faculties declared cover the four Beowulf ids the handlers raise
    const ids = beowulf.faculties.map((f) => f.id).sort();
    expect(ids).toEqual(['insight', 'lore', 'tongue', 'verse']);
  });
});
