import { Button, IDownload, IPlus, IRefresh } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Button size="sm"><IPlus size={14} />Invite user</Button>
      <Button variant="secondary" size="sm"><IDownload size={14} />Export CSV</Button>
      <Button variant="secondary" size="xs"><IPlus size={13} />Add to group</Button>
      <Button variant="ghost"><IRefresh size={14} />Refresh</Button>
    </>
  );
}
