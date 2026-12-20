import { isValidElement, useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../provider.js';
import type { RootProps } from '../internal/props.js';
import { useThemeScope } from '../theming.js';
import { IconButton } from './Button.js';
import { IExpand, IPanelRight, IX } from '../icons.js';

export type SidePanelMode = 'side' | 'full';

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

type SidePanelOwn = {
  title: ReactNode;
  /** `side`: beside the page (full screen under 1024px). `full`: over the whole screen. Default side. */
  mode?: SidePanelMode;
  /** Shows the side / full switch (and the F key). */
  onModeChange?: (mode: SidePanelMode) => void;
  onClose: () => void;
  /** In the header, before the switch and Close: Buttons, a pager. */
  actions?: ReactNode;
  /** A bar along the bottom: the panel's buttons. */
  footer?: ReactNode;
  /** Escape closes, F switches side / full (not while typing). Default true; off when a dialog over it owns the keys. */
  keys?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * What opens beside a grid to show one thing (an image, its settings, a listing): a panel along the right edge, or
 * the same thing over the whole screen. Put it in SidePanelLayout's `panel`, which makes room for it. Escape closes;
 * F switches side and full.
 */
export function SidePanel({ title, mode = 'side', onModeChange, onClose, actions, footer, keys = true, className, children, ...rest }: SidePanelOwn & RootProps<'aside', SidePanelOwn>) {
  const tid = useId();
  const latest = useRef({ onClose, onModeChange, mode });
  useEffect(() => { latest.current = { onClose, onModeChange, mode }; });
  useEffect(() => {
    if (!keys) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (typing(e.target)) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      const { onClose: close, onModeChange: switchMode, mode: m } = latest.current;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (switchMode && e.key.toLowerCase() === 'f') { e.preventDefault(); switchMode(m === 'side' ? 'full' : 'side'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [keys]);
  return (
    <aside {...rest} className={cx('pv-side-panel', className)} data-pv="side-panel" data-mode={mode} aria-labelledby={tid}>
      <div className="pv-side-panel-head" data-part="head">
        <div className="pv-side-panel-title" id={tid} data-part="title">{title}</div>
        {actions}
        {onModeChange && (
          <IconButton className="pv-side-panel-mode" label={mode === 'side' ? 'Full screen (F)' : 'Beside the page (F)'} onClick={() => onModeChange(mode === 'side' ? 'full' : 'side')}>
            {mode === 'side' ? <IExpand size={16} /> : <IPanelRight size={16} />}
          </IconButton>
        )}
        <IconButton label="Close (Esc)" onClick={onClose}><IX size={16} /></IconButton>
      </div>
      <div className="pv-side-panel-body" data-part="body">{children}</div>
      {footer && <div className="pv-side-panel-foot" data-part="footer">{footer}</div>}
    </aside>
  );
}

type SidePanelLayoutOwn = {
  /** A SidePanel while one is open; null or false when none is. */
  panel?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A page with room for a SidePanel: while one is open beside it, the page narrows so nothing hides under it. */
export function SidePanelLayout({ panel, className, children, ...rest }: SidePanelLayoutOwn & RootProps<'div', SidePanelLayoutOwn>) {
  const mode = isValidElement(panel) ? ((panel as ReactElement<{ mode?: SidePanelMode }>).props.mode ?? 'side') : null;
  return (
    <div {...rest} className={cx('pv-side-panel-layout', className)} data-pv="side-panel-layout" data-panel={mode ?? undefined}>
      {children}
      {panel}
    </div>
  );
}

type FloatingPanelOwn = {
  title: ReactNode;
  onClose: () => void;
  /** Default 368px. */
  width?: number;
  className?: string;
  children: ReactNode;
};

/**
 * A small window over the page without a backdrop, so the page stays usable behind it (to compare against while
 * adjusting). Drag it by its title bar; Escape closes it.
 */
export function FloatingPanel({ title, onClose, width = 368, className, children }: FloatingPanelOwn) {
  const scope = useThemeScope();
  const tid = useId();
  const [pos, setPos] = useState(() => ({
    x: typeof window === 'undefined' ? 16 : Math.max(16, window.innerWidth - width - 32),
    y: typeof window === 'undefined' ? 16 : Math.max(16, Math.round(window.innerHeight * 0.12)),
  }));
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) closeRef.current(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const drag = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest('button') || e.button !== 0) return;
    e.preventDefault();
    const sx = e.clientX - pos.x;
    const sy = e.clientY - pos.y;
    const move = (m: PointerEvent) => setPos({
      x: Math.min(window.innerWidth - 80, Math.max(80 - width, m.clientX - sx)),
      y: Math.min(window.innerHeight - 40, Math.max(0, m.clientY - sy)),
    });
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div role="dialog" aria-modal="false" aria-labelledby={tid} className={cx('pv-floating-panel', className)} data-pv="floating-panel" data-no-marquee
      style={{ left: pos.x, top: pos.y, width }}>
      {/* The title bar is a pointer handle only; the panel itself is reached with Tab like any dialog. */}
      <div className="pv-floating-panel-head" data-part="head" onPointerDown={drag}>
        <div className="pv-floating-panel-title" id={tid}>{title}</div>
        <IconButton label="Close (Esc)" onClick={onClose}><IX size={14} /></IconButton>
      </div>
      <div className="pv-floating-panel-body" data-part="body">{children}</div>
    </div>,
    scope ?? document.body,
  );
}
