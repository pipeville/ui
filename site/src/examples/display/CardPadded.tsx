import { Button, Card, CardHeader, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Card lg padded="lg" elevated width="sm">
      <CardHeader title="Check your email" subtitle="We sent a sign-in link to maya@pipeville.io." />
      <Button block>Open mail</Button>
      <Text as="p" tone="muted" size="sm" align="center">Didn’t get it? Check spam, or ask for a new one.</Text>
    </Card>
  );
}
