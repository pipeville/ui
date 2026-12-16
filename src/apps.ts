import type { ComponentType, ReactNode } from 'react';
import type { IconProps } from './icons.js';

/**
 * An app in your suite, as the app menu (AppSwitcher), AppLauncher and AppShell show it. The kit keeps no
 * list of its own: pass yours as UIProvider `apps`, and name the app you are in with UIProvider `app`.
 */
export interface PipevilleApp {
  /** Stable key; UIProvider `app` and AppSwitcher `current` name it. */
  id: string;
  name: string;
  /** The product tag next to the wordmark (Brand `tag`). */
  tag: string;
  /** One short line: what the app is for. */
  description: string;
  /** Where the app opens. Apps are separate sites: links are full page loads. */
  url: string;
  Icon: ComponentType<IconProps>;
  /** The app's colour: its tile in the app menu and the sidebar header (a white icon on top). Tools outside the suite have none. */
  color?: string;
  /** Drawn on the app's tile instead of `Icon`: a logo (svg or img). */
  mark?: ReactNode;
  /**
   * The family the app belongs to: the line under its name in AppBrand and the start of its full name
   * ("Pipeville CRM"). Default "Pipeville"; null for an app that stands alone.
   */
  suite?: string | null;
  /** A tool outside the suite: listed after the apps, marked with ↗, and opens in a new tab. */
  external?: boolean;
  /** Not listed in the app menu or launcher, but still found by UIProvider `app` (e.g. the sign-in app). */
  hidden?: boolean;
}

/** Splits a list into the suite's apps and the outside tools, in their order, leaving out hidden entries. */
export function menuApps(apps: PipevilleApp[]): { apps: PipevilleApp[]; external: PipevilleApp[] } {
  const shown = apps.filter((a) => !a.hidden);
  return { apps: shown.filter((a) => !a.external), external: shown.filter((a) => a.external) };
}
