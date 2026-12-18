import type { ReactNode } from 'react';
import { Card } from '../components/display.js';
import { Spinner } from '../components/feedback.js';
import { cx } from '../provider.js';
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
    <div {...rest} className={cx('auth', className)}>
      <div className="centered-top">
        {brand}
        {tools && <span className="centered-tools">{tools}</span>}
      </div>
      {top}
      <main className="centered-main">{children}</main>
      {footer && <p className="auth-foot">{footer}</p>}
    </div>
  );
}

/**
 * The card used inside CenteredShell: a Card preset (`lg padded="lg" elevated width="sm"`), 392px wide,
 * or 408px with `wide`. `center` centers its content for confirmation and problem cards.
 */
export function AuthCard({ wide, center, className, children }: { wide?: boolean; center?: boolean; className?: string; children: ReactNode }) {
  return (
    <Card lg padded="lg" elevated width={wide ? 'md' : 'sm'} center={center} className={cx('auth-card', wide && 'wide', center && 'center', className)}>
      {children}
    </Card>
  );
}

type FullPageLoaderOwn = { label?: string };
/** Whole-page loading state. */
export function FullPageLoader({ label = 'Loading…', className, ...rest }: FullPageLoaderOwn & RootProps<'div', FullPageLoaderOwn>) {
  return (
    <div {...rest} className={cx('auth justify-center', className)} aria-busy="true">
      <span className="loading-line">
        <Spinner label="Loading" /> {label}
      </span>
    </div>
  );
}

type CardLoaderOwn = { label?: string };
/** Card-sized loading placeholder that keeps the layout stable. */
export function CardLoader({ label = 'Loading…', className, ...rest }: CardLoaderOwn & RootProps<'div', CardLoaderOwn>) {
  return (
    <div {...rest} className={cx('auth-card card-loader', className)} aria-busy="true">
      <span className="loading-line"><Spinner label={label} />{label}</span>
    </div>
  );
}
