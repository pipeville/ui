import { IAlert, IBan, IChart, ICheck, IPhone } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <span className="pill pill-ok"><span className="dot" />On</span>
      <span className="pill pill-off"><span className="dot" />Off</span>
      <span className="tile tile-row tile-neutral"><IPhone size={16} /></span>
      <span className="tile tile-round tile-accent"><IChart size={20} /></span>
      <span className="tile tile-round tile-ok"><ICheck size={20} /></span>
      <span className="tile tile-square tile-bad"><IBan size={20} /></span>
      <span className="tile tile-square tile-warn"><IAlert size={20} /></span>
      <span className="context-pill"><IChart size={12} />Continuing to Analytics</span>
      <span className="eyebrow">Other ways to verify</span>
    </>
  );
}
