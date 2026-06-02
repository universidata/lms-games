import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { App } from './ui/App';
import { GameProvider } from './state/store';
import { beowulf } from './content';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider game={beowulf}>
      <App />
    </GameProvider>
  </StrictMode>,
);
