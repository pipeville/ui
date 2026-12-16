import { externalApps, pipevilleApps, type PipevilleApp } from '../apps.js';
import { IDots, IExternal } from '../icons.js';
import { AppTile, shortAppName } from './Brand.js';
import { Menu, MenuLinkItem } from './Menu.js';

/**
 * The "Apps" button at the bottom of a sidebar, above the account: it opens a grid of every Pipeville app,
 * upwards, each on its own coloured tile. `current` highlights the app you are in; entries are plain links,
 * since each app is its own site. Tools outside the suite (`external`) come last, marked with ↗, and open in
 * a new tab. Pass it as SidebarShell's `apps` (AppShell does this for you).
 */
export function AppSwitcher({ current, apps = pipevilleApps, external = externalApps, label = 'Apps' }: {
  /** The `id` of the app showing the switcher. */
  current?: string;
  apps?: PipevilleApp[];
  /** Links to tools outside the suite, after the apps. Pass [] to leave them out. */
  external?: PipevilleApp[];
  /** The button's text. */
  label?: string;
}) {
  return (
    <Menu
      className="app-switcher"
      placement="top-start"
      label="Pipeville apps"
      trigger={(open) => (
        <button type="button" className="side-user-btn app-switcher-btn" aria-haspopup="menu" aria-expanded={open}>
          <span className="app-switcher-icon"><IDots size={14} /></span>
          <span className="app-switcher-label">{label}</span>
        </button>
      )}
    >
      <div className="app-grid">
        {apps.map((app) => {
          const here = app.id === current;
          return (
            <MenuLinkItem key={app.id} href={app.url} className="app-cell" title={app.description} aria-current={here ? 'page' : undefined}>
              <AppTile app={app} className="app-cell-tile" size={18} />
              <span className="app-cell-name">{shortAppName(app.name)}</span>
            </MenuLinkItem>
          );
        })}
        {external.map((app) => (
          <MenuLinkItem key={app.id} href={app.url} className="app-cell" title={`${app.description} (opens in a new tab)`} target="_blank" rel="noopener noreferrer">
            <AppTile app={app} className="app-cell-tile" size={18}>
              <IExternal className="app-cell-ext" size={10} strokeWidth={2.2} aria-hidden />
            </AppTile>
            <span className="app-cell-name">{app.name}</span>
          </MenuLinkItem>
        ))}
      </div>
    </Menu>
  );
}

/**
 * The app menu's tiles laid out on a page (an account or home page): each app on its big coloured tile
 * with its name under it, in as many columns as fit. Tools outside the suite (`external`) come last,
 * marked with ↗, and open in a new tab. Filter `apps` to what the person may use.
 */
export function AppLauncher({ apps = pipevilleApps, external = externalApps, label = 'Apps' }: {
  apps?: PipevilleApp[];
  /** Links to tools outside the suite, after the apps. Pass [] to leave them out. */
  external?: PipevilleApp[];
  /** Accessible name of the list. */
  label?: string;
}) {
  return (
    <ul className="launcher" aria-label={label}>
      {apps.map((app) => (
        <li key={app.id}>
          <a href={app.url} className="launcher-cell" title={app.description}>
            <AppTile app={app} className="launcher-tile" size={28} />
            <span className="launcher-name">{shortAppName(app.name)}</span>
          </a>
        </li>
      ))}
      {external.map((app) => (
        <li key={app.id}>
          <a href={app.url} className="launcher-cell" title={`${app.description} (opens in a new tab)`} target="_blank" rel="noopener noreferrer">
            <AppTile app={app} className="launcher-tile" size={28}>
              <IExternal className="app-cell-ext" size={12} strokeWidth={2.2} aria-hidden />
            </AppTile>
            <span className="launcher-name">{app.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
