import { useState } from 'react';
import { Card, PickItem, PickList, SplitPane, Text } from '@pipeville/ui';

const FILES = ['index.html', 'styles.css', 'app.ts'];

export default function Example() {
  const [file, setFile] = useState(FILES[0]!);
  return (
    <Card>
      <SplitPane remember="docs-files" defaultSize={220} min={140} max={420} label="Resize the file list"
        start={<PickList>{FILES.map((f) => <PickItem key={f} onClick={() => setFile(f)}>{f}</PickItem>)}</PickList>}
        end={<Text block tone="muted">{file} is open here.</Text>} />
    </Card>
  );
}
