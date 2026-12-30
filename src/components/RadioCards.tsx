import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../ui-context.js';

export interface RadioCardOption<T extends string> {
  value: T;
  label: ReactNode;
  /** A muted line under the label: what choosing it means. */
  description?: ReactNode;
  /** In front of the label: an icon, a logo. */
  icon?: ReactNode;
  /** At the right end: a price, a Pill. */
  aside?: ReactNode;
  disabled?: boolean;
}

/**
 * A choice of a few options that need explaining, each on a card of its own: a plan, a kind of delivery. As many side by
 * side as fit. For one-word options use SegmentedControl with `kind="radio"`, for many of them Select.
 */
export function RadioCards<T extends string>({ value, onChange, options, label, labelledBy, minWidth = 220, disabled, name, className }: {
  /** The chosen option; null when none is yet. */
  value: T | null;
  onChange: (value: T) => void;
  options: readonly RadioCardOption<T>[];
  /** Accessible name of the group. */
  label?: string;
  /** Id of a visible label instead. */
  labelledBy?: string;
  /** The narrowest a card may get in px before they wrap. */
  minWidth?: number;
  disabled?: boolean;
  /** The field's name in a submitted form. */
  name?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <RadioGroup value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled} name={name} aria-label={label} aria-labelledby={labelledBy}
      className={cx('pv-radio-cards', className)} style={{ '--radio-card-min': `${minWidth}px` } as CSSProperties} data-pv="radio-cards">
      {options.map((o) => (
        <Radio.Root key={o.value} value={o.value} disabled={o.disabled} nativeButton render={<button type="button" />} className="pv-radio-card" data-part="card"
          aria-labelledby={`${id}-${o.value}`} aria-describedby={o.description != null ? `${id}-${o.value}-d` : undefined}>
          <span className="pv-radio-dot" aria-hidden="true" />
          {o.icon != null && <span className="pv-radio-card-icon" data-part="icon">{o.icon}</span>}
          <span className="pv-radio-card-text">
            <span id={`${id}-${o.value}`} className="pv-medium" data-part="label">{o.label}</span>
            {o.description != null && <span id={`${id}-${o.value}-d`} className="pv-radio-card-desc" data-part="description">{o.description}</span>}
          </span>
          {o.aside != null && <span className="pv-radio-card-aside" data-part="aside">{o.aside}</span>}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
