import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Alert, AppLogo, AuthCard, Avatar, Bento, BentoCell, Breadcrumbs, Button, ButtonLink, CardHeader, CardLoader, CenteredShell, Checkbox, Chip, ChipList,
  CodeInput, Column, Columns, CopyButton, DigitsInput, Disclosure, Empty, ErrorAlert, ExternalLink, Field, FullPageLoader, Grid, Heading, IconButton,
  Identity, Input, KeyValue, LoadError, Loading, Meta, MenuItem, PageHeader, PageTitle, Pagination, Row, SearchInput, Select, SettingsLayout, SettingsNav,
  SettingsNavItem, SkeletonRows, Sparkline, Stack, StatusDot, Switch, TabNav, Text, TextLink, Textarea, Tooltip, TopBar, TopBarShell, UIProvider, UserMenu,
  buttonClass, initials, niceMax, pageWindow, SectionHeader, ChartTooltip, ChartLegend, ChartEmpty, Stat, StatGrid, Card, CardRow, CardBody, CardFoot,
  CodeBlock, Meter, Pill, Panel, PanelRow, IconTile, RowTitle, SettingRow, OptionButton, PickList, PickItem, Kbd, Glyph, Fieldset, Toolbar, Spacer,
  type LinkComponent,
} from '../src/index.js';

describe('Button', () => {
  it('maps variants to classes and data attributes', () => {
    expect(buttonClass()).toBe('btn');
    expect(buttonClass({ variant: 'link', size: 'sm', block: true, destructive: true, className: 'x' })).toBe('btn-ghost btn-link sm btn-block danger x');
    render(<Button variant="secondary" size="xs">Save</Button>);
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b.className).toBe('btn2 xs');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.dataset.variant).toBe('secondary');
  });

  it('disables itself and shows a spinner while busy', async () => {
    const onClick = vi.fn();
    render(<Button busy onClick={onClick}>Save</Button>);
    const b = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    expect(b.getAttribute('aria-busy')).toBe('true');
    expect(b.querySelector('.spinner')).toBeTruthy();
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('ButtonLink goes through the app link, or a plain anchor with reload', () => {
    const Link: LinkComponent = ({ children, ...p }) => <a data-router="" {...p}>{children}</a>;
    render(<UIProvider link={Link}>
      <ButtonLink href="/clients" variant="ghost">Clients</ButtonLink>
      <ButtonLink href="/login" reload>Log in</ButtonLink>
    </UIProvider>);
    const routed = screen.getByRole('link', { name: 'Clients' });
    expect(routed.hasAttribute('data-router')).toBe(true);
    expect(routed.className).toBe('btn-ghost');
    const plain = screen.getByRole('link', { name: 'Log in' });
    expect(plain.hasAttribute('data-router')).toBe(false);
    expect(plain.getAttribute('href')).toBe('/login');
  });

  it('IconButton names itself, titles itself and turns into a link with href', () => {
    render(<><IconButton label="Close">×</IconButton><IconButton label="Open" href="/x" title="Open it">›</IconButton></>);
    expect(screen.getByRole('button', { name: 'Close' }).getAttribute('title')).toBe('Close');
    const link = screen.getByRole('link', { name: 'Open' });
    expect(link.getAttribute('href')).toBe('/x');
    expect(link.getAttribute('title')).toBe('Open it');
  });
});

describe('CopyButton', () => {
  afterEach(() => vi.useRealTimers());

  it('copies, says Copied, then goes back', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<CopyButton value="secret-id" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith('secret-id');
    act(() => { vi.advanceTimersByTime(1700); });
    expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();
  });

  it('toasts when the clipboard refuses; icon-only keeps its label', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
    render(<UIProvider><CopyButton value="x" iconOnly ariaLabel="Copy client ID" /></UIProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Copy client ID' }));
    expect((await screen.findAllByText(/Copy failed/)).length).toBeGreaterThan(0);
  });
});

describe('form controls', () => {
  it('Field wires label, hint and error to the input', () => {
    render(<Field label="Email" hint="Work address" error="Required" id="email" />);
    const input = screen.getByLabelText('Email');
    expect(input.id).toBe('email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('email-err email-hint');
    expect(screen.getByText('Required').id).toBe('email-err');
  });

  it('Field hands the same wiring to a custom control', () => {
    render(<Field label="Notes" hint="Optional" control={(p) => <Textarea {...p} />} />);
    const ta = screen.getByLabelText('Notes');
    expect(ta.tagName).toBe('TEXTAREA');
    expect(ta.getAttribute('aria-describedby')).toMatch(/-hint$/);
    expect(ta.hasAttribute('aria-invalid')).toBe(false);
  });

  it('Switch, Checkbox, Select and SearchInput report changes', async () => {
    const onSwitch = vi.fn();
    const onSelect = vi.fn();
    const onSearch = vi.fn();
    render(<>
      <Switch label="Enabled" checked={false} onChange={onSwitch} />
      <Checkbox description="Also email me">Notify</Checkbox>
      <Select label="Currency" value="PLN" onChange={onSelect} options={[{ value: 'PLN', label: 'PLN' }, { value: 'EUR', label: 'EUR' }, { value: 'USD', label: 'USD', disabled: true }]} />
      <SearchInput label="Search clients" value="" onChange={onSearch} shortcut={<Kbd>/</Kbd>} icon />
    </>);
    await userEvent.click(screen.getByRole('switch', { name: 'Enabled' }));
    expect(onSwitch).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox', { name: /Notify/ })).toBeTruthy();
    await userEvent.selectOptions(screen.getByRole('combobox'), 'EUR');
    expect(onSelect).toHaveBeenCalledWith('EUR');
    expect((screen.getByRole('option', { name: 'USD' }) as HTMLOptionElement).disabled).toBe(true);
    expect(screen.getByText('Currency').className).toBe('select-inline');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search clients' }), 'a');
    expect(onSearch).toHaveBeenCalledWith('a');
    expect(document.querySelector('.search-hint')).toBeTruthy();
  });

  it('Input and Textarea mark themselves invalid', () => {
    render(<><Input aria-label="A" invalid mono size="sm" /><Input aria-label="B" /><Textarea aria-label="C" invalid mono /></>);
    expect(screen.getByLabelText('A').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('A').className).toBe('in sm mono');
    expect(screen.getByLabelText('B').hasAttribute('aria-invalid')).toBe(false);
    expect(screen.getByLabelText('C').getAttribute('aria-invalid')).toBe('true');
  });

  describe('Disclosure', () => {
    beforeEach(() => localStorage.clear());

    it('remembers its open state under a key', () => {
      const onToggle = vi.fn();
      const { unmount } = render(<Disclosure summary="Raw JSON" remember="raw" onToggle={onToggle}>body</Disclosure>);
      const details = document.querySelector('details')!;
      expect(details.open).toBe(false);
      details.open = true;
      fireEvent(details, new Event('toggle'));
      expect(onToggle).toHaveBeenCalledWith(true);
      expect(localStorage.getItem('pv-disclosure:raw')).toBe('1');
      unmount();
      render(<Disclosure summary="Raw JSON" remember="raw">body</Disclosure>);
      expect(document.querySelector('details')!.open).toBe(true);
    });

    it('opens from the prop without a key', () => {
      render(<Disclosure summary="Advanced" open>body</Disclosure>);
      expect(document.querySelector('details')!.open).toBe(true);
    });
  });
});

describe('DigitsInput', () => {
  function Host({ onComplete, invalid }: { onComplete?: (v: string) => void; invalid?: boolean }) {
    const [v, setV] = useState('');
    return <><DigitsInput value={v} onChange={setV} onComplete={onComplete} invalid={invalid} autoFocus /><output>{v}</output></>;
  }
  const box = (n: number) => screen.getByRole('textbox', { name: `Digit ${n}` }) as HTMLInputElement;

  it('advances as you type, ignores letters and completes', async () => {
    const onComplete = vi.fn();
    render(<Host onComplete={onComplete} />);
    expect(screen.getByRole('group', { name: 'Authentication code' })).toBeTruthy();
    expect(document.activeElement).toBe(box(1));
    await userEvent.keyboard('12a3');
    expect(document.activeElement).toBe(box(4));
    expect(document.querySelector('output')!.textContent).toBe('123');
    await userEvent.keyboard('456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('pastes a whole code, steps back with Backspace and moves with arrows', async () => {
    render(<Host />);
    fireEvent.paste(box(1), { clipboardData: { getData: () => '98 76 54' } });
    expect(document.querySelector('output')!.textContent).toBe('987654');
    box(6).focus();
    await userEvent.keyboard('{Backspace}');
    expect(document.querySelector('output')!.textContent).toBe('98765');
    await userEvent.keyboard('{Backspace}');
    expect(document.querySelector('output')!.textContent).toBe('9876');
    expect(document.activeElement).toBe(box(5));
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(box(4));
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(box(5));
  });

  it('fills every box from autofill into the first one', () => {
    render(<Host />);
    fireEvent.change(box(1), { target: { value: '424242' } });
    expect(document.querySelector('output')!.textContent).toBe('424242');
  });

  it('marks each box invalid', () => {
    render(<Host invalid />);
    expect(box(1).getAttribute('aria-invalid')).toBe('true');
    expect(box(6).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('group').hasAttribute('aria-invalid')).toBe(false);
  });

  it('CodeInput is one input with aria-invalid', () => {
    render(<CodeInput aria-label="Recovery code" invalid compact />);
    const input = screen.getByRole('textbox', { name: 'Recovery code' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.className).toBe('code-in compact');
    expect(input.getAttribute('spellcheck')).toBe('false');
  });
});

describe('Pagination', () => {
  it('pageWindow keeps the ends and two either side, filling one-page gaps', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(10, 20)).toEqual([1, null, 8, 9, 10, 11, 12, null, 20]);
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, 6, null, 20]);
  });

  it('shows where the page sits and moves between pages', async () => {
    const onChange = vi.fn();
    render(<Pagination page={2} pageSize={50} total={1234} onChange={onChange} />);
    expect(screen.getByRole('navigation', { name: 'Pages' }).textContent).toContain('51–100 of 1,234');
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 25' }));
    expect(onChange.mock.calls).toEqual([[1], [3], [25]]);
  });

  it('disables the ends and hides itself on one page', () => {
    const { rerender, container } = render(<Pagination page={1} pageSize={10} total={30} onChange={() => {}} />);
    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<Pagination page={3} pageSize={10} total={30} onChange={() => {}} />);
    expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<Pagination page={1} pageSize={10} total={10} onChange={() => {}} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('TabNav and SettingsLayout', () => {
  it('TabNav marks the open tab and shows counts', () => {
    render(<TabNav label="Site" flush items={[
      { href: '/s/a', label: 'Overview', current: true },
      { href: '/s/a/errors', label: 'Errors', count: 3 },
      { href: '/s/a/logs', label: 'Logs', count: '' },
    ]} />);
    const nav = screen.getByRole('navigation', { name: 'Site' });
    expect(nav.className).toBe('tab-nav tab-nav-flush');
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Errors3' }).hasAttribute('aria-current')).toBe(false);
    expect(screen.getByRole('link', { name: 'Logs' }).querySelector('.n')).toBeNull();
  });

  it('SettingsLayout puts the nav beside the body', () => {
    render(<SettingsLayout nav={<SettingsNav heading={<b>Maya</b>}>
      <SettingsNavItem href="/profile" active count={0}>Profile</SettingsNavItem>
      <SettingsNavItem href="/security">Security</SettingsNavItem>
    </SettingsNav>}><p>Section</p></SettingsLayout>);
    expect(screen.getByRole('navigation', { name: 'Sections' }).textContent).toContain('Maya');
    expect(screen.getByRole('link', { name: 'Profile0' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Security' }).querySelector('.n')).toBeNull();
    expect(screen.getByText('Section').parentElement!.className).toBe('settings-body');
  });
});

describe('headers', () => {
  it('PageHeader builds breadcrumbs from a list and takes custom ones', () => {
    const { rerender } = render(<PageHeader title="Acme" description="Client" actions={<button type="button">Edit</button>} crumbs={[{ label: 'Clients', href: '/clients' }, { label: 'Acme' }]} />);
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(crumbs.textContent).toBe('Clients/Acme');
    expect(screen.getByRole('link', { name: 'Clients' }).getAttribute('href')).toBe('/clients');
    expect(screen.getByRole('heading', { level: 1, name: 'Acme' })).toBeTruthy();
    expect(screen.getByText('Client')).toBeTruthy();
    rerender(<PageHeader title="Acme" crumbs={<span>custom</span>} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).textContent).toBe('custom');
    rerender(<PageHeader title="Acme" />);
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('Breadcrumbs, PageTitle, CardHeader and SectionHeader render their parts', () => {
    render(<>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }]} />
      <PageTitle title="Account" subtitle="Your details" />
      <CardHeader title="Sign in" subtitle="Welcome back" above={<span>pill</span>} />
      <SectionHeader title="Members" count={4} as="h3" lg id="m" actions={<button type="button">Add</button>} />
    </>);
    expect(screen.getByRole('heading', { name: 'Account' }).className).toBe('page-title');
    expect(screen.getByRole('heading', { name: 'Sign in' }).className).toBe('auth-title');
    const h3 = screen.getByRole('heading', { level: 3 });
    expect(h3.id).toBe('m');
    expect(h3.textContent).toBe('Members 4');
    expect(h3.parentElement!.className).toBe('sh lg');
  });
});

describe('text and layout', () => {
  it('Text maps style props to classes', () => {
    render(<>
      <Text as="p" size="sm" tone="muted" weight="semibold" mono truncate align="end" block grow nowrap numeric breakAnywhere>t</Text>
      <Text tone="default" weight="regular" align="center">u</Text>
    </>);
    const p = screen.getByText('t');
    expect(p.tagName).toBe('P');
    expect(p.className).toBe('text-sm muted semibold mono trunc text-right block grow nowrap num break-all');
    expect(screen.getByText('u').className).toBe('text regular text-center');
  });

  it('TextLink, ExternalLink, Glyph, Meta and Heading', () => {
    render(<>
      <TextLink href="/a" weight="medium">Acme</TextLink>
      <ExternalLink href="https://acme.example">Site</ExternalLink>
      <ExternalLink href="https://b.example" iconFirst>B</ExternalLink>
      <Glyph tone="ok"><svg /></Glyph>
      <Meta align="center">12 users</Meta>
      <Heading level={3}>Default size</Heading>
      <Heading level={1} size="xl" mono>Big</Heading>
    </>);
    expect(screen.getByRole('link', { name: 'Acme' }).className).toBe('text medium');
    const ext = screen.getByRole('link', { name: 'Site' });
    expect(ext.getAttribute('target')).toBe('_blank');
    expect(ext.getAttribute('rel')).toBe('noreferrer noopener');
    expect(ext.lastElementChild!.tagName.toLowerCase()).toBe('svg');
    expect(screen.getByRole('link', { name: 'B' }).firstElementChild!.tagName.toLowerCase()).toBe('svg');
    expect(document.querySelector('.glyph.ok-text')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByText('12 users').className).toBe('foot-meta text-center');
    expect(screen.getByRole('heading', { name: 'Default size' }).className).toBe('heading heading-sm');
    expect(screen.getByRole('heading', { level: 1 }).className).toBe('heading heading-xl heading-mono');
  });

  it('Stack, Row, Grid, Columns, Toolbar and Bento build their classes', () => {
    const { container } = render(<>
      <Stack as="section" gap={4} align="start" justify="between" wrap grow shrink data-testid="stack">a</Stack>
      <Row data-testid="row" justify="end">b</Row>
      <Grid columns={3} gap={8} align="center" data-testid="grid">c</Grid>
      <Grid columns="1fr 2fr" keep data-testid="grid2">d</Grid>
      <Columns><Column>main</Column><Column side>side</Column></Columns>
      <Toolbar gap={8}><span>x</span><Spacer /></Toolbar>
      <Bento columns={4}><BentoCell span={2} rows={2}>e</BentoCell><BentoCell>f</BentoCell></Bento>
    </>);
    const stack = screen.getByTestId('stack');
    expect(stack.tagName).toBe('SECTION');
    expect(stack.className).toBe('flex col gap-4 items-start justify-between wrap grow min-0');
    expect(screen.getByTestId('row').className).toBe('flex gap-8 items-center justify-end');
    expect(screen.getByTestId('grid').className).toBe('grid gap-8 grid-fold items-center');
    expect(screen.getByTestId('grid').style.gridTemplateColumns).toBe('repeat(3, minmax(0px, 1fr))');
    expect(screen.getByTestId('grid2').className).toBe('grid gap-12');
    expect(screen.getByText('side').className).toBe('col-side');
    expect(container.querySelector('.toolbar.gap-8 .grow')).toBeTruthy();
    expect(screen.getByText('e').className).toBe('bento-cell bento-span-2 bento-rows-2');
    expect(screen.getByText('f').className).toBe('bento-cell');
  });
});

describe('display and primitives', () => {
  it('initials takes first and last words, or the email', () => {
    expect(initials('Maya Kowalska-Nowak')).toBe('MN');
    expect(initials('maya')).toBe('MA');
    expect(initials(null, 'jan.kowalski@example.com')).toBe('JK');
    expect(initials('', '')).toBe('?');
  });

  it('Identity, AppLogo and Avatar', () => {
    render(<>
      <Identity name="Maya Nowak" detail="maya@example.com" suffix="· you" avatar="dark" href="/u/1" grow />
      <Identity name={<b>Invited</b>} email="ola@example.com" avatar="dashed" size="sm" />
      <AppLogo name="Grafana Cloud" />
      <AppLogo name="acme" src="/logo.png" size="lg" />
      <Avatar initials="ZZ" size="lg" />
    </>);
    const link = screen.getByRole('link');
    expect(link.className).toBe('identity identity-md grow identity-link');
    expect(link.textContent).toBe('MNMaya Nowak · youmaya@example.com');
    expect(document.querySelector('.av-dashed')!.textContent).toBe('OL');
    expect(screen.getByText('GC').className).toBe('app-ini');
    expect(document.querySelector('.app-ini-lg img')!.getAttribute('src')).toBe('/logo.png');
    expect(screen.getByText('ZZ').className).toBe('av lg');
  });

  it('Card and its rows map their options', () => {
    render(<>
      <Card as="section" lg danger padded="sm" subtle elevated width="lg" center data-testid="card">
        <CardRow lg compact foot justify="between" align="baseline" wrap data-testid="row">r</CardRow>
        <CardBody compact>b</CardBody>
        <CardFoot as="p">f</CardFoot>
      </Card>
      <Card padded data-testid="plain">x</Card>
    </>);
    expect(screen.getByTestId('card').className).toBe('card lg danger-card card-pad card-pad-sm card-subtle card-elevated card-w-lg card-center');
    expect(screen.getByTestId('plain').className).toBe('card card-pad');
    expect(screen.getByTestId('row').className).toBe('row lg compact foot justify-between items-baseline wrap');
    expect(screen.getByText('b').className).toBe('card-body compact');
    expect(screen.getByText('f').tagName).toBe('P');
  });

  it('Chip links, removes, and ChipList falls back to empty', async () => {
    const onRemove = vi.fn();
    const { rerender } = render(<ChipList><Chip href="/t/a">a</Chip><Chip onRemove={onRemove} removeLabel="Remove b">b</Chip></ChipList>);
    expect(screen.getByRole('link', { name: 'a' }).className).toBe('chip');
    await userEvent.click(screen.getByRole('button', { name: 'Remove b' }));
    expect(onRemove).toHaveBeenCalledOnce();
    rerender(<ChipList empty="None">{[]}</ChipList>);
    expect(screen.getByText('None').className).toBe('mut');
    rerender(<ChipList>{null}</ChipList>);
    expect(screen.queryByText('None')).toBeNull();
  });

  it('KeyValue, Panel, IconTile, rows and small pieces', () => {
    render(<>
      <KeyValue label="Plan" data-testid="kv">Pro</KeyValue>
      <KeyValue label="ID" layout="grid" data-testid="kvg">abc</KeyValue>
      <KeyValue label="Tags" layout="grid" plain align="center" data-testid="kvp">x</KeyValue>
      <Panel row><PanelRow label="App">CRM</PanelRow></Panel>
      <IconTile><svg /></IconTile><IconTile shape="square"><svg /></IconTile><IconTile shape="row" tone="ok"><svg /></IconTile>
      <SettingRow title="2FA" description="Required" danger action={<button type="button">Off</button>} />
      <RowTitle title="Session" description="Chrome" />
      <OptionButton>Other method</OptionButton>
      <PickList><PickItem>Maya</PickItem></PickList>
      <Pill tone="ok" dot>Live</Pill>
      <CodeBlock nowrap scroll>code</CodeBlock>
    </>);
    expect(screen.getByTestId('kv').className).toBe('kv');
    expect(screen.getByTestId('kvg').querySelector('.v')!.textContent).toBe('abc');
    expect(screen.getByTestId('kvp').className).toBe('kv-grid items-center');
    expect(screen.getByText('App').parentElement!.parentElement!.className).toBe('panel panel-h');
    expect([...document.querySelectorAll('.tile')].map((t) => t.className)).toEqual(['tile tile-round tile-accent', 'tile tile-square tile-warn', 'tile tile-row tile-ok']);
    expect(screen.getByText('2FA').closest('.danger-row')).toBeTruthy();
    expect(screen.getByText('Chrome').className).toBe('muted text-sm');
    expect(screen.getByRole('button', { name: 'Other method' }).className).toBe('alt');
    expect(screen.getByRole('button', { name: 'Maya' }).getAttribute('type')).toBe('button');
    expect(screen.getByText('Live').querySelector('.dot')).toBeTruthy();
    expect(screen.getByText('code').className).toBe('code-block code-nowrap code-scroll');
  });
});

describe('feedback', () => {
  it('Alert roles follow the kind', () => {
    render(<><Alert title="Oops">Broken</Alert><Alert kind="ok" action={<button type="button">Undo</button>}>Saved</Alert></>);
    expect(screen.getByRole('alert').textContent).toContain('Oops Broken');
    expect(screen.getByRole('status').className).toBe('alert alert-ok items-center');
  });

  it('ErrorAlert and LoadError format through the provider', async () => {
    const onRetry = vi.fn();
    const { container } = render(<UIProvider errorMessage={(e) => `Formatted: ${String(e)}`}>
      <ErrorAlert error={null} />
      <ErrorAlert error="bad" />
      <LoadError error="down" onRetry={onRetry} />
    </UIProvider>);
    expect(screen.getByText('Formatted: bad')).toBeTruthy();
    expect(screen.getByText('Formatted: down')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(container.querySelectorAll('[role="alert"]').length).toBe(2);
  });

  it('Loading, SkeletonRows and Empty', () => {
    render(<><Loading label="Loading clients" /><SkeletonRows rows={2} /><Empty size="lg" icon={<svg />} title="No clients" action={<button type="button">Add</button>}>Add one</Empty></>);
    expect(screen.getAllByRole('status', { name: 'Loading' }).length).toBe(2); // the spinner and the skeleton list
    expect(screen.getByText(/Loading clients/)).toBeTruthy();
    expect(document.querySelectorAll('.skeleton-row').length).toBe(2);
    expect(screen.getByText('No clients').parentElement!.className).toBe('empty empty-lg');
  });
});

describe('data', () => {
  it('niceMax rounds up to a nice axis maximum', () => {
    expect(niceMax(0)).toBe(1e-9);
    expect(niceMax(7)).toBe(8);
    expect(niceMax(110)).toBe(120);
    expect(niceMax(9100)).toBe(10000);
  });

  it('Sparkline draws a labelled line, or a blank with too few points', () => {
    const { container, rerender } = render(<Sparkline values={[1, 3, 2]} label="Visits" width={100} height={20} />);
    expect(screen.getByRole('img', { name: 'Visits' })).toBeTruthy();
    expect(container.querySelectorAll('path')[1].getAttribute('d')).toMatch(/^M0,/);
    rerender(<Sparkline values={[1]} label="Visits" />);
    expect(container.querySelector('.spark-empty')).toBeTruthy();
  });

  it('Meter is a meter with a value, a named image without one, hidden without a label', () => {
    render(<><Meter value={3} max={10} label="Disk" /><Meter value={null} label="R2" /><Meter value={0.5} /></>);
    expect(screen.getByRole('meter', { name: 'Disk' }).getAttribute('aria-valuenow')).toBe('3');
    expect(screen.getByRole('img', { name: 'R2: no reading' })).toBeTruthy();
    expect(document.querySelectorAll('.pv-meter[aria-hidden="true"]').length).toBe(1);
  });

  it('StatusDot is hidden unless labelled; Stat and StatGrid lay out', () => {
    render(<>
      <StatusDot tone="ok" live size="lg" />
      <StatusDot tone="bad" label="Down" />
      <StatGrid variant="cards" columns={3} bare><Stat label="Visits" value={12} sub="+3" foot="today" tone="bad" size="lg" span={2} icon={<svg />} /></StatGrid>
    </>);
    expect(document.querySelector('.sdot-ok')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('img', { name: 'Down' })).toBeTruthy();
    const stat = screen.getByText('Visits').closest('.stat') as HTMLElement;
    expect(stat.className).toBe('stat stat-lg stat-bad');
    expect(stat.style.gridColumn).toBe('span 2');
    expect(stat.parentElement!.className).toBe('stats stats-cards stats-bare');
  });

  it('ChartTooltip, ChartLegend and ChartEmpty', () => {
    const { container } = render(<>
      <ChartTooltip title="Mon" rows={[{ label: 'Visits', value: 3, color: 'red' }, { label: 'None' }]} note="n" error="e" at={{ x: 0.8 }} />
      <ChartTooltip at={{ x: 0.2, above: true }} />
      <ChartLegend items={[{ label: 'A', color: 'blue' }]} />
      <ChartEmpty />
    </>);
    const [tip, above] = container.querySelectorAll<HTMLElement>('.chart-tip');
    expect(tip.style.transform).toBe('translateX(-106%)');
    expect(tip.querySelectorAll('.chart-tip-row').length).toBe(2);
    expect(tip.textContent).toContain('e');
    expect(above.className).toBe('chart-tip chart-tip-at chart-tip-above');
    expect(screen.getByText('No data in this range.')).toBeTruthy();
  });
});

describe('Tooltip', () => {
  it('opens on keyboard focus and replaces the native title', async () => {
    render(<Tooltip content="Refresh data" delay={0}><IconButton label="Refresh">↻</IconButton></Tooltip>);
    const b = screen.getByRole('button', { name: 'Refresh' });
    expect(b.getAttribute('title')).toBe('');
    await userEvent.tab();
    expect(document.activeElement).toBe(b);
    expect(await screen.findByText('Refresh data')).toBeTruthy();
  });
});

describe('centered and top bar shells', () => {
  it('CenteredShell lays out brand, tools, notice, main and footer', () => {
    render(<CenteredShell brand={<b>Brand</b>} tools={<button type="button">Theme</button>} top={<p>Notice</p>} footer="Footer">
      <AuthCard wide center className="x"><CardHeader title="Sign in" /></AuthCard>
    </CenteredShell>);
    expect(screen.getByRole('main').textContent).toBe('Sign in');
    expect(screen.getByRole('button', { name: 'Theme' }).parentElement!.className).toBe('centered-tools');
    expect(screen.getByText('Footer').className).toBe('auth-foot');
    expect(screen.getByText('Sign in').closest('.card')!.className).toContain('auth-card wide center x');
  });

  it('FullPageLoader and CardLoader are busy', () => {
    render(<><FullPageLoader /><CardLoader label="Fetching" /></>);
    expect(document.querySelectorAll('[aria-busy="true"]').length).toBe(2);
    expect(screen.getByRole('status', { name: 'Fetching' })).toBeTruthy();
  });

  it('TopBarShell columns and the user menu', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<TopBarShell topBar={<TopBar brand={<b>Pipeville</b>}>
      <UserMenu initials="MN" name="Maya" email="maya@example.com"><MenuItem onClick={onClick}>Sign out</MenuItem></UserMenu>
    </TopBar>}>body</TopBarShell>);
    expect(screen.getByRole('banner').textContent).toContain('Pipeville');
    expect(screen.getByRole('main').className).toBe('acct-main');
    const trigger = screen.getByRole('button', { name: 'Account menu' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const item = await screen.findByRole('menuitem', { name: 'Sign out' });
    expect(screen.getByText('maya@example.com')).toBeTruthy();
    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<TopBarShell wide>body</TopBarShell>);
    expect(screen.getByRole('main').className).toBe('acct-main acct-wide');
    rerender(<TopBarShell column={false}>body</TopBarShell>);
    expect(screen.getByRole('main').hasAttribute('class')).toBe(false);
    rerender(<TopBar brand={<b>Only brand</b>} />);
    expect(document.querySelector('.topbar-right')).toBeNull();
  });

  it('Fieldset and Glyph-free bits still render', () => {
    render(<Fieldset legend="Code" hint="From your app"><input aria-label="x" /></Fieldset>);
    expect(screen.getByRole('group', { name: 'Code' })).toBeTruthy();
    expect(screen.getByText('From your app').className).toBe('hint');
  });
});
