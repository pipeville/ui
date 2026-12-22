import { IGauge, IPulse, IWarning, Stack, Stat, StatGrid } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <StatGrid variant="cards">
        <Stat size="sm" label="Uptime · 24h" icon={<IPulse size={16} />} value="99.98%" sub="Across 12 monitors" />
        <Stat size="sm" label="Response time" icon={<IGauge size={16} />} value={<>212<small> ms</small></>} sub="Average of latest checks" />
        <Stat size="sm" label="Down" icon={<IWarning size={16} />} value="2" sub="Needs attention" tone="bad" />
        <Stat size="sm" label="Paused" value="—" sub="Nothing paused" tone="none" />
      </StatGrid>
      <StatGrid columns={3}>
        <Stat label="Visitors" value="18.2k" sub={<span className="pv-ok-text">+12% vs last period</span>} />
        <Stat label="Page views" value="64.9k" sub={<span className="pv-bad-text">−3%</span>} />
        <Stat label="Bounce rate" value="41%" foot="Updated 2 min ago" />
      </StatGrid>
    </Stack>
  );
}
