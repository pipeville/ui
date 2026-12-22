import { useEffect, useState } from 'react';
import * as UI from '@pipeville/ui';
import { Example } from './Example';
import { Code } from './Code';
import { Link } from '../router';
import { useKitTheme } from '../kitTheme';

/** Re-renders when the theme changes, so computed token values stay current. */
function useThemeTick() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', bump);
    return () => { mo.disconnect(); mq.removeEventListener('change', bump); };
  }, []);
  return tick;
}

const token = (name: string) => UI.readToken(name);

const COLOR_GROUPS: { title: string; note: string; tokens: [string, string][] }[] = [
  { title: 'Grounds and surfaces', note: 'Page backgrounds, cards and inputs, and the quieter panels in between.', tokens: [
    ['--bg', 'Centered and top-bar page ground'], ['--bg-app', 'Sidebar shell content ground'], ['--surface', 'Cards, inputs'],
    ['--surface-2', 'Panels, table heads, sidebar'], ['--surface-3', 'Chips, hover, segmented control'], ['--surface-sunk', 'Read-only inputs'],
  ] },
  { title: 'Lines', note: 'Borders for edges, dividers between rows.', tokens: [
    ['--border', 'Card and table edges'], ['--border-strong', 'Inputs, secondary buttons'], ['--border-hover', 'Hovered borders'], ['--divider', 'Rows inside cards'],
  ] },
  { title: 'Text', note: 'Five steps from body text to placeholder.', tokens: [
    ['--text', 'Body and headings'], ['--text-2', 'Secondary text, nav'], ['--muted', 'Descriptions, labels'], ['--faint', 'Meta, footers'], ['--ghost', 'Placeholders'],
  ] },
  { title: 'Accent and primary', note: 'Accent is for links and focus; primary is the solid ink of main buttons.', tokens: [
    ['--accent', 'Links, focus, caret'], ['--accent-hover', ''], ['--accent-soft', 'Admin pills, selection'], ['--accent-tint', 'Info alerts'], ['--accent-border', ''],
    ['--primary-bg', 'Primary buttons, dark avatars'], ['--primary-fg', 'Text on primary'],
  ] },
  { title: 'Status', note: 'Danger, ok and warn, each with a soft fill for backgrounds.', tokens: [
    ['--danger', 'Error text'], ['--danger-strong', 'Danger buttons'], ['--danger-soft', ''], ['--danger-border', ''],
    ['--ok', 'Success text'], ['--ok-dot', 'Status dots'], ['--ok-soft', ''], ['--warn', 'Warnings'], ['--warn-soft', ''],
  ] },
];

export function ColorsPage() {
  useThemeTick();
  return (
    <>
      <p className="sb-p">Switch the theme from the menu at the bottom of the sidebar: every value below is read live from the page. Dark values apply with <code>prefers-color-scheme: dark</code>, or when <code>data-theme="dark"</code> is set on the root.</p>
      {COLOR_GROUPS.map((g) => (
        <section key={g.title} className="sb-section">
          <h2 className="sb-h2">{g.title}</h2>
          <p className="sb-p">{g.note}</p>
          <div className="sb-swatches">
            {g.tokens.map(([name, use]) => (
              <div key={name} className="sb-swatch">
                <span className="chip-color" style={{ background: `var(${name})` }} />
                <span className="pv-mono" style={{ fontSize: 12.5 }}>{name}</span>
                <span className="pv-mono pv-faint" style={{ fontSize: 11.5 }}>{token(name)}</span>
                {use && <span className="pv-mut" style={{ fontSize: 12 }}>{use}</span>}
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="sb-section">
        <h2 className="sb-h2">Radii</h2>
        <div className="sb-swatches">
          {['--r-xs', '--r-sm', '--r-md', '--r-lg', '--r-xl', '--r-2xl', '--r-pill'].map((r) => (
            <div key={r} className="sb-swatch">
              <span className="sb-radius" style={{ borderRadius: `var(${r})` }} />
              <span className="pv-mono" style={{ fontSize: 12.5 }}>{r}</span>
              <span className="pv-mono pv-faint" style={{ fontSize: 11.5 }}>{token(r)}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Shadows</h2>
        <div className="sb-swatches">
          {[['--shadow-card', 'Centered cards'], ['--shadow-pop', 'Dialogs, menus, toasts'], ['--shadow-seg', 'Selected segment']].map(([s, use]) => (
            <div key={s} className="sb-swatch">
              <span className="sb-shadow" style={{ boxShadow: `var(${s})` }} />
              <span className="pv-mono" style={{ fontSize: 12.5 }}>{s}</span>
              <span className="pv-mut" style={{ fontSize: 12 }}>{use}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

const SCALE: [string, string, React.CSSProperties][] = [
  ['.pv-page-title', '28 / 600 / -0.025em', { fontSize: 28, fontWeight: 600, letterSpacing: '-0.025em' }],
  ['.pv-page-head h1', '24 / 600 / -0.02em', { fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }],
  ['.pv-auth-title', '22 / 600 / -0.02em', { fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }],
  ['.pv-dialog-head h2', '17 / 600 / -0.015em', { fontSize: 17, fontWeight: 600, letterSpacing: '-0.015em' }],
  ['.pv-h2.pv-lg', '15 / 600', { fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }],
  ['.pv-h2', '14 / 600', { fontSize: 14, fontWeight: 600 }],
  ['body', '14 / 400 / 1.45', { fontSize: 14 }],
  ['.pv-mut', '13 / muted', { fontSize: 13, color: 'var(--muted)' }],
  ['.pv-mono', '12 / IBM Plex Mono', { fontSize: 12, fontFamily: 'var(--font-mono)' }],
  ['.pv-eyebrow', '12 / 500 / uppercase', { fontSize: 12, color: 'var(--faint)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }],
];

/** First family named in a font-family list, without quotes: "'Inter Variable', Inter, …" → "Inter Variable". */
const firstFamily = (v: string | undefined) => (v ?? '').split(',')[0].trim().replace(/^['"]|['"]$/g, '');

// What each theme sets for type. Values come from the theme objects, so the table can't drift from the code.
const TYPE_KNOBS: { name: string; what: string; unset: string }[] = [
  { name: '--font-sans', what: 'All interface text', unset: '' },
  { name: '--font-mono', what: 'Codes, IDs, .pv-mono', unset: 'IBM Plex Mono' },
  { name: '--font-display', what: 'Headings, page titles, stat numbers', unset: 'not set: --font-sans' },
  { name: '--weight-medium', what: 'Labels, buttons, nav, eyebrows', unset: '' },
  { name: '--weight-semibold', what: 'Headings, stat values', unset: '' },
  { name: '--heading-weight', what: 'Heading weight', unset: '' },
  { name: '--heading-tracking', what: 'Heading letter-spacing', unset: '' },
  { name: '--eyebrow-transform', what: 'Eyebrow case', unset: '' },
  { name: '--text-base', what: 'Body size (and the rest of --text-*)', unset: '14px' },
];

function knobValue(theme: UI.PipevilleTheme, name: string, unset: string) {
  const v = theme.vars[name];
  if (v === undefined) return unset;
  return name.startsWith('--font-') ? firstFamily(v) : v;
}

const TYPE_THEME = `// main.tsx: themes name fonts but never load them, so import the files yourself.
import '@fontsource-variable/geist';
import '@fontsource-variable/fraunces';          // only if headings get their own face

// theme.ts
import { defineTheme, porcelain } from '@pipeville/ui';

export const theme = defineTheme({
  extends: porcelain,
  tokens: {
    '--font-sans': "'Geist Variable', system-ui, sans-serif",      // every piece of UI text
    '--font-display': "'Fraunces Variable', Georgia, serif",       // headings, titles, stat numbers
    '--weight-medium': '500',                                       // labels, buttons, nav
    '--weight-semibold': '650',                                     // headings, stat values (variable fonts take any weight)
  },
  components: {
    heading: { tracking: '-0.01em' },             // a serif wants less negative tracking than Inter
    eyebrow: { transform: 'none' },
  },
});`;

export function TypographyPage() {
  const [kit] = useKitTheme();
  const theme = UI.themes[kit];
  const sans = firstFamily(theme.vars['--font-sans']);
  const themeName = kit === 'dusk' ? 'Dusk' : 'Porcelain';
  return (
    <>
      <section className="sb-section">
        <h2 className="sb-h2">Families</h2>
        <p className="sb-p">Shown in {themeName}, the theme picked in the sidebar.</p>
        <div className="sb-fonts">
          <div className="pv-card pv-card-body"><div className="pv-eyebrow">--font-sans</div><div style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em', margin: '6px 0' }}>{sans}</div><div className="pv-mut">Interface text{sans.startsWith('Inter') ? ', with the cv11 and ss01 features on' : ''}.</div></div>
          <div className="pv-card pv-card-body"><div className="pv-eyebrow">--font-mono</div><div className="pv-mono" style={{ fontSize: 30, margin: '6px 0' }}>IBM Plex Mono</div><div className="pv-mut">Codes, IDs, client IDs, IPs, counts and footers.</div></div>
        </div>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Type in a theme</h2>
        <p className="sb-p">The two built-in themes use different fonts: Porcelain sets interface text in Inter and Dusk in Manrope. Both use IBM Plex Mono for code. Type is themed with tokens like everything else, so a theme can change the face, the weights and how headings are set, while the size scale stays put and layouts don’t move. Manrope reads lighter than Inter at the same weight, so Dusk also raises both weight tokens a step and sets headings a little tighter.</p>
        <UI.Table label="Type tokens in Porcelain and Dusk" columns="minmax(160px, 1fr) minmax(200px, 1.4fr) minmax(130px, 1fr) minmax(130px, 1fr)">
          <UI.TableHead columns={['Token', 'Sets', 'Porcelain', 'Dusk']} />
          {TYPE_KNOBS.map((k) => (
            <UI.TableRow key={k.name} size="sm">
              <UI.TableCell mono>{k.name}</UI.TableCell>
              <UI.TableCell tone="muted">{k.what}</UI.TableCell>
              <UI.TableCell mono>{knobValue(UI.porcelain, k.name, k.unset)}</UI.TableCell>
              <UI.TableCell mono>{knobValue(UI.dusk, k.name, k.unset)}</UI.TableCell>
            </UI.TableRow>
          ))}
        </UI.Table>
        <p className="sb-p">To set type in your own theme:</p>
        <ol className="sb-p">
          <li><b>Load the font.</b> A theme only names fonts and never loads them. Import the files in the app (Fontsource, or your own <code>@font-face</code>). <code>@pipeville/ui/fonts.css</code> carries Inter, IBM Plex Mono and Manrope, so the built-in themes need nothing else; browsers only download the faces a page uses. In development the kit warns in the console when a theme names a family with no <code>@font-face</code>.</li>
          <li><b>Name it.</b> <code>--font-sans</code> sets all interface text. Add <code>--font-display</code> for a separate heading face (page titles, headings, stat numbers), or <code>--font-mono</code> to change the code face. <code>--label-font</code> styles form labels, stat labels and eyebrows on their own.</li>
          <li><b>Tune weight and spacing.</b> Fonts differ in how heavy a given weight looks, so check <code>--weight-medium</code> and <code>--weight-semibold</code> against the new face, then the component tokens for headings, eyebrows and stats (<code>heading.weight</code>, <code>heading.tracking</code>, <code>eyebrow.transform</code>, <code>stat.value-weight</code>).</li>
        </ol>
        <Code code={TYPE_THEME} />
        <p className="sb-p pv-mut">Every token is in the <Link href="/docs/tokens">token reference</Link>; the <Link href="/docs/theming">theming guide</Link> covers the rest of defineTheme.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Scale</h2>
        <div className="pv-card">
          {SCALE.map(([cls, spec, style]) => (
            <div key={cls} className="pv-row" style={{ alignItems: 'baseline', gap: 20 }}>
              <span className="pv-mono pv-faint" style={{ width: 150, flex: 'none', fontSize: 12 }}>{cls}</span>
              <span className="pv-mono pv-faint" style={{ width: 150, flex: 'none', fontSize: 12 }}>{spec}</span>
              <span className="pv-grow pv-trunc" style={style}>Two-step verification</span>
            </div>
          ))}
        </div>
      </section>
      <TypeTokensSection />
    </>
  );
}

const TYPE_TOKENS: [string, string, string][] = [
  ['--text-2xs', 'pv-text-2xs', 'Keyboard hints, tags'],
  ['--text-xs', 'pv-text-xs', 'Meta, captions, chips'],
  ['--text-sm', 'pv-text-sm', 'Secondary text, dense rows'],
  ['--text-base', 'pv-text-base', 'Body, inputs, buttons'],
  ['--text-md', 'pv-text-md', 'Emphasized names'],
];

const UTILITIES: [string, string][] = [
  ['.pv-medium / .pv-semibold / .pv-regular', 'Font weight 500 / 600 / 400 (--weight-medium, --weight-semibold).'],
  ['.pv-muted / .pv-faint / .pv-text / .pv-warn-text', 'Text colour only. (.pv-mut is muted and 13px.)'],
  ['.pv-mono', 'IBM Plex Mono.'],
  ['.pv-block / .pv-min-0 / .pv-grow / .pv-trunc', 'display: block; min-width: 0; flex: 1; one-line ellipsis.'],
  ['.pv-hstack', 'A row of inline items, centered, 4px apart (a value and its copy button).'],
  ['.pv-stack', 'A flex column.'],
  ['.pv-self-start / .pv-self-auto', 'align-self, e.g. to stop a control stretching in a column.'],
  ['.pv-sr-only / .pv-nowrap', 'Visually hidden but announced; no wrapping.'],
];

export function TypeTokensSection() {
  useThemeTick();
  return (
    <>
      <section className="sb-section">
        <h2 className="sb-h2">Size and weight tokens</h2>
        <p className="sb-p">Every font size in the kit comes from these tokens. Each has a utility class of the same name, so markup doesn’t need inline styles.</p>
        <div className="pv-card">
          {TYPE_TOKENS.map(([t, cls, use]) => (
            <div key={t} className="pv-row" style={{ alignItems: 'baseline', gap: 20 }}>
              <span className="pv-mono pv-faint pv-text-xs" style={{ width: 120, flex: 'none' }}>{t}</span>
              <span className="pv-mono pv-faint pv-text-xs" style={{ width: 150, flex: 'none' }}>.{cls} · {token(t)}</span>
              <span className={`pv-grow pv-trunc ${cls}`}>Two-step verification</span>
              <span className="pv-mut pv-hide-sm">{use}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Utility classes</h2>
        <div className="pv-card">
          {UTILITIES.map(([cls, what]) => (
            <div key={cls} className="pv-row" style={{ alignItems: 'baseline', gap: 20 }}>
              <span className="pv-mono pv-text-xs" style={{ width: 320, flex: 'none' }}>{cls}</span>
              <span className="pv-mut pv-grow">{what}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function IconsPage() {
  const toast = UI.useToast();
  const [q, setQ] = useState('');
  const names = Object.keys(UI).filter((k) => /^I[A-Z]/.test(k)).filter((k) => k.toLowerCase().includes(q.toLowerCase()));
  const copy = async (n: string) => {
    try { await navigator.clipboard.writeText(`<${n} size={16} />`); toast(`Copied <${n} />`); } catch { toast('Copy failed', 'err'); }
  };
  return (
    <section className="sb-section">
      <div className="pv-toolbar">
        <span className="pv-mut">{names.length} icons and the <span className="pv-mono">Logo</span>. Click one to copy its JSX.</span>
        <label className="pv-search"><span className="pv-sr-only">Filter icons</span><input className="pv-in pv-sm" type="search" placeholder="Filter icons" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      <div className="sb-icons">
        {!q && <button type="button" className="sb-icon" onClick={() => copy('Logo')}><UI.Logo size={24} /><span className="pv-mono">Logo</span></button>}
        {names.map((n) => {
          const Icon = (UI as unknown as Record<string, (p: { size?: number }) => React.ReactElement>)[n];
          return <button key={n} type="button" className="sb-icon" onClick={() => copy(n)}><Icon size={20} /><span className="pv-mono">{n}</span></button>;
        })}
      </div>
      <p className="sb-p">Icons take every SVG prop plus <code>size</code> (default 16). They are <code>aria-hidden</code>: give the button or link around them an accessible name.</p>
    </section>
  );
}

const CLASS_EXAMPLES = [
  { id: 'classes/Rows', title: 'Rows: .pv-row, .pv-row.pv-lg, .pv-row.pv-foot', description: 'List rows inside a card. The first row after a header drops its border.' },
  { id: 'classes/KeyValue', title: 'Key-value: .pv-kv and .pv-kv-grid', description: '.pv-kv for short label/value pairs, .pv-kv-grid for long mono values (collapses on phones). Component: KeyValue.' },
  { id: 'classes/Chips', title: 'Chips: .pv-chip, .pv-chips', description: 'Mono tags for group names, scopes and IDs. Component: Chip, ChipList.' },
  { id: 'classes/Segmented', title: 'Segmented control: .pv-seg', description: 'Use role="tablist" and aria-selected on the buttons. Component: SegmentedControl.' },
  { id: 'classes/Table', title: 'Grid tables: .pv-table-wrap, .pv-tr', description: 'Rows are CSS grids: set gridTemplateColumns on each .pv-tr, or --cols once on the table. Component: Table.' },
  { id: 'classes/Panels', title: 'Panels and dividers: .pv-panel, .pv-or, .pv-alt', description: 'Sunken boxes for context, an "or" divider, and option buttons. Components: Panel, TextDivider, OptionButton.' },
  { id: 'classes/Decorations', title: 'Status and icon tiles', description: '.pv-dot, .pv-tile (with .pv-tile-round, .pv-tile-square or .pv-tile-row and a tone), .pv-context-pill, .pv-eyebrow. Components: Pill, IconTile, ContextPill, Eyebrow.' },
  { id: 'classes/Layout', title: 'Layout: .pv-toolbar, .pv-cols, .pv-grid-2', description: '.pv-cols holds a main and a side column that stack when narrow. Components: Toolbar, Columns, Grid, Stack, Row.' },
];

export function CssClassesPage() {
  return (
    <section className="sb-section">
      <h2 className="sb-h2">Examples</h2>
      {CLASS_EXAMPLES.map((ex) => <Example key={ex.id} ex={ex} />)}
    </section>
  );
}
