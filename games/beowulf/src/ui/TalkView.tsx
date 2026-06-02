import { useEffect, useRef } from 'react';
import type { View } from '../state/types';
import { useGame } from '../state/store';
import { NpcAvatar, ScopAvatar } from './portraits';

type TalkV = Extract<View, { kind: 'talk' }>;

// Turn-based NPC conversation: a portrait-flanked, accumulating chat log with a
// fixed back button and option row; only the chat scrolls.
export function TalkView({ view }: { view: TalkV }) {
  const { state, game, intents } = useGame();
  const t = view.talk;
  const opts = typeof t.options === 'function' ? t.options(state) : t.options;
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [t.log.length]);

  return (
    <div className="talk">
      <button className="back" onClick={() => intents.back()}>
        ← end the talk
      </button>
      <div className="chatlog" ref={chatRef}>
        {t.log.map((m, i) => {
          if (m.from === 'scop')
            return (
              <div key={i} className="turn scop">
                <ScopAvatar />
                <div className="bubble scop">
                  <span className="nm">{game.style.companionName}</span>
                  <span dangerouslySetInnerHTML={{ __html: m.html }} />
                </div>
              </div>
            );
          if (m.from === 'npc')
            return (
              <div key={i} className="turn npc">
                <NpcAvatar art={t.art} />
                <div className="bubble npc">
                  <span className="nm">{t.who}</span>
                  <span dangerouslySetInnerHTML={{ __html: m.html }} />
                </div>
              </div>
            );
          return (
            <div key={i} className="turn you">
              <div className="bubble you">
                <span className="nm">You</span>
                <span dangerouslySetInnerHTML={{ __html: m.html }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="actions">
        {opts.map((o, i) => (
          <button key={i} className="act people" onClick={() => intents.talkPick(i)}>
            {o.text}
            {o.meta && <span className="meta">{o.meta}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
