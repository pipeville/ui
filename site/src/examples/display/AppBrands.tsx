import { AppBrand, AppTile, Row, Stack, externalApps, findApp, pipevilleApps } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={24}>
      <Row gap={32} wrap>
        <AppBrand app={findApp('id')!} href="/docs/brand" />
        <AppBrand app={findApp('watchtower')!} />
        <AppBrand app={findApp('docs')!} />
      </Row>
      <Row gap={10} wrap>
        {[...pipevilleApps, ...externalApps].map((app) => <AppTile key={app.id} app={app} />)}
      </Row>
    </Stack>
  );
}
