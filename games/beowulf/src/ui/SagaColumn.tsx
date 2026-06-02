import { useGame } from '../state/store';
import { NodeView } from './NodeView';
import { ExamineView } from './ExamineView';
import { TalkView } from './TalkView';
import { ForgeView } from './ForgeView';
import { EndingView } from './EndingView';

// The ScenePresenter (§4a): one component that renders the current view and
// emits intents. A future Phaser RoomViewport is the second implementation;
// nothing else knows which presenter is mounted.
export function SagaColumn() {
  const { state } = useGame();
  const v = state.view;
  switch (v.kind) {
    case 'node':
      return <NodeView />;
    case 'examine':
      return <ExamineView view={v} />;
    case 'talk':
      return <TalkView view={v} />;
    case 'forge':
      return <ForgeView view={v} />;
    case 'ending':
      return <EndingView />;
  }
}
