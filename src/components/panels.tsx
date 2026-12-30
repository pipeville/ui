import { isValidElement, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import { useThemeScope } from '../theming.js';
import { IconButton } from './Button.js';
import { IChevronDown, IExpand, IPanelRight, IX } from '../icons.js';
import { useScrollTabStop } from '../internal/scroll.js';
import { readStored, useStoredFlag, writeStored } from '../internal/storage.js';

export type SidePanelMode = 'side' | 'full';

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** The width as the token both the panel and its layout read. */
const panelWidth = (width: number | string | undefined) =>
  (width === undefined ? undefined : { '--side-panel-width': typeof width === 'number' ? `min(${width}px, 100vw)` : width } as CSSProperties);

type SidePanelOwn = {
  title: ReactNode;
  /** A quieter line under the title: what kind of thing it is, where it belongs. */
  subtitle?: ReactNode;
  /** Width beside the page, in px or any CSS length (default `--side-panel-width`). SidePanelLayout makes the same room for it. */
  width?: number | string;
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
export function SidePanel({ title, subtitle, width, mode = 'side', onModeChange, onClose, actions, footer, keys = true, className, style, children, ...rest }: SidePanelOwn & RootProps<'aside', SidePanelOwn>) {
  const m = useMessages();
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
    <aside {...rest} className={cx('pv-side-panel', className)} data-pv="side-panel" data-mode={mode} aria-labelledby={tid} style={{ ...panelWidth(width), ...style }}>
      <div className="pv-side-panel-head" data-part="head">
        <div className="pv-side-panel-lead">
          <div className="pv-side-panel-title" id={tid} data-part="title">{title}</div>
          {subtitle != null && <div className="pv-side-panel-subtitle" data-part="subtitle">{subtitle}</div>}
        </div>
        {actions}
        {onModeChange && (
          <IconButton className="pv-side-panel-mode" label={mode === 'side' ? m.fullScreen : m.besidePage} onClick={() => onModeChange(mode === 'side' ? 'full' : 'side')}>
            {mode === 'side' ? <IExpand size={16} /> : <IPanelRight size={16} />}
          </IconButton>
        )}
        <IconButton label={m.closeEsc} onClick={onClose}><IX size={16} /></IconButton>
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
export function SidePanelLayout({ panel, className, style, children, ...rest }: SidePanelLayoutOwn & RootProps<'div', SidePanelLayoutOwn>) {
  const open = isValidElement(panel) ? (panel as ReactElement<Pick<SidePanelOwn, 'mode' | 'width'>>).props : null;
  const mode = open ? (open.mode ?? 'side') : null;
  return (
    <div {...rest} className={cx('pv-side-panel-layout', className)} data-pv="side-panel-layout" data-panel={mode ?? undefined} style={{ ...panelWidth(open?.width), ...style }}>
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
  const m = useMessages();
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
        <IconButton label={m.closeEsc} onClick={onClose}><IX size={14} /></IconButton>
      </div>
      <div className="pv-floating-panel-body" data-part="body">{children}</div>
    </div>,
    scope ?? document.body,
  );
}

type PanelSectionOwn = {
  title: ReactNode;
  /** At the right of the header, outside the toggle: a Switch, a reset IconButton, a count. */
  aside?: ReactNode;
  /** One line shown in the header while it is collapsed: what is set inside ("Soft light · 40%"). */
  summary?: ReactNode;
  /** Open at first (uncontrolled). Default true. */
  defaultOpen?: boolean;
  /** Controlled open state; pair with onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A key to keep the open state under in localStorage, e.g. "editor-grain" (uncontrolled only). */
  remember?: string;
  className?: string;
  children: ReactNode;
};

/** Open state that is controlled when `open` is given, else kept here (and remembered under `remember`). */
function useSectionOpen({ open, defaultOpen = true, onOpenChange, remember }: Pick<PanelSectionOwn, 'open' | 'defaultOpen' | 'onOpenChange' | 'remember'>): [boolean, () => void] {
  const [own, setOwn] = useStoredFlag(remember ? `pv-panel-section:${remember}` : undefined, defaultOpen);
  const isOpen = open ?? own;
  return [isOpen, () => {
    if (open === undefined) setOwn(!isOpen);
    onOpenChange?.(!isOpen);
  }];
}

/**
 * A collapsible group of settings in a side panel or inspector: a chevron header that folds it, an `aside` slot on
 * the right (outside the toggle, so a Switch there stays its own control) and, while folded, a one-line `summary`
 * of what is inside.
 */
export function PanelSection({ title, aside, summary, defaultOpen, open, onOpenChange, remember, className, children, ...rest }: PanelSectionOwn & RootProps<'section', PanelSectionOwn>) {
  const [isOpen, toggle] = useSectionOpen({ open, defaultOpen, onOpenChange, remember });
  const id = useId();
  return (
    <section {...rest} className={cx('pv-panel-section', className)} data-pv="panel-section" data-state={isOpen ? 'open' : 'closed'} aria-labelledby={`${id}-t`}>
      <div className="pv-panel-section-head" data-part="head">
        <button type="button" className="pv-panel-section-toggle" aria-expanded={isOpen} aria-controls={`${id}-b`} onClick={toggle}>
          <IChevronDown size={14} className="pv-panel-section-chev" aria-hidden="true" />
          <span className="pv-panel-section-title" id={`${id}-t`}>{title}</span>
          {!isOpen && summary != null && <span className="pv-panel-section-summary" data-part="summary">{summary}</span>}
        </button>
        {aside && <div className="pv-panel-section-aside" data-part="aside">{aside}</div>}
      </div>
      <div className="pv-panel-section-body" id={`${id}-b`} data-part="body" hidden={!isOpen}>{children}</div>
    </section>
  );
}

type SplitPaneOwn = {
  start: ReactNode;
  end: ReactNode;
  /** The part that keeps its width; the other takes the rest. Default start. */
  sized?: 'start' | 'end';
  /** Its width at first, and after a double click on the bar, in px. Default 280. */
  defaultSize?: number;
  /** Its narrowest, in px. Default 160. */
  min?: number;
  /** Its widest, in px. Default 640. */
  max?: number;
  /** Keeps the width in localStorage under this key. */
  remember?: string;
  /** Called when the bar is let go, and on every press of an arrow key. */
  onResize?: (size: number) => void;
  /** Accessible name of the bar. Default "Resize". */
  label?: string;
};
/**
 * Two parts side by side with a bar between them to drag: a list and its preview, a tree and a file. The arrow keys, Home
 * and End move the bar too, and a double click puts it back. Under 560px the parts stand one under the other. It is as
 * high as its parent.
 */
export function SplitPane({ start, end, sized = 'start', defaultSize = 280, min = 160, max = 640, remember, onResize, label, className, style, ...rest }: SplitPaneOwn & Omit<RootProps<'div', SplitPaneOwn>, 'children'>) {
  const m = useMessages();
  const id = useId();
  const key = remember ? `pv-split:${remember}` : undefined;
  const clamp = (n: number) => Math.round(Math.min(max, Math.max(min, n)));
  const [stored, setSize] = useState(() => Number(key && readStored(key)) || defaultSize);
  const size = clamp(stored);
  const [startRef, startTab] = useScrollTabStop();
  const [endRef, endTab] = useScrollTabStop();
  const [from, setFrom] = useState<{ x: number; size: number } | null>(null);
  const save = (next: number) => { setSize(next); if (key) writeStored(key, String(next)); onResize?.(next); };
  const towards = sized === 'start' ? 1 : -1;
  const press = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Captured, so the drag goes on over an iframe.
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // What was drawn may be less than what was asked for, when the room is short.
    const drawn = e.currentTarget.parentElement?.querySelector(':scope > [data-sized]')?.getBoundingClientRect().width;
    setFrom({ x: e.clientX, size: drawn || size });
  };
  const keys = (e: RKeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    const next = { ArrowLeft: size - step * towards, ArrowRight: size + step * towards, Home: min, End: max }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    save(clamp(next));
  };
  return (
    <div {...rest} className={cx('pv-split', className)} style={{ '--split-size': `${size}px`, ...style } as CSSProperties} data-pv="split-pane">
      <div className="pv-split-panes">
        <div id={`${id}-start`} ref={startRef} tabIndex={startTab} data-part="start" data-sized={sized === 'start' ? '' : undefined}>{start}</div>
        {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions -- a separator that can be moved is a control (ARIA window splitter) */}
        <div role="separator" aria-orientation="vertical" aria-label={label ?? m.resizePane} aria-controls={`${id}-${sized}`} aria-valuenow={size} aria-valuemin={min} aria-valuemax={max}
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- as above
          tabIndex={0} className="pv-split-bar" data-part="bar" data-dragging={from ? '' : undefined}
          onPointerDown={press} onPointerMove={(e) => { if (from) setSize(clamp(from.size + (e.clientX - from.x) * towards)); }}
          onPointerUp={() => { if (from) { setFrom(null); save(size); } }} onPointerCancel={() => setFrom(null)}
          onDoubleClick={() => save(clamp(defaultSize))} onKeyDown={keys} />
        <div id={`${id}-end`} ref={endRef} tabIndex={endTab} data-part="end" data-sized={sized === 'end' ? '' : undefined}>{end}</div>
      </div>
    </div>
  );
}
