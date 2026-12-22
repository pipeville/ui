import { useState } from 'react';
import { Card, CardRow, LoadMore, useAction } from '@pipeville/ui';

export default function Example() {
  const [shown, setShown] = useState(3);
  const more = useAction(async () => {
    await new Promise((done) => setTimeout(done, 600));
    setShown((n) => n + 3);
  });
  return (
    <Card className="pv-w-full">
      {Array.from({ length: shown }, (_, i) => <CardRow key={i}>Event {i + 1}</CardRow>)}
      <LoadMore hasMore={shown < 9} busy={more.busy} error={more.error} onLoadMore={more.run} shown={shown} total={9} label="Load older events" end="That’s everything in this range." />
    </Card>
  );
}
