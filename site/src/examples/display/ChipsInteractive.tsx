import { useState } from 'react';
import { Button, Chip, ChipList, Stack } from '@pipeville/ui';

export default function Example() {
  const [groups, setGroups] = useState(['admins', 'ops', 'editors']);
  return (
    <Stack>
      <ChipList>
        <Chip href="/docs/chip">linked</Chip>
        <Chip href="/docs/chip">groups</Chip>
      </ChipList>
      <ChipList empty="No groups. Click reset.">
        {groups.map((g) => (
          <Chip key={g} removeLabel={`Remove ${g}`} onRemove={() => setGroups((x) => x.filter((y) => y !== g))}>{g}</Chip>
        ))}
      </ChipList>
      {!groups.length && <Button variant="ghost" onClick={() => setGroups(['admins', 'ops', 'editors'])}>Reset</Button>}
    </Stack>
  );
}
