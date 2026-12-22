import { ErrorAlert, UIProvider } from '@pipeville/ui';

class Refused extends Error {
  constructor(public issues: string[]) { super('The invoice can’t be sent yet.'); }
}

export default function Example() {
  return (
    <UIProvider errorDetails={(e) => (e instanceof Refused ? e.issues : null)}>
      <ErrorAlert error={new Refused(['The customer has no tax ID.', 'Line 2 has no amount.'])} />
    </UIProvider>
  );
}
