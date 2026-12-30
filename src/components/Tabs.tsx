import { Tabs as Base } from '@base-ui/react/tabs';
import type { ReactNode } from 'react';
import { cx } from '../ui-context.js';

export interface TabItem<T extends string = string> {
  value: T;
  label: ReactNode;
  /** A count or badge after the label. */
  count?: ReactNode;
  disabled?: boolean;
  /** What the tab shows. Leave it out of every tab when the page below draws it. */
  content?: ReactNode;
}

/**
 * Underlined tabs that switch what is shown in place, without an address of their own. For tabs that are pages use
 * TabNav, to filter one list SegmentedControl. Without `value` it keeps the open tab itself, from the first one.
 */
export function Tabs<T extends string>({ label, items, value, defaultValue, onChange, flush, className }: {
  /** Accessible name of the row. */
  label: string;
  items: readonly TabItem<T>[];
  /** Controlled: the open tab. */
  value?: T;
  /** The tab that is open at first. Default: the first. */
  defaultValue?: T;
  onChange?: (value: T) => void;
  /** No rule under the row, as on TabNav. */
  flush?: boolean;
  className?: string;
}) {
  return (
    <Base.Root value={value} defaultValue={value === undefined ? defaultValue ?? items[0]?.value : undefined} onValueChange={(v) => onChange?.(v as T)} className={className} data-pv="tabs">
      <Base.List aria-label={label} className={cx('pv-tab-nav', flush && 'pv-tab-nav-flush')} data-part="list">
        {items.map((t) => (
          <Base.Tab key={t.value} value={t.value} disabled={t.disabled} className="pv-tab-nav-item" data-part="tab">
            {t.label}{t.count !== undefined && t.count !== null && t.count !== '' && <span className="pv-n">{t.count}</span>}
          </Base.Tab>
        ))}
      </Base.List>
      {items.map((t) => t.content !== undefined && <Base.Panel key={t.value} value={t.value} className="pv-tab-panel" data-part="panel">{t.content}</Base.Panel>)}
    </Base.Root>
  );
}
