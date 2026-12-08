import type { ReactNode } from 'react';
import { IMonitor, IMoon, ISun, Logo } from '../icons';
import { UILink } from '../provider';
import { useTheme, type Theme } from '../theme';

/**
 * The Pipeville wordmark: logo, name and an optional product tag ("id", "dash"…). Fades softly on hover when it is a link.
 * `logo` replaces the mark, usually with <AppSwitcher/>; then only the name and tag link to `href`.
 */
export function Brand({ name = 'Pipeville', tag, small, href, caret = false, label, logo }: {
  name?: string; tag?: string; small?: boolean; href?: string; caret?: boolean; label?: string; logo?: ReactNode;
}) {
  const full = label ?? (tag ? `${name} ${tag.toUpperCase()}` : name);
  const words = (
    <>
      <span className="brand-name">{name}</span>
      {tag && <span className="brand-tag">{tag}</span>}
      {caret && <span className="caret" aria-hidden="true" />}
    </>
  );
  const cls = `brand${small ? ' brand-sm' : ''}`;
  if (logo) {
    return (
      <div className={cls}>
        {logo}
        {href
          ? <UILink href={href} className="brand-words" aria-label={`${full} home`}>{words}</UILink>
          : <span className="brand-words" aria-label={full}>{words}</span>}
      </div>
    );
  }
  const inner = <><Logo size={small ? 22 : 24} />{words}</>;
  return href
    ? <UILink href={href} className={cls} aria-label={`${full} home`}>{inner}</UILink>
    : <div className={cls} aria-label={full}>{inner}</div>;
}

/** Standalone icon button that cycles system → light → dark and remembers the choice (see theme.ts). */
export function ThemeToggle({ compact }: { compact?: boolean }) {
  const [t, setTheme] = useTheme();
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
  const label = { system: 'System theme', light: 'Light theme', dark: 'Dark theme' }[t];
  const Icon = t === 'light' ? ISun : t === 'dark' ? IMoon : IMonitor;
  const cycle = () => setTheme(next[t]);
  return (
    <button type="button" className="icon-btn" onClick={cycle} aria-label={`${label} (click to change)`} title={label} style={compact ? undefined : { width: 32, height: 32 }}>
      <Icon size={16} />
    </button>
  );
}
