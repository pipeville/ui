import { Card, Pagination, SectionHeader } from '@pipeville/ui';
import { useState } from 'react';

export default function Example() {
  const [page, setPage] = useState(3);
  return (
    <Card>
      <SectionHeader title="Runs" count="1,204" />
      <Pagination page={page} pageSize={25} total={1204} onChange={setPage} label="Run pages" />
    </Card>
  );
}
