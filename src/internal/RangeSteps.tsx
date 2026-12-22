import type { ReactNode } from 'react';
import { shiftRange, type DateRange, type ISODate } from '../dates.js';
import { useMessages } from '../ui-context.js';
import { StepButton } from './StepButton.js';

/** A date range field between two arrows that go one range back or forward, as far as `min` and `max` let part of it. */
export function RangeSteps({ range, onStep, min, max, disabled, children }: {
  range: DateRange | null; onStep: (range: DateRange) => void; min?: ISODate; max?: ISODate; disabled?: boolean; children: ReactNode;
}) {
  const m = useMessages();
  const to = (by: number) => {
    const next = range && shiftRange(range, by);
    return next && !(min && next.end < min) && !(max && next.start > max) ? next : null;
  };
  const step = (by: number) => { const next = to(by); if (next) onStep(next); };
  return (
    <span className="pv-period" data-pv="range-steps">
      <StepButton back label={m.previousPeriod} disabled={!!disabled || !to(-1)} onClick={() => step(-1)} />
      {children}
      <StepButton label={m.nextPeriod} disabled={!!disabled || !to(1)} onClick={() => step(1)} />
    </span>
  );
}
