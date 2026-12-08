import type { ComponentType } from 'react';
import { IChart, IPulse, IServer, IShield, type IconProps } from './icons';

/** A Pipeville app, as listed in the app menu (AppSwitcher). */
export interface PipevilleApp {
  /** Stable key; pass it as `current` from the app itself. */
  id: string;
  name: string;
  /** One short line: what the app is for. */
  description: string;
  /** Where the app opens. Apps are separate sites: links are full page loads, sign-in carries over through Pipeville ID. */
  url: string;
  Icon: ComponentType<IconProps>;
}

/** Every Pipeville app, in menu order. */
export const pipevilleApps: PipevilleApp[] = [
  { id: 'id', name: 'Pipeville ID', description: 'Accounts, groups and app access', url: 'https://id.pipeville.dev/', Icon: IShield },
  { id: 'monitoring', name: 'Monitoring', description: 'VPS, services and collection runs', url: 'https://monitoring.pipeville.dev/', Icon: IServer },
  { id: 'analytics', name: 'Analytics', description: 'Site traffic, events and leads', url: 'https://analytics.pipeville.dev/', Icon: IChart },
  { id: 'uptime', name: 'Uptime', description: 'Endpoint checks and incidents', url: 'https://uptime.pipeville.dev/', Icon: IPulse },
];
