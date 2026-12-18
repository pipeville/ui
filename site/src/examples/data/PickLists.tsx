import { useState } from 'react';
import { Identity, Pill, PickItem, PickList, Text } from '@pipeville/ui';

const PEOPLE = [
  { id: '1', name: 'Maya Lindqvist', email: 'maya@pipeville.io', ini: 'ML' },
  { id: '2', name: 'Tomasz Wrona', email: 'tomasz@pipeville.io', ini: 'TW' },
  { id: '3', name: 'Leo Martin', email: 'leo@pipeville.io', ini: 'LM', disabled: true },
];

export default function Example() {
  const [members, setMembers] = useState<string[]>(['1']);
  return (
    <div className="pv-w-full pv-max-w-md">
      <PickList>
        {PEOPLE.map((p) => (
          <PickItem key={p.id} disabled={members.includes(p.id)} onClick={() => setMembers((m) => [...m, p.id])}>
            <Identity size="sm" name={p.name} detail={p.email} initials={p.ini} grow />
            {members.includes(p.id) ? <Text tone="muted" size="sm">Member</Text> : p.disabled ? <Pill>Disabled</Pill> : null}
          </PickItem>
        ))}
      </PickList>
    </div>
  );
}
