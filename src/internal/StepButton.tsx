import { IChevronLeft, IChevronRight } from '../icons.js';

/** One of the two arrows beside a period or date range field. */
export function StepButton({ back, label, disabled, onClick }: { back?: boolean; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="pv-period-step" data-part={back ? 'previous' : 'next'} aria-label={label} disabled={disabled} onClick={onClick}>
      {back ? <IChevronLeft size={15} /> : <IChevronRight size={15} />}
    </button>
  );
}
