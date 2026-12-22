import type { ReactNode } from 'react';
import { cx, UILink, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

type SettingsLayoutOwn = {
  /** A SettingsNav. */
  nav: ReactNode;
  children: ReactNode;
};
/**
 * A settings-style page: a short list of sections on the left and the open section on the right, as in
 * an app's settings or account pages (not an app sidebar). The list sticks while the section scrolls;
 * under 860px it turns into a row of tabs above the section.
 */
export function SettingsLayout({ nav, children, className, ...rest }: SettingsLayoutOwn & RootProps<'div', SettingsLayoutOwn>) {
  return (
    <div {...rest} className={cx('pv-settings', className)}>
      {nav}
      <div className="pv-settings-body">{children}</div>
    </div>
  );
}

type SettingsNavOwn = {
  /** Accessible name of the <nav>. */
  label?: string;
  /** Above the entries (on phones too), e.g. the person the settings belong to, or their SidebarUserMenu `down`. */
  heading?: ReactNode;
  children: ReactNode;
};
/** The list of sections for SettingsLayout: SettingsNavItem entries (NavLabel works between them for groups). */
export function SettingsNav({ label, heading, children, className, ...rest }: SettingsNavOwn & RootProps<'nav', SettingsNavOwn>) {
  const m = useMessages();
  return (
    <nav {...rest} aria-label={label ?? m.sections} className={cx('pv-settings-nav', className)}>
      {heading && <div className="pv-settings-nav-head">{heading}</div>}
      <div className="pv-settings-nav-items">{children}</div>
    </nav>
  );
}

type SettingsNavItemOwn = { href: string; icon?: ReactNode; count?: ReactNode; active?: boolean; children: ReactNode };
/** One section in a SettingsNav: icon, name and an optional count or badge at the end. */
export function SettingsNavItem({ href, icon, count, active, className, children, ...rest }: SettingsNavItemOwn & RootProps<'a', SettingsNavItemOwn>) {
  return (
    <UILink {...rest} className={cx('pv-nav', 'pv-settings-nav-item', className)} href={href} aria-current={active ? 'page' : undefined}>
      {icon}{children}{count !== undefined && count !== null && <span className="pv-n">{count}</span>}
    </UILink>
  );
}
