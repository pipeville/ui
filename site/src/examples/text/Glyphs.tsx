import { Chip, Glyph, IChevronRight, ICheck, IPhone, OptionButton, Panel, Row, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <Panel>
        <Stack gap={10}>
          {[['Your name', 'profile'], ['Your email address', 'email']].map(([text, scope]) => (
            <Row key={scope} gap={10}><Glyph tone="ok"><ICheck size={14} /></Glyph><Text grow>{text}</Text><Chip>{scope}</Chip></Row>
          ))}
        </Stack>
      </Panel>
      <OptionButton>
        <Glyph tone="muted"><IPhone size={18} /></Glyph>
        <Text grow>Use your authenticator app</Text>
        <Glyph tone="faint"><IChevronRight size={14} /></Glyph>
      </OptionButton>
    </Stack>
  );
}
