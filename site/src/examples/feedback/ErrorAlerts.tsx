import { useState } from 'react';
import { Button, ErrorAlert, Row, Stack } from '@pipeville/ui';

export default function Example() {
  const [error, setError] = useState<unknown>(null);
  const save = () => {
    try {
      throw new Error('That email address is already used by another account.');
    } catch (e) {
      setError(e);
    }
  };
  return (
    <Stack gap={10} align="start" className="pv-w-full pv-max-w-md">
      <ErrorAlert error={error} />
      <Row>
        <Button size="sm" onClick={save}>Save</Button>
        <Button size="sm" variant="secondary" onClick={() => setError(null)}>Clear</Button>
      </Row>
    </Stack>
  );
}
