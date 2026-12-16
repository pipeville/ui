import { Button } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Button variant="secondary" size="sm">Edit</Button>
      <Button variant="secondary" size="sm" destructive>Disable user</Button>
      <Button variant="ghost" destructive>Turn off two-step verification</Button>
    </>
  );
}
