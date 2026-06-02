import { useGame } from '../state/store';
import { ScopAvatar } from './portraits';

// The in-scene feedback line (the old #fb): a win/learn toast with an optional
// continue button, or the companion (scop) speaking inline (fail-forward hint).
export function Feedback() {
  const { state, game, intents } = useGame();
  const fb = state.feedback;
  if (!fb) return null;

  if (fb.kind === 'scop') {
    return (
      <div className="turn scop" style={{ marginTop: 14 }}>
        <ScopAvatar />
        <div className="bubble scop">
          <span className="nm">{game.style.companionName}</span>
          <span dangerouslySetInnerHTML={{ __html: fb.html }} />
        </div>
      </div>
    );
  }

  return (
    <div className={'toast ' + fb.kind}>
      <span dangerouslySetInnerHTML={{ __html: fb.html }} />
      {fb.next && (
        <div className="cont">
          <button onClick={() => intents.continue_()}>{fb.next.label}</button>
        </div>
      )}
    </div>
  );
}
