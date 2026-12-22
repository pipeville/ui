import { useState } from 'react';
import { Button, Stack, Stepper, Text, type StepState } from '@pipeville/ui';

const STEPS = [
  { key: 'documents', title: 'Documents', text: 'Every receipt for March is in.', done: '14 documents' },
  { key: 'bank', title: 'Bank statement', text: 'Match each payment to an invoice.', done: '31 payments matched' },
  { key: 'tax', title: 'Tax', text: 'Check the amounts and pay.', done: 'Paid', waits: 'After the bank statement' },
];

export default function Example() {
  const [at, setAt] = useState(1);
  const state = (i: number): StepState => (i < at ? 'done' : i === at ? 'current' : i === at + 1 && i < 2 ? 'todo' : 'locked');
  return (
    <Stack className="pv-w-full pv-max-w-md">
      <Stepper label="Closing March" steps={STEPS.map((s, i) => ({
        key: s.key, title: s.title, state: state(i), summary: i < at ? s.done : s.waits,
        content: <Stack gap={10}><Text>{s.text}</Text>{i === at && <div><Button size="sm" onClick={() => setAt(at + 1)}>Done</Button></div>}</Stack>,
      }))} />
      <Stepper compact label="Closing March, short" steps={STEPS.map((s, i) => ({ key: s.key, title: s.title, state: state(i) }))} />
    </Stack>
  );
}
