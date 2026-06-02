import { describe, it, expect } from 'vitest';
import { beowulf } from '../content';
import { initialState } from './engine';
import { computeMapLayout } from './map';
import type { State } from './types';

function at(node: string, flags: string[] = [], visited: string[] = []): State {
  const s = initialState(beowulf);
  s.started = true;
  s.node = node;
  flags.forEach((f) => (s.flags[f] = true));
  [node, ...visited].forEach((v) => (s.visited[v] = true));
  return s;
}

describe('computeMapLayout (fog of war)', () => {
  it('first scene is never blank — the current node always renders', () => {
    const layout = computeMapLayout(beowulf, at('shore_surf'));
    expect(layout.nodes.find((n) => n.current)?.id).toBe('shore_surf');
    expect(layout.nodes.length).toBeGreaterThan(0);
  });

  it('shore start: the inland road is hidden behind the locked warden gate', () => {
    // From shore (warden unanswered), approach_cliff sits behind a locked edge
    // and must NOT be shown.
    const layout = computeMapLayout(beowulf, at('shore_dune', [], ['shore_surf']));
    const ids = layout.nodes.map((n) => n.id);
    expect(ids).toContain('shore_dune');
    expect(ids).not.toContain('approach_cliff');
    // the barred edge to approach is present and marked locked... only once both
    // endpoints are shown, so here we just assert the gate keeps it hidden.
  });

  it('after the warden gate opens, the inland road becomes visitable', () => {
    const layout = computeMapLayout(beowulf, at('shore_dune', ['readOE'], ['shore_surf']));
    const ids = layout.nodes.map((n) => n.id);
    expect(ids).toContain('approach_cliff');
  });

  it('the fens/mere stay hidden until Grendel is slain', () => {
    const before = computeMapLayout(
      beowulf,
      at('heorot_threshold', [], ['shore_surf', 'shore_dune', 'approach_cliff']),
    ).nodes.map((n) => n.id);
    expect(before).not.toContain('fens_marsh');

    const after = computeMapLayout(
      beowulf,
      at('heorot_threshold', ['readOE', 'grendelSlain'], ['shore_surf', 'shore_dune', 'approach_cliff']),
    ).nodes.map((n) => n.id);
    expect(after).toContain('fens_marsh');
  });

  it('visited→visited edges are drawn solid (both), gated edges drawn locked', () => {
    const layout = computeMapLayout(beowulf, at('shore_wrack', [], ['shore_surf', 'shore_wrack']));
    expect(layout.edges.some((e) => e.both)).toBe(true); // surf↔wrack both visited
    // shore_dune is reachable (open) but unvisited → an edge that is neither both nor locked
    expect(layout.edges.some((e) => !e.both && !e.locked)).toBe(true);
  });
});
