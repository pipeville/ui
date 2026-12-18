import { Card, Empty, IInbox, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <Card><Empty size="sm" icon={<IInbox size={16} />}>No deploys in this range.</Empty></Card>
      <Card><Empty icon={<IInbox size={18} />} title="No projects yet">Projects you add show up here.</Empty></Card>
      <Empty size="lg" icon={<IInbox size={24} />} title="Nothing here yet">Connect a Cloudflare account to see your sites and workers.</Empty>
    </Stack>
  );
}
