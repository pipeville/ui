import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Tabs } from '@base-ui/react/tabs';
import type { ReactNode } from 'react';
import { cx } from '../ui-context.js';

export interface SegmentOption<T extends string | number> {
  value: T;
  label: ReactNode;
  /** Small monospace count after the label. */
  count?: ReactNode;
  /** Colors the count (e.g. var(--warn) for something needing attention). */
  countColor?: string;
}

/**
 * Pill-shaped segmented control. `kind="tabs"` filters a view (role tablist); `kind="radio"` picks a
 * form value (role radiogroup). Name it with `label` or `labelledBy`. Values may be strings or numbers;
 * `size="sm"` is the compact one for card headers and toolbars.
 */
export function SegmentedControl<T extends string | number>({ value, onChange, options, kind = 'tabs', size, label, labelledBy, className }: {
  value: T;
  onChange: (v: T) => void;
  options: SegmentOption<T>[];
  kind?: 'tabs' | 'radio';
  size?: 'sm';
  label?: string;
  labelledBy?: string;
  className?: string;
}) {
  const cls = cx('pv-seg', size === 'sm' && 'pv-seg-sm', className);
  const body = (o: SegmentOption<T>) => <>
    {o.label}
    {o.count !== undefined && <span className="pv-n" data-part="count" style={o.countColor ? { color: o.countColor } : undefined}>{o.count}</span>}
  </>;
  // Base UI: roving focus with arrow keys and Home/End; tabs activate on Enter/Space or click, radios on arrow keys.
  if (kind === 'radio') {
    return (
      <RadioGroup value={value} onValueChange={(v) => onChange(v as T)} className={cls} data-pv="segmented" data-kind="radio"
        aria-label={label} aria-labelledby={labelledBy}>
        {options.map((o) => (
          <Radio.Root key={String(o.value)} value={o.value} nativeButton render={<button type="button" />} data-part="segment">{body(o)}</Radio.Root>
        ))}
      </RadioGroup>
    );
  }
  return (
    <Tabs.Root value={value} onValueChange={(v) => onChange(v as T)} className="pv-contents">
      <Tabs.List className={cls} data-pv="segmented" data-kind="tabs" aria-label={label} aria-labelledby={labelledBy}>
        {options.map((o) => (
          <Tabs.Tab key={String(o.value)} value={o.value} data-part="segment">{body(o)}</Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}
