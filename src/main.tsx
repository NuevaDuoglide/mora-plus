import './configure-validation';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './app/App';
import './design/tokens.css';
import './design/global.css';

const mount = document.getElementById('root');
if (!mount) throw new Error('Mora+ root missing');
createRoot(mount).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
