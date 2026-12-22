import { useEffect, useState } from 'react';
import * as UI from '@pipeville/ui';
import {
  Brand, Button, ButtonLink, CopyButton, Pill, SectionHeader, Switch, ThemeToggle, TopBar, useToast,
  IApps, IChevronRight, IExternal, IKey, IMail, IPhone, ISun, IList,
} from '@pipeville/ui';
import { Code } from './docs/Code';
import { PAGES } from './docs/pages';
import { VERSION } from './version';
import { Link } from './router';
import { VIEWS } from './views/registry';

const NPM = 'https://www.npmjs.com/package/@pipeville/ui';
const GITHUB = 'https://github.com/pipeville/ui';
const ICON_COUNT = Object.keys(UI).filter((k) => /^I[A-Z]/.test(k)).length;
const COMPONENT_PAGES = PAGES.filter((p) => !['Overview', 'Foundations'].includes(p.group)).length;

const QUICK = `import '@pipeville/ui/fonts.css';
import '@pipeville/ui/styles.css';
import { UIProvider, applyColorScheme, getColorScheme } from '@pipeville/ui';

applyColorScheme(getColorScheme());

root.render(
  <UIProvider link={RouterLink} apps={myApps} errorMessage={toMessage}>
    <App />
  </UIProvider>,
);`;

export function Landing() {
  useEffect(() => { document.title = 'Pipeville UI · the Porcelain design system'; }, []);
  return (
    <div className="lp">
      <TopBar brand={<Brand tag="ui" href="/" />}>
        <nav className="lp-nav" aria-label="Site">
          <a href="/" className="pv-hide-sm">Pipeville docs</a>
          <Link href="/docs/getting-started">Docs</Link>
          <Link href="/docs/button" className="pv-hide-sm">Components</Link>
          <Link href="/views">Views</Link>
          <a href={GITHUB} target="_blank" rel="noreferrer" className="pv-hide-sm">GitHub <IExternal size={12} /></a>
          <a href={NPM} target="_blank" rel="noreferrer" className="pv-hide-sm">npm <IExternal size={12} /></a>
        </nav>
        <ThemeToggle />
      </TopBar>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-copy">
            <span className="pv-context-pill">Porcelain design system · v{VERSION}</span>
            <h1>Quiet, sturdy interfaces for Pipeville apps.</h1>
            <p className="lp-lead">
              Design tokens in light and dark, three app shells, view headers, buttons and a small React kit.
              Extracted from Pipeville ID, so every piece has already shipped in a real product.
            </p>
            <div className="lp-install">
              <span className="pv-mono"><span className="pv-faint">$</span> npm install @pipeville/ui</span>
              <CopyButton value="npm install @pipeville/ui" iconOnly label="Copy install command" />
            </div>
            <div className="lp-cta">
              <ButtonLink href="/docs/getting-started">Get started <IChevronRight size={14} /></ButtonLink>
              <ButtonLink href="/views" variant="secondary">See full views</ButtonLink>
            </div>
          </div>
          <HeroCollage />
        </section>

        <section className="lp-stats" aria-label="What's in the box">
          <div><b>{COMPONENT_PAGES}</b><span>documented components</span></div>
          <div><b>3</b><span>app shells</span></div>
          <div><b>{VIEWS.length}</b><span>full-page views</span></div>
          <div><b>{ICON_COUNT}</b><span>icons</span></div>
          <div><b>0</b><span>runtime dependencies besides fonts</span></div>
        </section>

        <section className="lp-section">
          <div className="lp-section-head">
            <span className="pv-eyebrow">What's inside</span>
            <h2>One small system, used the same way everywhere</h2>
          </div>
          <div className="lp-features">
            <Feature href="/docs/colors" icon={<ISun size={18} />} title="Tokens, light and dark"
              text="Surfaces, text, accent and status colours as CSS variables. The theme follows the system or a stored choice, with no re-render." />
            <Feature href="/docs/sidebar-shell" icon={<IApps size={18} />} title="Three app shells"
              text="Centered for sign-in flows, a top bar for account pages, a sidebar with a mobile drawer for admin tools." />
            <Feature href="/docs/page-header" icon={<IList size={18} />} title="View headers"
              text="PageHeader, PageTitle, CardHeader and SectionHeader give every screen the same rhythm of title, context and actions." />
            <Feature href="/docs/button" icon={<IKey size={18} />} title="A practical kit"
              text="Buttons with busy states, fields with error wiring, dialogs with focus traps, toasts, empty and loading states." />
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-section-head">
            <span className="pv-eyebrow">Full views</span>
            <h2>Whole screens, ready to copy</h2>
            <p>Pages from Pipeville ID rebuilt with mock data. Click around: they are live, and each shows its full source.</p>
          </div>
          <div className="lp-shots">
            {(['sign-in', 'account', 'users'] as const).map((slug) => {
              const v = VIEWS.find((x) => x.slug === slug)!;
              return (
                <Link key={slug} href={`/views/${slug}`} className="lp-shot">
                  <span className="sb-thumb" aria-hidden="true"><iframe src={`#/frame/view/${slug}`} title="" tabIndex={-1} loading="lazy" /></span>
                  <span className="lp-shot-meta"><b>{v.title}</b><span className="pv-mono pv-faint">{v.shell}</span></span>
                </Link>
              );
            })}
          </div>
          <p style={{ textAlign: 'center', marginTop: 20 }}><Link href="/views">All {VIEWS.length} views →</Link></p>
        </section>

        <section className="lp-section lp-quick">
          <div className="lp-section-head" style={{ textAlign: 'left', margin: 0 }}>
            <span className="pv-eyebrow">Quick start</span>
            <h2>Three lines of setup</h2>
            <ol className="lp-steps">
              <li><b>Import the styles</b> once at the root: tokens, base, components and shells. Fonts are optional.</li>
              <li><b>Apply the theme</b> before the first render, so there is no flash.</li>
              <li><b>Wrap the app</b> in UIProvider with your router’s link and error formatter. Toasts come with it.</li>
            </ol>
            <ButtonLink href="/docs/getting-started" variant="secondary" size="sm">Read the guide</ButtonLink>
          </div>
          <Code code={QUICK} label="main.tsx" />
        </section>
      </main>

      <footer className="lp-foot">
        <Brand tag="ui" small caret={false} />
        <span className="pv-mono pv-faint">@pipeville/ui v{VERSION} · MIT · extracted from Pipeville ID · <a href={GITHUB} target="_blank" rel="noreferrer">source</a></span>
      </footer>
    </div>
  );
}

function Feature({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="lp-feature">
      <span className="pv-tile pv-tile-row pv-tile-neutral">{icon}</span>
      <b>{title}</b>
      <span className="pv-mut">{text}</span>
      <span className="lp-more">Docs <IChevronRight size={12} /></span>
    </Link>
  );
}

/** A live arrangement of real kit components: everything here works. */
function HeroCollage() {
  const toast = useToast();
  const [email, setEmail] = useState(true);
  const [busy, setBusy] = useState(false);
  return (
    <div className="lp-collage" aria-label="Live component preview">
      <section className="pv-card lp-c1">
        <SectionHeader title="Two-step verification" lg actions={<Pill tone="ok">On</Pill>} />
        <div className="pv-row pv-lg">
          <span className="pv-tile pv-tile-row pv-tile-neutral"><IPhone size={16} /></span>
          <div className="pv-grow"><div style={{ fontWeight: 500 }}>Authenticator app</div><div className="pv-mut">Recommended. Works offline.</div></div>
          <Button variant="secondary" size="sm" onClick={() => toast('Authenticator removed')}>Remove</Button>
        </div>
        <div className="pv-row pv-lg">
          <span className="pv-tile pv-tile-row pv-tile-neutral"><IMail size={16} /></span>
          <div className="pv-grow"><div style={{ fontWeight: 500 }}>Email codes</div><div className="pv-mut">{email ? 'Fallback when your phone isn’t handy' : 'Off'}</div></div>
          <Switch label="Email codes" checked={email} onChange={setEmail} />
        </div>
        <div className="pv-row pv-lg pv-foot" style={{ justifyContent: 'flex-end', borderRadius: '0 0 14px 14px' }}>
          <Button size="sm" busy={busy} onClick={() => { setBusy(true); setTimeout(() => { setBusy(false); toast('Settings saved'); }, 900); }}>Save</Button>
        </div>
      </section>
      <section className="pv-card lp-c2">
        {[
          ['ML', 'Maya Lindqvist', <Pill key="a" tone="admin">Admin</Pill>],
          ['TW', 'Tomasz Wrona', <Pill key="b" tone="ok">Active</Pill>],
          ['JB', 'Jonas Becker', <Pill key="c" tone="bad">Locked</Pill>],
        ].map(([ini, name, pill]) => (
          <div key={name as string} className="pv-row">
            <span className="pv-av">{ini}</span>
            <span className="pv-grow pv-trunc" style={{ fontWeight: 500 }}>{name}</span>
            {pill}
          </div>
        ))}
      </section>
      <div className="lp-c3 pv-chips">
        <span className="pv-chip">admins</span><span className="pv-chip">ops</span><span className="pv-chip">openid</span>
      </div>
    </div>
  );
}
