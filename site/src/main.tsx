import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@pipeville/ui/fonts.css';
import '@pipeville/ui/styles.css';
import './views/views.css';
import './site.css';
import { applyColorScheme, getColorScheme } from '@pipeville/ui';
import { App } from './App';

applyColorScheme(getColorScheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
