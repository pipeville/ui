import { Button, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="toolbar">
        <Button variant="secondary" size="sm">Filter</Button>
        <label className="search"><span className="sr-only">Search</span><input className="in sm" type="search" placeholder="Search (right-aligned)" /></label>
      </div>
      <div className="cols">
        <div className="col-main"><div className="card"><SectionHeader title=".col-main" /><div className="row mut">Grows first, at least 480px.</div></div></div>
        <div className="col-side"><div className="card"><SectionHeader title=".col-side" /><div className="row mut">300px, wraps below.</div></div></div>
      </div>
      <div className="grid-2">
        <div className="panel">.grid-2</div>
        <div className="panel">One column under 640px</div>
      </div>
    </div>
  );
}
