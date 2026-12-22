import { useState, type ReactNode } from 'react';
import { AppBrand, Avatar, Card, Empty, NavGroup, NavItem, PageHeader, SegmentedControl, SidebarShell, IChart, IList, ILogs } from '@pipeville/ui';
import { demoApp } from '../../demoApps';

export default function Example() {
  const [page, setPage] = useState('sales');
  const [company, setCompany] = useState<'north' | 'south'>('north');
  const item = (key: string, label: string, icon: ReactNode) => <NavItem href={`#${key}`} icon={icon} active={page === key} onClick={() => setPage(key)}>{label}</NavItem>;
  return (
    <SidebarShell chrome="dark" layout="top-side" closeKey={page}
      brand={<AppBrand app={demoApp('watchtower')} href="/docs/sidebar-shell" />}
      topBarStart={<SegmentedControl label="Company" size="sm" value={company} onChange={setCompany} options={[{ value: 'north', label: 'North' }, { value: 'south', label: 'South' }]} />}
      topBar={<Avatar initials="ML" />}
      nav={
        <>
          {item('overview', 'Overview', <IChart size={16} />)}
          <NavGroup label="Registers" collapsible defaultOpen={false} storageKey={false} active={page === 'sales' || page === 'costs'}>
            {item('sales', 'Sales', <IList size={16} />)}
            {item('costs', 'Costs', <ILogs size={16} />)}
          </NavGroup>
        </>
      }>
      <PageHeader title="Sales" description="The bar and the sidebar are dark; the page follows the person’s theme." />
      <Card><Empty title="Content goes here">Press Tab from the top of the page for the skip link.</Empty></Card>
    </SidebarShell>
  );
}
