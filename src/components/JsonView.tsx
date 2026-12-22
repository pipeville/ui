import { useState, type ReactNode } from 'react';
import { dateTimeFormat, numberFormat } from '../internal/format.js';
import { cx, useUI } from '../ui-context.js';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isEmpty = (v: unknown[] | Record<string, unknown>) => (Array.isArray(v) ? !v.length : !Object.keys(v).length);
const isScalar = (v: unknown) => v === null || typeof v !== 'object';
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

/** Turns `intervalSeconds` into "interval seconds" and `client_id` into "client id". */
export const humanKey = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();

/**
 * A JSON payload as people read it: keys on the left, values on the right, nested objects indented under
 * their key (each one collapsible). Strings show without quotes, lists of plain values as chips, booleans
 * as yes/no, timestamps also in local time. `raw` adds a toggle to the JSON text itself.
 */
export function JsonView({ value, keys = 'human', collapseFrom, raw, empty, className }: {
  value: unknown;
  /** Key labels: as people say them ("client id"), or as written. */
  keys?: 'human' | 'raw';
  /** Nested groups at this depth and deeper start collapsed (e.g. 2). */
  collapseFrom?: number;
  /** A "Show JSON" toggle for the raw text. */
  raw?: boolean;
  empty?: ReactNode;
  className?: string;
}) {
  const { messages: m } = useUI();
  const [showRaw, setShowRaw] = useState(false);
  const label = keys === 'human' ? humanKey : (k: string) => k;
  const body = !isObj(value) && !Array.isArray(value) ? <Scalar v={value} />
    : isEmpty(value) ? <span className="pv-json-empty">{empty ?? m.noData}</span>
    : <Entries value={value} depth={0} label={label} collapseFrom={collapseFrom} />;
  return (
    <div className={cx('pv-json', className)} data-pv="json-view">
      {raw && (
        <button type="button" className="pv-json-toggle" aria-pressed={showRaw} onClick={() => setShowRaw(!showRaw)}>{showRaw ? m.showFields : m.showJson}</button>
      )}
      {showRaw ? <pre className="pv-json-raw">{JSON.stringify(value, null, 2)}</pre> : body}
    </div>
  );
}

function Entries({ value, depth, label, collapseFrom }: { value: unknown[] | Record<string, unknown>; depth: number; label: (k: string) => string; collapseFrom?: number }) {
  const entries: [string, unknown][] = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  return (
    <>
      {entries.map(([k, v]) => {
        const name = Array.isArray(value) ? `#${Number(k) + 1}` : label(k);
        const nested = (isObj(v) || Array.isArray(v)) && !isEmpty(v) && !(Array.isArray(v) && v.every(isScalar));
        if (!nested) {
          return (
            <div key={k} className="pv-json-row" data-depth={depth}>
              <span className="pv-json-key" title={k}>{name}</span>
              <span className="pv-json-val"><Scalar v={v} /></span>
            </div>
          );
        }
        return (
          <details key={k} className="pv-json-group" data-depth={depth} open={collapseFrom == null || depth + 1 < collapseFrom}>
            <summary className="pv-json-key" title={k}>{name}</summary>
            <div className="pv-json-nested"><Entries value={v as unknown[] | Record<string, unknown>} depth={depth + 1} label={label} collapseFrom={collapseFrom} /></div>
          </details>
        );
      })}
    </>
  );
}

function Scalar({ v }: { v: unknown }): ReactNode {
  const { locale, messages: m } = useUI();
  if (v === null || v === undefined) return <span className="pv-json-faint">{m.none}</span>;
  if (typeof v === 'boolean') return <span className={v ? 'pv-json-yes' : 'pv-json-faint'}>{v ? m.yes : m.no}</span>;
  if (typeof v === 'number') return <span className="pv-json-num">{numberFormat(locale).format(v)}</span>;
  if (typeof v === 'string') {
    if (!v) return <span className="pv-json-faint">{m.empty}</span>;
    if (ISO.test(v) && !Number.isNaN(Date.parse(v))) return <span>{dateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'medium' }).format(new Date(v))} <span className="pv-json-faint pv-json-mono">{v}</span></span>;
    if (/^https?:\/\//.test(v)) return <span className="pv-json-mono">{v}</span>;
    return <span>{v}</span>;
  }
  if (Array.isArray(v)) return v.length ? <span className="pv-json-list">{v.map((x, i) => <span key={i} className="pv-chip">{String(x)}</span>)}</span> : <span className="pv-json-faint">{m.none}</span>;
  if (isObj(v)) return <span className="pv-json-faint">{m.empty}</span>;
  return <span>{String(v)}</span>;
}
