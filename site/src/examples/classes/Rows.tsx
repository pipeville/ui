import { Button, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="pv-card" style={{ width: '100%', maxWidth: 560 }}>
      <SectionHeader title="Sessions" count={2} />
      <div className="pv-row">
        <div className="pv-grow">
          <div style={{ fontWeight: 500 }}>Firefox on macOS</div>
          <div className="pv-mut"><span className="pv-mono" style={{ fontSize: 12 }}>83.24.117.9</span> · active now</div>
        </div>
        <Button variant="secondary" size="xs">Revoke</Button>
      </div>
      <div className="pv-row">
        <div className="pv-grow">
          <div style={{ fontWeight: 500 }}>Safari on iPhone</div>
          <div className="pv-mut"><span className="pv-mono" style={{ fontSize: 12 }}>83.24.117.9</span> · active 3 h ago</div>
        </div>
        <Button variant="secondary" size="xs">Revoke</Button>
      </div>
      <div className="pv-row pv-foot"><span className="pv-mut">Revoking signs the device out right away.</span></div>
    </div>
  );
}
