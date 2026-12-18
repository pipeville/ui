import { Card, ErrorAlert, LoadError, Stack, UIProvider } from '@pipeville/ui';

class ApiError extends Error {
  constructor(public code: string) { super(code); }
}

// Map your API's error codes to friendly text once, at the root.
const errorMessage = (e: unknown) =>
  e instanceof ApiError && e.code === 'rate_limited' ? 'Too many attempts. Wait a minute and try again.' : 'Something went wrong.';

export default function Example() {
  const error = new ApiError('rate_limited');
  return (
    <UIProvider errorMessage={errorMessage}>
      <Stack className="pv-w-full pv-max-w-md">
        <ErrorAlert error={error} />
        <Card><LoadError error={error} onRetry={() => {}} /></Card>
      </Stack>
    </UIProvider>
  );
}
