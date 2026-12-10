import type { ComponentType } from 'react';
import { IBell, IBook, IBuilding, IChart, IDeploy, ILogs, IPulse, IRoute, IServer, IShield, type IconProps } from './icons';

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
}

/** Every Pipeville app, in menu order. */
export const pipevilleApps: PipevilleApp[] = [
  { id: 'id', name: 'Pipeville ID', tag: 'id', description: 'Accounts, groups and app access', url: 'https://id.pipeville.dev/', Icon: IShield, color: 'var(--app-id)' },
  { id: 'monitoring', name: 'Monitoring', tag: 'monitor', description: 'VPS, services and collection runs', url: 'https://monitoring.pipeville.dev/', Icon: IServer, color: 'var(--app-monitoring)' },
  { id: 'analytics', name: 'Analytics', tag: 'analytics', description: 'Site traffic, events and funnels', url: 'https://analytics.pipeville.dev/', Icon: IChart, color: 'var(--app-analytics)' },
  { id: 'logs', name: 'Logs', tag: 'logs', description: 'App and container logs, by project', url: 'https://logs.pipeville.dev/', Icon: ILogs, color: 'var(--app-logs)' },
  { id: 'uptime', name: 'Uptime', tag: 'uptime', description: 'Endpoint checks and incidents', url: 'https://uptime.pipeville.dev/', Icon: IPulse, color: 'var(--app-uptime)' },
  { id: 'crm', name: 'CRM', tag: 'crm', description: 'Clients, their projects and people', url: 'https://crm.pipeville.dev/', Icon: IBuilding, color: 'var(--app-crm)' },
  { id: 'trail', name: 'Trail', tag: 'trail', description: 'Audit log: who changed what, and when', url: 'https://trail.pipeville.dev/', Icon: IRoute, color: 'var(--app-trail)' },
  { id: 'docs', name: 'Docs', tag: 'docs', description: 'How the suite and its servers work', url: 'https://docs.pipeville.dev/', Icon: IBook, color: 'var(--app-docs)' },
];

/**
 * Tools outside the suite that the app menu links to, after the apps. They are not
 * Pipeville apps (no shared sign-in, no `current`) and open in a new tab.
 */
export const externalApps: PipevilleApp[] = [
  { id: 'deploy', name: 'Deploy', tag: 'deploy', description: 'Deployments, containers and servers', url: 'https://deploy.pipeville.dev/', Icon: IDeploy },
  { id: 'notify', name: 'Notify', tag: 'notify', description: 'Push notifications and topics', url: 'https://notify.pipeville.dev/', Icon: IBell },
];

/** The app with this id, if it is one of `pipevilleApps`. */
export const findApp = (id: string | undefined) => pipevilleApps.find((a) => a.id === id);
