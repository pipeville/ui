import { Fragment, type ReactNode } from 'react';
import { cx, UILink } from '../provider.js';
import type { RootProps } from '../internal/props.js';

export interface Crumb { label: ReactNode; href?: string }

type BreadcrumbsOwn = { items: Crumb[] };
/** Breadcrumb trail: links back up the hierarchy, then the current page. PageHeader renders one from `crumbs`; use it alone for loading and error states. */
export function Breadcrumbs({ items, className, ...rest }: BreadcrumbsOwn & RootProps<'nav', BreadcrumbsOwn>) {
  return (
    <nav {...rest} className={cx('pv-crumbs', className)} aria-label="Breadcrumb">
      {items.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? <UILink href={c.href}>{c.label}</UILink> : <span>{c.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}

type PageHeaderOwn = { title: ReactNode; description?: ReactNode; actions?: ReactNode; crumbs?: Crumb[] | ReactNode };
/**
 * Header of a view inside the sidebar shell: optional breadcrumbs, title, description and actions.
 * `crumbs` takes a list of `{ label, href }` (slashes go in between) or your own nodes.
 * `className` and the other root props go on the header row (the crumbs sit above it).
 */
export function PageHeader({ title, description, actions, crumbs, className, ...rest }: PageHeaderOwn & RootProps<'div', PageHeaderOwn>) {
  return (
    <>
      {Array.isArray(crumbs) ? <Breadcrumbs items={crumbs as Crumb[]} /> : crumbs && <nav className="pv-crumbs" aria-label="Breadcrumb">{crumbs}</nav>}
      <div {...rest} className={cx('pv-page-head', className)}>
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="pv-page-head-actions">{actions}</div>}
      </div>
    </>
  );
}

type PageTitleOwn = { title: ReactNode; subtitle?: ReactNode };
/** Large title for a single-column page (top bar shell). */
export function PageTitle({ title, subtitle, className, ...rest }: PageTitleOwn & RootProps<'div', PageTitleOwn>) {
  return (
    <div {...rest} className={cx('pv-page-title-block', className)}>
      <h1 className="pv-page-title">{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

type CardHeaderOwn = { title: ReactNode; subtitle?: ReactNode; above?: ReactNode };
/** Title block of a centered card (sign-in, reset, consent…). `above` sits over the title, e.g. a context pill. */
export function CardHeader({ title, subtitle, above, className, ...rest }: CardHeaderOwn & RootProps<'div', CardHeaderOwn>) {
  return (
    <div {...rest} className={cx('pv-auth-head', className)}>
      {above}
      <h1 className="pv-auth-title">{title}</h1>
      {subtitle && <div className="pv-auth-sub">{subtitle}</div>}
    </div>
  );
}

type SectionHeaderOwn = {
  title: ReactNode; count?: ReactNode; actions?: ReactNode; id?: string; as?: 'h2' | 'h3'; lg?: boolean; bare?: boolean;
};
/**
 * Header row of a card section: title (+ optional count) on the left, actions on the right. `bare` drops the
 * card padding and divider, for a heading above content outside a card (`--section-head-bare-*`).
 */
export function SectionHeader({ title, count, actions, id, as: H = 'h2', lg, bare, className, ...rest }: SectionHeaderOwn & RootProps<'div', SectionHeaderOwn>) {
  return (
    <div {...rest} className={cx(cx('pv-sh', lg && 'pv-lg', bare && 'pv-sh-bare'), className)}>
      <H className={cx('pv-h2', lg && 'pv-lg')} id={id}>{title}{count !== undefined && <> <span className="pv-count">{count}</span></>}</H>
      {actions}
    </div>
  );
}
