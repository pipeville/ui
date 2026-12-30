import { useState } from 'react';
import { Pill, RadioCards } from '@pipeville/ui';

export default function Example() {
  const [access, setAccess] = useState<'public' | 'members' | 'link'>('public');
  return (
    <RadioCards label="Who can see the page" value={access} onChange={setAccess} options={[
      { value: 'public', label: 'Everyone', description: 'Listed on the site and in search engines.' },
      { value: 'members', label: 'Members', description: 'Only people who signed in.', aside: <Pill>Plus</Pill> },
      { value: 'link', label: 'With the link', description: 'Not listed anywhere.' },
    ]} />
  );
}
