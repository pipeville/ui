import { Bento, BentoCell, Card, CardBody, KeyValue, SectionHeader, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Bento className="pv-w-full">
      <BentoCell span={2}>
        <Card as="section" aria-labelledby="ex-bento-a">
          <SectionHeader title="Wide tile" id="ex-bento-a" />
          <CardBody><Text tone="muted" size="sm">Spans two columns. Cards in a row stretch to the tallest one.</Text></CardBody>
        </Card>
      </BentoCell>
      <BentoCell rows={2}>
        <Card as="section" aria-labelledby="ex-bento-b">
          <SectionHeader title="Tall tile" id="ex-bento-b" />
          <KeyValue label="Rows">2</KeyValue>
          <KeyValue label="Columns">1</KeyValue>
        </Card>
      </BentoCell>
      <BentoCell>
        <Card as="section" aria-labelledby="ex-bento-c"><SectionHeader title="One" id="ex-bento-c" /></Card>
      </BentoCell>
      <BentoCell>
        <Card as="section" aria-labelledby="ex-bento-d"><SectionHeader title="Two" id="ex-bento-d" /></Card>
      </BentoCell>
    </Bento>
  );
}
