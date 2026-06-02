// ============================================================================
// state/conditions.ts — evalCondition: the small, sandbox-safe predicate
// grammar (allOf/anyOf/not over flag/item/faculty{min}/currency). Content may
// express simple gates as data and the engine evaluates them safely; richer
// gate logic (regex judges, conditional dialogue) stays as code by design.
// ============================================================================
import type { Condition, State } from './types';

export function evalCondition(s: State, c: Condition): boolean {
  if ('allOf' in c) return c.allOf.every((sub) => evalCondition(s, sub));
  if ('anyOf' in c) return c.anyOf.some((sub) => evalCondition(s, sub));
  if ('not' in c) return !evalCondition(s, c.not);
  if ('flag' in c) return !!s.flags[c.flag];
  if ('item' in c) return s.inv.some((i) => i.id === c.item && !i.spent);
  if ('faculty' in c) return (s.stats[c.faculty]?.v ?? 0) >= c.min;
  if ('currency' in c) return s.fame >= c.currency;
  return false;
}
