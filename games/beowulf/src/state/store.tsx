// ============================================================================
// state/store.tsx — React Context + useReducer wiring. Exposes the state, the
// Game (for style/selectors), and the intent dispatchers the presenters call.
// The reducer is closed over the Game so state/ imports no subject content.
// ============================================================================
import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { initialState, makeReducer, type Action } from './engine';
import type { Game, Modal, State } from './types';

export interface Intents {
  start(): void;
  reset(): void;
  openModal(modal: Modal): void;
  closeModal(): void;
  activateSlot(slotId: string): void;
  useExit(exitId: string): void;
  back(): void;
  choose(index: number): void;
  talkPick(index: number): void;
  forgeSubmit(values: string[]): void;
  forgeScop(): void;
  continue_(): void;
  askCompanion(): void;
}

interface GameContextValue {
  state: State;
  game: Game;
  intents: Intents;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ game, children }: { game: Game; children: ReactNode }) {
  const reducer = useMemo(() => makeReducer(game), [game]);
  const [state, dispatch] = useReducer(reducer, game, initialState);

  const intents = useMemo<Intents>(() => {
    const d = (a: Action) => dispatch(a);
    return {
      start: () => d({ type: 'start' }),
      reset: () => d({ type: 'reset' }),
      openModal: (modal) => d({ type: 'openModal', modal }),
      closeModal: () => d({ type: 'closeModal' }),
      activateSlot: (slotId) => d({ type: 'activateSlot', slotId }),
      useExit: (exitId) => d({ type: 'useExit', exitId }),
      back: () => d({ type: 'back' }),
      choose: (index) => d({ type: 'choose', index }),
      talkPick: (index) => d({ type: 'talkPick', index }),
      forgeSubmit: (values) => d({ type: 'forgeSubmit', values }),
      forgeScop: () => d({ type: 'forgeScop' }),
      continue_: () => d({ type: 'continue' }),
      askCompanion: () => d({ type: 'askCompanion' }),
    };
  }, []);

  const value = useMemo<GameContextValue>(() => ({ state, game, intents }), [state, game, intents]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const v = useContext(GameContext);
  if (!v) throw new Error('useGame must be used within GameProvider');
  return v;
}
