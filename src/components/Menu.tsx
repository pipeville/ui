import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { IMonitor, IMoon, ISun } from '../icons';
import { cx, UILink } from '../provider';
import { useTheme, type Theme } from '../theme';

const MenuCtx = createContext<() => void>(() => {});

/**
 * Dropdown menu: `trigger` renders the button (given open state and props to spread), the popover holds `children`.
 * Closes on outside click, Escape (focus returns to the trigger) or picking a MenuItem.
 */
export function Menu({ trigger, header, placement = 'bottom-end', className, label, children }: {
  trigger: (open: boolean) => ReactNode;
  /** Top of the popover, e.g. name and email. */
  header?: ReactNode;
  /** bottom-end: below, right-aligned (top bars). bottom-start: below, left-aligned. top-stretch: above, full width of the trigger (sidebar footers). */
  placement?: 'bottom-end' | 'bottom-start' | 'top-stretch';
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className={cx('menu', className)} ref={ref} onClick={(e) => {
      if ((e.target as HTMLElement).closest('[aria-haspopup]')) setOpen((o) => !o);
    }}>
      {trigger(open)}
      {open && (
        <div className={cx('menu-pop', placement === 'top-stretch' && 'menu-pop-up', placement === 'bottom-start' && 'menu-pop-start')} role="menu" aria-label={label}>
          {header && <div className="who">{header}</div>}
          <MenuCtx.Provider value={() => setOpen(false)}>{children}</MenuCtx.Provider>
        </div>
      )}
    </div>
  );
}

/** Menu entry: a link when `href` is set, otherwise a button. */
export function MenuItem({ href, icon, onClick, children }: { href?: string; icon?: ReactNode; onClick?: () => void; children: ReactNode }) {
  const close = useContext(MenuCtx);
  const handle = () => { close(); onClick?.(); };
  return href
    ? <UILink href={href} role="menuitem" onClick={handle}>{icon}{children}</UILink>
    : <button type="button" role="menuitem" onClick={handle}>{icon}{children}</button>;
}

export const MenuSeparator = () => <div className="sep" role="separator" />;

const THEMES: { value: Theme; label: string; Icon: typeof ISun }[] = [
  { value: 'system', label: 'System', Icon: IMonitor },
  { value: 'light', label: 'Light', Icon: ISun },
  { value: 'dark', label: 'Dark', Icon: IMoon },
];

/** Theme row for a menu: a System / Light / Dark segmented switch. Picking one keeps the menu open. */
export function MenuThemeSwitch({ label = 'Theme' }: { label?: string }) {
  const [theme, setTheme] = useTheme();
  return (
    <div className="menu-theme">
      <span>{label}</span>
      <div className="menu-theme-seg" role="group" aria-label={label}>
        {THEMES.map(({ value, label: l, Icon }) => (
          <button key={value} type="button" role="menuitemradio" aria-checked={theme === value} aria-label={`${l} theme`} title={l}
            onClick={() => setTheme(value)}>
            <Icon size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
