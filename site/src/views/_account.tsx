import type { ReactNode } from 'react';
import { Brand, Text, MenuItem, MenuSeparator, ThemeToggle, TopBar, TopBarShell, UserMenu, initials, ILogout, IShield, IUser } from '@pipeville/ui';
import { ME } from './_data';

/** Top bar shell for the signed-in account pages: brand left, email + theme + avatar menu right. */
export function AccountShell({ column = true, children }: { column?: boolean; children: ReactNode }) {
  const topBar = (
    <TopBar brand={<Brand tag="id" href="/account" />}>
      <Text tone="muted" size="sm" truncate className="pv-hide-sm">{ME.email}</Text>
      <ThemeToggle />
      <UserMenu initials={initials(ME.name)} name={ME.name} email={ME.email}>
        <MenuItem href="/account" icon={<IUser size={15} />}>Account</MenuItem>
        <MenuItem href="/admin/users" icon={<IShield size={15} />}>Admin</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
      </UserMenu>
    </TopBar>
  );
  return <TopBarShell topBar={topBar} column={column}>{children}</TopBarShell>;
}
