import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent benign Chromium ResizeObserver loop notifications from surfacing as uncaught errors
window.addEventListener('error', (event) => {
  if (
    event.message === 'ResizeObserver loop completed with undelivered notifications.' ||
    event.message === 'ResizeObserver loop limit exceeded'
  ) {
    event.stopImmediatePropagation();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
