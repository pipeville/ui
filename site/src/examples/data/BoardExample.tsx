import { useState } from 'react';
import { Pill, Spacer, Text } from '@pipeville/ui';
import { Board, type BoardColumn } from '@pipeville/ui/board';

type Stage = 'todo' | 'doing' | 'done';
interface Task { id: string; title: string; stage: Stage }

const COLUMNS: BoardColumn<Stage>[] = [
  { id: 'todo', title: 'To do', empty: 'Nothing waiting.' },
  { id: 'doing', title: 'Doing' },
  { id: 'done', title: 'Done', empty: 'Drop finished work here.' },
];

export default function Example() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Write the brief', stage: 'done' },
    { id: '2', title: 'Design the landing page', stage: 'doing' },
    { id: '3', title: 'Set up analytics', stage: 'todo' },
    { id: '4', title: 'Collect testimonials', stage: 'todo' },
  ]);
  const columns = COLUMNS.map((c) => ({
    ...c,
    header: <><Pill tone={c.id === 'done' ? 'ok' : c.id === 'doing' ? 'warn' : 'off'} dot>{c.title}</Pill><Spacer /><Text size="xs" tone="muted">{tasks.filter((t) => t.stage === c.id).length}</Text></>,
  }));
  return (
    <Board label="Tasks" columns={columns} items={tasks} getId={(t) => t.id} getColumn={(t) => t.stage} getLabel={(t) => t.title}
      // Nothing goes back to "To do" once started.
      canMove={(t, to) => !(to === 'todo' && t.stage !== 'todo')}
      onMove={async (t, to) => {
        await new Promise((r) => setTimeout(r, 300)); // a save
        setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, stage: to } : x)));
      }}
      renderItem={(t) => <Text size="sm" weight="medium">{t.title}</Text>} />
  );
}
