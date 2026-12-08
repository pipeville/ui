import { pipevilleApps, type PipevilleApp } from '../apps';
import { Logo } from '../icons';
import { Menu } from './Menu';

/**
 * The Pipeville logo mark as a button that opens a grid of every Pipeville app. Put it in Brand's `logo` slot,
 * so the mark switches apps and the wordmark next to it links home. `current` highlights the app you are in;
 * entries are plain links, since each app is its own site.
 */
export function AppSwitcher({ current, apps = pipevilleApps, size = 22, label = 'Pipeville apps' }: {
  /** The `id` of the app showing the switcher. */
  current?: string;
  apps?: PipevilleApp[];
  /** Logo size in px (Brand uses 22 small, 24 regular). */
  size?: number;
  /** Accessible name of the button and the menu (not shown). */
  label?: string;
}) {
  return (
    <Menu
      className="app-switcher"
      placement="bottom-start"
      label={label}
      trigger={(open) => (
        <button type="button" className="app-switcher-btn" aria-haspopup="menu" aria-expanded={open} aria-label={label} title={label}>
          <Logo size={size} />
        </button>
      )}
    >
      <div className="app-grid" style={{ gridTemplateColumns: `repeat(${apps.length > 4 ? 3 : 2}, 1fr)` }}>
        {apps.map(({ id, name, description, url, Icon }) => {
          const here = id === current;
          return (
            <a key={id} href={url} role="menuitem" className="app-cell" title={description} aria-current={here ? 'page' : undefined}>
              <span className={`tile app-cell-tile ${here ? 'tile-accent' : 'tile-neutral'}`}><Icon size={18} /></span>
              <span className="app-cell-name">{name.replace(/^Pipeville /, '')}</span>
            </a>
          );
        })}
      </div>
    </Menu>
  );
}
