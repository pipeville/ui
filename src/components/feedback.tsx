import type { ReactNode } from 'react';
import type { RootProps } from '../internal/props.js';
import { IAlert, ICheck, IRefresh } from '../icons.js';
import { cx, useUI } from '../provider.js';
import { Button } from './Button.js';

type SpinnerOwn = { label?: string };
export function Spinner({ label, className, ...rest }: SpinnerOwn & RootProps<'span', SpinnerOwn>) {
  return <span role={label ? 'status' : undefined} aria-label={label} {...rest} className={cx('spinner', className)} />;
}

/** A loading line in place of a page's or a card's content, padded to sit inside the shell or a card. */
type LoadingOwn = { label?: string };
export function Loading({ label = 'Loading…', className, ...rest }: LoadingOwn & RootProps<'div', LoadingOwn>) {
  return (
    <div aria-busy="true" {...rest} className={cx('loading-line p-16', className)}>
      <Spinner label="Loading" /> {label}
    </div>
  );
}

export type AlertKind = 'error' | 'ok' | 'info' | 'warn';

/** Inline message. `action` puts a small button at the end of the line (e.g. "Unlock now"). */
type AlertOwn = { kind?: AlertKind; title?: ReactNode; action?: ReactNode; children?: ReactNode };
export function Alert({ kind = 'error', title, action, children, className, ...rest }: AlertOwn & RootProps<'div', AlertOwn>) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} {...rest} className={cx(`alert alert-${kind}`, !!action && 'items-center', className)}>
      {kind === 'ok' ? <ICheck size={16} /> : <IAlert size={16} />}
      <span className={action ? 'grow' : undefined}>{title && <b>{title}</b>} {children}</span>
      {action}
    </div>
  );
}

/** Error alert for a thrown value; renders nothing when `error` is falsy. */
type ErrorAlertOwn = { error: unknown };
export function ErrorAlert({ error, ...rest }: ErrorAlertOwn & RootProps<'div', ErrorAlertOwn & { kind?: never; action?: never }>) {
  const { errorMessage } = useUI();
  if (!error) return null;
  return <Alert {...rest}>{errorMessage(error)}</Alert>;
}

type InlineErrorOwn = { children: ReactNode };
export function InlineError({ children, className, ...rest }: InlineErrorOwn & RootProps<'p', InlineErrorOwn>) {
  return <p role="alert" {...rest} className={cx('inline-error', className)}><IAlert size={16} /><span>{children}</span></p>;
}

type SkeletonOwn = {
  w?: number | string; h?: number; round?: boolean;
  /** A card's corner radius, for a placeholder in place of a whole card. */
  card?: boolean;
};
export function Skeleton({ w = '100%', h = 14, round, card, className, style, ...rest }: SkeletonOwn & RootProps<'span', SkeletonOwn>) {
  return <span aria-hidden="true" {...rest} className={cx('skel', round && 'skeleton-avatar', card && 'skel-card', className)} style={{ width: w, height: h, ...style }} />;
}

/** Placeholder list rows (avatar + two lines) while a list loads. */
type SkeletonRowsOwn = { rows?: number; pad?: string };
export function SkeletonRows({ rows = 4, pad = '12px 18px', ...rest }: SkeletonRowsOwn & RootProps<'div', SkeletonRowsOwn>) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" {...rest}>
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
type EmptyOwn = {
  icon?: ReactNode; title?: ReactNode; children?: ReactNode; action?: ReactNode;
  /** `sm`: inline, inside a card or table (less padding, no icon tile); `lg`: a whole page. Default sits in a card. */
  size?: 'sm' | 'lg';
};
export function Empty({ icon, title, children, action, size, className, ...rest }: EmptyOwn & RootProps<'div', EmptyOwn>) {
  return (
    <div {...rest} className={cx('empty', size && `empty-${size}`, className)}>
      {icon && <span className="empty-icon">{icon}</span>}
      {title && <b>{title}</b>}
      {children && <span>{children}</span>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

/** Empty-state shaped error for a failed load, with an optional retry. */
type LoadErrorOwn = { error: unknown; onRetry?: () => void; title?: ReactNode };
export function LoadError({ error, onRetry, title = "Couldn't load this", className, ...rest }: LoadErrorOwn & RootProps<'div', LoadErrorOwn>) {
  const { errorMessage } = useUI();
  return (
    <div role="alert" {...rest} className={cx('empty', className)}>
      <span className="empty-icon bad"><IAlert size={18} /></span>
      <b>{title}</b>
      <span>{errorMessage(error)}</span>
      {onRetry && <div className="mt-8"><Button variant="secondary" size="sm" onClick={onRetry}><IRefresh size={14} />Try again</Button></div>}
    </div>
  );
}
