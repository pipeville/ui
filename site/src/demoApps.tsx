import { IBell, IBook, IBuilding, IDeploy, IEye, IShield, type PipevilleApp } from '@pipeville/ui';

// The docs site's sample suite. The kit keeps no list of apps: each app passes its own as UIProvider
// `apps`; this one is what the examples and the docs frames use.
export const demoApps: PipevilleApp[] = [
  { id: 'admin', name: 'Admin', tag: 'admin', description: 'Users, groups, app access and the audit log', url: 'https://admin.pipeville.dev/', Icon: IShield, color: 'light-dark(#2B4FE0, #4A68F0)' },
  { id: 'crm', name: 'CRM', tag: 'crm', description: 'Clients, their projects and people', url: 'https://crm.pipeville.dev/', Icon: IBuilding, color: 'light-dark(#B4235A, #C42E66)' },
  { id: 'watchtower', name: 'Watchtower', tag: 'watchtower', description: 'Sites, servers, logs and uptime', url: 'https://watchtower.pipeville.dev/', Icon: IEye, color: 'light-dark(#6D4AE0, #7C5CF0)' },
  { id: 'docs', name: 'Docs', tag: 'docs', description: 'How the suite and its servers work', url: 'https://docs.pipeville.dev/', Icon: IBook, color: 'light-dark(#C2570C, #D2661A)' },
  { id: 'id', name: 'Pipeville ID', tag: 'id', description: 'Sign-in and your account', url: 'https://id.pipeville.dev/', Icon: IShield, color: 'light-dark(#2B4FE0, #4A68F0)', hidden: true },
  { id: 'deploy', name: 'Deploy', tag: 'deploy', description: 'Deployments, containers and servers', url: 'https://deploy.pipeville.dev/', Icon: IDeploy, external: true },
  { id: 'notify', name: 'Notify', tag: 'notify', description: 'Push notifications and topics', url: 'https://notify.pipeville.dev/', Icon: IBell, external: true },
];

export const demoAccountHref = 'https://id.pipeville.dev/account';

/** A sample app by id. */
export const demoApp = (id: string) => demoApps.find((a) => a.id === id)!;
