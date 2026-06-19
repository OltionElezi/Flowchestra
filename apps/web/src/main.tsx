import React from 'react';
import { createRoot } from 'react-dom/client';
// Canonical design system (tokens + fonts) — its relative @imports resolve from the
// repo root, which vite.config allows via server.fs.allow.
import '../../../styles.css';
import './styles/app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
