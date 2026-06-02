import { useGame } from '../state/store';
import { discoveredRegions } from '../state/engine';

export function Journal() {
  const { state, game } = useGame();
  const errand = game.errand(state);
  const regs = discoveredRegions(game, state)
    .map((r) => game.regions[r].name)
    .join(' · ');

  return (
    <div className="side-card side-journal">
      <div className="sc-head">Journal</div>
      <div className="sc-body">
        <div className="jrow">
          <div className="meta2">Your road</div>
          <h4>{errand.title}</h4>
          <div className="d">{errand.text}</div>
        </div>
        <div className="jrow">
          <div className="meta2">Where you have been</div>
          <h4 style={{ fontSize: '.62rem', lineHeight: 1.5 }}>{regs}</h4>
        </div>
        {state.journal.length > 0 && (
          <div className="jrow">
            <div className="meta2">What you have come to understand</div>
            {state.journal.map((j, i) => (
              <div key={i}>
                <h4 style={{ marginTop: 8 }}>{j.title}</h4>
                <div className="d">{j.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
