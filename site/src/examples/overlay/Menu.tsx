import { MenuItem, MenuSeparator, MenuThemeSwitch, UserMenu, ILogout, IShield, IUser, Row } from '@pipeville/ui';

export default function Example() {
  return (
    <Row justify="end" align="start" className="pv-w-full demo-h-260">
      <UserMenu initials="ML" name="Maya Lindqvist" email="maya@pipeville.io">
        <MenuItem href="/docs/menu" icon={<IUser size={15} />}>Account</MenuItem>
        <MenuItem href="/docs/menu" icon={<IShield size={15} />}>Admin</MenuItem>
        <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
        <MenuSeparator />
        <MenuThemeSwitch />
      </UserMenu>
    </Row>
  );
}
