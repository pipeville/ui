import { useState } from 'react';
import { Card, LoadError, SkeletonRows } from '@pipeville/ui';

export default function Example() {
  const [loading, setLoading] = useState(false);
  const retry = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  };
  return (
    <Card className="pv-w-full pv-max-w-md">
      {loading ? <SkeletonRows rows={2} /> : <LoadError error={new Error('The server took too long to answer.')} onRetry={retry} />}
    </Card>
  );
}
