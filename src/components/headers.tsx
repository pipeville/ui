import { Fragment, type ReactNode } from 'react';
import { cx, UILink } from '../provider.js';

export interface Crumb { label: ReactNode; href?: string }

/** Breadcrumb trail: links back up the hierarchy, then the current page. PageHeader renders one from `crumbs`; use it alone for loading and error states. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? <UILink href={c.href}>{c.label}</UILink> : <span>{c.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}

/**
 * Header of a view inside the sidebar shell: optional breadcrumbs, title, description and actions.
 * `crumbs` takes a list of `{ label, href }` (slashes go in between) or your own nodes.
 */
export function PageHeader({ title, description, actions, crumbs }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; crumbs?: Crumb[] | ReactNode }) {
  return (
    <>
      {Array.isArray(crumbs) ? <Breadcrumbs items={crumbs as Crumb[]} /> : crumbs && <nav className="crumbs" aria-label="Breadcrumb">{crumbs}</nav>}
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="page-head-actions">{actions}</div>}
      </div>
    </>
  );
}

/** Large title for a single-column page (top bar shell). */
export function PageTitle({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="page-title-block">
      <h1 className="page-title">{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

/** Title block of a centered card (sign-in, reset, consent…). `above` sits over the title, e.g. a context pill. */
export function CardHeader({ title, subtitle, above }: { title: ReactNode; subtitle?: ReactNode; above?: ReactNode }) {
  return (
    <div className="auth-head">
      {above}
      <h1 className="auth-title">{title}</h1>
      {subtitle && <div className="auth-sub">{subtitle}</div>}
    </div>
  );
}

/**
 * Header row of a card section: title (+ optional count) on the left, actions on the right. `bare` drops the
 * card padding and divider, for a heading above content outside a card (`--section-head-bare-*`).
 */
export function SectionHeader({ title, count, actions, id, as: H = 'h2', lg, bare }: {
  title: ReactNode; count?: ReactNode; actions?: ReactNode; id?: string; as?: 'h2' | 'h3'; lg?: boolean; bare?: boolean;
}) {
  return (
    <div className={cx('sh', lg && 'lg', bare && 'sh-bare')}>
      <H className={cx('h2', lg && 'lg')} id={id}>{title}{count !== undefined && <> <span className="count">{count}</span></>}</H>
      {actions}
    </div>
  );
}
