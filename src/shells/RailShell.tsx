import type { ReactNode } from 'react';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { Tooltip } from '../components/Tooltip.js';
import { cx, UILink } from '../provider.js';
import type { RootProps } from '../internal/props.js';

type RailShellOwn = {
  /** The app's mark at the top of the rail (and at the start of the phone bar). Keep it about 40px square. */
  brand?: ReactNode;
  /** RailItem elements. */
  nav: ReactNode;
  /** Above the nav, under the brand: a workspace or brand picker. Hidden on phones. */
  top?: ReactNode;
  /** Bottom of the rail, above the footer: icon-only RailItems, a status dot. Hidden on phones. */
  extras?: ReactNode;
  /** The very bottom: <RailUserMenu/>. Stays at the end of the phone bar. */
  footer?: ReactNode;
  /** Accessible name of the <nav>. */
  label?: string;
  className?: string;
  children: ReactNode;
};

/**
 * App shell with a narrow rail of icon buttons, each with a short caption under its icon: for apps with a
 * handful of top-level places (a studio, a tool) where a full sidebar would take too much room from the work.
 * On phones (under 768px) the rail becomes a bar along the bottom of the screen with the same items.
 */
export function RailShell({ brand, nav, top, extras, footer, label = 'Main', className, children, ...rest }: RailShellOwn & RootProps<'div', RailShellOwn>) {
  return (
    <div {...rest} className={cx('pv-rail-shell', className)} data-pv="rail-shell">
      <nav aria-label={label} className="pv-rail">
        {brand && <div className="pv-rail-brand" data-part="brand">{brand}</div>}
        {top && <div className="pv-rail-top" data-part="top">{top}</div>}
        <div className="pv-rail-items" data-part="items">{nav}</div>
        {(extras || footer) && (
          <div className="pv-rail-bottom" data-part="bottom">
            {extras && <div className="pv-rail-extras" data-part="extras">{extras}</div>}
            {footer && <div className="pv-rail-foot" data-part="footer">{footer}</div>}
          </div>
        )}
      </nav>
      <main className="pv-rail-main" id="main">{children}</main>
    </div>
  );
}

type RailItemOwn = {
  /** The place's address. Without it the item is a button (onClick). */
  href?: string;
  /** About 20px. */
  icon: ReactNode;
  /** The caption under the icon: one short word. Also the item's accessible name. */
  children: ReactNode;
  /** The current place (aria-current="page"). Set it yourself from the path. */
  active?: boolean;
  /** A count on the icon (renders waiting, unread…). Hidden at 0; over 999 shows 999+. */
  badge?: number | null;
  /** What the badge counts, for screen readers: "12 waiting". Default: the number alone. */
  badgeLabel?: (n: number) => string;
  /** Icon only, the caption in a tooltip: for the rail's extras. */
  iconOnly?: boolean;
  /** Shown but not usable. */
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

/**
 * A rail entry: an icon over a one-word caption, a link when `href` is set. As a drop target (useDropTarget
 * from @pipeville/ui/dnd) pass its `ref` and `data-drop`, and it lights up while something can be dropped on it.
 */
export function RailItem({ href, icon, children, active, badge, badgeLabel, iconOnly, disabled, onClick, className, ...rest }: RailItemOwn & RootProps<'a', RailItemOwn>) {
  const n = typeof badge === 'number' && badge > 0 ? badge : 0;
  const inner = (
    <>
      <span className="pv-rail-icon" data-part="icon">
        {icon}
        {n > 0 && <span className="pv-rail-badge" data-part="badge" aria-hidden="true">{n > 999 ? '999+' : n}</span>}
      </span>
      <span className={iconOnly ? 'pv-sr-only' : 'pv-rail-caption'} data-part="caption">{children}</span>
      {n > 0 && <span className="pv-sr-only">, {badgeLabel ? badgeLabel(n) : n}</span>}
    </>
  );
  const cls = cx('pv-rail-item', iconOnly && 'pv-rail-item-icon', className);
  // The root props (ref, data-*, aria-*, handlers) go on whichever element the item renders.
  const own = rest as Record<string, unknown>;
  const el = disabled
    ? <span {...own} className={cls} aria-disabled="true">{inner}</span>
    : href
      ? <UILink {...own} href={href} className={cls} onClick={onClick} aria-current={active ? 'page' : undefined}>{inner}</UILink>
      : <button {...own} type="button" className={cls} onClick={onClick} aria-pressed={active ? true : undefined}>{inner}</button>;
  return iconOnly && !disabled ? <Tooltip content={children} side="right">{el}</Tooltip> : el;
}

type RailUserMenuOwn = {
  initials: string;
  /** Shown at the top of the menu. */
  name?: ReactNode;
  email?: ReactNode;
  label?: string;
  className?: string;
  /** MenuItem, MenuSeparator, MenuThemeSwitch… */
  children: ReactNode;
};

/** The signed-in user at the bottom of a RailShell: an avatar that opens the account menu beside the rail. */
export function RailUserMenu({ initials, name, email, label = 'Account menu', className, children }: RailUserMenuOwn) {
  return (
    <Menu
      className={cx('pv-rail-user', className)}
      placement="right-end"
      label={label}
      header={(name || email) && <><b>{name}</b>{email}</>}
      trigger={(open) => (
        // The visible initials stay part of the button's name (speech input users say what they see).
        <button type="button" className="pv-avatar-btn" aria-haspopup="menu" aria-expanded={open} aria-label={`${label}: ${initials}`}>
          <Avatar initials={initials} dark />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}
