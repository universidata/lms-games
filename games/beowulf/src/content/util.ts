import type { Continuation, State } from '../state/types';

// Content-local read helpers (the old has()/T()/L()/I()/V()), now taking state.
export const has = (s: State, id: string) => s.inv.some((i) => i.id === id && !i.spent);
export const T = (s: State) => s.stats.tongue.v;
export const L = (s: State) => s.stats.lore.v;
export const I = (s: State) => s.stats.insight.v;
export const V = (s: State) => s.stats.verse.v;

// The old cont() — a "Continue" button that steps back to the node.
export const cont = (): Continuation => ({ label: 'Continue', go: (api) => api.back() });
