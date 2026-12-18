import { useState } from 'react';
import { getExample } from '../examples/registry';
import { Code } from './Code';
import { md } from './md';
import type { ExampleRef } from './pages';

/** A live example with its source underneath. `frame` examples render in an iframe (shells, full pages). */
export function Example({ ex }: { ex: ExampleRef }) {
  const found = getExample(ex.id);
  const [show, setShow] = useState(!ex.frame);
  if (!found) return <p className="pv-inline-error">Missing example {ex.id}</p>;
  const { Component, source } = found;
  return (
    <section className="sb-example" aria-label={ex.title}>
      <div className="sb-example-head">
        <h3>{ex.title}</h3>
        {ex.description && <p>{md(ex.description)}</p>}
      </div>
      <div className="sb-example-box">
        {ex.frame ? (
          <div className="sb-frame-wrap">
            <iframe className="sb-frame" title={ex.title} src={`#/frame/example/${ex.id}`} style={{ height: ex.frame }} loading="lazy" />
            <a className="sb-frame-open pv-mono" href={`#/frame/example/${ex.id}`} target="_blank" rel="noreferrer">open ↗</a>
          </div>
        ) : (
          <div className="sb-stage"><Component /></div>
        )}
        <div className="sb-example-bar">
          <span className="pv-mono pv-faint">examples/{ex.id}.tsx</span>
          <button type="button" className="pv-btn-ghost" onClick={() => setShow((s) => !s)}>{show ? 'Hide code' : 'Show code'}</button>
        </div>
        {show && <Code code={source} flat maxHeight={420} />}
      </div>
    </section>
  );
}
