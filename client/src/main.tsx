import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './i18n';

// Attach the session token to every API call, and sign the user out when the
// server says the session is no longer valid.
const nativeFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const path = url.startsWith(window.location.origin) ? url.slice(window.location.origin.length) : url;
  if (!path.startsWith('/api/')) return nativeFetch(input, init);

  const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
  const token = localStorage.getItem('tssms_token');
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);

  const res = await nativeFetch(input, { ...init, headers });
  if (res.status === 401 && !path.startsWith('/api/auth/') && token) {
    window.dispatchEvent(new Event('tssms:unauthorized'));
  }
  return res;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
