import { useEffect, useState } from 'react';
import { ComboboxField, Stack, type ComboboxOption } from '@pipeville/ui';

// Stands in for your API: 2,480 accounts, 30 at a time.
const ACCOUNTS = Array.from({ length: 2480 }, (_, i) => ({ value: `acc-${i}`, label: `Account ${String(i + 1).padStart(4, '0')}`, hint: i % 3 ? 'EUR' : 'PLN' }));
const search = (q: string, count: number) => {
  const found = ACCOUNTS.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));
  return { rows: found.slice(0, count), total: found.length };
};

export default function Example() {
  const [picked, setPicked] = useState<ComboboxOption | null>({ value: 'acc-1200', label: 'Account 1201', hint: 'PLN' });
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(30);
  const [result, setResult] = useState(() => search('', 30));
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => { setResult(search(query, count)); setLoading(false); }, 350);
    return () => clearTimeout(id);
  }, [query, count]);
  return (
    <Stack className="pv-w-full pv-max-w-md">
      <ComboboxField label="Account" value={picked?.value ?? null} selectedOption={picked} onChange={(_, option) => setPicked(option)}
        options={result.rows} total={result.total} loading={loading}
        onQuery={(q) => { setLoading(true); setQuery(q); setCount(30); }}
        onLoadMore={() => { setLoading(true); setCount((c) => c + 30); }} />
    </Stack>
  );
}
