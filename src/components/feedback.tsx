import type { ReactNode } from 'react';
import type { RootProps } from '../internal/props.js';
import { IAlert, ICheck, IRefresh } from '../icons.js';
import { cx, useMessages, useUI } from '../ui-context.js';
import { Button } from './Button.js';
import { Spinner } from './Spinner.js';

type LoadingOwn = { label?: string };
/** A loading line in place of a page's or a card's content, padded to sit inside the shell or a card. */
export function Loading({ label, className, ...rest }: LoadingOwn & RootProps<'div', LoadingOwn>) {
  const m = useMessages();
  return (
    <div aria-busy="true" {...rest} className={cx('pv-loading-line pv-p-16', className)}>
      <Spinner label={m.loadingLabel} /> {label ?? m.loading}
    </div>
  );
}

export type AlertKind = 'error' | 'ok' | 'info' | 'warn';

type AlertOwn = { kind?: AlertKind; title?: ReactNode; action?: ReactNode; children?: ReactNode };
/** Inline message. `action` puts a small button at the end of the line (e.g. "Unlock now"). */
export function Alert({ kind = 'error', title, action, children, className, ...rest }: AlertOwn & RootProps<'div', AlertOwn>) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} {...rest} className={cx(`pv-alert pv-alert-${kind}`, !!action && 'pv-items-center', className)}>
      {kind === 'ok' ? <ICheck size={16} /> : <IAlert size={16} />}
      <span className={action ? 'pv-grow' : undefined}>{title && <b>{title}</b>} {children}</span>
      {action}
    </div>
  );
}

type ErrorAlertOwn = { error: unknown };
/**
 * Error alert for a thrown value; renders nothing when `error` is falsy. With UIProvider `errorDetails`, the separate
 * problems it returns are listed under the message.
 */
export function ErrorAlert({ error, ...rest }: ErrorAlertOwn & RootProps<'div', ErrorAlertOwn & { kind?: never; action?: never }>) {
  const { errorMessage, errorDetails } = useUI();
  if (!error) return null;
  const details = errorDetails?.(error) ?? [];
  return (
    <Alert {...rest}>
      {errorMessage(error)}
      {details.length > 0 && <ul className="pv-alert-list" data-part="details">{details.map((d, i) => <li key={i}>{d}</li>)}</ul>}
    </Alert>
  );
}

type InlineErrorOwn = { children: ReactNode };
/** A short error line without a box, for the end of a form or a card. ErrorAlert is the boxed one. */
export function InlineError({ children, className, ...rest }: InlineErrorOwn & RootProps<'p', InlineErrorOwn>) {
  return <p role="alert" {...rest} className={cx('pv-inline-error', className)}><IAlert size={16} /><span>{children}</span></p>;
}

type SkeletonOwn = {
  w?: number | string; h?: number; round?: boolean;
  /** A card's corner radius, for a placeholder in place of a whole card. */
  card?: boolean;
};
/** A grey placeholder in the shape of what is loading: a line, a circle (`round`) or a card. `w` and `h` set its size. */
export function Skeleton({ w = '100%', h = 14, round, card, className, style, ...rest }: SkeletonOwn & RootProps<'span', SkeletonOwn>) {
  return <span aria-hidden="true" {...rest} className={cx('pv-skel', round && 'pv-skeleton-avatar', card && 'pv-skel-card', className)} style={{ width: w, height: h, ...style }} />;
}

type SkeletonRowsOwn = { rows?: number; pad?: string };
/** Placeholder list rows (avatar + two lines) while a list loads. */
export function SkeletonRows({ rows = 4, pad = '12px 18px', ...rest }: SkeletonRowsOwn & RootProps<'div', SkeletonRowsOwn>) {
  const m = useMessages();
  return (
    <div role="status" aria-busy="true" aria-label={m.loadingLabel} {...rest}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="pv-skeleton-row" style={{ padding: pad }}>
          <Skeleton w={30} h={30} className="pv-skeleton-avatar" />
          <div className="pv-grow pv-flex pv-col pv-gap-6">
            <Skeleton w={`${40 + ((i * 17) % 30)}%`} h={12} />
            <Skeleton w={`${25 + ((i * 11) % 20)}%`} h={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

type EmptyOwn = {
  icon?: ReactNode; title?: ReactNode; children?: ReactNode; action?: ReactNode;
  /** `sm`: inline, inside a card or table (less padding, no icon tile); `lg`: a whole page. Default sits in a card. */
  size?: 'sm' | 'lg';
};
/**
 * Placeholder for a list or card with nothing in it: a bold `title` and a muted line under it, or only the
 * muted line (`<Empty>Nothing collected yet.</Empty>`). `icon` and `action` dress it up for a whole page.
 */
export function Empty({ icon, title, children, action, size, className, ...rest }: EmptyOwn & RootProps<'div', EmptyOwn>) {
  return (
    <div {...rest} className={cx('pv-empty', size && `pv-empty-${size}`, className)}>
      {icon && <span className="pv-empty-icon">{icon}</span>}
      {title && <b>{title}</b>}
      {children && <span>{children}</span>}
      {action && <div className="pv-mt-8">{action}</div>}
    </div>
  );
}

type LoadErrorOwn = { error: unknown; onRetry?: () => void; title?: ReactNode };
/** Empty-state shaped error for a failed load, with an optional retry. */
export function LoadError({ error, onRetry, title, className, ...rest }: LoadErrorOwn & RootProps<'div', LoadErrorOwn>) {
  const { errorMessage, messages: m } = useUI();
  return (
    <div role="alert" {...rest} className={cx('pv-empty', className)}>
      <span className="pv-empty-icon pv-bad"><IAlert size={18} /></span>
      <b>{title ?? m.loadFailed}</b>
      <span>{errorMessage(error)}</span>
      {onRetry && <div className="pv-mt-8"><Button variant="secondary" size="sm" onClick={onRetry}><IRefresh size={14} />{m.tryAgain}</Button></div>}
    </div>
  );
}
