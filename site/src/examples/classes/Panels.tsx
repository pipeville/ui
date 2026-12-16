import { IChevronRight, IKey, IMail } from '@pipeville/ui';

export default function Example() {
  return (
    <div style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="panel">
        <div className="panel-row"><span>App</span><span style={{ fontWeight: 500 }}>Grafana</span></div>
        <div className="panel-row"><span>Signed in as</span><span>priya@pipeville.io</span></div>
      </div>
      <div className="or">or use another account</div>
      <button type="button" className="alt">
        <IMail size={18} style={{ color: 'var(--muted)' }} />
        <span className="grow">Email me a code <span className="sub">· ma•••@pipeville.io</span></span>
        <IChevronRight size={14} style={{ color: 'var(--faint)' }} />
      </button>
      <button type="button" className="alt">
        <IKey size={18} style={{ color: 'var(--muted)' }} />
        <span className="grow">Use a recovery code</span>
        <IChevronRight size={14} style={{ color: 'var(--faint)' }} />
      </button>
    </div>
  );
}
