import type { ReactNode } from 'react';
import { useGame } from '../state/store';
import { deriveNodeView } from '../state/engine';
import { ArtBox } from './ArtBox';
import { Prose } from './Prose';

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="group">
      <div className="group-lbl">{label}</div>
      <div className="actions">{children}</div>
    </div>
  );
}

// The text implementation of the ScenePresenter (§4a): renders the derived node
// view and emits intents (activateSlot / useExit). No content logic lives here.
export function NodeView() {
  const { state, game, intents } = useGame();
  const vm = deriveNodeView(game, state);

  return (
    <div className="body">
      <ArtBox art={vm.art} artSrc={vm.artSrc} />
      <Prose html={vm.prose} />
      {vm.perceive && (
        <div className="perceive">
          <span className="who">{vm.perceive.who}</span>
          {vm.perceive.text}
        </div>
      )}

      {vm.people.length > 0 && (
        <Group label="People">
          {vm.people.map((s) => (
            <button key={s.id} className="act people" onClick={() => intents.activateSlot(s.id)}>
              {s.label}
              {s.meta && <span className="meta">{s.meta}</span>}
            </button>
          ))}
        </Group>
      )}

      {vm.acts.length > 0 && (
        <Group label="Deeds">
          {vm.acts.map((s) => {
            const cls = 'act look ' + (s.done ? 'done ' : '') + (s.locked ? 'locked' : '');
            const meta = s.done ? 'done' : s.meta;
            return (
              <button
                key={s.id}
                className={cls.trim()}
                onClick={s.done ? undefined : () => intents.activateSlot(s.id)}
              >
                {s.label}
                {meta && <span className="meta">{meta}</span>}
              </button>
            );
          })}
        </Group>
      )}

      {vm.look.length > 0 && (
        <Group label="Look closer">
          {vm.look.map((s) => (
            <button
              key={s.id}
              className={'act look ' + (s.done ? 'done' : '')}
              onClick={s.done ? undefined : () => intents.activateSlot(s.id)}
            >
              {s.label}
              {s.done && <span className="meta">seen</span>}
            </button>
          ))}
        </Group>
      )}

      <Group label="Go">
        {vm.exits.map((e) => (
          <button
            key={e.id}
            className={'act go ' + (e.locked ? 'locked ' : '') + (e.seen ? '' : 'new')}
            onClick={() => intents.useExit(e.id)}
          >
            {e.label}
            <span className="meta">{e.meta}</span>
          </button>
        ))}
      </Group>

      {state.nodeWhisper && (
        <div className="whisper">
          <span className="who">{state.nodeWhisper.who}</span>
          {state.nodeWhisper.msg}
        </div>
      )}
    </div>
  );
}
