import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { App } from './App';
import './index.css';

const enableVercelAnalytics =
  typeof window !== 'undefined' &&
  import.meta.env.PROD &&
  !window.location.hostname.endsWith('.workers.dev');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {enableVercelAnalytics && <Analytics />}
  </StrictMode>
);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
