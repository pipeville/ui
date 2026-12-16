import { createContext, useContext, useMemo, type AnchorHTMLAttributes, type ComponentType, type ReactNode } from 'react';
import { ToastProvider } from './components/Toast.js';
import { ThemeStyle, type PipevilleTheme } from './theming.js';

/** Anything that renders an anchor: the host app's router link, or a plain <a>. */
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

export interface UIConfig {
  /** The Pipeville app this is (`pipevilleApps` id): AppShell, the sign-in screens and useTitle read it. */
  app?: string;
  /** Renders every link the kit draws (brand, nav items, menu items, ButtonLink). Default: plain <a>. */
  link: LinkComponent;
  /** Turns a thrown value into a user-facing message (ErrorAlert, LoadError). */
  errorMessage: (error: unknown) => string;
}

const PlainLink: LinkComponent = (props) => <a {...props} />;

export function defaultErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return 'Something went wrong. Try again.';
}

const UICtx = createContext<UIConfig>({ link: PlainLink, errorMessage: defaultErrorMessage });

export const useUI = () => useContext(UICtx);

/** Root provider: names the app and wires its router link and error formatting into the kit; hosts toasts. */
export function UIProvider({ app, link, errorMessage, theme, children }: Partial<UIConfig> & {
  /** The app's theme (defineTheme), applied to the whole document. */
  theme?: PipevilleTheme;
  children: ReactNode;
}) {
  const value = useMemo<UIConfig>(
    () => ({ app, link: link ?? PlainLink, errorMessage: errorMessage ?? defaultErrorMessage }),
    [app, link, errorMessage],
  );
  return (
    <UICtx.Provider value={value}>
      {theme && <ThemeStyle theme={theme} />}
      <ToastProvider>{children}</ToastProvider>
    </UICtx.Provider>
  );
}

/** A link rendered with the app's link component (client-side navigation when one is configured). */
export function UILink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { link: L } = useUI();
  return <L {...props} />;
}

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');
