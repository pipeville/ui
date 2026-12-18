import { IAlert, IBan, IChart, ICheck, IPhone } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <span className="pv-pill pv-pill-ok"><span className="pv-dot" />On</span>
      <span className="pv-pill pv-pill-off"><span className="pv-dot" />Off</span>
      <span className="pv-tile pv-tile-row pv-tile-neutral"><IPhone size={16} /></span>
      <span className="pv-tile pv-tile-round pv-tile-accent"><IChart size={20} /></span>
      <span className="pv-tile pv-tile-round pv-tile-ok"><ICheck size={20} /></span>
      <span className="pv-tile pv-tile-square pv-tile-bad"><IBan size={20} /></span>
      <span className="pv-tile pv-tile-square pv-tile-warn"><IAlert size={20} /></span>
      <span className="pv-context-pill"><IChart size={12} />Continuing to Analytics</span>
      <span className="pv-eyebrow">Other ways to verify</span>
    </>
  );
}
