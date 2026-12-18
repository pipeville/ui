import { useState } from 'react';

const TABS = [{ key: 'all', label: 'All', n: 7 }, { key: 'nofa', label: '2FA off', n: 2 }, { key: 'disabled', label: 'Disabled', n: 1 }];

export default function Example() {
  const [tab, setTab] = useState('all');
  return (
    <div role="tablist" aria-label="Filter users" className="pv-seg">
      {TABS.map((t) => (
        <button key={t.key} role="tab" type="button" aria-selected={tab === t.key} onClick={() => setTab(t.key)}>
          {t.label} <span className="pv-n">{t.n}</span>
        </button>
      ))}
    </div>
  );
}
