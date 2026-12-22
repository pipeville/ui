import type { ReactNode } from 'react';
import type { PipevilleApp } from '../apps.js';
import { IMonitor, IMoon, ISun, Logo } from '../icons.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { useColorScheme, type SchemePreference } from '../color-scheme.js';
import type { RootProps } from '../internal/props.js';

/**
 * The Pipeville wordmark: the mark (a circle in the accent colour, with `icon` on it), the name and an optional product
 * tag ("id", "dash"…). Fades softly on hover when it is a link. `logo` replaces the whole mark; then only the name and
 * tag link to `href`. Inside an app's sidebar, use AppBrand.
 */
export function Brand({ name = 'Pipeville', tag, small, href, caret = false, label, icon, logo, className }: {
  name?: string; tag?: string; small?: boolean; href?: string; caret?: boolean; label?: string;
  /** Drawn on the circle, e.g. `<IKey />`. Sized and coloured to fit; any size you give it is overridden. */
  icon?: ReactNode;
  logo?: ReactNode; className?: string;
}) {
  const m = useMessages();
  const full = label ?? (tag ? `${name} ${tag.toUpperCase()}` : name);
  const words = (
    <>
      <span className="pv-brand-name">{name}</span>
      {tag && <>{' '}<span className="pv-brand-tag">{tag}</span></>}
      {caret && <span className="pv-caret" aria-hidden="true" />}
    </>
  );
  const cls = cx('pv-brand', small && 'pv-brand-sm', className);
  if (logo) {
    return (
      <div className={cls}>
        {logo}
        {href
          ? <UILink href={href} className="pv-brand-words" aria-label={m.homeLink(full)}>{words}</UILink>
          : <span className="pv-brand-words">{words}</span>}
      </div>
    );
  }
  const inner = <><Logo size={small ? 22 : 24} icon={icon} />{words}</>;
  return href
    ? <UILink href={href} className={cls} aria-label={m.homeLink(full)}>{inner}</UILink>
    : <div className={cls}>{inner}</div>;
}

/** "Pipeville ID" → "ID": an app's name without the suite's. */
export const shortAppName = (name: string) => name.replace(/^Pipeville /, '');

/** An app's icon on its coloured tile (white icon). Without a colour (tools outside the suite) the tile is plain. */
export function AppTile({ app, size = 16, box, className, children }: {
  app: Pick<PipevilleApp, 'Icon' | 'color' | 'mark'>;
  /** Icon size in px. */
  size?: number;
  /** `md`: a 36px tile, the size of an AppLogo, for lists that mix suite apps with other apps. Default 30px. */
  box?: 'md';
  className?: string;
  /** Drawn over the tile, e.g. a corner badge. */
  children?: ReactNode;
}) {
  const { Icon, color, mark } = app;
  return (
    <span className={cx('pv-app-tile', box === 'md' && 'pv-app-tile-md', !color && 'pv-app-tile-plain', className)} style={color ? { background: color } : undefined} aria-hidden="true">
      {mark ?? <Icon size={size} strokeWidth={size < 18 ? 2 : 1.8} />}
      {children}
    </span>
  );
}

/** "Pipeville CRM": an app's name with its suite in front (none for `suite: null`). */
export function appFullName(app: Pick<PipevilleApp, 'name' | 'suite'>) {
  const suite = app.suite === undefined ? 'Pipeville' : app.suite;
  if (!suite) return app.name;
  return app.name.startsWith(`${suite} `) || app.name === suite ? app.name : `${suite} ${app.name}`;
}

/**
 * The top of an app's sidebar: the app's coloured tile, its name, and its suite ("Pipeville") under it. A home link when
 * `href` is set. AppShell renders it; apps built on SidebarShell pass it as `brand`.
 */
export function AppBrand({ app, href, className }: { app: PipevilleApp; href?: string; className?: string }) {
  const m = useMessages();
  const suite = app.suite === undefined ? 'Pipeville' : app.suite;
  const name = suite && app.name.startsWith(`${suite} `) ? app.name.slice(suite.length + 1) : app.name;
  const full = appFullName(app);
  const inner = (
    <>
      <AppTile app={app} />
      <span className="pv-app-brand-words">
        <span className="pv-app-brand-name">{name}</span>
        {suite && <>{' '}<span className="pv-app-brand-suite">{suite}</span></>}
      </span>
    </>
  );
  const said = suite ? `${name} ${suite}` : name;
  return href
    ? <UILink href={href} className={cx('pv-app-brand', className)} aria-label={m.homeLink(said)} title={full}>{inner}</UILink>
    : <div className={cx('pv-app-brand', className)} title={full}>{inner}</div>;
}

type ThemeToggleOwn = { compact?: boolean };
/** Standalone icon button that cycles system → light → dark and remembers the choice (see color-scheme.ts). */
export function ThemeToggle({ compact, className, ...rest }: ThemeToggleOwn & RootProps<'button', ThemeToggleOwn>) {
  const m = useMessages();
  const [t, setTheme] = useColorScheme();
  const next: Record<SchemePreference, SchemePreference> = { system: 'light', light: 'dark', dark: 'system' };
  const label = { system: m.systemTheme, light: m.lightTheme, dark: m.darkTheme }[t];
  const Icon = t === 'light' ? ISun : t === 'dark' ? IMoon : IMonitor;
  const cycle = () => setTheme(next[t]);
  return (
    <button {...rest} type="button" className={cx('pv-icon-btn', className)} onClick={cycle} aria-label={m.clickToChange(label)} title={label} style={compact ? undefined : { width: 32, height: 32 }}>
      <Icon size={16} />
    </button>
  );
}
