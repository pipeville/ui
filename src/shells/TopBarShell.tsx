import type { ReactNode } from 'react';
import { Avatar } from '../components/display.js';
import { Menu } from '../components/Menu.js';

/** Sticky top bar: brand on the left, anything on the right. */
export function TopBar({ brand, children }: { brand: ReactNode; children?: ReactNode }) {
  return (
    <header className="topbar">
      {brand}
      {children && <div className="topbar-right">{children}</div>}
    </header>
  );
}

/**
 * Page under a top bar (account-style pages). By default the content sits in a centered 760px column;
 * `wide` widens it to 1180px (a SettingsLayout or a Bento); `column={false}` leaves layout to the
 * children (e.g. a centered card flow). Without `topBar` the page has no bar (a SettingsLayout whose
 * SettingsNav heading carries the account menu).
 */
export function TopBarShell({ topBar, column = true, wide, children }: { topBar?: ReactNode; column?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <div className="acct">
      {topBar}
      <main className={column ? (wide ? 'acct-main acct-wide' : 'acct-main') : undefined}>{children}</main>
    </div>
  );
}

/** Avatar button that opens a dropdown menu (see Menu). */
export function UserMenu({ initials, name, email, label = 'Account menu', children }: {
  initials: string; name?: ReactNode; email?: ReactNode; label?: string; children: ReactNode;
}) {
  return (
    <Menu
      label={label}
      header={(name || email) && <><b>{name}</b>{email}</>}
      trigger={(open) => (
        <button type="button" className="avatar-btn" aria-haspopup="menu" aria-expanded={open} aria-label={label}>
          <Avatar initials={initials} dark />
        </button>
      )}
    >
      {children}
    </Menu>
  );
}
