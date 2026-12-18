import { useId, useState, type ReactNode } from 'react';
import { IconButton } from '../components/Button.js';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { IChevronDown, IChevronUpDown, IMenu, ISearch, IX } from '../icons.js';
import { UILink } from '../provider.js';

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * App shell with a left sidebar (collapses to a drawer under 900px) and a main content column.
 * `closeKey` closes the mobile drawer whenever it changes; pass the current pathname.
 * `wide`: the docs variant, a wider sidebar with denser entries for long, grouped navigation.
 * `layout="top-side"`: a top bar across the full width (brand on the left, `topBar` on the right) with the sidebar below it.
 */
export function SidebarShell({ brand, nav, apps, footer, onSearch, searchLabel = 'Search', searchHint, closeKey, label = 'Main', wide, layout = 'side', topBar, children }: {
  brand: ReactNode;
  /** Sidebar navigation: NavItem / NavLabel elements. */
  nav: ReactNode;
  /** The app menu, <AppSwitcher/>: a full-width button at the bottom, right above the footer. */
  apps?: ReactNode;
  /** Bottom of the sidebar, e.g. <SidebarUserMenu/>. */
  footer?: ReactNode;
  /** Shows a search button (sidebar + mobile bar) that calls this. */
  onSearch?: () => void;
  searchLabel?: string;
  /** Keyboard hint on the search button. Default: ⌘K / Ctrl K. */
  searchHint?: ReactNode;
  closeKey?: unknown;
  /** Accessible name of the sidebar <nav>. */
  label?: string;
  /** Wider sidebar with denser entries (documentation, long grouped lists). */
  wide?: boolean;
  /** `side` (default): the brand tops the sidebar. `top-side`: a full-width top bar holds the brand and `topBar`, the sidebar sits below it. */
  layout?: 'side' | 'top-side';
  /** Right side of the top bar in the `top-side` layout (search, account, actions). */
  topBar?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Close the drawer when the page changes (adjusting state during render, not in an effect).
  const [lastKey, setLastKey] = useState(closeKey);
  if (closeKey !== lastKey) { setLastKey(closeKey); setOpen(false); }
  const hint = searchHint === undefined ? (isMac() ? '⌘K' : 'Ctrl K') : searchHint;
  const top = layout === 'top-side';
  const menuButton = <IconButton label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><IMenu size={18} /></IconButton>;
  const searchButton = onSearch ? <IconButton label={searchLabel} onClick={onSearch}><ISearch size={16} /></IconButton> : <span className="icon-slot" />;
  const side = (
    <>
      {/* Tapping the scrim is a pointer shortcut; keyboard users have the Close button. */}
      {/* eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions */}
      {open && <div className="side-scrim" onClick={() => setOpen(false)} />}
      <nav aria-label={label} className={`side${open ? ' open' : ''}`}>
        {(!top || open) && (
          <div className="side-head">
            {top ? <span /> : brand}
            {open && <IconButton label="Close navigation" onClick={() => setOpen(false)}><IX size={16} /></IconButton>}
          </div>
        )}
        {onSearch && (
          <button type="button" className="side-search" onClick={onSearch}>
            <ISearch size={14} /><span>{searchLabel}</span>{hint && <span className="mono text-2xs">{hint}</span>}
          </button>
        )}
        <div className="navs">{nav}</div>
        {(apps || footer) && (
          <div className="side-bottom">
            {apps}
            {footer && <div className="side-foot">{footer}</div>}
          </div>
        )}
      </nav>
      <main className="main" id="main">{children}</main>
    </>
  );
  if (top) {
    return (
      <div className={`admin admin-top${wide ? ' admin-wide' : ''}`}>
        <header className="admin-topbar">
          <span className="admin-topbar-menu">{menuButton}</span>
          {brand}
          <div className="admin-topbar-right">
            {topBar}
            <span className="admin-topbar-menu">{onSearch && searchButton}</span>
          </div>
        </header>
        <div className="admin-body">{side}</div>
      </div>
    );
  }
  return (
    <div className={`admin${wide ? ' admin-wide' : ''}`}>
      <div className="mobile-bar">
        {menuButton}
        {brand}
        {searchButton}
      </div>
      {side}
    </div>
  );
}

/**
 * Sidebar entry: a link when `href` is set, otherwise a button. `count` shows at the right (`--nav-count-*` tokens style it);
 * `disabled` keeps it in place but inert (aria-disabled, `--nav-disabled-opacity`).
 */
export function NavItem({ href, icon, count, active, disabled, onClick, children }: {
  href?: string; icon?: ReactNode; count?: ReactNode; active?: boolean;
  /** Shown but not usable: no link, no click, dimmed. */
  disabled?: boolean;
  onClick?: () => void; children: ReactNode;
}) {
  const inner = <>{icon}{children}{count !== undefined && count !== null && <span className="n">{count}</span>}</>;
  if (disabled) return href ? <span className="nav" aria-disabled="true">{inner}</span> : <button type="button" className="nav" aria-disabled="true" disabled>{inner}</button>;
  return href
    ? <UILink className="nav" href={href} onClick={onClick} aria-current={active ? 'page' : undefined}>{inner}</UILink>
    : <button type="button" className="nav" onClick={onClick}>{inner}</button>;
}

export const NavLabel = ({ children }: { children: ReactNode }) => <div className="nav-label">{children}</div>;

const readOpen = (key: string | undefined, fallback: boolean) => {
  if (!key || typeof localStorage === 'undefined') return fallback;
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === '1';
  } catch { return fallback; }
};

/**
 * A labelled group of NavItems. `collapsible` turns the label into a toggle (aria-expanded) that folds the group; the
 * open state is remembered per browser under `storageKey` (default: the label, when it is a string). Without
 * `collapsible` it is a NavLabel followed by its items.
 */
export function NavGroup({ label, collapsible, defaultOpen = true, storageKey, children }: {
  label: ReactNode;
  collapsible?: boolean;
  /** Open on first visit. Default true. */
  defaultOpen?: boolean;
  /** localStorage key for the remembered state; pass `false` to not remember. */
  storageKey?: string | false;
  children: ReactNode;
}) {
  const key = storageKey === false ? undefined : `pv-nav-group:${storageKey ?? (typeof label === 'string' ? label : '')}`;
  const remember = collapsible && key && key !== 'pv-nav-group:' ? key : undefined;
  const [open, setOpen] = useState(() => (collapsible ? readOpen(remember, defaultOpen) : true));
  const id = useId();
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (remember) try { localStorage.setItem(remember, next ? '1' : '0'); } catch { /* storage off */ }
  };
  if (!collapsible) return <div className="nav-group"><div className="nav-label">{label}</div>{children}</div>;
  return (
    <div className="nav-group" data-state={open ? 'open' : 'closed'}>
      <button type="button" className="nav-label nav-group-toggle" aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="nav-group-label">{label}</span>
        <IChevronDown size={12} className="nav-group-chevron" aria-hidden />
      </button>
      <div className="nav-group-items" id={id} hidden={!open}>{children}</div>
    </div>
  );
}

/** Signed-in user block for the sidebar footer. */
export function SidebarUser({ initials, name, meta, actions }: { initials: string; name: ReactNode; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <>
      <Avatar initials={initials} dark />
      <div className="who">
        <div className="trunc">{name}</div>
        {meta && <div className="mono text-2xs muted">{meta}</div>}
      </div>
      {actions}
    </>
  );
}

/**
 * Signed-in user block for the sidebar footer that opens a menu upwards (account links, sign out, MenuThemeSwitch…).
 * Use it as the whole `footer` of SidebarShell.
 */
export function SidebarUserMenu({ initials, name, meta, label = 'Account menu', down, children }: {
  initials: string; name: ReactNode; meta?: ReactNode; label?: string;
  /** Open the menu downwards: for the block at the top of a SettingsNav rather than a sidebar footer. */
  down?: boolean;
  children: ReactNode;
}) {
  return (
    <Menu
      className="side-user"
      placement={down ? 'bottom-stretch' : 'top-stretch'}
      label={label}
      trigger={(open) => (
        <button type="button" className="side-user-btn" aria-haspopup="menu" aria-expanded={open}>
          {/* The visible name stays part of the button's name (speech input users say what they see). */}
          <span className="sr-only">{label}: </span>
          <Avatar initials={initials} dark />
          <span className="who">
            <span className="trunc">{name}</span>
            {meta && <span className="trunc side-user-meta">{meta}</span>}
          </span>
          <IChevronUpDown size={14} />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}
