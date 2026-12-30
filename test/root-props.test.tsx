import { render } from '@testing-library/react';
import { createRef, type ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import * as kit from '../src/index.js';

// The kit's rule: a component with one root element takes className (merged with its own), the root element's
// other props (data-*, aria-*, handlers) and ref, all on that element. Each entry is a component with the
// smallest props it needs.
const cases: [string, ComponentType<Record<string, unknown>>, Record<string, unknown>][] = ([
  ['Spinner', {}], ['Loading', {}], ['Alert', { children: 'x' }], ['InlineError', { children: 'x' }], ['Skeleton', {}],
  ['SkeletonRows', {}], ['Empty', { children: 'x' }], ['LoadError', { error: new Error('x') }],
  ['Pill', { children: 'x' }], ['Avatar', { initials: 'AB' }], ['AppLogo', { name: 'Acme' }], ['Identity', { name: 'Ada' }],
  ['CodeBlock', { children: 'x' }], ['Card', {}], ['CardBody', {}], ['CardRow', {}], ['CardFoot', {}],
  ['Chip', { children: 'x' }], ['ChipList', { children: 'x' }], ['KeyValue', { label: 'k', children: 'v' }], ['Panel', {}],
  ['PanelRow', { label: 'k', children: 'v' }], ['IconTile', { children: 'x' }], ['TextDivider', { children: 'or' }],
  ['Eyebrow', { children: 'x' }], ['ContextPill', { children: 'x' }], ['OptionButton', {}], ['RowTitle', { title: 't' }],
  ['SettingRow', { title: 't' }], ['PickList', { children: 'x' }], ['PickItem', {}], ['Kbd', { children: 'K' }],
  ['Text', { children: 'x' }], ['TextLink', { href: '/x', children: 'x' }], ['ExternalLink', { href: 'https://x.dev', children: 'x' }],
  ['Glyph', { children: 'x' }], ['Meta', {}], ['Heading', { children: 'x' }], ['Prose', {}], ['SplitPane', { start: 'x', end: 'x' }],
  ['Stack', {}], ['Row', {}], ['Spacer', {}], ['Grid', {}], ['Columns', {}], ['Column', {}], ['Toolbar', { children: 'x' }],
  ['Bento', { children: 'x' }], ['BentoCell', { children: 'x' }],
  ['Button', { children: 'x' }], ['ButtonLink', { href: '/x', children: 'x' }], ['IconButton', { label: 'x', children: 'x' }],
  ['CopyButton', { value: 'x' }], ['DigitsInput', { value: '', onChange: () => {} }], ['CodeInput', {}],
  ['Input', {}], ['Textarea', {}],
  ['PopoverItem', { onClick: () => {}, children: 'x' }], ['PopoverSeparator', {}],
  ['Timeline', { children: null }], ['TimelineItem', { title: 't' }], ['TimelineDay', { children: 'x' }],
  ['Breadcrumbs', { items: [{ label: 'a' }] }], ['PageHeader', { title: 't' }], ['PageTitle', { title: 't' }],
  ['CardHeader', { title: 't' }], ['SectionHeader', { title: 't' }],
  ['TabNav', { label: 'x', items: [] }], ['Pagination', { page: 1, pageSize: 10, total: 30, onChange: () => {} }],
  ['StatGrid', { children: 'x' }], ['Stat', { label: 'l', value: 1 }], ['StatusDot', {}], ['ChartTooltip', {}],
  ['ChartLegend', { items: [] }], ['ChartEmpty', {}], ['Sparkline', { values: [1, 2, 3] }],
  ['Swatch', { color: 'red' }], ['Meter', { value: 0.5 }], ['MeterStat', { label: 'l', value: 1, bar: { value: 1, max: 2 } }], ['BarList', { items: [{ label: 'a', value: 1 }] }],
  ['StackedBar', { parts: [{ label: 'a', value: 1 }] }], ['Heatmap', { values: [[1]], rows: ['r'], cols: ['c'], label: 'x' }],
  ['SettingsLayout', { nav: null, children: 'x' }], ['SettingsNav', { children: 'x' }], ['SettingsNavItem', { href: '/x', children: 'x' }],
  ['Table', { label: 'x', columns: '1fr', children: null }], ['TableHead', { columns: ['a'] }], ['TableRow', {}],
  ['TableSelectCell', { id: 'a', label: 'x', selection: { has: () => false } }], ['Stepper', { label: 'x', steps: [] }],
  ['TableFullRow', { children: 'x' }], ['TableSkeleton', {}], ['TableGroup', { label: 'x' }], ['TableExpandRow', { label: 'x', detail: 'x', children: 'x' }],
  ['RelativeTime', { at: 0 }], ['Delta', { value: 1, previous: 2 }], ['StatusBars', { label: 'x', items: [] }],
  ['LoadMore', { hasMore: true, onLoadMore: () => {} }], ['PrevNext', {}],
  ['TableLinkRow', { href: '/x', children: 'x' }], ['TableCell', {}],
  ['TopBar', { brand: 'b' }], ['TopBarShell', { children: 'x' }], ['CenteredShell', { children: 'x' }],
  ['FullPageLoader', {}], ['CardLoader', {}], ['ThemeToggle', {}], ['NavLabel', { children: 'x' }], ['FilterEmpty', { onClear: () => {} }],
  ['ToolbarSeparator', {}], ['PageBar', { title: 't' }], ['SidePanel', { title: 't', onClose: () => {} }], ['SidePanelLayout', { panel: null, children: 'x' }],
  ['PanelSection', { title: 't' }], ['FormGrid', { children: 'x' }], ['ControlRow', { label: 'l', children: 'x' }], ['TileGrid', { label: 'x', children: null }],
  ['Tile', { id: 'a', title: 't' }], ['TileMosaic', { images: [] }], ['RailShell', { nav: null, children: 'x' }],
  ['RailItem', { icon: 'i', children: 'x' }], ['Fieldset', { legend: 'l', children: 'x' }],
] as [string, Record<string, unknown>][]).map(([name, props]) => [name, (kit as unknown as Record<string, ComponentType<Record<string, unknown>>>)[name]!, props]);

describe('root props', () => {
  it.each(cases)('%s passes className, data attributes and ref to its root', (name, C, props) => {
    expect(C, `${name} is exported`).toBeTruthy();
    const ref = createRef<Element>();
    const { container } = render(<C {...props} className="from-app" data-testid="root" ref={ref} />);
    const el = container.querySelector('[data-testid="root"]');
    expect(el, 'data attribute reaches the DOM').toBeTruthy();
    expect(el!.classList.contains('from-app'), 'className is merged').toBe(true);
    expect(ref.current, 'ref is the same element').toBe(el);
  });
});

// Form controls with a box around the input: className styles the box, every other prop and the ref reach the input.
const controls: [string, Record<string, unknown>][] = [
  ['Switch', { checked: false, onChange: () => {}, label: 'x' }],
  ['Checkbox', { children: 'x' }],
  ['SwitchField', { label: 'x', checked: false, onChange: () => {} }],
  ['CopyField', { label: 'x', value: 'x' }],
  ['Input', { start: 'x' }],
  ['SearchInput', { label: 'x', value: '', onChange: () => {} }],
  ['NumberInput', { label: 'x', value: 1, onChange: () => {} }],
  ['DateInput', { label: 'x', value: null, onChange: () => {} }],
  ['TimeInput', { label: 'x', value: null, onChange: () => {} }],
  ['DateTimeInput', { label: 'x', value: null, onChange: () => {} }],
  ['Field', { label: 'x' }],
];

describe('form control props', () => {
  it.each(controls)('%s puts className on its wrapper and the rest on the input', (name, props) => {
    const C = (kit as unknown as Record<string, ComponentType<Record<string, unknown>>>)[name]!;
    const ref = createRef<HTMLInputElement>();
    const { container } = render(<C {...props} className="from-app" data-testid="input" ref={ref} />);
    const input = container.querySelector('[data-testid="input"]');
    expect(input?.tagName).toBe('INPUT');
    expect(ref.current).toBe(input);
    expect(input!.closest('.from-app')).toBeTruthy();
  });
});
