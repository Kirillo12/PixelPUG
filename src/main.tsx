import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx';
import './index.css';

function isInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const isHttp = window.location.protocol === 'https:' || window.location.protocol === 'http:';
  if (isHttp && import.meta.env.PROD && !isInIframe()) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  } else if (isHttp && (isInIframe() || !import.meta.env.PROD)) {
    // Clean up any stale service worker cache in dev or embedded preview iframes
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) =>
          Promise.all(keys.filter((k) => k.startsWith('pixelpug-')).map((k) => caches.delete(k))),
        )
        .catch(() => {});
    }
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>,
  );
}
