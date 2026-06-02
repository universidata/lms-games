import { useGame } from '../state/store';
import { Map } from './Map';
import { Journal } from './Journal';

export function Sidebar() {
  const { state, game, intents } = useGame();
  const lex = game.style.lexicon;
  const satCount = state.inv.filter((i) => !i.spent).length;

  return (
    <>
      <button className="side-tale" onClick={() => intents.openModal({ kind: 'tale' })}>
        <span className="ti">❦</span>
        <span className="tt">
          {lex.taleButton}
          <small>{lex.taleButtonSub}</small>
        </span>
      </button>

      <Map />
      <Journal />

      <div className="side-tools">
        <button className="tool" onClick={() => intents.openModal({ kind: 'hero' })}>
          <span className="ti">✦</span>
          <span className="tl">{lex.heroToolLabel}</span>
        </button>
        <button className="tool" onClick={() => intents.openModal({ kind: 'satchel' })}>
          <span className="ti">▣</span>
          <span className="tl">
            {lex.satchelToolLabel}
            <span className="tc">{satCount ? satCount + ' carried' : 'empty'}</span>
          </span>
        </button>
        <button className="tool" onClick={() => intents.askCompanion()}>
          <span className="ti">❦</span>
          <span className="tl">
            {game.style.companionName}
            <span className="tc">{lex.askToolSub}</span>
          </span>
        </button>
      </div>
    </>
  );
}
