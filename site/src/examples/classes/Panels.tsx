import { IChevronRight, IKey, IMail } from '@pipeville/ui';

export default function Example() {
  return (
    <div style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="pv-panel">
        <div className="pv-panel-row"><span>App</span><span style={{ fontWeight: 500 }}>Grafana</span></div>
        <div className="pv-panel-row"><span>Signed in as</span><span>priya@pipeville.io</span></div>
      </div>
      <div className="pv-or">or use another account</div>
      <button type="button" className="pv-alt">
        <IMail size={18} style={{ color: 'var(--muted)' }} />
        <span className="pv-grow">Email me a code <span className="pv-muted">· ma•••@pipeville.io</span></span>
        <IChevronRight size={14} style={{ color: 'var(--faint)' }} />
      </button>
      <button type="button" className="pv-alt">
        <IKey size={18} style={{ color: 'var(--muted)' }} />
        <span className="pv-grow">Use a recovery code</span>
        <IChevronRight size={14} style={{ color: 'var(--faint)' }} />
      </button>
    </div>
  );
}
