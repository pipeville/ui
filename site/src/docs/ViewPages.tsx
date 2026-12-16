import { useState } from 'react';
import { Pill, IExternal } from '@pipeville/ui';
import { Link } from '../router';
import { VIEWS, viewSource, type ViewInfo } from '../views/registry';
import { Code } from './Code';
import { md } from './md';

const WIDTHS = { Desktop: '100%', Tablet: '820px', Mobile: '390px' } as const;
type Width = keyof typeof WIDTHS;

export function ViewsIndex() {
  return (
    <article className="sb-article wide">
      <header className="sb-head">
        <span className="eyebrow">Full views</span>
        <h1>Views from Pipeville ID</h1>
        <p className="sb-lead">
          Whole pages from Pipeville ID, the identity provider the kit was extracted from, rebuilt with mock data.
          Each one is live and clickable, and shows its full source: copy one as the starting point for a new screen.
        </p>
      </header>
      {(['CenteredShell', 'TopBarShell', 'SidebarShell'] as const).map((shell) => (
        <section key={shell} className="sb-section">
          <h2 className="sb-h2">{shell}</h2>
          <div className="sb-view-grid">
            {VIEWS.filter((v) => v.shell === shell).map((v) => (
              <Link key={v.slug} href={`/views/${v.slug}`} className="sb-view-card">
                <span className="sb-thumb" aria-hidden="true">
                  <iframe src={`#/frame/view/${v.slug}`} title="" tabIndex={-1} loading="lazy" />
                </span>
                <span className="sb-view-meta">
                  <b>{v.title}</b>
                  <span className="mut">{v.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}

export function ViewPage({ view }: { view: ViewInfo }) {
  const [width, setWidth] = useState<Width>('Desktop');
  const files = [`${view.file}.tsx`, ...view.uses];
  const [file, setFile] = useState(files[0]);
  const src = `#/frame/view/${view.slug}`;
  return (
    <article className="sb-article wide">
      <header className="sb-head">
        <span className="eyebrow">Full view · <span className="mono">{view.shell}</span></span>
        <h1>{view.title}</h1>
        <p className="sb-lead">{md(view.description)}</p>
        <p className="mut">Based on <span className="mono">pipeville-id/web/src/{view.origin}</span>. The few class names left (<span className="mono">.app-banner</span>, <span className="mono">.codes</span>…) are app-level CSS, in the <span className="mono">views.css</span> tab below.</p>
      </header>

      <div className="sb-viewer">
        <div className="sb-viewer-bar">
          <div role="tablist" aria-label="Viewport" className="seg">
            {(Object.keys(WIDTHS) as Width[]).map((w) => (
              <button key={w} role="tab" type="button" aria-selected={width === w} onClick={() => setWidth(w)}>{w}</button>
            ))}
          </div>
          <a className="btn2 sm" href={src} target="_blank" rel="noreferrer">Open full screen <IExternal size={13} /></a>
        </div>
        <div className="sb-viewer-stage">
          <iframe key={view.slug} title={view.title} src={src} style={{ width: WIDTHS[width] }} />
        </div>
      </div>

      <section className="sb-section" id="view-code">
        <h2 className="sb-h2">Source</h2>
        <div className="sb-tabs" role="tablist" aria-label="Files">
          {[...files, 'views.css'].map((f) => (
            <button key={f} role="tab" type="button" aria-selected={file === f} onClick={() => setFile(f)} className="mono">
              {f}{f === 'views.css' && <> <Pill tone="off">app css</Pill></>}
            </button>
          ))}
        </div>
        <Code code={viewSource(file)} label={`views/${file}`} />
      </section>

      <Pager view={view} />
    </article>
  );
}

function Pager({ view }: { view: ViewInfo }) {
  const i = VIEWS.indexOf(view);
  const prev = VIEWS[i - 1], next = VIEWS[i + 1];
  return (
    <nav className="sb-pager" aria-label="Other views">
      {prev ? <Link href={`/views/${prev.slug}`}><span className="mut">← Previous</span><b>{prev.title}</b></Link> : <span />}
      {next ? <Link href={`/views/${next.slug}`} style={{ textAlign: 'right' }}><span className="mut">Next →</span><b>{next.title}</b></Link> : <span />}
    </nav>
  );
}
