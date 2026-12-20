import { createContext, useContext, useMemo, type AnchorHTMLAttributes, type ComponentPropsWithRef, type ComponentType, type ReactNode } from 'react';
import type { PipevilleApp } from './apps.js';
import { ToastProvider } from './components/Toast.js';
import { ThemeStyle, type PipevilleTheme } from './theming.js';

/** Anything that renders an anchor: the host app's router link, or a plain <a>. */
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

export interface UIConfig {
  /** The app this is (an `apps` id): AppShell, the sign-in screens and useTitle read it. */
  app?: string;
  /** Renders every link the kit draws (brand, nav items, menu items, ButtonLink). Default: plain <a>. */
  link: LinkComponent;
  /** Turns a thrown value into a user-facing message (ErrorAlert, LoadError). */
  errorMessage: (error: unknown) => string;
  /**
   * The app's own brand, for an app that is not in `apps`: its name, mark and tile colour in
   * AppShell, the sign-in screens and the tab title. Wins over the `app` entry it would otherwise come from.
   */
  brand?: AppBrandInfo;
  /**
   * Your suite's apps, in menu order: AppShell's app menu and AppLauncher list them, and `app` is looked up
   * in them. Mark outside tools `external` and apps kept out of menus `hidden`. None: no app menu.
   */
  apps?: PipevilleApp[];
  /** "Your account" in AppShell's account menu (e.g. your sign-in service's account page). None: no item. */
  accountHref?: string;
  /** The sign-in service the sign-in screens name and draw. Default: Pipeville ID. */
  identity?: IdentityInfo;
}

/** UIProvider `identity`: the sign-in service your apps use (AppSignIn, AppSignedOut, SignInButton). */
export interface IdentityInfo {
  /** Its name in the sign-in copy ("Sign in with …"). Default: "Pipeville ID". */
  name?: string;
  /** The `apps` id of the sign-in service itself: its own screens skip "Signs in through …". Default: 'id'. */
  appId?: string;
  /** Mark drawn on SignInButton (18px, inherits the button's text colour). Default: the Pipeville ID mark. */
  mark?: ReactNode;
}

/** UIProvider `brand`: what the kit shows for an app outside the Pipeville suite. */
export interface AppBrandInfo {
  name: string;
  /** Logo on the app's tile (svg or img, drawn at the tile's size). */
  mark?: ReactNode;
  /** The tile's background. Without one the tile is plain. */
  color?: string;
  /** The line under the name (e.g. your company). Default: none. */
  suite?: string | null;
  /** Short product tag for the wordmark on the sign-in screens. */
  tag?: string;
  /** One line: what the app is for (sign-in screen text). */
  description?: string;
}

// eslint-disable-next-line jsx-a11y-x/anchor-has-content -- children arrive in props
const PlainLink: LinkComponent = (props) => <a {...props} />;

export function defaultErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return 'Something went wrong. Try again.';
}

const UICtx = createContext<UIConfig>({ link: PlainLink, errorMessage: defaultErrorMessage });

export const useUI = () => useContext(UICtx);

/** Root provider: names the app and wires its router link and error formatting into the kit; hosts toasts. */
export function UIProvider({ app, link, errorMessage, brand, apps, accountHref, identity, theme, children }: Partial<UIConfig> & {
  /** The app's theme (defineTheme), applied to the whole document. */
  theme?: PipevilleTheme;
  children: ReactNode;
}) {
  const value = useMemo<UIConfig>(
    () => ({ app, link: link ?? PlainLink, errorMessage: errorMessage ?? defaultErrorMessage, brand, apps, accountHref, identity }),
    [app, link, errorMessage, brand, apps, accountHref, identity],
  );
  return (
    <UICtx.Provider value={value}>
      {theme && <ThemeStyle theme={theme} />}
      <ToastProvider>{children}</ToastProvider>
    </UICtx.Provider>
  );
}

/**
 * A link rendered with the app's link component (client-side navigation when one is configured). A `ref` reaches
 * the <a> when that component spreads its props onto it (in React 19 the ref is one of them), as router links do.
 */
export function UILink(props: ComponentPropsWithRef<'a'> & { href: string }) {
  const { link: L } = useUI();
  return <L {...(props as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })} />;
}

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');
