import { AppShell, Empty, NavItem, PageHeader, UIProvider, useApp, useTitle, IChart, IServer, IPulse } from '@pipeville/ui';
import { demoAccountHref, demoApps } from '../../demoApps';

// Every app passes the suite's app list and names itself once on UIProvider; AppShell, useApp and useTitle
// read them from there.
export default function Example() {
  return (
    <UIProvider app="watchtower" apps={demoApps} accountHref={demoAccountHref}>
      <AppShell
        pathname="/sites"
        user={{ name: 'Maya Lindqvist', email: 'maya@pipeville.io' }}
        onSignOut={() => {}}
        nav={
          <>
            <NavItem href="#sites" icon={<IServer size={16} />} active>Sites</NavItem>
            <NavItem href="#monitoring" icon={<IChart size={16} />}>Monitoring</NavItem>
            <NavItem href="#uptime" icon={<IPulse size={16} />}>Uptime</NavItem>
          </>
        }
      >
        <Sites />
      </AppShell>
    </UIProvider>
  );
}

function Sites() {
  const app = useApp();
  useTitle('Sites'); // tab title: "Sites · Pipeville Watchtower"
  return (
    <>
      <PageHeader title="Sites" description={`${app.fullName}: ${app.description}.`} />
      <Empty title="No sites yet">Add the tracking script to a site to see it here.</Empty>
    </>
  );
}
