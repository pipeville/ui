import { Code } from './Code';
import { Link } from '../router';

const MAIN = `// main.tsx
import '@pipeville/ui/fonts.css';   // Inter, Manrope, IBM Plex Mono (skip if the app ships its own)
import '@pipeville/ui/styles.css';  // tokens, base, components, shells
import { applyColorScheme, getColorScheme } from '@pipeville/ui';

applyColorScheme(getColorScheme()); // before the first render: no flash of the wrong scheme`;

const SPLIT = `// main.tsx: instead of styles.css
import '@pipeville/ui/core.css';       // tokens, base, the core components and shells
import '@pipeville/ui/data.css';       // only if the app uses the data views
import '@pipeville/ui/workspace.css';  // only if the app uses the workspace parts`;

const APP = `// App.tsx
import { UIProvider } from '@pipeville/ui';
import { Link } from './router';           // anything that renders an <a href>
import { errorMessage } from './api';      // (error: unknown) => string

export function App() {
  return (
    <UIProvider link={Link} errorMessage={errorMessage}>
      <Routes />
    </UIProvider>
  );
}`;

const PAGE = `import { Button, Card, CardRow, PageHeader, SectionHeader, useToast } from '@pipeville/ui';

export function Settings() {
  const toast = useToast();
  return (
    <>
      <PageHeader title="Settings" actions={<Button size="sm" onClick={() => toast('Saved')}>Save</Button>} />
      <Card>
        <SectionHeader title="Notifications" />
        <CardRow>…</CardRow>
      </Card>
    </>
  );
}`;

export function GettingStarted() {
  return (
    <>
      <section className="sb-section">
        <h2 className="sb-h2">Install</h2>
        <Code code="npm install @pipeville/ui" />
        <p className="sb-p">Needs React 19. The package ships ESM and plain CSS; import the CSS through a bundler such as Vite. Three entry points need a library of their own (optional peer dependencies):</p>
        <ul className="sb-p">
          <li><code>@pipeville/ui/charts</code>: <code>recharts</code></li>
          <li><code>@pipeville/ui/board</code>: <code>@dnd-kit/core</code></li>
          <li><code>@pipeville/ui/dnd</code>: <code>@dnd-kit/core</code> and <code>@dnd-kit/sortable</code></li>
        </ul>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Import the styles and apply the colour scheme</h2>
        <Code code={MAIN} />
        <h3 className="sb-h3">Ship less CSS</h3>
        <p className="sb-p"><code>styles.css</code> has every component’s styles. To ship less, import <code>core.css</code>, and the other two only when the app uses their components. Import order doesn’t matter.</p>
        <Code code={SPLIT} />
        <ul className="sb-p">
          <li><code>core.css</code>: tokens, base, utilities, every shell but RailShell, and every component not listed below.</li>
          <li><code>data.css</code>: the charts, and Sparkline, ChartTooltip, ChartLegend and ChartEmpty from the main entry, Swatch, BarList, Meter, MeterStat, StackedBar, StatusBars, Heatmap, Timeline, JsonView and the filter bar.</li>
          <li><code>workspace.css</code>: RailShell, TileGrid and grid selection, the drop zones and SortableList from <code>@pipeville/ui/dnd</code>, Board, Slider, SliderRow, ControlRow, ChoiceChips, SwatchPicker, ColorWell, SidePanel, FloatingPanel and PanelSection.</li>
        </ul>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Wrap the app in UIProvider</h2>
        <p className="sb-p"><code>link</code> draws every link in the kit, so they navigate with your router; without it they are plain anchors. <code>errorMessage</code> turns thrown values into text for ErrorAlert and LoadError. The provider also hosts toasts.</p>
        <Code code={APP} />
        <p className="sb-p">It also takes the app’s <code>theme</code>, name and logo (<code>brand</code>), app list (<code>apps</code>) and language (<code>locale</code>, <code>messages</code>). See <Link href="/docs/provider">UIProvider</Link> and <Link href="/docs/languages">Languages</Link>.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Build a view</h2>
        <p className="sb-p">Pick a shell: <Link href="/docs/centered-shell">centered</Link> for sign-in flows, <Link href="/docs/top-bar-shell">top bar</Link> for account pages, <Link href="/docs/sidebar-shell">sidebar</Link> for admin tools, <Link href="/docs/rail-shell">rail</Link> for studios. Pipeville apps use <Link href="/docs/app-shell">AppShell</Link>, a sidebar with the app and account menus built in. Start each view with a header, and compose cards from section headers and rows.</p>
        <Code code={PAGE} />
        <p className="sb-p">To give the app its own look, see <Link href="/docs/theming">Theming</Link>. For complete screens, see the <Link href="/views">full views</Link> from Pipeville ID.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Extend a component</h2>
        <ul className="sb-p">
          <li><b>Props.</b> Building blocks (buttons, cards, text, layout, tables, form controls) take their root element’s props: <code>className</code> (added to the kit’s own), <code>style</code>, <code>data-*</code>, handlers and <code>ref</code>. Components of several parts, such as menus, filters and AppShell, take only the props in their table.</li>
          <li><b>Form controls inside a label</b> put <code>className</code> on the label and the rest on the input.</li>
          <li><b>Looks.</b> Prefer a component’s tokens (the Tokens table on its page). In CSS, the kit’s classes start with <code>pv-</code> and live in <code>@layer pipeville</code>, so your own unlayered rules always win.</li>
        </ul>
      </section>
    </>
  );
}
