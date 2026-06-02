import { useGame } from '../state/store';

export function TopBar() {
  const { state, game } = useGame();
  return (
    <div className="topbar">
      <div className="title">{game.style.title}</div>
      <div className="hero-tag">
        {game.style.heroTag}
        <br />
        {game.style.currencyLabel} <b>{state.fame}</b>
      </div>
    </div>
  );
}
