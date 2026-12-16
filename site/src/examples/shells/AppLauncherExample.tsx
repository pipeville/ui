import { AppLauncher, Card, CardBody, SectionHeader, pipevilleApps } from '@pipeville/ui';

/** The apps someone may use: the app menu filtered by their access, plus the tools outside the suite. */
export default function Example() {
  const granted = new Set(['crm', 'watchtower', 'docs']);
  return (
    <Card as="section" aria-labelledby="ex-launcher" width="lg">
      <SectionHeader title="Your apps" id="ex-launcher" lg />
      <CardBody compact>
        <AppLauncher apps={pipevilleApps.filter((a) => granted.has(a.id))} />
      </CardBody>
    </Card>
  );
}
