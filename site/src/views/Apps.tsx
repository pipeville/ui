import { AppLogo, ButtonLink, ChipList, Chip, Row, Stack, StatusDot, Text, IPlus } from '@pipeville/ui';
import { AdminShell, PageHead } from './_admin';
import { APPS, GROUPS } from './_data';
import { fmtAgo, hostOf } from './_lib';

/** Registered OIDC clients as a card grid, with the groups allowed to use each. */
export default function Apps() {
  return (
    <AdminShell active="/admin/apps">
      <PageHead title="Apps" description={<>OIDC clients that sign in through <Text mono size="sm" tone="default">https://id.pipeville.io</Text></>}
        actions={<ButtonLink size="sm" href="/admin/apps/new"><IPlus size={14} />Register app</ButtonLink>} />
      <div className="view-app-grid">
        {APPS.map((c) => {
          const gs = GROUPS.filter((g) => g.apps.includes(c.clientId));
          return (
            <a key={c.clientId} className="app-card" href="#" onClick={(e) => e.preventDefault()}>
              <Row gap={12}>
                <AppLogo name={c.name} />
                <Stack gap={0} grow>
                  <Text size="md" weight="semibold" truncate>{c.name}</Text>
                  <Text mono size="xs" tone="muted" truncate>{hostOf(c.uri)}</Text>
                </Stack>
                <StatusDot tone={c.enabled ? 'ok' : 'off'} label={c.enabled ? 'Enabled' : 'Disabled'} />
              </Row>
              <ChipList empty={<Text tone="warn">No groups allowed yet</Text>}>{gs.map((g) => <Chip key={g.id}>{g.name}</Chip>)}</ChipList>
              <span className="pv-foot"><Text mono truncate>{c.clientId}</Text><Text nowrap>{c.enabled ? `${c.type} · ${fmtAgo(c.createdAt).toLowerCase()}` : 'disabled'}</Text></span>
            </a>
          );
        })}
      </div>
    </AdminShell>
  );
}
