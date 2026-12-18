import { Pill } from '@pipeville/ui';

const COLS = { gridTemplateColumns: 'minmax(200px, 2fr) 1fr 1fr' };
const ROWS = [
  { name: 'Maya Lindqvist', email: 'maya@pipeville.io', seen: '4 min ago', status: <Pill tone="admin">Admin</Pill> },
  { name: 'Tomasz Wrona', email: 'tomasz@pipeville.io', seen: '2 h ago', status: <Pill tone="ok">Active</Pill> },
  { name: 'Leo Martin', email: 'leo@pipeville.io', seen: '14 Nov', status: <Pill tone="off">Disabled</Pill>, dim: true },
];

export default function Example() {
  return (
    <div className="pv-table-wrap" style={{ width: '100%' }}>
      <div role="table" aria-label="Users" style={{ minWidth: 520 }}>
        <div role="row" className="pv-tr pv-head" style={COLS}>
          <span role="columnheader">User</span><span role="columnheader">Last sign-in</span><span role="columnheader">Status</span>
        </div>
        {ROWS.map((r) => (
          <div key={r.email} role="row" className={`pv-tr${r.dim ? ' pv-dim' : ''}`} style={COLS}>
            <span role="cell"><b style={{ fontWeight: 500 }}>{r.name}</b> <span className="pv-mut">{r.email}</span></span>
            <span role="cell" className="pv-mut">{r.seen}</span>
            <span role="cell">{r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
