import type { Game } from '../state/types';
import { faculties, startFame } from './faculties';
import { NODES } from './nodes';
import { REGIONS } from './regions';
import { style } from './style';
import { intro } from './intro';
import { errand } from './journal';
import { askScop } from './npcs';

// The Beowulf (Act I) content pack the engine consumes. A new subject = a new
// pack like this one; never new engine code.
export const beowulf: Game = {
  startNode: 'shore_surf',
  startFame,
  faculties,
  nodes: NODES,
  regions: REGIONS,
  style,
  intro,
  errand,
  ask: askScop,
};
