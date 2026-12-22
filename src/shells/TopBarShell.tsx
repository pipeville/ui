import type { ReactNode } from 'react';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

type TopBarOwn = { brand: ReactNode; children?: ReactNode };
/** Sticky top bar: brand on the left, anything on the right. */
export function TopBar({ brand, children, className, ...rest }: TopBarOwn & RootProps<'header', TopBarOwn>) {
  return (
    <header {...rest} className={cx('pv-topbar', className)}>
      {brand}
      {children && <div className="pv-topbar-right">{children}</div>}
    </header>
  );
}

type TopBarShellOwn = { topBar?: ReactNode; column?: boolean; wide?: boolean; children: ReactNode };
/**
 * Page under a top bar (account-style pages). By default the content sits in a centered 760px column;
 * `wide` widens it to 1180px (a SettingsLayout or a Bento); `column={false}` leaves layout to the
 * children (e.g. a centered card flow). Without `topBar` the page has no bar (a SettingsLayout whose
 * SettingsNav heading carries the account menu).
 */
export function TopBarShell({ topBar, column = true, wide, children, className, ...rest }: TopBarShellOwn & RootProps<'div', TopBarShellOwn>) {
  return (
    <div {...rest} className={cx('pv-acct', className)}>
      {topBar}
      <main className={column ? (wide ? 'pv-acct-main pv-acct-wide' : 'pv-acct-main') : undefined}>{children}</main>
    </div>
  );
}

/** Avatar button that opens a dropdown menu (see Menu). */
export function UserMenu({ initials, name, email, avatar, label: ownLabel, className, children }: {
  initials: string; name?: ReactNode; email?: ReactNode;
  /** Replaces the initials in the button: `<Avatar initials="ML" src={photoUrl} />`. The button is then named after `name`. */
  avatar?: ReactNode;
  label?: string; className?: string; children: ReactNode;
}) {
  const m = useMessages();
  const label = ownLabel ?? m.accountMenu;
  return (
    <Menu
      className={className}
      label={label}
      header={(name || email) && <><b>{name}</b>{email}</>}
      trigger={(open) => (
        // The visible initials stay part of the button's name (speech input users say what they see).
        <button type="button" className="pv-avatar-btn" aria-haspopup="menu" aria-expanded={open} aria-label={accountName(label, initials, avatar, name)}>
          {avatar ?? <Avatar initials={initials} dark />}
        </button>
      )}
    >
      {children}
    </Menu>
  );
}

/** "Account menu: ML", or with a photo (no visible initials) "Account menu: Maya Lindqvist". */
export function accountName(label: string, initials: string, avatar: ReactNode, name: ReactNode): string {
  return `${label}: ${avatar && typeof name === 'string' && name ? name : initials}`;
}
