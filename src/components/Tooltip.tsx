import { Tooltip as Base } from '@base-ui/react/tooltip';
import { cloneElement, type ReactElement, type ReactNode } from 'react';
import { cx } from '../ui-context.js';
import { useThemeScope } from '../theming.js';

/**
 * A short hint on hover or keyboard focus, on Base UI Tooltip. `children` is the one element it describes
 * (a button, icon button or link that takes a ref and spreads props). Tooltips supplement a visible or
 * accessible name; never put the only label for a control in one. Hovering from one tooltip to the next
 * opens it at once.
 */
export function Tooltip({ content, side = 'top', align = 'center', delay = 500, className, children }: {
  content: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  /** Milliseconds of hover before it opens. Keyboard focus opens it at once. */
  delay?: number;
  className?: string;
  children: ReactElement<Record<string, unknown>>;
}) {
  const scope = useThemeScope();
  return (
    <Base.Root>
      {/* An empty title stops the browser's own tooltip (IconButton sets one) from showing on top of this one. */}
      <Base.Trigger render={cloneElement(children, { title: '' })} delay={delay} />
      <Base.Portal container={scope ?? undefined}>
        <Base.Positioner className="pv-tooltip-positioner" side={side} align={align} sideOffset={6}>
          <Base.Popup className={cx('pv-tooltip', className)} data-pv="tooltip">{content}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
