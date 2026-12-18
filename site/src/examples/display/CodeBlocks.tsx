import { CodeBlock, CopyButton, Row, Stack, Text } from '@pipeville/ui';

const snippet = '<script defer src="https://analytics.pipeville.dev/pv.js" data-site="dentim"></script>';

export default function Example() {
  return (
    <Stack className="pv-w-full">
      <CodeBlock nowrap>{snippet}</CodeBlock>
      <Row><CopyButton value={snippet} label="Copy snippet" size="sm" /><Text tone="faint" size="xs">Shown once.</Text></Row>
      <CodeBlock scroll>{JSON.stringify({ level: 'info', msg: 'hello', user: { id: 42, plan: 'pro' } }, null, 2)}</CodeBlock>
    </Stack>
  );
}
