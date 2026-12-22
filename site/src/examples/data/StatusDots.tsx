import { Row, Stack, StatusDot, Text } from '@pipeville/ui';

const TONES = ['ok', 'bad', 'warn', 'off', 'accent', 'info'] as const;

export default function Example() {
  return (
    <Stack gap={12}>
      <Row gap={16} wrap>
        {TONES.map((t) => <Row key={t}><StatusDot tone={t} label={t} /><Text size="sm">{t}</Text></Row>)}
      </Row>
      <Row gap={16} wrap>
        <Row><StatusDot tone="ok" live /><Text size="sm">Live</Text></Row>
        <Row><StatusDot tone="bad" live size="lg" /><Text size="sm">Down, large</Text></Row>
        <Row><StatusDot tone="accent" size="sm" /><Text size="sm">Small</Text></Row>
      </Row>
    </Stack>
  );
}
