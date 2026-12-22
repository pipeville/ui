import { createContext, useContext, type AnchorHTMLAttributes, type ComponentPropsWithRef, type ComponentType, type ReactNode } from 'react';
import type { PipevilleApp } from './apps.js';
import { en, type UIMessages } from './messages.js';

// The context behind UIProvider and what reads it. Apart from provider.tsx, so the components UIProvider itself
// renders (the toast host) can read it without importing the provider back.

/** Anything that renders an anchor: the host app's router link, or a plain <a>. */
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

export interface UIConfig {
  /** The app this is (an `apps` id): AppShell, the sign-in screens and useTitle read it. */
  app?: string;
  /** Renders every link the kit draws (brand, nav items, menu items, ButtonLink). Default: plain <a>. */
  link: LinkComponent;
  /** Turns a thrown value into a user-facing message (ErrorAlert, LoadError). */
  errorMessage: (error: unknown) => string;
  /** The separate problems inside a thrown value (a server that refuses a form for four reasons): ErrorAlert lists them under the message. */
  errorDetails?: (error: unknown) => string[] | null | undefined;
  /**
   * The message of each form field a thrown value is about, by field name (a server's validation answer): FormDialog
   * hands them to its fields and leaves the rest in its alert.
   */
  fieldErrors?: (error: unknown) => Record<string, string> | null | undefined;
  /**
   * The language numbers and dates are written (and read) in, e.g. "pl". A `locale` prop on a component wins.
   * Default: the browser's. It does not translate the kit's own text: that is `messages`.
   */
  locale?: string;
  /** The kit's own words. UIProvider takes any part of it; the rest stays English. */
  messages: UIMessages;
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
export const PlainLink: LinkComponent = (props) => <a {...props} />;

/** An Error's message, a thrown string, or `fallback` (UIProvider passes the `genericError` message). */
export function defaultErrorMessage(error: unknown, fallback: string = en.genericError): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

/** What UIProvider hands to the kit. Read it with useUI, useMessages or useLocale. */
export const UICtx = createContext<UIConfig>({ link: PlainLink, errorMessage: (e) => defaultErrorMessage(e), messages: en });

export const useUI = () => useContext(UICtx);

/** The kit's own words in the app's language (UIProvider `messages` over the English ones). */
export const useMessages = (): UIMessages => useContext(UICtx).messages;

/** The locale to format with: a component's own `locale` prop, else UIProvider's. Undefined means the browser's. */
export function useLocale(own?: string): string | undefined {
  const { locale } = useContext(UICtx);
  return own ?? locale;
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
