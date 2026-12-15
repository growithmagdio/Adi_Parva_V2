'use client';

import * as React from 'react';
import { backend, type AdminSession } from '@/lib/admin/backend';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

interface Toast {
  id: number;
  kind: 'ok' | 'error';
  text: string;
}

interface AdminCtx {
  session: AdminSession | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  notify: (text: string, kind?: Toast['kind']) => void;
}

const Ctx = React.createContext<AdminCtx | null>(null);

export function useAdmin() {
  const v = React.useContext(Ctx);
  if (!v) throw new Error('useAdmin must be used inside <AdminProvider>');
  return v;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<AdminSession | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  React.useEffect(() => {
    return backend.onSessionChange((s) => {
      setSession(s);
      setLoading(false);
    });
  }, []);

  const notify = React.useCallback((text: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);

  const value = React.useMemo<AdminCtx>(
    () => ({
      session,
      loading,
      notify,
      signIn: async (email, password) => {
        const s = await backend.signIn(email, password);
        setSession(s);
      },
      signOut: async () => {
        await backend.signOut();
        setSession(null);
      },
    }),
    [session, loading, notify]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="fixed bottom-20 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:w-[380px]" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-[13.5px] shadow-lg bg-white ${
              t.kind === 'error' ? 'border-[#B3261E]/30 text-[#7A1A14]' : 'border-[#167A52]/25 text-[#14513A]'
            }`}
          >
            {t.kind === 'error' ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
            <span className="flex-1">{t.text}</span>
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="opacity-60 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
