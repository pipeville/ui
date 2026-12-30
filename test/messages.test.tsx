// Renders every component with marker strings in place of its own text: whatever is still made of Latin letters is
// English the kit forgot to take from UIProvider `messages`. (test/messages-source.test.ts reads the source for the rest.)
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import * as kit from '../src/index.js';
import * as K from '../src/index.js';
import * as board from '../src/board.js';
import * as charts from '../src/charts.js';
import * as dnd from '../src/dnd.js';
import { en, type UIMessages } from '../src/messages.js';
import { pl } from '../src/locales.js';

/** "⟦close⟧"; a message with values keeps them, so what goes in is checked too. */
const markers = Object.fromEntries(Object.entries(en).map(([key, m]) => [
  key, typeof m === 'string' ? `⟦${key}⟧` : (...args: unknown[]) => `⟦${key}⟧${args.filter((a) => typeof a !== 'function').join(' ')}`,
])) as unknown as UIMessages;

const icon = <svg />;
const none = () => {};
/** The app's own text, in letters the check doesn't look for. */
const t = '甲';
const apps: K.PipevilleApp[] = [
  { id: '1', name: t, tag: t, description: t, url: '/', Icon: () => icon },
  { id: '2', name: '乙', tag: '乙', description: '乙', url: 'https://x.dev', Icon: () => icon, external: true },
];

const Marked = ({ children }: { children: ReactNode }) => (
  <K.UIProvider app="1" apps={apps} brand={{ name: t }} identity={{ name: t }} messages={markers} locale="ja">{children}</K.UIProvider>
);

const SAID = ['aria-label', 'aria-roledescription', 'aria-valuetext', 'aria-description', 'title', 'placeholder', 'alt'];
/** Names and units that are the same in every language. */
const SAME = /Pipeville|kB|KB|[⌘⇧]K|Ctrl [AK]|\besc\b|OIDC_\*/g;
/** Error codes, which AppSignedOut shows as they came. */
const CODES = ['expired', 'unreachable', 'unavailable', 'failed', 'forbidden', 'no_access', 'access_denied', 'x'];
/** Every text on the page, or read out, that has words the test didn't put there. */
function english(): string[] {
  const texts: string[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (!walk.currentNode.parentElement?.closest('style, script')) texts.push(walk.currentNode.textContent ?? '');
  for (const el of document.body.querySelectorAll('*')) for (const a of SAID) texts.push(el.getAttribute(a) ?? '');
  texts.push(document.title);
  return [...new Set(texts)].filter((x) => !CODES.includes(x) && /[A-Za-z]{2}/.test(x.replace(/⟦\w+⟧/g, '').replace(SAME, '')));
}

function Selection() {
  const selection = K.useGridSelection(['1', '2']);
  return (
    <>
      <K.Table label={t} columns="1fr"><K.TableHead columns={[<K.TableSelectAll key="a" selection={selection} />]} /><K.TableRow><K.TableSelectCell selection={selection} id="1" label={t} /></K.TableRow></K.Table>
      <K.TileGrid label={t} selection={selection}><K.TileGroup label={t} /><K.Tile id="1" title={t} href="/1" /><K.Tile id="2" title={t} href="/2" /><K.TileGridSpacer height={1} /></K.TileGrid>
      <K.SelectionBar selection={selection} />
      <button type="button" onClick={() => selection.select(['1'])}>1</button>
    </>
  );
}
function Drag() {
  const drag = dnd.useTileDrag({ ids: ['1'], type: 'x', label: () => t });
  return <dnd.DragArea><dnd.DropZone id="z" label={t} onDrop={none}>{t}</dnd.DropZone><K.TileGrid label={t} drag={drag}><K.Tile id="1" title={t} href="/1" /></K.TileGrid></dnd.DragArea>;
}
const schema = { q: kit.filter.text() };
function Views() {
  const [store] = useState(() => K.memoryFilterStore('q=1'));
  const f = K.useFilters(schema, { store });
  return <K.SavedViews views={K.useSavedViews(f, { store: K.localViewStore('test-views') })} />;
}
function Pop() {
  const p = K.usePopover();
  return <K.PopoverAnchor anchor={p.anchor}><K.Popover open><K.PopoverItem onClick={none}>{t}</K.PopoverItem><K.PopoverSeparator /></K.Popover></K.PopoverAnchor>;
}
const options = [{ value: '1', label: t, hint: '1' }, { value: '2', label: '乙' }];
const values = [{ x: t, y: 1200 }, { x: '乙', y: 2 }];
const query = { data: undefined, error: null, isPending: true };

/** What is rendered, and what to click so that text behind a click shows as well. */
const scenes: Record<string, { ui: ReactNode; open?: (string | RegExp)[] }> = {
  feedback: { ui: <><K.Spinner /><K.Loading /><K.Alert>{t}</K.Alert><K.ErrorAlert error={{}} /><K.InlineError>{t}</K.InlineError><K.Skeleton /><K.SkeletonRows /><K.Empty>{t}</K.Empty><K.LoadError error={{}} onRetry={none} /><K.QueryView query={query}>{() => t}</K.QueryView><K.QueryCard title={t} query={query}>{() => t}</K.QueryCard></> },
  buttons: { ui: <><K.Button busy>{t}</K.Button><K.ButtonLink href="/">{t}</K.ButtonLink><K.IconButton label={t}>{icon}</K.IconButton><K.CopyButton value="1" /><K.ThemeToggle /><K.RelativeTime at={Date.now()} /><K.RelativeTime at={Date.now() - 7_200_000} /></> },
  text: { ui: <><K.Stack><K.Row><K.Spacer /></K.Row><K.Grid /><K.Columns><K.Column /></K.Columns></K.Stack><K.Toolbar><K.ToolbarSeparator /></K.Toolbar><K.Bento><K.BentoCell>{t}</K.BentoCell></K.Bento><K.Text>{t}</K.Text><K.TextLink href="/">{t}</K.TextLink><K.ExternalLink href="/">{t}</K.ExternalLink><K.Glyph>{icon}</K.Glyph><K.Meta>{t}</K.Meta><K.Heading>{t}</K.Heading></> },
  fields: { ui: <>
    <K.Field label={t} info={t} /><K.SelectField label={t} value="1" onChange={none} options={options} /><K.TextareaField label={t} /><K.FormGrid><K.Field label={t} /></K.FormGrid><K.Switch label={t} checked onChange={none} /><K.Checkbox>{t}</K.Checkbox>
    <K.Fieldset legend={t}>{t}</K.Fieldset><K.Disclosure summary={t}>{t}</K.Disclosure><K.SearchInput label={t} value="" onChange={none} /><K.Select aria-label={t} value="1" onChange={none} options={options} /><K.Textarea aria-label={t} /><K.Input aria-label={t} /><K.InfoHint>{t}</K.InfoHint>
    <K.DigitsInput value="" onChange={none} /><K.CodeInput aria-label={t} />
  </>, open: ['⟦moreInformation⟧'] },
  addons: { ui: <><K.Field label={t} start={t} end={t} /><K.SwitchField label={t} hint={t} info={t} checked onChange={none} /><K.CopyField label={t} value="1" /></> },
  multiCombobox: { ui: <K.MultiCombobox label={t} value={['1']} onChange={none} options={options} onLoadMore={none} total={1300} />, open: ['⟦showOptions⟧'] },
  multiComboboxField: { ui: <K.MultiComboboxField label={t} value={[]} onChange={none} options={[]} />, open: ['⟦showOptions⟧'] },
  combobox: { ui: <K.Combobox label={t} value="1" clearable onChange={none} options={options} recent={['2']} onLoadMore={none} total={1300} />, open: ['⟦showOptions⟧'] },
  comboboxField: { ui: <K.ComboboxField label={t} value={null} onChange={none} options={[]} loading />, open: ['⟦showOptions⟧'] },
  comboboxEmpty: { ui: <K.Combobox label={t} value={null} onChange={none} options={[]} />, open: ['⟦showOptions⟧'] },
  numbers: { ui: <><K.NumberInput label={t} value={1200.5} decimals={2} onChange={none} /><K.NumberField label={t} value={null} onChange={none} /></> },
  dateInput: { ui: <><K.DateInput label={t} value="2026-12-22" clearable presets onChange={none} /></>, open: ['⟦openCalendar⟧'] },
  dateField: { ui: <K.DateField label={t} value={null} onChange={none} /> },
  timeInput: { ui: <><K.TimeInput label={t} value={null} onChange={none} /><K.TimeField label={t} value={null} onChange={none} /></> },
  dateTimeInput: { ui: <><K.DateTimeInput label={t} value="2026-12-22T16:30:00Z" clearable presets onChange={none} /></>, open: ['⟦openCalendar⟧'] },
  dateTimeField: { ui: <K.DateTimeField label={t} value={null} onChange={none} /> },
  datePicker: { ui: <K.DatePicker value={null} presets onChange={none} />, open: ['⟦pickDate⟧'] },
  dateRangeSteps: { ui: <K.DateRangePicker value={{ start: '2026-12-01', end: '2026-12-31' }} steppers onChange={none} /> },
  dateRange: { ui: <K.DateRangePicker value={null} onChange={none} />, open: ['⟦pickDates⟧', /15日/] },
  calendar: { ui: <><K.Calendar value={null} onChange={none} /><K.Calendar mode="range" value={null} onChange={none} /></> },
  month: { ui: <K.PeriodPicker value={null} steppers onChange={none} />, open: ['⟦pickPeriod⟧'] },
  quarter: { ui: <K.PeriodPicker unit="quarter" value="2026-Q4" onChange={none} />, open: [/quarterOfYear/] },
  year: { ui: <K.PeriodPicker unit="year" value="2026" onChange={none} />, open: ['2026'] },
  files: { ui: <><K.FileButton onFiles={none} /><K.FileButton multiple onFiles={none} /><K.FileDrop onFiles={none} files={[new File(['1'.repeat(2000)], '1')]} /><K.FileDrop multiple onFiles={none} /><K.FileDrop busy onFiles={none} /></> },
  stepper: { ui: <><K.Stepper label={t} steps={(['done', 'current', 'todo', 'locked', 'error'] as const).map((state) => ({ key: state, title: t, state, summary: t, content: t }))} /></> },
  dialog: { ui: <K.Dialog title={t} onClose={none}>{t}</K.Dialog> },
  confirm: { ui: <K.ConfirmDialog title={t} confirmLabel={t} password onConfirm={none} onClose={none} /> },
  asked: { ui: <><button type="button" onClick={() => void K.confirmDialog({ title: t, confirmLabel: t })}>1</button></>, open: ['1'] },
  prompted: { ui: <><button type="button" onClick={() => void K.promptDialog({ title: t, label: t, submitLabel: t })}>1</button></>, open: ['1'] },
  shortcutSheet: { ui: <K.ShortcutSheet open /> },
  tabs: { ui: <K.Tabs label={t} items={[{ value: '1', label: t, content: t }]} /> },
  radioCards: { ui: <K.RadioCards label={t} value="1" onChange={none} options={[{ value: '1', label: t, description: t }]} /> },
  splitPane: { ui: <K.SplitPane start={t} end={t} /> },
  prose: { ui: <K.Prose>{t}</K.Prose> },
  formDialog: { ui: <K.FormDialog title={t} submitLabel={t} onSubmit={none} onClose={none}>{t}</K.FormDialog> },
  drawer: { ui: <K.Drawer title={t} onClose={none}>{t}</K.Drawer> },
  toasts: { ui: <K.ToastProvider>{t}</K.ToastProvider> },
  brand: { ui: <><K.AppBrand app={apps[0]!} href="/" /><K.AppTile app={apps[0]!} /><K.Brand name={t} href="/" /></> },
  display: { ui: <>
    <K.Card><K.CardBody /><K.CardRow /><K.CardFoot /></K.Card><K.Identity name={t} /><K.AppLogo name={t} /><K.Pill>{t}</K.Pill><K.Avatar initials={t} /><K.CodeBlock copy>{t}</K.CodeBlock><K.ChipList><K.Chip onRemove={none}>{t}</K.Chip></K.ChipList><K.KeyValue label={t}>{t}</K.KeyValue>
    <K.Panel><K.PanelRow label={t}>{t}</K.PanelRow></K.Panel><K.IconTile>{icon}</K.IconTile><K.TextDivider>{t}</K.TextDivider><K.Eyebrow>{t}</K.Eyebrow><K.ContextPill>{t}</K.ContextPill><K.OptionButton>{t}</K.OptionButton><K.RowTitle title={t} /><K.SettingRow title={t} /><K.PickList><K.PickItem>{t}</K.PickItem></K.PickList><K.Kbd>K</K.Kbd>
    <K.Timeline label={t}><K.TimelineDay>{t}</K.TimelineDay><K.TimelineItem title={t} /></K.Timeline><K.TileMosaic images={[null]} /><K.TileSizeSwitch value="s" onChange={none} />
  </> },
  table: { ui: <K.Table label={t} columns="1fr" tree><K.TableHead columns={[t]} /><K.TableRow><K.TableCell>{t}</K.TableCell></K.TableRow><K.TableLinkRow href="/">{t}</K.TableLinkRow>
    <K.TreeRows items={[{ id: '1', kids: [{ id: '2', kids: [] }] }, { id: '3', kids: [{ id: '4', kids: [] }] }]} expanded={['1']} onExpandedChange={none} getId={(n) => n.id} getChildren={(n) => n.kids as never} renderCells={(n) => [n.id]} /></K.Table> },
  tableRows: { ui: <K.Table label={t} columns="20px 1fr"><K.TableHead columns={['', t]} /><K.TableExpandRow label={t} detail={t}><K.TableCell>{t}</K.TableCell></K.TableExpandRow><K.TableGroup label={t} collapsible>{null}</K.TableGroup><K.TableFullRow>{t}</K.TableFullRow><K.TableSkeleton rows={1} /></K.Table>, open: [/detailsOf/] },
  selection: { ui: <Selection />, open: ['1'] },
  popover: { ui: <Pop /> },
  figures: { ui: <><K.StatGrid><K.Stat label={t} value={1} /></K.StatGrid><K.Stat label={t} value={1} loading /><K.Delta value={2} previous={1}>{t}</K.Delta><K.Delta value={1} previous={2} /><K.Delta value={1} previous={0} /><K.StatusBars label={t} items={[{ key: '1', tone: 'ok', label: t }]} onSelect={none} /><K.StatusBars time label={t} items={[{ key: '1', tone: 'ok', label: t, at: 0 }]} domain={[0, 9e6]} gap={6e5} /><K.StatusDot /><K.ChartTooltip title={t} /><K.ChartLegend items={[]} /><K.ChartEmpty /><K.Sparkline label={t} values={[1, 2]} /><K.Swatch color="red" /><K.Meter label={t} value={null} /><K.MeterStat label={t} value={1} bar={{ value: 1, max: 2 }} /><K.BarList items={[{ key: '1', label: t, value: 1, share: 1 }]} /><K.StackedBar label={t} parts={[{ key: '1', label: t, value: 1200 }]} /><K.Heatmap values={[[1200]]} rows={[t]} cols={[t]} label={t} /></> },
  json: { ui: <><K.JsonView value={{ 甲: true, 乙: null, 丙: '', 丁: 1200, 戊: false, 己: '2026-12-22T10:00:00Z', 庚: [] }} raw /><K.JsonView value={null} /></> },
  segmented: { ui: <K.SegmentedControl label={t} value="1" onChange={none} options={options} /> },
  filters: { ui: <K.FilterBar more={t}><K.FilterSearch value="" onChange={none} /><K.FilterSegment label={t} value="1" onChange={none} options={options} /><K.FilterToggle label={t} value={false} onChange={none} /></K.FilterBar> },
  filterSelect: { ui: <K.FilterSelect label={t} multiple value={['1', '2']} searchable onChange={none} options={options} />, open: [/selectedCount/] },
  filterDate: { ui: <K.FilterDateRange value={null} onChange={none} />, open: [/allTime/] },
  filterTokens: { ui: <K.FilterTokens label={t} value={[t]} onChange={none} />, open: [new RegExp(t)] },
  addFilter: { ui: <K.AddFilter fields={[{ key: '1', label: t }]} onAdd={none} />, open: ['⟦addFilter⟧', new RegExp(t)] },
  activeFilters: { ui: <><K.ActiveFilters chips={[{ key: '1', label: t, value: t, onRemove: none }]} onClear={none} /><K.FilterEmpty onClear={none} /></> },
  views: { ui: <Views />, open: ['⟦views⟧', '⟦saveFilters⟧'] },
  nav: { ui: <><K.LoadMore hasMore shown={1} total={1200} onLoadMore={none} /><K.LoadMore hasMore error={{}} onLoadMore={none} /><K.PrevNext /><K.PrevNext iconOnly /><K.TabNav label={t} items={[]} /><K.Pagination page={2} pageSize={10} total={12000} onChange={none} /><K.Tooltip content={t}><button type="button">1</button></K.Tooltip></> },
  palette: { ui: <K.CommandPalette items={[]} onClose={none} /> },
  paletteLoading: { ui: <K.CommandPalette items={[]} loading onClose={none} /> },
  headers: { ui: <><K.Breadcrumbs items={[{ label: t }]} /><K.PageHeader title={t} crumbs={[{ label: t }]} /><K.PageBar title={t} crumbs={[{ label: t }]} /><K.PageTitle title={t} /><K.CardHeader title={t} /><K.SectionHeader title={t} info={t} /></> },
  centered: { ui: <><K.CenteredShell brand={t}><K.AuthCard>{t}</K.AuthCard></K.CenteredShell><K.FullPageLoader /><K.CardLoader /></> },
  topBar: { ui: <K.TopBarShell><K.TopBar brand={t}><K.UserMenu initials={t} name={t}><K.MenuThemeSwitch /></K.UserMenu></K.TopBar></K.TopBarShell>, open: [/accountMenu/] },
  sidebar: { ui: <K.SidebarShell brand={t} onSearch={none} chrome="dark" footer={<K.SidebarUser initials={t} name={t} />} nav={<><K.NavLabel>{t}</K.NavLabel><K.NavGroup label={t} collapsible><K.NavItem>{t}</K.NavItem></K.NavGroup></>}>{t}</K.SidebarShell>, open: ['⟦openNavigation⟧'] },
  sidebarUser: { ui: <K.SidebarUserMenu initials={t} name={t}><K.MenuItem>{t}</K.MenuItem><K.MenuLinkItem href="/">{t}</K.MenuLinkItem><K.MenuLabel>{t}</K.MenuLabel><K.MenuSeparator /></K.SidebarUserMenu>, open: [/accountMenu/] },
  menus: { ui: <K.Menu label={t} trigger={() => <button type="button">1</button>}><K.MenuRadioGroup label={t} value="1" onValueChange={none}><K.MenuRadioItem value="1">{t}</K.MenuRadioItem></K.MenuRadioGroup><K.MenuCheckboxItem checked onCheckedChange={none}>{t}</K.MenuCheckboxItem></K.Menu>, open: ['1'] },
  actionMenu: { ui: <K.ActionMenu label={t}><K.MenuItem>{t}</K.MenuItem></K.ActionMenu>, open: [t] },
  rail: { ui: <K.RailShell brand={t} nav={<K.RailItem icon={icon} href="/">{t}</K.RailItem>} footer={<K.RailUserMenu initials={t} name={t}><K.MenuItem>{t}</K.MenuItem></K.RailUserMenu>}>{t}</K.RailShell>, open: [/accountMenu/] },
  switcher: { ui: <><K.AppSwitcher /><K.AppLauncher /></>, open: [/^⟦apps⟧/] },
  settings: { ui: <K.SettingsLayout nav={<K.SettingsNav><K.SettingsNavItem href="/">{t}</K.SettingsNavItem></K.SettingsNav>}>{t}</K.SettingsLayout> },
  app: { ui: <K.AppShell nav={null} user={{}} pathname="/" accountHref="/" onSignOut={none} search={{ label: t, palette: () => null }}>{t}</K.AppShell>, open: [/accountMenu/] },
  signIn: { ui: <><K.AppSignIn signIn={() => '/'} /><K.SignInButton href="/">{t}</K.SignInButton></> },
  ...Object.fromEntries([undefined, ...CODES].map((error) => [`signedOut ${error}`, { ui: <K.AppSignedOut signIn={() => '/'} error={error} /> }])),
  notFound: { ui: <K.AppNotFound /> },
  controls: { ui: <><K.Slider label={t} value={1} min={0} max={2} onChange={none} /><K.SliderRow label={t} value={1} def={0} min={0} max={2} unit="%" onChange={none} /><K.ControlRow label={t}>{t}</K.ControlRow><K.ChoiceChips label={t} value="1" onChange={none} options={options} /><K.ColorWell label={t} value="" onPick={none} /><K.SwatchPicker label={t} value="1" onChange={none} options={[{ value: '1', color: '#111111', label: t }]} /></> },
  panels: { ui: <><K.SidePanelLayout panel={<K.SidePanel title={t} onClose={none} onModeChange={none}><K.PanelSection title={t}>{t}</K.PanelSection></K.SidePanel>}>{t}</K.SidePanelLayout><K.FloatingPanel title={t} onClose={none}>{t}</K.FloatingPanel></> },
  panelFull: { ui: <K.SidePanel title={t} mode="full" onClose={none} onModeChange={none}>{t}</K.SidePanel> },
  theme: { ui: <K.ThemeScope scheme="dark"><K.UILink href="/">{t}</K.UILink><K.Logo /></K.ThemeScope> },
  drag: { ui: <Drag /> },
  sortable: { ui: <dnd.SortableList label={t} items={['1', '2']} getId={(x) => x} itemLabel={(x) => x} onMove={none}>{(x, row) => <>{row.handle}{x}</>}</dnd.SortableList> },
  board: { ui: <board.Board label={t} columns={[{ id: '1', title: t }]} items={['1']} getId={(x) => x} getColumn={() => '1'} getLabel={(x) => x} onMove={none} renderItem={(x) => x} /> },
  charts: { ui: <>
    <charts.BarChart label={t} data={values} x="x" series={[{ key: 'y', label: t }]} table /><charts.LineChart label={t} data={[]} x={'x' as never} series={[]} /><charts.AreaChart label={t} data={[]} x={'x' as never} series={[]} /><charts.PieChart label={t} data={[{ key: '1', label: t, value: 1200 }]} />
  </> },
};

/** Exports that draw nothing of their own. */
const SILENT = new Set(['ThemeStyle', 'UIProvider']);

describe('no English is left', () => {
  it.each(Object.keys(scenes))('%s', async (name) => {
    const { ui, open = [] } = scenes[name]!;
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const user = userEvent.setup();
    render(<Marked>{ui}</Marked>);
    expect(english()).toEqual([]);
    for (const target of open) {
      const before = document.body.innerHTML;
      const button = screen.getAllByRole('button', { name: target })[0]!;
      button.focus();
      // Menus open from the keyboard in jsdom, everything else on a click.
      if (button.getAttribute('aria-haspopup') === 'menu') await user.keyboard('{Enter}'); else await user.click(button);
      await act(async () => { await new Promise((done) => setTimeout(done, 20)); });
      expect(document.body.innerHTML, `${String(target)} opens something`).not.toBe(before);
      expect(english()).toEqual([]);
    }
  });

  it('covers every component the kit exports', () => {
    const source = readFileSync('test/messages.test.tsx', 'utf8');
    const components = [kit, charts, dnd, board].flatMap((entry) => Object.entries(entry))
      .filter(([name, value]) => /^[A-Z][a-z]/.test(name) && (typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value)))
      .map(([name]) => name);
    expect(components.length).toBeGreaterThan(120);
    expect(components.filter((name) => !SILENT.has(name) && !new RegExp(`<\\w+\\.${name}\\b`).test(source))).toEqual([]);
  });

  it('drags are read out in the language too', async () => {
    render(<Marked>{scenes.board!.ui}</Marked>);
    screen.getByRole('button', { name: '1' }).focus();
    await act(async () => { await userEvent.keyboard(' '); });
    expect(document.body.textContent).toContain('⟦pickedUp⟧1');
    await act(async () => { await userEvent.keyboard('{Escape}'); });
    expect(english()).toEqual([]);
  });
});

describe('language and locale', () => {
  it('changes at runtime, and a missing message stays English', () => {
    const view = (messages?: Partial<UIMessages>, locale?: string) => (
      <K.UIProvider messages={messages} locale={locale}><K.Pagination page={1} pageSize={1000} total={12345} onChange={none} /><K.CopyButton value="1" /></K.UIProvider>
    );
    const { rerender } = render(view());
    expect(screen.getByText('1–1,000 of 12,345')).toBeTruthy();
    rerender(view(pl, 'pl'));
    expect(screen.getByText(/^1–1000 z 12\s345$/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kopiuj' })).toBeTruthy();
    rerender(view({ paginationRange: (from, to, total) => `${from}-${to}/${total}` }));
    expect(screen.getByText('1-1000/12345')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();
  });

  it("a component's own label and locale win", () => {
    render(<K.UIProvider messages={pl} locale="pl"><K.CopyButton value="1" label="Kopiuj NIP" /><K.DatePicker label="d" value="2026-12-22" locale="en-GB" onChange={none} /></K.UIProvider>);
    expect(screen.getByRole('button', { name: 'Kopiuj NIP' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'd: 22 Dec 2026' })).toBeTruthy();
  });

  it('ErrorAlert lists the details the app finds in the error', () => {
    const errorDetails = (e: unknown) => (e as { problems?: string[] }).problems ?? [];
    const { rerender } = render(<K.UIProvider errorDetails={errorDetails}><K.ErrorAlert error={Object.assign(new Error('Nie zapisano'), { problems: ['Brak NIP', 'Brak daty'] })} /></K.UIProvider>);
    expect(screen.getByRole('alert').textContent).toContain('Nie zapisano');
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Brak NIP', 'Brak daty']);
    rerender(<K.UIProvider errorDetails={errorDetails}><K.ErrorAlert error={new Error('Nie zapisano')} /></K.UIProvider>);
    expect(screen.queryByRole('list')).toBeNull();
  });
  it('errors without a message use the generic one', () => {
    render(<K.UIProvider messages={pl}><K.ErrorAlert error={{}} /></K.UIProvider>);
    expect(screen.getByRole('alert').textContent?.trim()).toBe('Coś poszło nie tak. Spróbuj ponownie.');
  });
});

