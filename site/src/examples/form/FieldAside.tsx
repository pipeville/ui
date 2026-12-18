import { Button, Field } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="pv-w-full pv-max-w-sm">
      <Field label="Password" type="password" autoComplete="current-password"
        aside={<Button variant="link">Forgot password?</Button>} />
    </div>
  );
}
