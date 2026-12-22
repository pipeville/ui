import { CodeBlock, Stack } from '@pipeville/ui';

const snippet = '<script defer src="https://analytics.pipeville.dev/pv.js" data-site="dentim"></script>';

export default function Example() {
  return (
    <Stack className="pv-w-full">
      <CodeBlock nowrap copy copyLabel="Copy snippet">{snippet}</CodeBlock>
      <CodeBlock copy="npm install @pipeville/ui" copyLabel="Copy command">$ npm install @pipeville/ui</CodeBlock>
      <CodeBlock scroll>{JSON.stringify({ level: 'info', msg: 'hello', user: { id: 42, plan: 'pro' } }, null, 2)}</CodeBlock>
    </Stack>
  );
}
