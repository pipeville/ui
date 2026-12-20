import { Button, Card, CardBody, PageBar, Stack, Text, IPlus } from '@pipeville/ui';

// Scroll the frame: the bar stays at the top over a blurred backdrop. In RailShell and SidebarShell it also
// reaches the page's edges; see the RailShell example.
export default function Example() {
  return (
    <Stack gap={0} className="pv-w-full">
      <PageBar crumbs={[{ label: 'Library', href: '#library' }]} title="Autumn leaves" meta="24 images · Saved"
        actions={<><Button variant="secondary" size="sm">Share</Button><Button size="sm"><IPlus size={14} />Add images</Button></>} />
      <Stack gap={12}>
        {Array.from({ length: 8 }, (_, i) => (
          <Card key={i}><CardBody><Text size="sm" tone="muted">Section {i + 1} of the page. Scroll to see the bar stay put.</Text></CardBody></Card>
        ))}
      </Stack>
    </Stack>
  );
}
