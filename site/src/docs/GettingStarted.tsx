import { Code } from './Code';
import { Link } from '../router';

const MAIN = `// main.tsx
import '@pipeville/ui/fonts.css';   // Inter + IBM Plex Mono (skip if the app ships its own)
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
        <p className="sb-p">React 19 or newer is a peer dependency. The package ships ESM and plain CSS files; import the CSS through a bundler such as Vite.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Import the styles and apply the colour scheme</h2>
        <Code code={MAIN} />
        <h3 className="sb-h3">Ship less CSS</h3>
        <p className="sb-p"><code>styles.css</code> has every component’s styles. To ship only what the app uses, import <code>core.css</code> and add the other two only when the app uses their components. The cascade is the same with any of them, in any order.</p>
        <Code code={SPLIT} />
        <ul className="sb-p">
          <li><code>core.css</code>: tokens, base, utilities, every shell but RailShell, and every component not listed below.</li>
          <li><code>data.css</code>: the charts, and Sparkline, ChartTooltip, ChartLegend and ChartEmpty from the main entry, Swatch, BarList, Meter, MeterStat, StackedBar, StatusBars, Heatmap, Timeline, JsonView and the filter bar.</li>
          <li><code>workspace.css</code>: RailShell, TileGrid and grid selection, the drop zones and SortableList from <code>@pipeville/ui/dnd</code>, Board, Slider, SliderRow, ControlRow, ChoiceChips, SwatchPicker, ColorWell, SidePanel and FloatingPanel.</li>
        </ul>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Wrap the app in UIProvider</h2>
        <p className="sb-p">The kit draws links (brand, nav items, menu items, ButtonLink) with the component you pass as <code>link</code>, so they navigate with your router. Without one they are plain anchors. <code>errorMessage</code> turns thrown values into text for ErrorAlert and LoadError. The provider also hosts toasts.</p>
        <Code code={APP} />
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Build a view</h2>
        <p className="sb-p">Pick a shell for the area of the app (<Link href="/docs/centered-shell">centered</Link> for sign-in flows, <Link href="/docs/top-bar-shell">top bar</Link> for account pages, <Link href="/docs/sidebar-shell">sidebar</Link> for admin tools), start each view with a header, and compose cards from section headers and rows.</p>
        <Code code={PAGE} />
        <p className="sb-p">To give the app its own look, see <Link href="/docs/theming">Theming</Link>. For complete screens, see the <Link href="/views">full views</Link> from Pipeville ID.</p>
      </section>
      <section className="sb-section">
        <h2 className="sb-h2">Extend a component</h2>
        <p className="sb-p">Building blocks (buttons, cards, text, layout, tables, form controls) take the props of their root element: <code>className</code> (added to the kit’s own), <code>style</code>, <code>id</code>, <code>data-*</code>, <code>aria-*</code>, event handlers and <code>ref</code>. Components made of several parts, such as menus, filters and the app shell, take the props in their table and usually a <code>className</code>. Form controls wrapped in a label put <code>className</code> on the label and the rest on the input; the props table says so where the root is not the obvious element. The kit’s own classes all start with <code>pv-</code> and live in <code>@layer pipeville</code>, so a rule in your stylesheet always wins over them. To restyle a part, prefer its tokens (see each page’s Tokens table).</p>
      </section>
    </>
  );
}
