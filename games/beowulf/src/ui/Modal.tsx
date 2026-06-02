import type { ReactNode } from 'react';
import type { Modal as ModalState, PendingChange } from '../state/types';
import { useGame } from '../state/store';

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="modal-bg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="x" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ChangeRow({ c }: { c: PendingChange }) {
  const row = (ico: string, name: string, val: string, extra?: ReactNode) => (
    <div className="change">
      <div className="ci">{ico}</div>
      <div className="cmain">
        <div className="cname">{name}</div>
        <div className="cval">{val}</div>
        {extra}
      </div>
    </div>
  );
  switch (c.kind) {
    case 'faculty':
      return row(
        '✦',
        c.name,
        `deepened — now ${c.to} of 5`,
        <div className="cbar">
          <i style={{ width: `${(c.to / 5) * 100}%` }} />
        </div>,
      );
    case 'item':
      return row(c.ico || '▣', c.name, (c.key ? 'a key — ' : '') + 'kept in your satchel');
    case 'spent':
      return row(c.ico || '✗', c.name, 'spent — gone from your satchel');
    case 'fame':
      return row('✶', 'Word-fame', `${c.by >= 0 ? '+' : ''}${c.by} — now ${c.to}`);
    case 'journal':
      return row('✎', 'Your journal', `“${c.title}” set down`);
  }
}

// A reward was granted → confirm it front-and-centre. As a sibling component it
// cannot rebuild the saga (Invariant 8).
function ActionOutcomeModal({ modal }: { modal: Extract<ModalState, { kind: 'actionOutcome' }> }) {
  const { game, intents } = useGame();
  return (
    <ModalShell title={game.style.actionModalTitle} onClose={() => intents.closeModal()}>
      {modal.prose && <div className="action-outcome" dangerouslySetInnerHTML={{ __html: modal.prose }} />}
      {modal.changes.length > 0 && (
        <div className="changes">
          <div className="changes-lbl">What has changed</div>
          {modal.changes.map((c, i) => (
            <ChangeRow key={i} c={c} />
          ))}
        </div>
      )}
      <div className="action-cont">
        <button className="act-continue" onClick={() => intents.continue_()}>
          {modal.next?.label ?? 'Continue'}
        </button>
      </div>
    </ModalShell>
  );
}

function HeroModal() {
  const { state, game, intents } = useGame();
  return (
    <ModalShell title={game.style.lexicon.heroTitle} onClose={() => intents.closeModal()}>
      <div className="stats">
        {Object.entries(state.stats).map(([k, s]) => (
          <div key={k} className="stat">
            <div className="lab">
              <span className="name">{s.name}</span>
              <span className="val">{s.v}/5</span>
            </div>
            <div className="bar">
              <i style={{ width: `${(s.v / 5) * 100}%` }} />
            </div>
            <div className="gloss">{s.gloss}</div>
          </div>
        ))}
      </div>
      <div className="note">{game.style.lexicon.heroNote}</div>
    </ModalShell>
  );
}

function SatchelModal() {
  const { state, game, intents } = useGame();
  const lex = game.style.lexicon;
  return (
    <ModalShell title={lex.satchelTitle} onClose={() => intents.closeModal()}>
      {state.inv.length === 0 ? (
        <div className="empty">{lex.satchelEmpty}</div>
      ) : (
        <div className="grid">
          {state.inv.map((i) => (
            <div key={i.id} className={'item ' + (i.key ? 'key ' : '') + (i.spent ? 'spent' : '')}>
              <div className="ico">{i.ico}</div>
              <h5>
                {i.name}
                {i.spent ? ' (spent)' : ''}
              </h5>
              <p>{i.desc}</p>
            </div>
          ))}
        </div>
      )}
      <div className="note">{lex.satchelNote}</div>
    </ModalShell>
  );
}

function TaleModal() {
  const { game, intents } = useGame();
  return (
    <ModalShell title={game.style.lexicon.taleTitle} onClose={() => intents.closeModal()}>
      <div className="intro" dangerouslySetInnerHTML={{ __html: game.intro.body }} />
    </ModalShell>
  );
}

export function Modal() {
  const { state } = useGame();
  const m = state.activeModal;
  if (!m) return null;
  switch (m.kind) {
    case 'actionOutcome':
      return <ActionOutcomeModal modal={m} />;
    case 'hero':
      return <HeroModal />;
    case 'satchel':
      return <SatchelModal />;
    case 'tale':
      return <TaleModal />;
  }
}
