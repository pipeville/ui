import { TabNav } from '@pipeville/ui';

export default function Example() {
  return (
    <TabNav
      label="Source"
      items={[
        { href: '#overview', label: 'Overview' },
        { href: '#runs', label: 'Runs', count: '1,204', current: true },
        { href: '#resources', label: 'Resources', count: 38 },
      ]}
    />
  );
}
