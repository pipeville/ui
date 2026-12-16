import { AppSignedOut, UIProvider } from '@pipeville/ui';

// The app's server sends people to /signed-out?error=… when a sign-in fails. AppSignIn (nobody signed in)
// and AppNotFound (unknown path) are the same card with other text.
const signIn = ({ returnTo, another }: { returnTo?: string; another?: boolean } = {}) =>
  `/auth/login?${new URLSearchParams({ ...(returnTo && { returnTo }), ...(another && { prompt: 'login' }) })}`;

export default function Example() {
  return (
    <UIProvider app="crm">
      <AppSignedOut signIn={signIn} error="access_denied" />
    </UIProvider>
  );
}
