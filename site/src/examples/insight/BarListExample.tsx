import { BarList, Card, SectionHeader } from '@pipeville/ui';
import { useState } from 'react';

const pages = [['/', 4210], ['/pricing', 1880], ['/blog/vector-logs', 1204], ['/docs/getting-started', 860], ['/contact', 312]] as const;
const top = pages[0][1];
const total = pages.reduce((n, [, v]) => n + v, 0);

export default function Example() {
  const [active, setActive] = useState<string | null>('/pricing');
  return (
    <Card>
      <SectionHeader title="Top pages" count="click one to filter" />
      <BarList
        label="Top pages"
        mono
        active={active}
        onSelect={(k) => setActive(k === active ? null : k)}
        items={pages.map(([path, v]) => ({ key: path, label: path, value: v.toLocaleString(), pct: `${Math.round((v / total) * 100)}%`, share: v / top }))}
      />
    </Card>
  );
}
