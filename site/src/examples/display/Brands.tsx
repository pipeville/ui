import { Brand, Row, IKey, IChart } from '@pipeville/ui';

export default function Example() {
  return (
    <Row gap={32} wrap>
      <Brand />
      <Brand tag="id" />
      <Brand tag="dash" small caret={false} />
      <Brand tag="ui" href="/" />
      <Brand tag="id" icon={<IKey />} />
      <Brand tag="dash" small icon={<IChart />} />
    </Row>
  );
}
