import type { RegionDef } from '../state/types';

// Macro regions. `type` drives the map node colour (CSS .t-<type>); name shows
// in the map header and the journal's "where you have been". (mx/my/links are
// carried from the original for fidelity; the current flat-graph map derives
// its own layout from the node exits.)
export const REGIONS: Record<string, RegionDef> = {
  shore: { name: 'The Shore', mx: 50, my: 88, type: 'shore', links: ['approach'] },
  approach: { name: 'The Approach', mx: 50, my: 70, type: 'path', links: ['shore', 'watchtower', 'wood', 'heorot'] },
  watchtower: { name: 'The Watchtower', mx: 21, my: 62, type: 'wild', links: ['approach'] },
  wood: { name: 'The Wood', mx: 79, my: 62, type: 'wild', links: ['approach'] },
  heorot: { name: 'Heorot', mx: 50, my: 48, type: 'hall', links: ['approach', 'fens'] },
  fens: { name: 'The Fens', mx: 50, my: 28, type: 'water', links: ['heorot', 'mere'] },
  mere: { name: 'The Haunted Mere', mx: 50, my: 10, type: 'water', links: ['fens'] },
};
