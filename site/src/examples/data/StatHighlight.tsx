import { IBolt, Stat, StatGrid } from '@pipeville/ui';

export default function Example() {
  return (
    <StatGrid variant="cards" columns={3} className="pv-w-full">
      <Stat size="sm" tone="highlight" label="Revenue · this month" icon={<IBolt size={16} />} value="48 200 zł" sub="+18% vs November" />
      <Stat size="sm" label="Open deals" value="12" sub="4 in proposal" />
      <Stat size="sm" label="Hours to bill" value="36.5" sub="Across 5 projects" />
    </StatGrid>
  );
}
