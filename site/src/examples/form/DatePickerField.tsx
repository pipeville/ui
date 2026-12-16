import { useState } from 'react';
import { DatePicker, Field } from '@pipeville/ui';

export default function Example() {
  const [deadline, setDeadline] = useState<string | null>('2027-01-29');
  return (
    <Field label="Deadline" hint="Shortcuts on the left; Clear empties it."
      control={(p) => <DatePicker {...p} value={deadline} onChange={setDeadline} presets clearable />} />
  );
}
