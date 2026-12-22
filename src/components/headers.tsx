import { Fragment, type ReactNode } from 'react';
import { cx, UILink, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import { InfoHint } from './InfoHint.js';

export interface Crumb { label: ReactNode; href?: string }

type BreadcrumbsOwn = { items: Crumb[] };
/** Breadcrumb trail: links back up the hierarchy, then the current page. PageHeader renders one from `crumbs`; use it alone for loading and error states. */
export function Breadcrumbs({ items, className, ...rest }: BreadcrumbsOwn & RootProps<'nav', BreadcrumbsOwn>) {
  const m = useMessages();
  return (
    <nav {...rest} className={cx('pv-crumbs', className)} aria-label={m.breadcrumb}>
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
  const m = useMessages();
  return (
    <>
      {Array.isArray(crumbs) ? <Breadcrumbs items={crumbs as Crumb[]} /> : crumbs && <nav className="pv-crumbs" aria-label={m.breadcrumb}>{crumbs}</nav>}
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

type PageBarOwn = {
  /** The page's h1. Leave it out for a page that leads with something else (`lead`), and give `label`. */
  title?: ReactNode;
  /** Without a visible `title`: the page's name for screen readers (a visually hidden h1). */
  label?: string;
  crumbs?: Crumb[];
  /** After the title (or in its place): tabs, a SegmentedControl, a picker. */
  lead?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
};
/**
 * A slim bar that stays at the top of a workspace page while it scrolls: breadcrumbs, the title, a meta line
 * (a count, "Saved") and actions on the right, over a blurred backdrop. Put it first in the shell's main area:
 * it reaches the page's edges (the shells set how far through --page-bar-bleed-x and --page-bar-bleed-top) and
 * leaves 16px (--page-bar-space) above the content. When it runs out of room, the actions move to a second line.
 */
export function PageBar({ title, label, crumbs, lead, meta, actions, className, ...rest }: PageBarOwn & RootProps<'header', PageBarOwn>) {
  const m = useMessages();
  return (
    <header {...rest} className={cx('pv-page-bar', className)} data-pv="page-bar">
      <div className="pv-page-bar-lead" data-part="lead">
        {crumbs && crumbs.length > 0 && (
          <nav className="pv-page-bar-crumbs" aria-label={m.breadcrumb}>
            {crumbs.map((c, i) => (
              <Fragment key={i}>
                {c.href ? <UILink href={c.href}>{c.label}</UILink> : <span>{c.label}</span>}
                <span aria-hidden="true">/</span>
              </Fragment>
            ))}
          </nav>
        )}
        {title != null ? <h1 className="pv-page-bar-title" data-part="title">{title}</h1> : label && <h1 className="pv-sr-only">{label}</h1>}
        {lead != null && <div className="pv-page-bar-slot" data-part="slot">{lead}</div>}
        {meta != null && <span className="pv-page-bar-meta" data-part="meta">{meta}</span>}
      </div>
      {actions && <div className="pv-page-bar-actions" data-part="actions">{actions}</div>}
    </header>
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
  title: ReactNode; count?: ReactNode; actions?: ReactNode; id?: string; as?: 'h2' | 'h3' | 'h4'; lg?: boolean; bare?: boolean;
  /** An explanation behind an ⓘ button after the title (InfoHint). */
  info?: ReactNode;
};
/**
 * Header row of a card section: title (+ optional count) on the left, actions on the right. `bare` drops the
 * card padding and divider, for a heading above content outside a card (`--section-head-bare-*`).
 */
export function SectionHeader({ title, count, actions, info, id, as: H = 'h2', lg, bare, className, ...rest }: SectionHeaderOwn & RootProps<'div', SectionHeaderOwn>) {
  const heading = <H className={cx('pv-h2', lg && 'pv-lg')} id={id}>{title}{count !== undefined && <> <span className="pv-count">{count}</span></>}</H>;
  return (
    <div {...rest} className={cx(cx('pv-sh', lg && 'pv-lg', bare && 'pv-sh-bare'), className)}>
      {info ? <div className="pv-sh-lead">{heading}<InfoHint about={typeof title === 'string' ? title : undefined}>{info}</InfoHint></div> : heading}
      {actions}
    </div>
  );
}
