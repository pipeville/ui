import { Button, Card, Empty, Grid, IGroups, IPlus } from '@pipeville/ui';

export default function Example() {
  return (
    <Grid columns="repeat(auto-fit, minmax(240px, 1fr))" gap={16} className="pv-w-full">
      <Card><Empty title="No active sessions" /></Card>
      <Card>
        <Empty icon={<IGroups size={18} />} title="No groups yet"
          action={<Button size="sm"><IPlus size={14} />New group</Button>}>
          Create a group, add people, then allow it to use apps.
        </Empty>
      </Card>
    </Grid>
  );
}
