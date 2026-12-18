import type { CSSProperties, ReactNode } from 'react';
import { IAlert, ICheck, IRefresh } from '../icons.js';
import { cx, useUI } from '../provider.js';
import { Button } from './Button.js';

export function Spinner({ label }: { label?: string }) {
  return <span className="spinner" role={label ? 'status' : undefined} aria-label={label} />;
}

/** A loading line in place of a page's or a card's content, padded to sit inside the shell or a card. */
export function Loading({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div className={cx('loading-line p-16', className)} aria-busy="true">
      <Spinner label="Loading" /> {label}
    </div>
  );
}

export type AlertKind = 'error' | 'ok' | 'info' | 'warn';

/** Inline message. `action` puts a small button at the end of the line (e.g. "Unlock now"). */
export function Alert({ kind = 'error', title, action, children }: { kind?: AlertKind; title?: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className={cx(`alert alert-${kind}`, !!action && 'items-center')} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'ok' ? <ICheck size={16} /> : <IAlert size={16} />}
      <span className={action ? 'grow' : undefined}>{title && <b>{title}</b>} {children}</span>
      {action}
    </div>
  );
}

/** Error alert for a thrown value; renders nothing when `error` is falsy. */
export function ErrorAlert({ error }: { error: unknown }) {
  const { errorMessage } = useUI();
  if (!error) return null;
  return <Alert>{errorMessage(error)}</Alert>;
}

export function InlineError({ children }: { children: ReactNode }) {
  return <p className="inline-error" role="alert"><IAlert size={16} /><span>{children}</span></p>;
}

export function Skeleton({ w = '100%', h = 14, round, card, className, style }: {
  w?: number | string; h?: number; round?: boolean;
  /** A card's corner radius, for a placeholder in place of a whole card. */
  card?: boolean;
  className?: string; style?: CSSProperties;
}) {
  return <span className={cx('skel', round && 'skeleton-avatar', card && 'skel-card', className)} style={{ width: w, height: h, ...style }} aria-hidden="true" />;
}

/** Placeholder list rows (avatar + two lines) while a list loads. */
export function SkeletonRows({ rows = 4, pad = '12px 18px' }: { rows?: number; pad?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row" style={{ padding: pad }}>
          <Skeleton w={30} h={30} className="skeleton-avatar" />
          <div className="grow flex col gap-6">
            <Skeleton w={`${40 + ((i * 17) % 30)}%`} h={12} />
            <Skeleton w={`${25 + ((i * 11) % 20)}%`} h={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Placeholder for a list or card with nothing in it: a bold `title` and a muted line under it, or only the
 * muted line (`<Empty>Nothing collected yet.</Empty>`). `icon` and `action` dress it up for a whole page.
 */
export function Empty({ icon, title, children, action, size }: {
  icon?: ReactNode; title?: ReactNode; children?: ReactNode; action?: ReactNode;
  /** `sm`: inline, inside a card or table (less padding, no icon tile); `lg`: a whole page. Default sits in a card. */
  size?: 'sm' | 'lg';
}) {
  return (
    <div className={size ? `empty empty-${size}` : 'empty'}>
      {icon && <span className="empty-icon">{icon}</span>}
      {title && <b>{title}</b>}
      {children && <span>{children}</span>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

/** Empty-state shaped error for a failed load, with an optional retry. */
export function LoadError({ error, onRetry, title = "Couldn't load this" }: { error: unknown; onRetry?: () => void; title?: ReactNode }) {
  const { errorMessage } = useUI();
  return (
    <div className="empty" role="alert">
      <span className="empty-icon bad"><IAlert size={18} /></span>
      <b>{title}</b>
      <span>{errorMessage(error)}</span>
      {onRetry && <div className="mt-8"><Button variant="secondary" size="sm" onClick={onRetry}><IRefresh size={14} />Try again</Button></div>}
    </div>
  );
}
