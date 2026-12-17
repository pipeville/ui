import { Card, CardBody, JsonView } from '@pipeville/ui';

const payload = {
  clientId: 'pipeville-analytics',
  grantedAt: '2026-12-16T14:15:03Z',
  scopes: ['openid', 'profile', 'watchtower:read'],
  remember: true,
  session: { id: 'ses_81f2', ip: '203.0.113.24', device: { browser: 'Firefox 133', os: 'Windows 11' } },
  redirectUri: 'https://watchtower.pipeville.dev/auth/callback',
  previousGrant: null,
};

export default function Example() {
  return (
    <Card>
      <CardBody>
        <JsonView value={payload} collapseFrom={2} raw />
      </CardBody>
    </Card>
  );
}
