import { useState, type ReactNode } from 'react';
import { IconButton } from '../components/Button.js';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { IChevronUpDown, IMenu, ISearch, IX } from '../icons.js';
import { UILink } from '../provider.js';

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * App shell with a left sidebar (collapses to a drawer under 900px) and a main content column.
 * `closeKey` closes the mobile drawer whenever it changes; pass the current pathname.
 * `wide`: the docs variant, a wider sidebar with denser entries for long, grouped navigation.
 */
export function SidebarShell({ brand, nav, apps, footer, onSearch, searchLabel = 'Search', searchHint, closeKey, label = 'Main', wide, children }: {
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
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Close the drawer when the page changes (adjusting state during render, not in an effect).
  const [lastKey, setLastKey] = useState(closeKey);
  if (closeKey !== lastKey) { setLastKey(closeKey); setOpen(false); }
  const hint = searchHint === undefined ? (isMac() ? '⌘K' : 'Ctrl K') : searchHint;
  return (
    <div className={`admin${wide ? ' admin-wide' : ''}`}>
      <div className="mobile-bar">
        <IconButton label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><IMenu size={18} /></IconButton>
        {brand}
        {onSearch ? <IconButton label={searchLabel} onClick={onSearch}><ISearch size={16} /></IconButton> : <span className="icon-slot" />}
      </div>
      {open && <div className="side-scrim" onClick={() => setOpen(false)} />}
      <nav aria-label={label} className={`side${open ? ' open' : ''}`}>
        <div className="side-head">
          {brand}
          {open && <IconButton label="Close navigation" onClick={() => setOpen(false)}><IX size={16} /></IconButton>}
        </div>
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
    </div>
  );
}

/** Sidebar entry: a link when `href` is set, otherwise a button. */
export function NavItem({ href, icon, count, active, onClick, children }: {
  href?: string; icon?: ReactNode; count?: ReactNode; active?: boolean; onClick?: () => void; children: ReactNode;
}) {
  const inner = <>{icon}{children}{count !== undefined && count !== null && <span className="n">{count}</span>}</>;
  return href
    ? <UILink className="nav" href={href} onClick={onClick} aria-current={active ? 'page' : undefined}>{inner}</UILink>
    : <button type="button" className="nav" onClick={onClick}>{inner}</button>;
}

export const NavLabel = ({ children }: { children: ReactNode }) => <div className="nav-label">{children}</div>;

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
        <button type="button" className="side-user-btn" aria-haspopup="menu" aria-expanded={open} aria-label={label}>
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
