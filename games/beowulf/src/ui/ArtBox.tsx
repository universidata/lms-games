import { useGame } from '../state/store';

// Engine furniture: the scene-image seam. The per-scene prompt is content; the
// box + shared art-style suffix are skin. A future visual frontend renders the
// same prompt as a real image with no content change.
export function ArtBox({ art, artSrc }: { art: string | null; artSrc?: string | null }) {
  const { game } = useGame();
  const full = art ? art + ' — ' + game.style.artStyle : '';
  if (artSrc) {
    return (
      <div className="artbox has-img">
        <img src={artSrc} alt={full} />
      </div>
    );
  }
  if (!art) return null;
  return (
    <div className="artbox">
      <div className="tag">🖼 Scene image · placeholder</div>
      <div className="pr">{full}</div>
    </div>
  );
}
