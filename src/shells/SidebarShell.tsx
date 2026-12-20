import { useId, useState, type ReactNode } from 'react';
import { IconButton } from '../components/Button.js';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { IChevronDown, IChevronUpDown, IMenu, ISearch, IX } from '../icons.js';
import { isMac } from '../internal/platform.js';
import { useStoredFlag } from '../internal/storage.js';
import { cx, UILink } from '../provider.js';
import type { RootProps } from '../internal/props.js';


/**
 * App shell with a left sidebar (collapses to a drawer under 900px) and a main content column.
 * `closeKey` closes the mobile drawer whenever it changes; pass the current pathname.
 * `wide`: the docs variant, a wider sidebar with denser entries for long, grouped navigation.
 * `layout="top-side"`: a top bar across the full width (brand on the left, `topBar` on the right) with the sidebar below it.
 */
export function SidebarShell({ brand, nav, apps, footer, onSearch, searchLabel = 'Search', searchHint, closeKey, label = 'Main', wide, layout = 'side', topBar, className, children }: {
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
  /** Extra classes on the shell's root. */
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Close the drawer when the page changes (adjusting state during render, not in an effect).
  const [lastKey, setLastKey] = useState(closeKey);
  if (closeKey !== lastKey) { setLastKey(closeKey); setOpen(false); }
  const hint = searchHint === undefined ? (isMac() ? '⌘K' : 'Ctrl K') : searchHint;
  const top = layout === 'top-side';
  const menuButton = <IconButton label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><IMenu size={18} /></IconButton>;
  const searchButton = onSearch ? <IconButton label={searchLabel} onClick={onSearch}><ISearch size={16} /></IconButton> : <span className="pv-icon-slot" />;
  const side = (
    <>
      {/* Tapping the scrim is a pointer shortcut; keyboard users have the Close button. */}
      {/* eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions */}
      {open && <div className="pv-side-scrim" onClick={() => setOpen(false)} />}
      <nav aria-label={label} className={`pv-side${open ? ' pv-open' : ''}`}>
        {(!top || open) && (
          <div className="pv-side-head">
            {top ? <span /> : brand}
            {open && <IconButton label="Close navigation" onClick={() => setOpen(false)}><IX size={16} /></IconButton>}
          </div>
        )}
        {onSearch && (
          <button type="button" className="pv-side-search" onClick={onSearch}>
            <ISearch size={14} /><span>{searchLabel}</span>{hint && <span className="pv-mono pv-text-2xs">{hint}</span>}
          </button>
        )}
        <div className="pv-navs">{nav}</div>
        {(apps || footer) && (
          <div className="pv-side-bottom">
            {apps}
            {footer && <div className="pv-side-foot">{footer}</div>}
          </div>
        )}
      </nav>
      <main className="pv-main" id="main">{children}</main>
    </>
  );
  if (top) {
    return (
      <div className={cx('pv-admin pv-admin-top', wide && 'pv-admin-wide', className)}>
        <header className="pv-admin-topbar">
          <span className="pv-admin-topbar-menu">{menuButton}</span>
          {brand}
          <div className="pv-admin-topbar-right">
            {topBar}
            <span className="pv-admin-topbar-menu">{onSearch && searchButton}</span>
          </div>
        </header>
        <div className="pv-admin-body">{side}</div>
      </div>
    );
  }
  return (
    <div className={cx('pv-admin', wide && 'pv-admin-wide', className)}>
      <div className="pv-mobile-bar">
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
export function NavItem({ href, icon, count, active, disabled, onClick, className, children }: {
  href?: string; icon?: ReactNode; count?: ReactNode; active?: boolean; className?: string;
  /** Shown but not usable: no link, no click, dimmed. */
  disabled?: boolean;
  onClick?: () => void; children: ReactNode;
}) {
  const inner = <>{icon}{children}{count !== undefined && count !== null && <span className="pv-n">{count}</span>}</>;
  if (disabled) return href ? <span className={cx('pv-nav', className)} aria-disabled="true">{inner}</span> : <button type="button" className={cx('pv-nav', className)} aria-disabled="true" disabled>{inner}</button>;
  return href
    ? <UILink className={cx('pv-nav', className)} href={href} onClick={onClick} aria-current={active ? 'page' : undefined}>{inner}</UILink>
    : <button type="button" className={cx('pv-nav', className)} onClick={onClick}>{inner}</button>;
}

type NavLabelOwn = { children: ReactNode };
export const NavLabel = ({ children, className, ...rest }: NavLabelOwn & RootProps<'div', NavLabelOwn>) => <div {...rest} className={cx('pv-nav-label', className)}>{children}</div>;

/**
 * A labelled group of NavItems. `collapsible` turns the label into a toggle (aria-expanded) that folds the group; the
 * open state is remembered per browser under `storageKey` (default: the label, when it is a string). Without
 * `collapsible` it is a NavLabel followed by its items.
 */
export function NavGroup({ label, collapsible, defaultOpen = true, storageKey, className, children }: {
  label: ReactNode;
  collapsible?: boolean;
  /** Open on first visit. Default true. */
  defaultOpen?: boolean;
  /** localStorage key for the remembered state; pass `false` to not remember. */
  storageKey?: string | false;
  className?: string;
  children: ReactNode;
}) {
  const key = storageKey === false ? undefined : `pv-nav-group:${storageKey ?? (typeof label === 'string' ? label : '')}`;
  const remember = collapsible && key && key !== 'pv-nav-group:' ? key : undefined;
  const [stored, setOpen] = useStoredFlag(remember, defaultOpen);
  const open = collapsible ? stored : true;
  const id = useId();
  const toggle = () => setOpen(!open);
  if (!collapsible) return <div className={cx('pv-nav-group', className)}><div className="pv-nav-label">{label}</div>{children}</div>;
  return (
    <div className={cx('pv-nav-group', className)} data-state={open ? 'open' : 'closed'}>
      <button type="button" className="pv-nav-label pv-nav-group-toggle" aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="nav-group-label">{label}</span>
        <IChevronDown size={12} className="pv-nav-group-chevron" aria-hidden />
      </button>
      <div className="pv-nav-group-items" id={id} hidden={!open}>{children}</div>
    </div>
  );
}

/** Signed-in user block for the sidebar footer. */
export function SidebarUser({ initials, name, meta, actions }: { initials: string; name: ReactNode; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <>
      <Avatar initials={initials} dark />
      <div className="pv-who">
        <div className="pv-trunc">{name}</div>
        {meta && <div className="pv-mono pv-text-2xs pv-muted">{meta}</div>}
      </div>
      {actions}
    </>
  );
}

/**
 * Signed-in user block for the sidebar footer that opens a menu upwards (account links, sign out, MenuThemeSwitch…).
 * Use it as the whole `footer` of SidebarShell.
 */
export function SidebarUserMenu({ initials, name, meta, avatar, label = 'Account menu', down, className, children }: {
  initials: string; name: ReactNode; meta?: ReactNode; label?: string; className?: string;
  /** Replaces the initials avatar: `<Avatar initials="ML" src={photoUrl} />`. */
  avatar?: ReactNode;
  /** Open the menu downwards: for the block at the top of a SettingsNav rather than a sidebar footer. */
  down?: boolean;
  children: ReactNode;
}) {
  return (
    <Menu
      className={cx('pv-side-user', className)}
      placement={down ? 'bottom-stretch' : 'top-stretch'}
      label={label}
      trigger={(open) => (
        <button type="button" className="pv-side-user-btn" aria-haspopup="menu" aria-expanded={open}>
          {/* The visible name stays part of the button's name (speech input users say what they see). */}
          <span className="pv-sr-only">{label}: </span>
          {avatar ?? <Avatar initials={initials} dark />}
          <span className="pv-who">
            <span className="pv-trunc">{name}</span>
            {meta && <span className="pv-trunc pv-side-user-meta">{meta}</span>}
          </span>
          <IChevronUpDown size={14} />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}
