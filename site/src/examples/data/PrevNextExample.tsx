import { useState } from 'react';
import { PrevNext, Row } from '@pipeville/ui';

export default function Example() {
  const [at, setAt] = useState(3);
  const previous = at > 1 ? () => setAt(at - 1) : null;
  const next = at < 12 ? () => setAt(at + 1) : null;
  return (
    <Row gap={24} wrap>
      <PrevNext label="Runs" previous={previous} next={next}>{at} of 12</PrevNext>
      <PrevNext label="Events" previous={previous} next={next} previousLabel="Newer" nextLabel="Older" />
      <PrevNext label="Run" iconOnly previous={previous} next={next} />
    </Row>
  );
}
