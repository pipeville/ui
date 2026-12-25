import { Children, Fragment, isValidElement, useRef, useState, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { Tooltip } from '../components/Tooltip.js';
import { IMore } from '../icons.js';
import { Modal } from '../internal/Modal.js';
import { useMediaQuery } from '../internal/media.js';
import { SkipLink } from '../internal/SkipLink.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { accountName } from './TopBarShell.js';
import type { RootProps } from '../internal/props.js';

type RailShellOwn = {
  /** The app's mark at the top of the rail, about 40px square. Not shown on phones. */
  brand?: ReactNode;
  /** RailItem elements. */
  nav: ReactNode;
  /** Above the nav, under the brand: a workspace or brand picker. In the More sheet on phones. */
  top?: ReactNode;
  /** Bottom of the rail, above the footer: icon-only RailItems, a status dot. In the More sheet on phones. */
  extras?: ReactNode;
  /** The very bottom: <RailUserMenu/>. At the top of the More sheet on phones. */
  footer?: ReactNode;
  /** Accessible name of the <nav>. */
  label?: string;
  /** On phones: how many nav items fit in the bottom bar. The rest, the top, extras and footer go in a More sheet. Default 4. */
  barItems?: number;
  /** The phone bar's last button. Default "More". */
  moreLabel?: string;
  className?: string;
  children: ReactNode;
};

/** The nav's items, with fragments opened up, so the phone bar can split them. */
function flatten(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((c) => (isValidElement(c) && c.type === Fragment ? flatten((c as ReactElement<{ children?: ReactNode }>).props.children) : [c]));
}
type ItemProps = { active?: boolean; badge?: number | null };
const propsOf = (c: ReactNode): ItemProps => (isValidElement(c) ? (c.props as ItemProps) : {});

/**
 * App shell with a narrow rail of icon buttons, each with a short caption under its icon: for apps with a
 * handful of top-level places (a studio, a tool) where a full sidebar would take too much room from the work.
 * On phones (under 768px) the rail becomes a bar along the bottom of the screen with the same items.
 */
export function RailShell({ brand, nav, top, extras, footer, label: ownLabel, barItems = 4, moreLabel: ownMore, className, children, ...rest }: RailShellOwn & RootProps<'div', RailShellOwn>) {
  const m = useMessages();
  const label = ownLabel ?? m.mainNavigation;
  const moreLabel = ownMore ?? m.more;
  const main = useRef<HTMLElement>(null);
  const phone = useMediaQuery('(max-width: 767px)');
  return (
    <div {...rest} className={cx('pv-rail-shell', className)} data-pv="rail-shell">
      <SkipLink main={main} />
      {phone ? (
        <PhoneBar nav={nav} top={top} extras={extras} footer={footer} label={label} barItems={barItems} moreLabel={moreLabel} />
      ) : (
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
      )}
      <main className="pv-rail-main" id="main" ref={main} tabIndex={-1}>{children}</main>
    </div>
  );
}

/**
 * Phones: the first `barItems` places in a bar along the bottom, and More for everything else. More lights up when
 * the current place is in it, and shows a dot when one of its places has a count.
 */
function PhoneBar({ nav, top, extras, footer, label, barItems, moreLabel }: Pick<RailShellOwn, 'nav' | 'top' | 'extras' | 'footer'> & { label: string; barItems: number; moreLabel: string }) {
  const [open, setOpen] = useState(false);
  const items = flatten(nav);
  // Everything fits: no More (unless there is something else to show in it).
  const hasMoreStuff = !!(top || extras || footer);
  const cut = items.length <= barItems + (hasMoreStuff ? 0 : 1) ? items.length : barItems;
  const shown = items.slice(0, cut);
  const rest = items.slice(cut);
  const moreActive = rest.some((c) => propsOf(c).active);
  const moreBadge = rest.some((c) => (propsOf(c).badge ?? 0) > 0);
  const needMore = rest.length > 0 || hasMoreStuff;
  // A pick in the sheet (a place, a link) closes it.
  const closeOnPick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a,[data-part="items"] button')) setOpen(false); };
  return (
    <nav aria-label={label} className="pv-rail pv-rail-bar" data-part="bar">
      <div className="pv-rail-items" data-part="items">
        {shown}
        {needMore && (
          <button type="button" className={cx('pv-rail-item', moreActive && 'pv-rail-item-current')} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
            <span className="pv-rail-icon" data-part="icon"><IMore size={20} />{moreBadge && <span className="pv-rail-dot" data-part="badge" aria-hidden="true" />}</span>
            <span className="pv-rail-caption" data-part="caption">{moreLabel}</span>
          </button>
        )}
      </div>
      {open && (
        <Modal part="rail-sheet" label={moreLabel} className="pv-rail-sheet" onClose={() => setOpen(false)}>
          {/* eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions -- only notices clicks on the links inside */}
          <div className="pv-rail-sheet-body" onClick={closeOnPick}>
            {footer && <div className="pv-rail-sheet-foot" data-part="footer">{footer}</div>}
            {top && <div className="pv-rail-sheet-top" data-part="top">{top}</div>}
            {rest.length > 0 && <div className="pv-rail-sheet-items" data-part="items">{rest}</div>}
            {extras && <div className="pv-rail-sheet-extras" data-part="extras">{extras}</div>}
          </div>
        </Modal>
      )}
    </nav>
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
      <span className={cx('pv-rail-caption', iconOnly && 'pv-rail-caption-hidden')} data-part="caption">{children}</span>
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
  /** Replaces the initials in the button: `<Avatar initials="ML" src={photoUrl} />`. The button is then named after `name`. */
  avatar?: ReactNode;
  label?: string;
  className?: string;
  /** MenuItem, MenuSeparator, MenuThemeSwitch… */
  children: ReactNode;
};

/** The signed-in user at the bottom of a RailShell: an avatar that opens the account menu beside the rail. */
export function RailUserMenu({ initials, name, email, avatar, label: ownLabel, className, children }: RailUserMenuOwn) {
  const m = useMessages();
  const label = ownLabel ?? m.accountMenu;
  return (
    <Menu
      className={cx('pv-rail-user', className)}
      placement="right-end"
      label={label}
      header={(name || email) && <><b>{name}</b>{email}</>}
      trigger={(open) => (
        // The visible initials stay part of the button's name (speech input users say what they see).
        <button type="button" className="pv-avatar-btn" aria-haspopup="menu" aria-expanded={open} aria-label={accountName(label, initials, avatar, name)}>
          {avatar ?? <Avatar initials={initials} dark />}
          {/* Only in the phone's More sheet, where there is room: who is signed in. */}
          {(name || email) && <span className="pv-rail-user-who" data-part="who"><b>{name}</b>{email && <span>{email}</span>}</span>}
        </button>
      )}
    >
      {children}
    </Menu>
  );
}
