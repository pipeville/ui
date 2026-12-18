import {
  Brand, Button, Card, CardBody, Field, Grid, Text, MenuItem, MenuSeparator, PageTitle, SectionHeader, ThemeToggle, TopBar, TopBarShell, UserMenu,
  ILogout, IUser,
} from '@pipeville/ui';

export default function Example() {
  const topBar = (
    <TopBar brand={<Brand tag="id" href="/account" />}>
      <Text tone="muted" size="sm" className="pv-hide-sm">maya@pipeville.io</Text>
      <ThemeToggle />
      <UserMenu initials="ML" name="Maya Lindqvist" email="maya@pipeville.io">
        <MenuItem href="/account" icon={<IUser size={15} />}>Account</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<ILogout size={15} />}>Sign out</MenuItem>
      </UserMenu>
    </TopBar>
  );
  return (
    <TopBarShell topBar={topBar}>
      <PageTitle title="Account" subtitle="Your sign-in for Dashboard and Grafana." />
      <Card as="section">
        <SectionHeader title="Profile" lg actions={<Button size="sm" disabled>Save</Button>} />
        <CardBody>
          <Grid columns={2} gap={16}>
            <Field label="Name" defaultValue="Maya Lindqvist" inputClass="pv-md" />
            <Field label="Email" value="maya@pipeville.io" readOnly inputClass="pv-md" />
          </Grid>
        </CardBody>
      </Card>
    </TopBarShell>
  );
}
