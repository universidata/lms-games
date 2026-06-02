import { useGame } from '../state/store';
import { TopBar } from './TopBar';
import { SagaColumn } from './SagaColumn';
import { Sidebar } from './Sidebar';
import { Intro } from './Intro';
import { Modal } from './Modal';

export function App() {
  const { state } = useGame();
  return (
    <div className="game">
      <TopBar />
      <div id="stage">
        {!state.started ? (
          <div className="panel intro-panel">
            <Intro />
          </div>
        ) : (
          <div className="layout">
            <main className="panel main">
              <SagaColumn />
            </main>
            <aside className="sidebar">
              <Sidebar />
            </aside>
          </div>
        )}
      </div>
      <Modal />
    </div>
  );
}
