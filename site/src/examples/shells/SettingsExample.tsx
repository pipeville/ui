import { Card, CardBody, Field, Identity, PageTitle, SectionHeader, SettingsLayout, SettingsNav, SettingsNavItem, IGrid, IShield, IUser } from '@pipeville/ui';

const SECTIONS = [
  { href: '#overview', label: 'Overview', Icon: IGrid },
  { href: '#profile', label: 'Profile', Icon: IUser },
  { href: '#security', label: 'Security', Icon: IShield },
];

export default function Example() {
  const nav = (
    <SettingsNav label="Account" heading={<Identity name="Maya Lindqvist" detail="maya@pipeville.io" avatar="dark" />}>
      {SECTIONS.map(({ href, label, Icon }) => (
        <SettingsNavItem key={href} href={href} icon={<Icon size={16} />} active={href === '#profile'}>{label}</SettingsNavItem>
      ))}
    </SettingsNav>
  );
  return (
    <SettingsLayout nav={nav}>
      <PageTitle title="Profile" subtitle="How you appear across the suite." />
      <Card as="section" aria-labelledby="ex-set-prof">
        <SectionHeader title="Name" id="ex-set-prof" lg />
        <CardBody><Field label="Name" defaultValue="Maya Lindqvist" inputClass="pv-md" /></CardBody>
      </Card>
    </SettingsLayout>
  );
}
