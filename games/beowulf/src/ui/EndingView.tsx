import { useGame } from '../state/store';

export function EndingView() {
  const { state, intents } = useGame();
  return (
    <div className="ending">
      <div className="seal">The Saga Is Sung</div>
      <p>
        You return to Heorot bearing the head of Grendel and the hilt of a giant's sword. The hall that knew
        only grief for twelve winters now roars your name to the rafters.
      </p>
      <p>
        That night your scop rises by the fire, sets hand to harp, and sings — and the song is <i>yours</i>:
      </p>
      <div className="saga">
        "Hwæt! Hear now of the Geat who crossed the whale-road, who read the old tongue where others heard only
        the wind; who answered envy with wisdom and swore his boast in a binding line; who met the night-walker
        bare-handed as honour bids, and followed the feud down into the black water — and rose again. His name
        was Beowulf. Hear it, and remember."
      </div>
      <p style={{ textAlign: 'center', fontStyle: 'italic', color: 'var(--gold-bright)' }}>
        You have won the one thing that outlasts a warrior — a name the singers will carry. Word-fame: {state.fame}.
      </p>
      <p style={{ textAlign: 'center', color: 'var(--ink-dim)', fontStyle: 'italic' }}>
        Here ends the saga of Grendel and his kin. The dragon, and your old age, lie beyond — to be told in
        another song.
      </p>
      <div style={{ textAlign: 'center', marginTop: 18 }}>
        <button className="jlink" onClick={() => intents.reset()}>
          Read the saga again
        </button>
      </div>
    </div>
  );
}
