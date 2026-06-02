import { useGame } from '../state/store';

// Portrait/avatar furniture shared by examine heads, chat turns, and the scop
// feedback line. The art *prompt* is content; the placeholder box + portrait
// style suffix are skin.
function title(art: string, portraitStyle: string) {
  return art + ' — ' + portraitStyle;
}

export function NpcHead({ who, art }: { who: string; art: string }) {
  const { game } = useGame();
  return (
    <div className="talk-head">
      <div className="npc-portrait" title={title(art, game.style.portraitStyle)}>
        <div className="tag">Portrait</div>
        <div className="pr">{art}</div>
      </div>
      <div className="who">{who}</div>
    </div>
  );
}

export function NpcAvatar({ art }: { art: string | null }) {
  const { game } = useGame();
  if (!art) return null;
  return (
    <div className="avatar" title={title(art, game.style.portraitStyle)}>
      🖼
    </div>
  );
}

export function ScopAvatar() {
  const { game } = useGame();
  return (
    <div className="avatar scop" title={title(game.style.companionArt, game.style.portraitStyle)}>
      🖼
    </div>
  );
}
