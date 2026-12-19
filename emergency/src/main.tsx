import { createClient } from '@supabase/supabase-js';
import { Component, type ErrorInfo, type ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initRealtimeClient } from '../../shared/realtimeStore';
import App from './App.tsx';
import './index.css';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

if (rawUrl && rawKey && /^https?:\/\//i.test(rawUrl)) {
  try {
    initRealtimeClient(createClient(rawUrl, rawKey));
  } catch (err) {
    console.error('Supabase init failed, falling back to local mode:', err);
  }
} else if (rawUrl || rawKey) {
  console.warn('Invalid VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY; using local fallback.');
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore SW registration failure
    });
  });
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] p-6 text-[#1A1D1B]">
          <div className="max-w-md rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-xs">
            <h1 className="font-display text-lg font-bold text-[#C83228]">Something went wrong</h1>
            <p className="mt-2 text-xs text-[#4B544F]">{this.state.error.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
