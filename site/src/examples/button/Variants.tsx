import { Button } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="danger">Delete user</Button>
      <Button variant="success">Approve</Button>
      <Button variant="ghost">Remove</Button>
    </>
  );
}
