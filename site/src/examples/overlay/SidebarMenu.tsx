import { MenuItem, MenuSeparator, MenuThemeSwitch, SidebarUserMenu, ILogout, IUser } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="pv-side-foot demo-sidebar-foot">
      <SidebarUserMenu initials="ML" name="Maya Lindqvist" meta="maya@pipeville.io">
        <MenuItem href="/docs/menu" icon={<IUser size={15} />}>My account</MenuItem>
        <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
        <MenuSeparator />
        <MenuThemeSwitch />
      </SidebarUserMenu>
    </div>
  );
}
