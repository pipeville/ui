import { useState } from 'react';
import { MultiComboboxField, Stack, IPlus, useToast, type ComboboxOption } from '@pipeville/ui';

const GROUPS: ComboboxOption[] = [
  { value: 'admins', label: 'Administrators', hint: '4 people', group: 'Everyone' },
  { value: 'editors', label: 'Editors', hint: '12 people', group: 'Everyone' },
  { value: 'lodz', label: 'Łódź office', hint: '23 people', group: 'Offices' },
  { value: 'oslo', label: 'Oslo office', hint: '9 people', group: 'Offices' },
  { value: 'archive', label: 'Archive', hint: 'Closed', group: 'Offices', disabled: true },
];

export default function Example() {
  const [groups, setGroups] = useState<string[]>(['editors', 'lodz']);
  const toast = useToast();
  return (
    <Stack className="pv-w-full pv-max-w-md">
      <MultiComboboxField label="Groups" hint="They get access to every app of the group." placeholder="Add groups" value={groups} onChange={setGroups} options={GROUPS}
        actions={[{ icon: <IPlus size={14} />, label: (q) => (q ? `Create “${q}”` : 'Create a group'), onSelect: (q) => toast(`New group: ${q || 'untitled'}`) }]} />
    </Stack>
  );
}
