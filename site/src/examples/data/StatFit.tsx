import { Stat, StatGrid } from '@pipeville/ui';

export default function Example() {
  return (
    <StatGrid minWidth={130} className="pv-w-full">
      {[['Net', '14,813.49'], ['VAT', '3,407.10'], ['Gross', '18,220.59'], ['Paid', '1,552.99'], ['Due', '16,667.60']].map(([label, value]) => <Stat key={label} size="xs" label={label} value={value} />)}
    </StatGrid>
  );
}
