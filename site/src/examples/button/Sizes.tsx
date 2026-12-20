import { Button } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Button size="xl">Extra large</Button>
      <Button size="lg">Large</Button>
      <Button>Default</Button>
      <Button size="sm">Small</Button>
      <Button size="xs">Extra small</Button>
      <Button variant="secondary" size="lg">Large</Button>
      <Button variant="secondary">Default</Button>
      <Button variant="secondary" size="sm">Small</Button>
      <Button variant="secondary" size="xs">Extra small</Button>
    </>
  );
}
