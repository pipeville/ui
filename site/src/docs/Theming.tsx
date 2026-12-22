import { useMemo, useState } from 'react';
import {
  Button, Card, CardBody, CardRow, Chip, Field, Input, Pill, Row, SearchInput, SegmentedControl, Select, Stack, Switch, Table, TableCell, TableHead, TableRow, Text,
  ThemeScope, TOKENS, defineTheme, readToken, porcelain, dusk, type TokenInfo, type TokenName, type TokenValue,
} from '@pipeville/ui';
import { Code } from './Code';
import { Showcase } from '../showcase/Showcase';
import { Link } from '../router';

const APP_THEME = `// theme.ts
import { defineTheme } from '@pipeville/ui';

export const theme = defineTheme({
  // Base and semantic tokens: every component that reads them follows.
  tokens: {
    '--accent': { light: '#0F766E', dark: '#5EEAD4' },   // written as light-dark()
    '--r-md': '10px',
    '--font-sans': "'Geist', system-ui, sans-serif",
  },
  // Component tokens, nested by component: one part, variant or state at a time.
  components: {
    btn: { 'primary-bg': 'var(--accent)', 'primary-fg': '#fff', radius: '999px' },
    card: { radius: '14px', shadow: 'none' },
    nav: { 'active-bg': 'var(--accent-soft)' },
  },
  // The app's own variables, for its own CSS.
  vars: { '--brand-stripe': 'linear-gradient(90deg, #0F766E, #5EEAD4)' },
});

// App.tsx
<UIProvider link={Link} theme={theme}>…</UIProvider>`;

const BUILT_IN = `import { UIProvider, defineTheme, dusk, porcelain } from '@pipeville/ui';

// Porcelain is the kit's own CSS: no theme needed. Dusk is one prop away.
<UIProvider link={Link} theme={dusk}>…</UIProvider>

// Start your own theme from either one.
export const theme = defineTheme({
  extends: dusk,                                   // or porcelain
  tokens: { '--accent': { light: '#0F766E', dark: '#5EEAD4' } },
  components: { card: { radius: '16px' } },
});

// Porcelain inside a Dusk app (or the other way round), for one subtree.
<ThemeScope theme={porcelain}>…</ThemeScope>`;

const SCOPE = `import { ThemeScope, defineTheme } from '@pipeville/ui';

const sidebar = defineTheme({ tokens: { '--surface': '#101014' } });

// A dark panel in a light app: every light-dark() colour inside flips.
<ThemeScope scheme="dark">
  <Card>…</Card>
</ThemeScope>

// Tokens for one subtree; dialogs and pickers opened inside portal into it.
<ThemeScope theme={sidebar}>…</ThemeScope>`;

const EXTEND = `const base = defineTheme({ tokens: { '--accent': '#0F766E' } });
const compact = defineTheme({
  extends: base,                                  // or [base, other]
  tokens: { '--control-height': '34px', '--btn-height': '34px' },
});`;

const CSS = `/* Plain CSS works too. The kit's styles live in @layer pipeville,
   so any unlayered rule of yours wins, whatever its specificity. */
:root, [data-theme] { --accent: light-dark(#0F766E, #5EEAD4); }   /* see below */
.billing { --card-bg: var(--surface-2); --table-head-bg: transparent; }
[data-pv='button'][data-variant='primary'] { letter-spacing: 0.01em; }`;

const OUTER = `// A sidebar that is always dark, but darker when the app around it is dark too.
const sidebar = defineTheme({
  scheme: 'dark',
  tokens: { '--side-bg': '#1E2230' },
  outer: {
    light: { tokens: { '--side-bg': '#1E2230' } },   // app light: a soft slate
    dark: { tokens: { '--side-bg': '#0B0D12' } },    // app dark: near-black, so it still reads as a panel
  },
});

<ThemeScope theme={sidebar}>…</ThemeScope>`;

const FONTS = `// main.tsx: load the font like any other asset…
import '@fontsource-variable/manrope';

// theme.ts: …and name it in the theme.
export const theme = defineTheme({
  tokens: { '--font-sans': "'Manrope Variable', system-ui, sans-serif" },
});`;

const STATIC = `// vite.config.ts
import { themeCss } from '@pipeville/ui/vite';
import { theme } from './src/theme';   // defineTheme from '@pipeville/ui/theme': no React, safe in Node

export default defineConfig({
  plugins: [react(), themeCss({ theme })],
});

// The build now
//  - inlines the theme into index.html (the first paint is already themed), and
//  - emits /pipeville-theme.css for pages React never renders:
<link rel="stylesheet" href="/pipeville-ui.css">       <!-- the kit's styles.css, copied or bundled -->
<link rel="stylesheet" href="/pipeville-theme.css">

// Anywhere else (a server template, a script): the same CSS as a string.
import { appThemeCss } from '@pipeville/ui/theme';
writeFileSync('public/theme.css', appThemeCss(theme));`;

const READ = `import { readToken } from '@pipeville/ui';

readToken('--accent');                 // '#2b4fe0' (or the dark value in dark mode)
readToken('--card-bg', someElement);   // resolves var() fallbacks and light-dark() for that element`;

const brand = defineTheme({
  tokens: { '--accent': { light: '#0F766E', dark: '#5EEAD4' }, '--accent-soft': { light: '#E6F4F1', dark: 'rgba(94, 234, 212, 0.12)' }, '--r-md': '12px' },
  components: { btn: { 'primary-bg': 'var(--accent)', 'primary-fg': { light: '#fff', dark: '#06201C' }, radius: '999px' }, card: { radius: '16px' }, chip: { bg: 'var(--accent-soft)', fg: 'var(--accent)' } },
});

const outerPanel = defineTheme({
  scheme: 'dark',
  tokens: { '--bg': '#1E2230', '--card-bg': '#1E2230' },
  outer: {
    light: { tokens: { '--bg': '#1E2230', '--card-bg': '#1E2230' } },
    dark: { tokens: { '--bg': '#0B0D12', '--card-bg': '#0B0D12' } },
  },
});

function OuterDemo() {
  return (
    <ThemeScope theme={outerPanel}>
      <Card>
        <CardBody>
          <Stack gap={8}>
            <Text weight="semibold">Always-dark panel</Text>
            <Text size="sm" tone="muted">Slate while the site is light, near-black while it is dark.</Text>
          </Stack>
        </CardBody>
      </Card>
    </ThemeScope>
  );
}

function Sample() {
  const [on, setOn] = useState(true);
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Row gap={8}><Text weight="semibold">Northwind redesign</Text><Pill tone="ok">Active</Pill><Chip>Fixed price</Chip></Row>
          <Field label="Client" defaultValue="Northwind" />
          <Switch checked={on} onChange={setOn} label="Send weekly report" />
          <Row gap={8}><Button size="sm">Save</Button><Button size="sm" variant="secondary">Cancel</Button></Row>
        </Stack>
      </CardBody>
    </Card>
  );
}

export function ThemingPage() {
  return (
    <>
      <section className="sb-section">
        <h2 className="sb-h2">One-line theme knobs</h2>
        <p className="sb-p">A few tokens change a trait across every component at once. Each is read through the component tokens, so a component token still wins where set.</p>
        <ul className="sb-p">
          <li><code>--font-display</code>: headings, page titles and stat numbers (body text keeps <code>--font-sans</code>).</li>
          <li><code>--control-radius</code>: buttons, inputs, selects and filter triggers, apart from <code>--r-*</code> on cards; pill controls on square cards, or the reverse.</li>
          <li><code>--label-font</code>, <code>--label-transform</code>, <code>--label-tracking</code>: form labels, stat labels and eyebrows (e.g. small caps labels with <code>uppercase</code> and <code>0.06em</code>).</li>
          <li><code>--focus-width</code>, <code>--focus-color</code>, <code>--focus-offset</code>: the keyboard focus ring everywhere.</li>
        </ul>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Built-in themes: Porcelain and Dusk</h2>
        <p className="sb-p">The kit ships two complete themes, both in light and dark. <b>Porcelain</b> is the default: quiet neutrals, a blue accent, Inter, hairline borders. <b>Dusk</b> is indigo and lavender with coral for alerts, Manrope, pill-shaped controls and cards told apart by tone and shadow instead of borders. Dusk sets its own palette, radii, shadows, type weights and component tokens; it is not a colour swap.</p>
        <p className="sb-p">Use <code>dusk</code> as the app theme, or start your own theme from either one with <code>extends</code>. <code>porcelain</code> as a theme object resets every token Dusk changes, so it can bring Porcelain back inside a Dusk subtree. <code>themes</code> lists both by name, for pickers. The switch at the top of the sidebar shows this whole site in either theme.</p>
        <div className="sb-theme-pair">
          <ThemeScope theme={porcelain}><Sample /></ThemeScope>
          <ThemeScope theme={dusk}><Sample /></ThemeScope>
          <ThemeScope theme={dusk} scheme="dark"><Sample /></ThemeScope>
        </div>
        <p className="sb-p pv-mut">The same card in Porcelain, Dusk, and Dusk dark.</p>
        <Code code={BUILT_IN} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Three tiers, all overridable</h2>
        <p className="sb-p"><b>Base</b> tokens are the scales and semantic colours (<code>--surface</code>, <code>--accent</code>, <code>--r-md</code>, <code>--text-sm</code>). <b>Component</b> tokens name one part, variant or state of one component (<code>--btn-primary-bg</code>, <code>--card-radius</code>, <code>--nav-active-fg</code>). A component token defaults to a base token, so changing <code>--accent</code> moves every accent in the kit, and changing <code>--btn-primary-bg</code> moves only that. Every token is listed in the <Link href="/docs/tokens">token reference</Link>.</p>
        <p className="sb-p">Overrides cascade like any CSS variable: set a token on <code>:root</code>, on any parent, or on the element itself. Component tokens that point at a base token are not declared anywhere (their default sits in the <code>var()</code> fallback), so a base token changed on a subtree still reaches every component inside it.</p>
        <p className="sb-p">Colours are <code>light-dark(light, dark)</code>: they follow <code>color-scheme</code>, which ThemeToggle and MenuThemeSwitch set through <code>data-theme</code> on the root. Put <code>data-theme="dark"</code> (or a ThemeScope with <code>scheme</code>) on any element and that subtree goes dark.</p>
        <div className="sb-theme-pair">
          <Sample />
          <ThemeScope theme={brand}><Sample /></ThemeScope>
          <ThemeScope scheme="dark"><Sample /></ThemeScope>
        </div>
        <p className="sb-p pv-mut">The same card with no theme, inside <code>&lt;ThemeScope theme=&#123;brand&#125;&gt;</code>, and inside <code>&lt;ThemeScope scheme="dark"&gt;</code>.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">An app theme</h2>
        <p className="sb-p"><code>defineTheme</code> takes base tokens by CSS name, component tokens nested by component, and the app's own variables. Names are type-checked against the kit, so a typo or a token that doesn't exist fails to compile. Pass the theme to UIProvider: it is written as an unlayered rule on <code>:root</code> and on every <code>[data-theme]</code> element, so dark subtrees get the theme's dark colours too.</p>
        <Code code={APP_THEME} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">One subtree</h2>
        <p className="sb-p">ThemeScope applies a theme or a scheme to its children only, with no extra box (it is <code>display: contents</code>). Dialogs, tooltips and date pickers opened inside portal into the scope, so they keep its tokens.</p>
        <Code code={SCOPE} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Building on a theme</h2>
        <Code code={EXTEND} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">A forced scheme that follows the app</h2>
        <p className="sb-p">A scope forced to dark resolves every <code>light-dark()</code> to its dark side, whatever the app around it is doing, and CSS has no way to read the outer scheme from inside. <code>outer</code> fills that gap: tokens in <code>outer.light</code> apply while the app is light, those in <code>outer.dark</code> while it is dark. ThemeScope writes them as rules keyed on the root's <code>data-theme</code> (and the system preference when the app follows the system).</p>
        <Code code={OUTER} />
        <div className="sb-theme-pair"><OuterDemo /></div>
        <p className="sb-p pv-mut">Switch the site between light and dark: the panel stays dark, but its shade follows the site.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Fonts</h2>
        <p className="sb-p">A theme only names fonts; it never loads them, so a theme can't start a network request behind your back. Import the font in the app (Fontsource or your own <code>@font-face</code>) and point <code>--font-sans</code> or <code>--font-mono</code> at it. In development the kit warns in the console when the first family a theme names has no loaded <code>@font-face</code>, which catches a missing import or a misspelt name. <Link href="/docs/typography">Typography</Link> lists every type token and what Porcelain and Dusk set for each.</p>
        <Code code={FONTS} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Pages React doesn't render</h2>
        <p className="sb-p">Server error pages, OAuth callback errors and other static HTML never see <code>UIProvider theme</code>. The <code>themeCss</code> Vite plugin (from <code>@pipeville/ui/vite</code>) writes the app theme into index.html and emits it as a stylesheet those pages can link. <code>appThemeCss(theme)</code> returns the same CSS for any other build step. See <Link href="/docs/theme-css">Static theme CSS</Link>.</p>
        <Code code={STATIC} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Plain CSS</h2>
        <p className="sb-p">Components carry <code>data-pv</code> (and <code>data-variant</code>, <code>data-size</code>, <code>data-state</code> where they have them) for selectors that don't depend on class names.</p>
        <Code code={CSS} />
        <p className="sb-p">Browsers resolve <code>light-dark()</code> on the element that declares the variable. Declare colour overrides on <code>:root, [data-theme]</code> (as the kit and UIProvider do), or a subtree with its own <code>data-theme</code> keeps the root's resolved colour.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Reading tokens</h2>
        <Code code={READ} />
        <p className="sb-p">To try values live and copy the result as a theme, use the <Link href="/docs/theme-inspector">theme inspector</Link>.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Showcase</h2>
        <p className="sb-p">Nine made-up apps, one component kit. Each widget is plain kit components inside a <code>ThemeScope</code> with its own <code>defineTheme</code>: no CSS, no class names. Open <b>Theme</b> under a widget to see everything it sets. Switch the site to dark to see each theme's dark side (Neon Arcade stays dark on purpose).</p>
        <Showcase />
      </section>
    </>
  );
}

// ---------- Token reference ----------

const isColor = (v: string) => /^(#|rgb|hsl|light-dark|transparent)/.test(v);
const shown = (t: TokenInfo) => t.value ?? (t.light !== undefined ? `${t.light} / ${t.dark}` : t.fallback ?? '');
const GROUP_ORDER = ['Colours', 'Type', 'Radii', 'Shadows', 'Data'];

export function TokensPage() {
  const [q, setQ] = useState('');
  const [tier, setTier] = useState<'all' | 'base' | 'component'>('all');
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = (TOKENS as readonly TokenInfo[]).filter((t) => (tier === 'all' || t.tier === tier) && (!needle || t.name.includes(needle) || shown(t).toLowerCase().includes(needle)));
    const map = new Map<string, TokenInfo[]>();
    for (const t of list) map.set(t.group, [...(map.get(t.group) ?? []), t]);
    return [...map.entries()].sort(([a], [b]) => {
      const ia = GROUP_ORDER.indexOf(a); const ib = GROUP_ORDER.indexOf(b);
      return ia !== -1 || ib !== -1 ? (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) : a.localeCompare(b);
    });
  }, [q, tier]);
  const count = groups.reduce((n, [, l]) => n + l.length, 0);
  return (
    <>
      <section className="sb-section">
        <p className="sb-p">Generated from the stylesheets and components, so it is always complete: {TOKENS.length} tokens. <b>Value</b> is declared on <code>:root</code>; <b>light / dark</b> is a <code>light-dark()</code> colour; <b>default</b> is the fallback of a token that is not declared until you set it.</p>
        <Row gap={12} wrap>
          <SearchInput label="Filter tokens" placeholder="Filter by name or value" value={q} onChange={setQ} icon className="pv-grow" />
          <SegmentedControl label="Tier" value={tier} onChange={setTier} options={[{ value: 'all', label: 'All' }, { value: 'base', label: 'Base' }, { value: 'component', label: 'Component' }]} />
        </Row>
        <Text size="sm" tone="muted">{count} shown</Text>
      </section>
      {groups.map(([group, list]) => (
        <section key={group} className="sb-section">
          <h2 className="sb-h2">{group.length < 12 && group === group.toLowerCase() ? `--${group}-*` : group}</h2>
          <Table label={`${group} tokens`} columns="28px minmax(200px, 1.1fr) minmax(220px, 1.6fr) minmax(120px, 1fr)">
            <TableHead columns={['', 'Token', 'Value or default', 'Note']} />
            {list.map((t) => (
              <TableRow key={t.name} size="sm">
                <TableCell>{isColor(t.light ?? t.value ?? t.fallback ?? '') || /^var\(--(?!r-|text-|font-|weight-|shadow-)/.test(t.fallback ?? '') ? <span className="sb-token-swatch" style={{ background: `var(${t.name}, ${t.fallback ?? 'transparent'})` }} /> : null}</TableCell>
                <TableCell mono>{t.name}</TableCell>
                <TableCell mono tone="muted" breakAnywhere>{t.fallback !== undefined ? <><Text tone="faint" size="xs">default </Text>{t.fallback}</> : shown(t)}</TableCell>
                <TableCell tone="muted">{t.note ?? ''}</TableCell>
              </TableRow>
            ))}
          </Table>
        </section>
      ))}
    </>
  );
}

// ---------- Theme inspector ----------

const ALL = TOKENS as readonly TokenInfo[];
const GROUPS = [...new Set(ALL.map((t) => t.group))].sort((a, b) => {
  const ia = GROUP_ORDER.indexOf(a); const ib = GROUP_ORDER.indexOf(b);
  return ia !== -1 || ib !== -1 ? (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) : a.localeCompare(b);
});

function toHex(v: string): string | null {
  const m = /^#([0-9a-f]{6})$/i.exec(v.trim());
  if (m) return `#${m[1].toLowerCase()}`;
  const s = /^#([0-9a-f]{3})$/i.exec(v.trim());
  if (s) return `#${s[1].split('').map((c) => c + c).join('').toLowerCase()}`;
  const r = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(v.trim());
  return r ? `#${r.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}` : null;
}

function themeCode(edits: Record<string, string>): string {
  const entries = Object.entries(edits);
  if (!entries.length) return '// Change a token on the left and the theme appears here.';
  const base = entries.filter(([n]) => ALL.find((t) => t.name === n)?.tier === 'base');
  const comp = entries.filter(([n]) => ALL.find((t) => t.name === n)?.tier === 'component');
  const byGroup = new Map<string, [string, string][]>();
  for (const [n, v] of comp) {
    const g = ALL.find((t) => t.name === n)!.group;
    byGroup.set(g, [...(byGroup.get(g) ?? []), [n.slice(g.length + 3), v]]);
  }
  const q = (s: string) => `'${s.replace(/'/g, "\\'")}'`;
  const lines = ["import { defineTheme } from '@pipeville/ui';", '', 'export const theme = defineTheme({'];
  if (base.length) lines.push('  tokens: {', ...base.map(([n, v]) => `    ${q(n)}: ${q(v)},`), '  },');
  if (byGroup.size) {
    lines.push('  components: {');
    for (const [g, parts] of byGroup) lines.push(`    ${g}: { ${parts.map(([p, v]) => `${/^[a-z]+$/.test(p) ? p : q(p)}: ${q(v)}`).join(', ')} },`);
    lines.push('  },');
  }
  lines.push('});');
  return lines.join('\n');
}

export function InspectorPage() {
  const [group, setGroup] = useState('Colours');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');
  const theme = useMemo(() => defineTheme({ tokens: edits as Partial<Record<TokenName, TokenValue>> }), [edits]);
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const tokens = ALL.filter((t) => t.group === group);
  const set = (name: string, v: string) => setEdits((e) => {
    const next = { ...e };
    if (v.trim()) next[name] = v; else delete next[name];
    return next;
  });
  return (
    <div className="sb-inspector">
      <Stack gap={12} className="sb-inspector-controls">
        <Row gap={8}>
          <Select label="Group" value={group} onChange={setGroup} options={GROUPS.map((g) => ({ value: g, label: g === g.toLowerCase() ? `--${g}-*` : g }))} />
          <Button size="xs" variant="ghost" onClick={() => setEdits({})} disabled={!Object.keys(edits).length}>Reset all</Button>
        </Row>
        <Card>
          {tokens.map((t) => {
            const current = stage ? readToken(t.name, stage) : '';
            const hex = toHex(edits[t.name] ?? current);
            return (
              <CardRow key={t.name}>
                <Stack gap={4} className="pv-grow">
                  <Text mono size="xs">{t.name}</Text>
                  <Row gap={6}>
                    {hex && <input type="color" aria-label={`${t.name} colour`} className="sb-color-input" value={hex} onChange={(e) => set(t.name, e.target.value)} />}
                    <Input size="sm" mono aria-label={t.name} placeholder={current} value={edits[t.name] ?? ''} onChange={(e) => set(t.name, e.target.value)} />
                  </Row>
                </Stack>
              </CardRow>
            );
          })}
        </Card>
      </Stack>
      <Stack gap={12} className="sb-inspector-stage">
        <Row gap={8} justify="between">
          <Text size="sm" tone="muted">{Object.keys(edits).length} tokens changed</Text>
          <SegmentedControl label="Preview scheme" size="sm" value={scheme} onChange={setScheme} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </Row>
        <ThemeScope theme={theme} scheme={scheme}>
          <div ref={setStage} className="sb-stage-ground">
            <Stack gap={16}>
              <Sample />
              <Card>
                <Table label="Projects" bare columns="1fr 120px 100px">
                  <TableHead columns={['Project', 'Status', 'Value']} align={{ 2: 'end' }} />
                  <TableRow><TableCell weight="medium">Northwind redesign</TableCell><TableCell><Pill tone="ok">Active</Pill></TableCell><TableCell align="end" numeric>24 000 zł</TableCell></TableRow>
                  <TableRow><TableCell weight="medium">Contoso shop</TableCell><TableCell><Pill tone="warn">Paused</Pill></TableCell><TableCell align="end" numeric>9 500 zł</TableCell></TableRow>
                </Table>
              </Card>
              <Row gap={8} wrap>
                <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="danger">Danger</Button><Button variant="ghost">Ghost</Button><Button variant="link">Link</Button>
              </Row>
            </Stack>
          </div>
        </ThemeScope>
        <Code code={themeCode(edits)} />
      </Stack>
    </div>
  );
}
