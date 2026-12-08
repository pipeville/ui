import type { ReactNode } from 'react';
import { Spinner } from '../components/feedback';
import { cx } from '../provider';

/** Centered single-column layout for sign-in style flows: brand on top, cards in the middle, a footer line. */
export function CenteredShell({ brand, tools, top, footer, children }: {
  brand: ReactNode;
  /** Right side of the brand row (e.g. <ThemeToggle compact />). Empty by default. */
  tools?: ReactNode;
  /** Rendered between the brand row and the main column (e.g. a notice). */
  top?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="auth">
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

/** The card used inside CenteredShell. */
export function AuthCard({ wide, center, className, children }: { wide?: boolean; center?: boolean; className?: string; children: ReactNode }) {
  return <div className={cx('auth-card', wide && 'wide', center && 'center', className)}>{children}</div>;
}

/** Whole-page loading state. */
export function FullPageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="auth justify-center" aria-busy="true">
      <span className="loading-line">
        <Spinner label="Loading" /> {label}
      </span>
    </div>
  );
}

/** Card-sized loading placeholder that keeps the layout stable. */
export function CardLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="auth-card card-loader" aria-busy="true">
      <span className="loading-line"><Spinner label={label} />{label}</span>
    </div>
  );
}
