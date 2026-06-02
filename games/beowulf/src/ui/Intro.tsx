import { useGame } from '../state/store';
import { ArtBox } from './ArtBox';

// The opening invocation: 50/50 split (in-fiction text left, scene image right).
export function Intro() {
  const { game, intents } = useGame();
  return (
    <div className="intro-split">
      <div className="intro">
        <div dangerouslySetInnerHTML={{ __html: game.intro.body }} />
        <button className="begin" onClick={() => intents.start()}>
          Begin the saga
        </button>
      </div>
      <div className="intro-art">
        <ArtBox art={game.intro.art} artSrc={game.intro.artSrc} />
      </div>
    </div>
  );
}
