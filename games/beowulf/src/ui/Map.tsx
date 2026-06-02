import { useEffect, useRef } from 'react';
import { useGame } from '../state/store';
import { computeMapLayout, type MapEdge } from '../state/map';

// The "you are here" marker — a person; engine-level (every game has a self).
function HeroFigure() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10" cy="4.5" r="3" />
      <path d="M10 8c-3 0-4.2 4.6-3.6 9.2.2 1.6.4 4.8.4 4.8h6.4s.2-3.2.4-4.8C14.2 12.6 13 8 10 8z" />
      <rect x="17" y="1.5" width="1.6" height="21" rx="0.8" />
      <path d="M17.8 0 16 4h3.6z" />
    </svg>
  );
}

function edgeProps(e: MapEdge) {
  return {
    stroke: e.locked ? '#8a2b1e' : e.both ? '#c89b3c' : '#5c5544',
    strokeWidth: e.both ? 2 : 1.4,
    strokeDasharray: e.locked ? '5 4' : e.both ? '0' : '4 4',
    opacity: e.both ? 0.9 : 0.6,
  };
}

export function Map() {
  const { state, game } = useGame();
  const layout = computeMapLayout(game, state);
  const region = game.regions[game.nodes[state.node].region];
  const graphRef = useRef<HTMLDivElement>(null);
  const hereRef = useRef<HTMLDivElement>(null);

  // centre the view on "you" whenever the locale changes
  useEffect(() => {
    const g = graphRef.current,
      h = hereRef.current;
    if (g && h) {
      g.scrollTop = Math.max(0, h.offsetTop - g.clientHeight / 2);
      g.scrollLeft = Math.max(0, h.offsetLeft - g.clientWidth / 2);
    }
  }, [state.node]);

  return (
    <div className="side-card side-map" id="sideMap">
      <div className="sc-head">
        {game.style.mapTitle}
        <span className="hint">{region.name}</span>
      </div>
      <div className="mm-graph" id="mmGraph" ref={graphRef}>
        <div className="mm-canvas" style={{ width: layout.W, height: layout.H }}>
          <svg
            viewBox={`0 0 ${layout.W} ${layout.H}`}
            width={layout.W}
            height={layout.H}
            preserveAspectRatio="none"
          >
            {layout.edges.map((e, i) => (
              <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} {...edgeProps(e)} />
            ))}
          </svg>
          {layout.nodes.map((n) => {
            const cls =
              'mnode ' +
              (n.current ? 'visited current' : n.visited ? 'visited' : 'unexplored') +
              ' t-' +
              n.placeType;
            return (
              <div
                key={n.id}
                className={cls}
                id={n.current ? 'mHere' : undefined}
                ref={n.current ? hereRef : undefined}
                style={{ left: n.x, top: n.y }}
              >
                {n.current ? (
                  <span className="mfig">
                    <HeroFigure />
                  </span>
                ) : (
                  <span className="mdot" />
                )}
                <span className="mlabel">{n.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
