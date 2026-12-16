import React from 'react';
import ReactDOM from 'react-dom/client';
import '../src/index.css';
import { StudioApp } from './StudioApp';

const rootEl = document.getElementById('studio-root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <StudioApp />
    </React.StrictMode>
  );
}
