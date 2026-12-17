import { Disclosure, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Disclosure summary="How this was collected" remember="docs-example-collected">
      <Text size="sm" tone="muted">Read from the Cloudflare API every 10 minutes by the monitoring agent. Open or close this, then reload the page.</Text>
    </Disclosure>
  );
}
