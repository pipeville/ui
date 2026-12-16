import { Button, useToast } from '@pipeville/ui';

export default function Example() {
  const toast = useToast();
  return (
    <>
      <Button size="sm" onClick={() => toast('Profile saved')}>Show a toast</Button>
      <Button size="sm" variant="secondary" onClick={() => toast('Sign-out failed. Try again.', 'err')}>Show an error</Button>
    </>
  );
}
