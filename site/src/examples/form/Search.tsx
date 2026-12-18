import { SearchInput, Text, useSearch, Stack } from '@pipeville/ui';

const PEOPLE = ['Maya Lindqvist', 'Tomasz Wrona', 'Priya Raman', 'Jonas Becker'];

export default function Example() {
  const { query, setQuery, results, active } = useSearch(PEOPLE, (p) => [p]);
  return (
    <Stack gap={8} className="pv-w-full pv-max-w-sm">
      <SearchInput label="Filter people" placeholder="Filter by name" value={query} onChange={setQuery} />
      {results.map((p) => <Text key={p}>{p}</Text>)}
      {active && !results.length && <Text tone="muted" size="sm">No matches.</Text>}
    </Stack>
  );
}
