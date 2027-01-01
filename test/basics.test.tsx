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
    expect(buttonClass()).toBe('pv-btn');
    expect(buttonClass({ variant: 'link', size: 'sm', block: true, destructive: true, className: 'x' })).toBe('pv-btn-ghost pv-btn-link pv-sm pv-btn-block pv-danger x');
    render(<Button variant="secondary" size="xs">Save</Button>);
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b.className).toBe('pv-btn2 pv-xs');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.dataset.variant).toBe('secondary');
  });

  it('disables itself and shows a spinner while busy', async () => {
    const onClick = vi.fn();
    render(<Button busy onClick={onClick}>Save</Button>);
    const b = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    expect(b.getAttribute('aria-busy')).toBe('true');
    expect(b.querySelector('.pv-spinner')).toBeTruthy();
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
    expect(routed.className).toBe('pv-btn-ghost');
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
    expect(screen.getByText('Currency').className).toBe('pv-select-inline');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search clients' }), 'a');
    expect(onSearch).toHaveBeenCalledWith('a');
    expect(document.querySelector('.pv-search-hint')).toBeTruthy();
  });

  it('Input and Textarea mark themselves invalid', () => {
    render(<><Input aria-label="A" invalid mono size="sm" /><Input aria-label="B" /><Textarea aria-label="C" invalid mono /></>);
    expect(screen.getByLabelText('A').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('A').className).toBe('pv-in pv-sm pv-mono');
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
    expect(input.className).toBe('pv-code-in pv-compact');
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
    expect(nav.className).toBe('pv-tab-nav pv-tab-nav-flush');
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Errors3' }).hasAttribute('aria-current')).toBe(false);
    expect(screen.getByRole('link', { name: 'Logs' }).querySelector('.pv-n')).toBeNull();
  });

  it('SettingsLayout puts the nav beside the body', () => {
    render(<SettingsLayout nav={<SettingsNav heading={<b>Maya</b>}>
      <SettingsNavItem href="/profile" active count={0}>Profile</SettingsNavItem>
      <SettingsNavItem href="/security">Security</SettingsNavItem>
    </SettingsNav>}><p>Section</p></SettingsLayout>);
    expect(screen.getByRole('navigation', { name: 'Sections' }).textContent).toContain('Maya');
    expect(screen.getByRole('link', { name: 'Profile0' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Security' }).querySelector('.pv-n')).toBeNull();
    expect(screen.getByText('Section').parentElement!.className).toBe('pv-settings-body');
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
    expect(screen.getByRole('heading', { name: 'Account' }).className).toBe('pv-page-title');
    expect(screen.getByRole('heading', { name: 'Sign in' }).className).toBe('pv-auth-title');
    const h3 = screen.getByRole('heading', { level: 3 });
    expect(h3.id).toBe('m');
    expect(h3.textContent).toBe('Members 4');
    expect(h3.parentElement!.className).toBe('pv-sh pv-lg');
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
    expect(p.className).toBe('pv-text-sm pv-muted pv-semibold pv-mono pv-trunc pv-text-right pv-block pv-grow pv-nowrap pv-num pv-break-all');
    expect(screen.getByText('u').className).toBe('pv-text pv-regular pv-text-center');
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
    expect(screen.getByRole('link', { name: 'Acme' }).className).toBe('pv-text pv-medium');
    const ext = screen.getByRole('link', { name: 'Site' });
    expect(ext.getAttribute('target')).toBe('_blank');
    expect(ext.getAttribute('rel')).toBe('noreferrer noopener');
    expect(ext.lastElementChild!.tagName.toLowerCase()).toBe('svg');
    expect(screen.getByRole('link', { name: 'B' }).firstElementChild!.tagName.toLowerCase()).toBe('svg');
    expect(document.querySelector('.pv-glyph.pv-ok-text')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByText('12 users').className).toBe('pv-foot-meta pv-text-center');
    expect(screen.getByRole('heading', { name: 'Default size' }).className).toBe('pv-heading pv-heading-sm');
    expect(screen.getByRole('heading', { level: 1 }).className).toBe('pv-heading pv-heading-xl pv-heading-mono');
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
    expect(stack.className).toBe('pv-flex pv-col pv-gap-4 pv-items-start pv-justify-between pv-wrap pv-grow pv-min-0');
    expect(screen.getByTestId('row').className).toBe('pv-flex pv-gap-8 pv-items-center pv-justify-end');
    expect(screen.getByTestId('grid').className).toBe('pv-grid pv-gap-8 pv-grid-fold pv-items-center');
    expect(screen.getByTestId('grid').style.gridTemplateColumns).toBe('repeat(3, minmax(0px, 1fr))');
    expect(screen.getByTestId('grid2').className).toBe('pv-grid pv-gap-12');
    expect(screen.getByText('side').className).toBe('pv-col-side');
    expect(container.querySelector('.pv-toolbar.pv-gap-8 .pv-grow')).toBeTruthy();
    expect(screen.getByText('e').className).toBe('pv-bento-cell pv-bento-span-2 pv-bento-rows-2');
    expect(screen.getByText('f').className).toBe('pv-bento-cell');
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
    expect(link.className).toBe('pv-identity pv-identity-md pv-grow pv-identity-link');
    expect(link.textContent).toBe('MNMaya Nowak · youmaya@example.com');
    expect(document.querySelector('.pv-av-dashed')!.textContent).toBe('OL');
    expect(screen.getByText('GC').className).toBe('pv-app-ini');
    expect(document.querySelector('.pv-app-ini-lg img')!.getAttribute('src')).toBe('/logo.png');
    expect(screen.getByText('ZZ').className).toBe('pv-av pv-lg');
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
    expect(screen.getByTestId('card').className).toBe('pv-card pv-lg pv-danger-card pv-card-pad pv-card-pad-sm pv-card-subtle pv-card-elevated pv-card-w-lg pv-card-center');
    expect(screen.getByTestId('plain').className).toBe('pv-card pv-card-pad');
    expect(screen.getByTestId('row').className).toBe('pv-row pv-lg pv-compact pv-foot pv-justify-between pv-items-baseline pv-wrap');
    expect(screen.getByText('b').className).toBe('pv-card-body pv-compact');
    expect(screen.getByText('f').tagName).toBe('P');
  });

  it('Chip links, removes, and ChipList falls back to empty', async () => {
    const onRemove = vi.fn();
    const { rerender } = render(<ChipList><Chip href="/t/a">a</Chip><Chip onRemove={onRemove} removeLabel="Remove b">b</Chip></ChipList>);
    expect(screen.getByRole('link', { name: 'a' }).className).toBe('pv-chip');
    await userEvent.click(screen.getByRole('button', { name: 'Remove b' }));
    expect(onRemove).toHaveBeenCalledOnce();
    rerender(<ChipList empty="None">{[]}</ChipList>);
    expect(screen.getByText('None').className).toBe('pv-mut');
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
    expect(screen.getByTestId('kv').className).toBe('pv-kv');
    expect(screen.getByTestId('kvg').querySelector('.pv-v')!.textContent).toBe('abc');
    expect(screen.getByTestId('kvp').className).toBe('pv-kv-grid pv-items-center');
    expect(screen.getByText('App').parentElement!.parentElement!.className).toBe('pv-panel pv-panel-h');
    expect([...document.querySelectorAll('.pv-tile')].map((t) => t.className)).toEqual(['pv-tile pv-tile-round pv-tile-accent', 'pv-tile pv-tile-square pv-tile-warn', 'pv-tile pv-tile-row pv-tile-ok']);
    expect(screen.getByText('2FA').closest('.pv-danger-row')).toBeTruthy();
    expect(screen.getByText('Chrome').className).toBe('pv-muted pv-text-sm');
    expect(screen.getByRole('button', { name: 'Other method' }).className).toBe('pv-alt');
    expect(screen.getByRole('button', { name: 'Maya' }).getAttribute('type')).toBe('button');
    expect(screen.getByText('Live').querySelector('.pv-dot')).toBeTruthy();
    expect(screen.getByText('code').className).toBe('pv-code-block pv-code-nowrap pv-code-scroll');
  });
});

describe('feedback', () => {
  it('Alert roles follow the kind', () => {
    render(<><Alert title="Oops">Broken</Alert><Alert kind="ok" action={<button type="button">Undo</button>}>Saved</Alert></>);
    expect(screen.getByRole('alert').textContent).toContain('Oops Broken');
    expect(screen.getByRole('status').className).toBe('pv-alert pv-alert-ok pv-items-center');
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
    expect(document.querySelectorAll('.pv-skeleton-row').length).toBe(2);
    expect(screen.getByText('No clients').parentElement!.className).toBe('pv-empty pv-empty-lg');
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
    expect(container.querySelector('.pv-spark-empty')).toBeTruthy();
  });

  it('Meter is a meter with a value, a named image without one, hidden without a label', () => {
    render(<><Meter value={3} max={10} label="Disk" /><Meter value={null} label="R2" /><Meter value={0.5} /></>);
    expect(screen.getByRole('meter', { name: 'Disk' }).getAttribute('aria-valuenow')).toBe('3');
    expect(screen.getByRole('img', { name: 'R2: no reading' })).toBeTruthy();
    expect(document.querySelectorAll('.pv-meter[aria-hidden="true"]').length).toBe(1);
  });

  it('Grid folds on phones, also with custom columns, unless `keep` is set or the columns wrap by themselves', () => {
    const folds = (grid: React.ReactElement) => render(grid).container.firstElementChild!.classList.contains('pv-grid-fold');
    expect(folds(<Grid />)).toBe(true);
    expect(folds(<Grid columns="2fr 1fr" />)).toBe(true);
    expect(folds(<Grid columns="2fr 1fr" keep />)).toBe(false);
    expect(folds(<Grid columns="repeat(auto-fit, minmax(200px, 1fr))" />)).toBe(false);
    expect(folds(<Grid columns="repeat(auto-fill, minmax(200px, 1fr))" />)).toBe(false);
  });

  it('StatusDot is hidden unless labelled; Stat and StatGrid lay out', () => {
    render(<>
      <StatusDot tone="ok" live size="lg" />
      <StatusDot tone="bad" label="Down" />
      <StatGrid variant="cards" columns={3} bare><Stat label="Visits" value={12} sub="+3" foot="today" tone="bad" size="lg" span={2} icon={<svg />} /></StatGrid>
    </>);
    expect(document.querySelector('.pv-sdot-ok')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('img', { name: 'Down' })).toBeTruthy();
    const stat = screen.getByText('Visits').closest('.pv-stat') as HTMLElement;
    expect(stat.className).toBe('pv-stat pv-stat-lg pv-stat-bad');
    expect(stat.style.gridColumn).toBe('span 2');
    expect(stat.parentElement!.className).toBe('pv-stats pv-stats-cards pv-stats-bare');
  });

  it('ChartTooltip, ChartLegend and ChartEmpty', () => {
    const { container } = render(<>
      <ChartTooltip title="Mon" rows={[{ label: 'Visits', value: 3, color: 'red' }, { label: 'None' }]} note="n" error="e" at={{ x: 0.8 }} />
      <ChartTooltip at={{ x: 0.2, above: true }} />
      <ChartLegend items={[{ label: 'A', color: 'blue' }]} />
      <ChartEmpty />
    </>);
    const [tip, above] = container.querySelectorAll<HTMLElement>('.pv-chart-tip');
    expect(tip.style.transform).toBe('translateX(-106%)');
    expect(tip.querySelectorAll('.pv-chart-tip-row').length).toBe(2);
    expect(tip.textContent).toContain('e');
    expect(above.className).toBe('pv-chart-tip pv-chart-tip-at pv-chart-tip-above');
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
    expect(screen.getByRole('button', { name: 'Theme' }).parentElement!.className).toBe('pv-centered-tools');
    expect(screen.getByText('Footer').className).toBe('pv-auth-foot');
    expect(screen.getByText('Sign in').closest('.pv-card')!.className).toContain('pv-auth-card pv-wide pv-center x');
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
    expect(screen.getByRole('main').className).toBe('pv-acct-main');
    const trigger = screen.getByRole('button', { name: 'Account menu: MN' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const item = await screen.findByRole('menuitem', { name: 'Sign out' });
    expect(screen.getByText('maya@example.com')).toBeTruthy();
    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<TopBarShell wide>body</TopBarShell>);
    expect(screen.getByRole('main').className).toBe('pv-acct-main pv-acct-wide');
    rerender(<TopBarShell column={false}>body</TopBarShell>);
    expect(screen.getByRole('main').hasAttribute('class')).toBe(false);
    rerender(<TopBar brand={<b>Only brand</b>} />);
    expect(document.querySelector('.pv-topbar-right')).toBeNull();
  });

  it('Fieldset and Glyph-free bits still render', () => {
    render(<Fieldset legend="Code" hint="From your app"><input aria-label="x" /></Fieldset>);
    expect(screen.getByRole('group', { name: 'Code' })).toBeTruthy();
    expect(screen.getByText('From your app').className).toBe('pv-hint');
  });
});
