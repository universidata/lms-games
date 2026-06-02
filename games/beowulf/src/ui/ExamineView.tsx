import type { View } from '../state/types';
import { useGame } from '../state/store';
import { Prose } from './Prose';
import { Feedback } from './Feedback';
import { NpcHead } from './portraits';

type ExamineV = Extract<View, { kind: 'examine' }>;

export function ExamineView({ view }: { view: ExamineV }) {
  const { intents } = useGame();
  return (
    <div className="body">
      <button className="back" onClick={() => intents.back()}>
        ← step back
      </button>
      {view.art && <NpcHead who={view.title} art={view.art} />}
      <Prose html={view.body} />
      <div className="actions" style={{ marginTop: 14 }}>
        {view.choices.map((c, i) => (
          <button key={i} className="act look" onClick={() => intents.choose(i)}>
            {c.text}
            {c.meta && <span className="meta">{c.meta}</span>}
          </button>
        ))}
      </div>
      <Feedback />
    </div>
  );
}
