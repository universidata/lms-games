import type { JournalErrand, State } from '../state/types';

// The "Your road" errand row — the only flag-dependent part of the journal.
// (Regions-discovered and "what you have come to understand" are engine-derived
// from visited/journal state by the Journal component.)
export const errand = (s: State): JournalErrand =>
  s.flags.motherSlain
    ? {
        title: 'The feud is ended',
        text: 'Grendel and his mother are dead; Heorot is free, and your name is made.',
      }
    : s.flags.grendelSlain
      ? {
          title: 'A second terror in the fens',
          text: 'Grendel is slain, but his mother stirs in the mere to the north.',
        }
      : {
          title: 'To Heorot, to face Grendel',
          text: "Reach Hrothgar's hall and rid it of the monster that empties it each night.",
        };
