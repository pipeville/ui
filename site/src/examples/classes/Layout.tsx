import { Button, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="pv-toolbar">
        <Button variant="secondary" size="sm">Filter</Button>
        <label className="pv-search"><span className="pv-sr-only">Search</span><input className="pv-in pv-sm" type="search" placeholder="Search (right-aligned)" /></label>
      </div>
      <div className="pv-cols">
        <div className="pv-col-main"><div className="pv-card"><SectionHeader title=".pv-col-main" /><div className="pv-row pv-mut">Grows first, at least 480px.</div></div></div>
        <div className="pv-col-side"><div className="pv-card"><SectionHeader title=".pv-col-side" /><div className="pv-row pv-mut">300px, wraps below.</div></div></div>
      </div>
      <div className="pv-grid-2">
        <div className="pv-panel">.pv-grid-2</div>
        <div className="pv-panel">One column under 640px</div>
      </div>
    </div>
  );
}
