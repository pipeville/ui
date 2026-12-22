import { useState } from 'react';
import { ComboboxField, Stack, IPlus, useToast, type ComboboxOption } from '@pipeville/ui';

const COMPANIES: ComboboxOption[] = [
  { value: 'nordic', label: 'Nordic Timber', hint: 'Oslo', group: 'Suppliers', keywords: '925 110 338' },
  { value: 'lodz', label: 'Łódź Paper Mill', hint: 'Łódź', group: 'Suppliers', keywords: '725 180 11 02' },
  { value: 'harbour', label: 'Harbour Coffee', hint: 'Gdańsk', group: 'Customers', keywords: '584 02 19 921' },
  { value: 'studio', label: 'Studio Møller', hint: 'Aarhus', group: 'Customers', keywords: '31 88 04 12' },
  { value: 'closed', label: 'Old Bakery', hint: 'Closed', group: 'Customers', disabled: true },
];

export default function Example() {
  const [company, setCompany] = useState<string | null>('nordic');
  // The app decides what "recent" means and where to keep it.
  const [recent, setRecent] = useState<string[]>(['harbour']);
  const toast = useToast();
  return (
    <Stack className="pv-w-full pv-max-w-md">
      <ComboboxField label="Company" hint="Try “lodz”, or a tax number: 584." value={company} options={COMPANIES} recent={recent} clearable
        onChange={(value) => {
          setCompany(value);
          if (value) setRecent((r) => [value, ...r.filter((x) => x !== value)].slice(0, 3));
        }}
        actions={[{ icon: <IPlus size={14} />, label: (q) => (q ? `Add “${q}”` : 'Add a company'), onSelect: (q) => toast(`New company: ${q || 'untitled'}`) }]} />
    </Stack>
  );
}
