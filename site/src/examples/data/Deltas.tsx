import { Delta, formatDuration, Stat, StatGrid } from '@pipeville/ui';

export default function Example() {
  return (
    <StatGrid variant="cards" minWidth={170} className="pv-w-full">
      <Stat label="Visitors" value="12,480" sub={<Delta value={12480} previous={11093}>vs last week</Delta>} />
      <Stat label="Failed requests" value="86" sub={<Delta value={86} previous={41} better="lower">vs last week</Delta>} />
      <Stat label="Load time" value="1.2s" sub={<Delta value={1200} previous={1450} better="lower" format={(ms) => formatDuration(ms, { locale: 'en' })} />} />
      <Stat label="New pages" value="14" sub={<Delta value={14} previous={0} better="neither" />} />
      <Stat label="Conversion" value="3.1%" sub={<Delta value={3.1} previous={2.9}>vs last week</Delta>} loading />
    </StatGrid>
  );
}
