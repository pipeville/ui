import { Toast as Base } from '@base-ui/react/toast';
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { IAlert, ICheck } from '../icons.js';
import { useMessages } from '../ui-context.js';

export type ToastKind = 'ok' | 'err';
export type ToastFn = (msg: string, kind?: ToastKind) => void;

const ToastCtx = createContext<ToastFn>(() => {});

/** Shows a short message at the bottom of the screen. Needs a ToastProvider (UIProvider includes one). */
export const useToast = () => useContext(ToastCtx);

/**
 * Hosts toasts on Base UI Toast: up to three at once, each gone after a few seconds (the timer pauses while
 * the pointer is over them or the window is hidden), swipe down to dismiss, F6 jumps to them. Errors are
 * announced assertively, confirmations politely.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const m = useMessages();
  return (
    <Base.Provider limit={3} timeout={3800}>
      <Bridge>{children}</Bridge>
      <Base.Portal>
        <Base.Viewport className="pv-toasts" data-pv="toasts" aria-label={m.notifications}>
          <ToastList />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}

function Bridge({ children }: { children: ReactNode }) {
  // The manager's identity changes with every toast; keep useToast()'s function stable so callers don't re-render.
  const manager = Base.useToastManager();
  const latest = useRef(manager);
  useEffect(() => { latest.current = manager; });
  const push = useCallback<ToastFn>((msg, kind = 'ok') => {
    latest.current.add({ title: msg, type: kind, priority: kind === 'err' ? 'high' : 'low' });
  }, []);
  return <ToastCtx.Provider value={push}>{children}</ToastCtx.Provider>;
}

function ToastList() {
  const { toasts } = Base.useToastManager();
  // Base UI lists the newest first; show it at the bottom, nearest the edge, like before.
  return [...toasts].reverse().map((t) => (
    <Base.Root key={t.id} toast={t} swipeDirection="down" className={`pv-toast${t.type === 'err' ? ' pv-err' : ''}`} data-pv="toast" data-kind={t.type}>
      <Base.Content className="pv-toast-content" data-part="content">
        {t.type === 'err' ? <IAlert size={15} /> : <ICheck size={15} />}
        <Base.Title className="pv-toast-title" data-part="title" />
      </Base.Content>
    </Base.Root>
  ));
}
