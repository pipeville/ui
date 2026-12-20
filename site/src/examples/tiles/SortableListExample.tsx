import { useState } from 'react';
import { Card, Swatch, Text } from '@pipeville/ui';
import { arrayMove, SortableList } from '@pipeville/ui/dnd';

const LAYERS = [
  { id: 'title', name: 'Title', kind: 'Text', color: '#111113' },
  { id: 'badge', name: 'Sale badge', kind: 'Shape', color: '#e5484d' },
  { id: 'photo', name: 'Product photo', kind: 'Image', color: '#3e63dd' },
  { id: 'glow', name: 'Glow', kind: 'Effect', color: '#f5a524' },
  { id: 'paper', name: 'Paper', kind: 'Background', color: '#d9d3c7' },
];

// A cover's layers, top first: drag a row by its grip, or Tab to a grip and use Space and the arrow keys.
export default function Example() {
  const [layers, setLayers] = useState(LAYERS);
  return (
    <Card padded width="sm">
      <SortableList label="Layers" items={layers} getId={(l) => l.id} itemLabel={(l) => l.name}
        onMove={(from, to) => setLayers((all) => arrayMove(all, from, to))}>
        {(layer, row) => (
          <>
            {row.handle}
            <Swatch color={layer.color} />
            <Text size="sm" grow truncate>{layer.name}</Text>
            <Text size="xs" tone="muted">{layer.kind}</Text>
          </>
        )}
      </SortableList>
    </Card>
  );
}
