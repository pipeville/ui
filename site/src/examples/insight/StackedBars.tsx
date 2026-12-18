import { Stack, StackedBar } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={24} className="pv-w-full">
      <StackedBar label="Devices" parts={[{ key: 'desktop', label: 'Desktop', value: 6210 }, { key: 'mobile', label: 'Mobile', value: 3480 }, { key: 'tablet', label: 'Tablet', value: 310 }]} />
      <StackedBar
        label="Lighthouse audits"
        size="lg"
        parts={[
          { key: 'pass', label: 'Passed', value: 38, color: 'var(--ok-dot)' },
          { key: 'avg', label: 'Average', value: 6, color: 'var(--warn)' },
          { key: 'fail', label: 'Failed', value: 3, color: 'var(--danger-ring)' },
        ]}
      />
    </Stack>
  );
}
