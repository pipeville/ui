import { useState } from 'react';
import { Card, IconButton, Prose, Row, Stack, ToolbarSeparator } from '@pipeville/ui';

const MARKS = [['bold', 'Bold', 'B'], ['italic', 'Italic', 'I'], ['heading', 'H2 heading', 'H2'], ['quote', 'Quote', '“”']] as const;

export default function Example() {
  const [on, setOn] = useState<string[]>(['heading']);
  const toggle = (mark: string) => setOn(on.includes(mark) ? on.filter((m) => m !== mark) : [...on, mark]);
  return (
    <Card padded>
      <Stack gap={16}>
        <Row gap={4} role="toolbar" aria-label="Formatting">
          {MARKS.map(([mark, label, text], i) => (
            <Row key={mark} gap={4}>
              {i === 2 && <ToolbarSeparator />}
              <IconButton label={label} pressed={on.includes(mark)} onClick={() => toggle(mark)}>{text}</IconButton>
            </Row>
          ))}
        </Row>
        <Prose>
          <h2>Before the concert</h2>
          <p>Doors open at <strong>18:30</strong>. Read the <a href="#programme">programme</a> first:</p>
          <ul><li>Bach, two motets</li><li>Pärt, <em>Magnificat</em></li></ul>
          <blockquote><p>Silence is part of the piece.</p></blockquote>
          <p>Use the code <code>ADVENT</code> for the second ticket.</p>
        </Prose>
      </Stack>
    </Card>
  );
}
