import type { ReactNode } from 'react';
import { Card } from '../components/display.js';
import { Spinner } from '../components/Spinner.js';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

type CenteredShellOwn = {
  brand: ReactNode;
  /** Right side of the brand row (e.g. <ThemeToggle compact />). Empty by default. */
  tools?: ReactNode;
  /** Rendered between the brand row and the main column (e.g. a notice). */
  top?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};
/** Centered single-column layout for sign-in style flows: brand on top, cards in the middle, a footer line. */
export function CenteredShell({ brand, tools, top, footer, children, className, ...rest }: CenteredShellOwn & RootProps<'div', CenteredShellOwn>) {
  return (
    <div {...rest} className={cx('pv-auth', className)}>
      <div className="pv-centered-top">
        {brand}
        {tools && <span className="pv-centered-tools">{tools}</span>}
      </div>
      {top}
      <main className="pv-centered-main">{children}</main>
      {footer && <p className="pv-auth-foot">{footer}</p>}
    </div>
  );
}

/**
 * The card used inside CenteredShell: a Card preset (`lg padded="lg" elevated width="sm"`), 392px wide,
 * or 408px with `wide`. `center` centers its content for confirmation and problem cards.
 */
export function AuthCard({ wide, center, className, children }: { wide?: boolean; center?: boolean; className?: string; children: ReactNode }) {
  return (
    <Card lg padded="lg" elevated width={wide ? 'md' : 'sm'} center={center} className={cx('pv-auth-card', wide && 'pv-wide', center && 'pv-center', className)}>
      {children}
    </Card>
  );
}

type FullPageLoaderOwn = { label?: string };
/** Whole-page loading state. */
export function FullPageLoader({ label, className, ...rest }: FullPageLoaderOwn & RootProps<'div', FullPageLoaderOwn>) {
  const m = useMessages();
  return (
    <div {...rest} className={cx('pv-auth pv-justify-center', className)} aria-busy="true">
      <span className="pv-loading-line">
        <Spinner label={m.loadingLabel} /> {label ?? m.loading}
      </span>
    </div>
  );
}

type CardLoaderOwn = { label?: string };
/** Card-sized loading placeholder that keeps the layout stable. */
export function CardLoader({ label, className, ...rest }: CardLoaderOwn & RootProps<'div', CardLoaderOwn>) {
  const m = useMessages();
  return (
    <div {...rest} className={cx('pv-auth-card pv-card-loader', className)} aria-busy="true">
      <span className="pv-loading-line"><Spinner label={label ?? m.loading} />{label ?? m.loading}</span>
    </div>
  );
}
