import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { IAlert, ICheck } from '../icons.js';

export type ToastKind = 'ok' | 'err';
export type ToastFn = (msg: string, kind?: ToastKind) => void;

const ToastCtx = createContext<ToastFn>(() => {});

/** Shows a short message at the bottom of the screen. Needs a ToastProvider (UIProvider includes one). */
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string; kind: ToastKind }[]>([]);
  const push = useCallback<ToastFn>((msg, kind = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x.slice(-2), { id, msg, kind }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast${t.kind === 'err' ? ' err' : ''}`} role={t.kind === 'err' ? 'alert' : 'status'}>
            {t.kind === 'err' ? <IAlert size={15} /> : <ICheck size={15} />}{t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
