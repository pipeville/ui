import { Button, Row, Spinner, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Spinner label="Loading" />
      <Text tone="muted" size="sm"><Row as="span" gap={10}><Spinner /> Loading sign-in…</Row></Text>
      <Text tone="accent"><Spinner /></Text>
      <Button variant="secondary" size="sm" busy>Sending</Button>
    </>
  );
}
