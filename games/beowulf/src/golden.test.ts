import { describe, it, expect } from 'vitest';
import { beowulf } from './content';
import { initialState, makeReducer, type Action } from './state/engine';
import type { State } from './state/types';

function driver() {
  const reducer = makeReducer(beowulf);
  let s = initialState(beowulf);
  const api = {
    do(a: Action) {
      s = reducer(s, a);
      return s;
    },
    get state() {
      return s;
    },
    // navigate by target node id (robust to conditional exit reordering)
    goTo(target: string) {
      const exits = beowulf.nodes[s.node].go(s);
      const i = exits.findIndex((e) => e.to === target);
      if (i < 0) throw new Error(`no exit ${s.node} → ${target}`);
      s = reducer(s, { type: 'useExit', exitId: `e#${i}` });
      return s;
    },
  };
  return api;
}

describe('golden path: start → ending', () => {
  it('completes Act I with the expected terminal state', () => {
    const g = driver();
    g.do({ type: 'start' });

    // Shore → warden gate (the inland road is locked until answered)
    g.goTo('shore_dune');
    expect(beowulf.nodes['shore_dune'].go(g.state).find((e) => e.to === 'approach_cliff')!.locked!(g.state)).toBe(
      true,
    );
    g.do({ type: 'activateSlot', slotId: 'p#0' }); // the Coast-Warden → dialogue
    expect(g.state.view.kind).toBe('talk');
    g.do({ type: 'talkPick', index: 2 }); // "Answer his challenge" → gateWarden examine
    expect(g.state.view.kind).toBe('examine');
    g.do({ type: 'choose', index: 0 }); // answer in the old tongue
    expect(g.state.flags.readOE).toBe(true);
    g.do({ type: 'continue' });
    expect(g.state.node).toBe('shore_dune');
    expect(beowulf.nodes['shore_dune'].go(g.state).find((e) => e.to === 'approach_cliff')!.locked!(g.state)).toBe(
      false,
    );

    // Inland to Heorot
    g.goTo('approach_cliff');
    g.goTo('heorot_threshold');

    // Hrothgar kennings (award shown in the bubble, no action modal)
    g.goTo('heorot_throne');
    g.do({ type: 'activateSlot', slotId: 'p#0' });
    g.do({ type: 'talkPick', index: 0 }); // speak in kennings
    expect(g.state.flags.kenningOK).toBe(true);
    expect(g.state.activeModal).toBeNull(); // chat gather → no modal
    g.do({ type: 'back' });
    g.goTo('heorot_threshold');

    // Unferth flyting (forge, free-text reframe)
    g.goTo('heorot_benches');
    g.do({ type: 'activateSlot', slotId: 'p#0' });
    expect(g.state.view.kind).toBe('forge');
    g.do({ type: 'forgeSubmit', values: ['I fought sea-monsters through the cold night and won'] });
    expect(g.state.flags.flyteOK).toBe(true);
    expect(g.state.inv.some((i) => i.id === 'hrunting')).toBe(true);
    g.do({ type: 'continue' });
    g.goTo('heorot_threshold');

    // Wealhtheow cup (examine ritual)
    g.goTo('heorot_table');
    g.do({ type: 'activateSlot', slotId: 'p#0' });
    g.do({ type: 'choose', index: 0 });
    expect(g.state.flags.cupOK).toBe(true);
    g.do({ type: 'continue' });
    g.goTo('heorot_threshold');

    // Boast (alliteration construction) — locked until flyteOK
    g.goTo('heorot_fire');
    g.do({ type: 'activateSlot', slotId: 'a#0' }); // swear the boast → forge
    expect(g.state.view.kind).toBe('forge');
    g.do({ type: 'forgeSubmit', values: ['grapple', 'Grendel'] });
    expect(g.state.flags.boastOK).toBe(true);
    g.do({ type: 'continue' });
    g.goTo('heorot_threshold');

    // Night-watch → Grendel (bare hands)
    g.goTo('heorot_night');
    g.do({ type: 'activateSlot', slotId: 'a#0' }); // Meet Grendel → examine
    g.do({ type: 'choose', index: 0 }); // cast the sword aside
    expect(g.state.flags.grendelSlain).toBe(true);
    expect(g.state.inv.some((i) => i.id === 'arm')).toBe(true);
    g.do({ type: 'continue' }); // "Dawn breaks over Heorot" → heorot_threshold
    expect(g.state.node).toBe('heorot_threshold');

    // North through the fens to the mere capstone
    g.goTo('fens_marsh');
    g.goTo('mere_edge');
    g.do({ type: 'activateSlot', slotId: 'a#0' }); // dive → gateMother examine
    g.do({ type: 'choose', index: 0 }); // seize the giant sword
    expect(g.state.flags.motherSlain).toBe(true);
    expect(g.state.inv.find((i) => i.id === 'hrunting')!.spent).toBe(true); // Hrunting spent
    expect(g.state.inv.some((i) => i.id === 'hilt')).toBe(true);
    expect(g.state.inv.some((i) => i.id === 'head')).toBe(true);
    g.do({ type: 'continue' }); // "Rise from the mere" → ending
    expect(g.state.view.kind).toBe('ending');

    // word-fame: 3 start + warden/hrothgar/unferth/wealhtheow/boast (+1 each)
    // + grendel (+2) + mother (+2) = 12
    expect(g.state.fame).toBe(12);
  });
});

describe('fail-forward branches (Invariant 4: no lose state, teach + retry)', () => {
  function reach(node: string, setup: (s: State) => void = () => {}): ReturnType<typeof driver> {
    const g = driver();
    g.do({ type: 'start' });
    setup(g.state);
    g.state.node = node;
    return g;
  }

  it('warden: raising the blade teaches and does not open the road', () => {
    const g = driver();
    g.do({ type: 'start' });
    g.goTo('shore_dune');
    g.do({ type: 'activateSlot', slotId: 'p#0' });
    g.do({ type: 'talkPick', index: 2 }); // to the challenge
    g.do({ type: 'choose', index: 1 }); // raise the blade
    expect(g.state.feedback?.kind).toBe('learn');
    expect(g.state.flags.readOE).toBeUndefined();
    expect(g.state.activeModal).toBeNull();
  });

  it('unferth: a flat answer is unmoved and grants nothing', () => {
    const g = reach('heorot_benches');
    g.do({ type: 'activateSlot', slotId: 'p#0' });
    g.do({ type: 'forgeSubmit', values: ['no'] }); // too short, no reframe
    expect(g.state.feedback?.kind).toBe('learn');
    expect(g.state.flags.flyteOK).toBeUndefined();
    expect(g.state.inv.some((i) => i.id === 'hrunting')).toBe(false);
  });

  it('boast: non-alliterating line will not bind', () => {
    const g = reach('heorot_fire', (s) => (s.flags.flyteOK = true));
    g.do({ type: 'activateSlot', slotId: 'a#0' });
    g.do({ type: 'forgeSubmit', values: ['catch', 'Grendel'] }); // c ≠ g
    expect(g.state.feedback?.kind).toBe('learn');
    expect(g.state.flags.boastOK).toBeUndefined();
  });

  it('grendel: seizing the sword teaches the code and does not win', () => {
    const g = reach('heorot_night', (s) => {
      s.flags.flyteOK = true;
      s.flags.boastOK = true;
    });
    g.do({ type: 'activateSlot', slotId: 'a#0' });
    g.do({ type: 'choose', index: 1 }); // seize the sword
    expect(g.state.feedback?.kind).toBe('learn');
    expect(g.state.flags.grendelSlain).toBeUndefined();
  });

  it('the boast deed is barred until Unferth is bested', () => {
    const g = reach('heorot_fire'); // flyteOK not set
    const act = beowulf.nodes['heorot_fire'].acts!(g.state)[0];
    const locked = typeof act.locked === 'function' ? act.locked(g.state) : !!act.locked;
    expect(locked).toBe(true);
    g.do({ type: 'activateSlot', slotId: 'a#0' }); // clicking a barred deed → whisper, no forge
    expect(g.state.view.kind).toBe('node');
    expect(g.state.nodeWhisper).not.toBeNull();
  });
});
