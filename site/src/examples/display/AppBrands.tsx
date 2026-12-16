import { AppBrand, AppTile, Row, Stack } from '@pipeville/ui';
import { demoApp, demoApps } from '../../demoApps';

export default function Example() {
  return (
    <Stack gap={24}>
      <Row gap={32} wrap>
        <AppBrand app={demoApp('id')} href="/docs/brand" />
        <AppBrand app={demoApp('watchtower')} />
        <AppBrand app={demoApp('docs')} />
      </Row>
      <Row gap={10} wrap>
        {demoApps.filter((a) => !a.hidden).map((app) => <AppTile key={app.id} app={app} />)}
      </Row>
    </Stack>
  );
}
