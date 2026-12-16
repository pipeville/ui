import type { ComponentType, ReactNode } from 'react';
import { IBell, IBook, IBuilding, IDeploy, IEye, IShield, type IconProps } from './icons.js';

/** A Pipeville app, as listed in the app menu (AppSwitcher). */
export interface PipevilleApp {
  /** Stable key; pass it as `current` from the app itself. */
  id: string;
  name: string;
  /** The product tag next to the Pipeville wordmark (Brand `tag`). */
  tag: string;
  /** One short line: what the app is for. */
  description: string;
  /** Where the app opens. Apps are separate sites: links are full page loads, sign-in carries over through Pipeville ID. */
  url: string;
  Icon: ComponentType<IconProps>;
  /** The app's colour: its tile in the app menu and the sidebar header (a white icon on top). Tools outside the suite have none. */
  color?: string;
  /** Drawn on the app's tile instead of `Icon`: a logo (svg or img) for an app outside the suite. */
  mark?: ReactNode;
  /**
   * The family the app belongs to: the line under its name in AppBrand and the start of its full name
   * ("Pipeville CRM"). Default "Pipeville"; null for an app that stands alone.
   */
  suite?: string | null;
}

/** Every Pipeville app, in menu order. */
export const pipevilleApps: PipevilleApp[] = [
  { id: 'admin', name: 'Admin', tag: 'admin', description: 'Users, groups, app access and the audit log', url: 'https://admin.pipeville.dev/', Icon: IShield, color: 'var(--app-admin)' },
  { id: 'crm', name: 'CRM', tag: 'crm', description: 'Clients, their projects and people', url: 'https://crm.pipeville.dev/', Icon: IBuilding, color: 'var(--app-crm)' },
  { id: 'watchtower', name: 'Watchtower', tag: 'watchtower', description: 'Sites, servers, logs and uptime', url: 'https://watchtower.pipeville.dev/', Icon: IEye, color: 'var(--app-watchtower)' },
  { id: 'docs', name: 'Docs', tag: 'docs', description: 'How the suite and its servers work', url: 'https://docs.pipeville.dev/', Icon: IBook, color: 'var(--app-docs)' },
];

/**
 * Pipeville ID: the sign-in every app goes through (sign-in, invitations, two-step verification,
 * password reset) and each person's own account. Not in the app menu; AppShell's "Your account"
 * links to it, and its own pages pass `app="id"`.
 */
export const identityApp: PipevilleApp = {
  id: 'id', name: 'Pipeville ID', tag: 'id', description: 'Sign-in and your account', url: 'https://id.pipeville.dev/', Icon: IShield, color: 'var(--app-id)',
};

/**
 * Tools outside the suite that the app menu links to, after the apps. They are not
 * Pipeville apps (no shared sign-in, no `current`) and open in a new tab.
 */
export const externalApps: PipevilleApp[] = [
  { id: 'deploy', name: 'Deploy', tag: 'deploy', description: 'Deployments, containers and servers', url: 'https://deploy.pipeville.dev/', Icon: IDeploy },
  { id: 'notify', name: 'Notify', tag: 'notify', description: 'Push notifications and topics', url: 'https://notify.pipeville.dev/', Icon: IBell },
];

/** The app with this id: one of `pipevilleApps`, or `identityApp`. */
export const findApp = (id: string | undefined) => (id === identityApp.id ? identityApp : pipevilleApps.find((a) => a.id === id));
