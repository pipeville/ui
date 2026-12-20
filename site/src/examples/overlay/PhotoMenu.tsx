import { Avatar, MenuItem, MenuSeparator, MenuThemeSwitch, Row, UserMenu, ILogout, IUser } from '@pipeville/ui';
import { art } from '../tiles/art';

// A profile photo instead of the initials: pass an Avatar with `src`. The button is then named after `name`.
export default function Example() {
  return (
    <Row justify="end" align="start" className="pv-w-full demo-h-260">
      <UserMenu initials="ML" name="Maya Lindqvist" email="maya@pipeville.io" avatar={<Avatar initials="ML" src={art(6)} />}>
        <MenuItem href="#profile" icon={<IUser size={15} />}>Profile</MenuItem>
        <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
        <MenuSeparator />
        <MenuThemeSwitch />
      </UserMenu>
    </Row>
  );
}
