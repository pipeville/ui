import { Code } from './Code';
import { Example } from './Example';
import { md } from './md';
import type { DocPage } from './pages';

export function DocPageView({ page }: { page: DocPage }) {
  const Custom = page.render;
  return (
    <article className={page.wide ? 'sb-article pv-wide' : 'sb-article'}>
      <header className="sb-head">
        <span className="pv-eyebrow">{page.group}</span>
        <h1>{page.title}</h1>
        <p className="sb-lead">{md(page.summary)}</p>
        {page.imports && <Code code={`import { ${page.imports.join(', ')} } from '${page.from ?? '@pipeville/ui'}';`} />}
      </header>
      {Custom && <Custom />}
      {page.examples?.length ? (
        <section className="sb-section">
          <h2 className="sb-h2">Examples</h2>
          {page.examples.map((ex) => <Example key={ex.id} ex={ex} />)}
        </section>
      ) : null}
      {page.props?.length ? (
        <section className="sb-section">
          <h2 className="sb-h2">Props</h2>
          {page.props.map((t) => (
            <div key={t.name} className="sb-props">
              <h3 className="pv-mono">{t.name}</h3>
              {/* Scrolls sideways on narrow screens: a named tab stop lets the keyboard scroll it. */}
              <div className="pv-table-wrap" tabIndex={0} role="region" aria-label={`${t.name} props`}>
                <table>
                  <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                  <tbody>
                    {t.rows.map(([name, type, def, desc]) => (
                      <tr key={name}>
                        <td className="pv-mono">{name}</td>
                        <td><code>{type}</code></td>
                        <td className="pv-mono pv-mut">{def}</td>
                        <td>{md(desc)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      ) : null}
      {page.notes && <section className="sb-section"><h2 className="sb-h2">Notes</h2><p className="sb-p">{page.notes}</p></section>}
    </article>
  );
}
