import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { IMonitor, IMore, IMoon, ISun } from '../icons.js';
import { IconButton } from './Button.js';
import { cx, UILink } from '../provider.js';
import { useTheme, type Theme } from '../theme.js';

const MenuCtx = createContext<() => void>(() => {});

/**
 * Dropdown menu: `trigger` renders the button (given open state and props to spread), the popover holds `children`.
 * Closes on outside click, Escape (focus returns to the trigger) or picking a MenuItem.
 */
export function Menu({ trigger, header, placement = 'bottom-end', className, label, children }: {
  trigger: (open: boolean) => ReactNode;
  /** Top of the popover, e.g. name and email. */
  header?: ReactNode;
  /** bottom-end: below, right-aligned (top bars). bottom-start: below, left-aligned. bottom-stretch: below, full width of the trigger (a user block at the top of a SettingsNav). top-stretch: above, full width of the trigger (sidebar footers). top-start: above, left-aligned, as wide as its content. */
  placement?: 'bottom-end' | 'bottom-start' | 'bottom-stretch' | 'top-stretch' | 'top-start';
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
        <div className={cx('menu-pop', placement === 'top-stretch' && 'menu-pop-up', placement === 'bottom-start' && 'menu-pop-start', placement === 'bottom-stretch' && 'menu-pop-down', placement === 'top-start' && 'menu-pop-up-start')} role="menu" aria-label={label}>
          {header && <div className="who">{header}</div>}
          <MenuCtx.Provider value={() => setOpen(false)}>{children}</MenuCtx.Provider>
        </div>
      )}
    </div>
  );
}

/** Menu entry: a link when `href` is set, otherwise a button. `danger` draws a destructive action in red. */
export function MenuItem({ href, icon, onClick, danger, children }: { href?: string; icon?: ReactNode; onClick?: () => void; danger?: boolean; children: ReactNode }) {
  const close = useContext(MenuCtx);
  const handle = () => { close(); onClick?.(); };
  const className = danger ? 'danger' : undefined;
  return href
    ? <UILink href={href} role="menuitem" className={className} onClick={handle}>{icon}{children}</UILink>
    : <button type="button" role="menuitem" className={className} onClick={handle}>{icon}{children}</button>;
}

/** A "More" (⋯) icon button that opens a Menu of row actions. Clicks inside don't reach a clickable parent row. */
export function ActionMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="contents" onClick={(e) => e.stopPropagation()}>
      <Menu label={label} trigger={(open) => (
        <IconButton label={label} title={label} aria-haspopup="menu" aria-expanded={open}><IMore size={16} /></IconButton>
      )}>
        {children}
      </Menu>
    </div>
  );
}

export const MenuSeparator = () => <div className="sep" role="separator" />;

/** A small uppercase heading over a group of MenuItems ("Service", "Source"), or a quiet note in a Menu ("No saved views yet"). */
export const MenuLabel = ({ children }: { children: ReactNode }) => <div className="menu-label" role="presentation">{children}</div>;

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
