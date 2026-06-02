import type { FacultySeed } from '../state/types';

// The unit's learning objectives, renamed in-world. (Teacher-side objectiveRef
// mapping is Phase 3; not shown to the player.)
export const startFame = 3;

export const faculties: FacultySeed[] = [
  {
    id: 'tongue',
    name: 'Tongue-craft',
    v: 1,
    gloss:
      "Your ear for the old speech and the poets' hidden names for things. The keener it grows, the more of the world's carved and spoken words give up their meaning to you.",
  },
  {
    id: 'verse',
    name: 'Verse-sense',
    v: 1,
    gloss:
      'Your feel for the music of a line — its beat, and the chime of matched sounds. Strong verse-sense lets you forge words that bind, and carry weight before a hall.',
  },
  {
    id: 'lore',
    name: 'Lore',
    v: 1,
    gloss:
      'What you know of how the hall-world works: its oaths, its honour, the bond of lord and warrior. High lore lets you read a room, and move rightly within it.',
  },
  {
    id: 'insight',
    name: 'Insight',
    v: 0,
    gloss:
      "Your sight for what lies beneath a thing — a man's true motive, the meaning under an omen. With it you grasp what others merely witness.",
  },
];
