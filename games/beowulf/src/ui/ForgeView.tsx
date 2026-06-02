import { useRef } from 'react';
import type { View } from '../state/types';
import { useGame } from '../state/store';
import { Prose } from './Prose';
import { Feedback } from './Feedback';
import { NpcHead } from './portraits';

type ForgeV = Extract<View, { kind: 'forge' }>;

// A construction/interpretation gate: free-text fields judged by content.
export function ForgeView({ view }: { view: ForgeV }) {
  const { intents } = useGame();
  const cfg = view.cfg;
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  const submit = () => intents.forgeSubmit(cfg.fields.map((f) => refs.current[f.id]?.value ?? ''));

  return (
    <div className="body">
      <button className="back" onClick={() => intents.back()}>
        ← step back
      </button>
      {cfg.art ? <NpcHead who={view.title} art={cfg.art} /> : <div className="scene-head">{view.title}</div>}
      <Prose html={view.body} />
      <div className="forge">
        <label>{cfg.label}</label>
        {cfg.template && (
          <p
            style={{ fontStyle: 'italic', color: 'var(--ink-dim)', marginBottom: 10 }}
            dangerouslySetInnerHTML={{ __html: cfg.template }}
          />
        )}
        <div className="forge-row">
          {cfg.fields.map((f, i) => (
            <input
              key={f.id}
              ref={(el) => {
                refs.current[f.id] = el;
              }}
              placeholder={f.ph}
              autoComplete="off"
              onKeyDown={
                i === cfg.fields.length - 1
                  ? (e) => {
                      if (e.key === 'Enter') submit();
                    }
                  : undefined
              }
            />
          ))}
          <button onClick={submit}>Speak</button>
        </div>
        <div className="hint" dangerouslySetInnerHTML={{ __html: cfg.hint }} />
      </div>
      {cfg.scop && (
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="act people" onClick={() => intents.forgeScop()}>
            Turn to your scop
            <span className="meta">a quiet word</span>
          </button>
        </div>
      )}
      <Feedback />
    </div>
  );
}
