import { menuApps, type PipevilleApp } from '../apps.js';
import { cx, useUI } from '../provider.js';
import { IDots, IExternal } from '../icons.js';
import { AppTile, shortAppName } from './Brand.js';
import { Menu, MenuLinkItem } from './Menu.js';

/**
 * The "Apps" button at the bottom of a sidebar, above the account: it opens a grid of the suite's apps
 * (UIProvider `apps` unless you pass `apps`),
 * upwards, each on its own coloured tile. `current` highlights the app you are in; entries are plain links,
 * since each app is its own site. Tools outside the suite (entries marked `external`) come last, marked with
 * ↗, and open in a new tab. Pass it as SidebarShell's `apps` (AppShell does this for you).
 */
export function AppSwitcher({ current, apps: list, external: ext, label, className }: {
  /** The `id` of the app showing the switcher. */
  current?: string;
  /** Default: UIProvider `apps`. */
  apps?: PipevilleApp[];
  /** Links to tools outside the suite, after the apps. Default: the `external` entries of `apps`. */
  external?: PipevilleApp[];
  /** The button's text. */
  label?: string;
  className?: string;
}) {
  const { apps: uiApps, messages: m } = useUI();
  const split = menuApps(list ?? uiApps ?? []);
  const apps = split.apps;
  const external = ext ?? split.external;
  return (
    <Menu
      className={cx('pv-app-switcher', className)}
      placement="top-start"
      label={m.appsMenu}
      trigger={(open) => (
        <button type="button" className="pv-side-user-btn app-switcher-btn" aria-haspopup="menu" aria-expanded={open}>
          <span className="pv-app-switcher-icon"><IDots size={14} /></span>
          <span className="pv-app-switcher-label">{label ?? m.apps}</span>
        </button>
      )}
    >
      <div className="pv-app-grid">
        {apps.map((app) => {
          const here = app.id === current;
          return (
            <MenuLinkItem key={app.id} href={app.url} className="pv-app-cell" title={app.description} aria-current={here ? 'page' : undefined}>
              <AppTile app={app} className="pv-app-cell-tile" size={18} />
              <span className="pv-app-cell-name">{shortAppName(app.name)}</span>
            </MenuLinkItem>
          );
        })}
        {external.map((app) => (
          <MenuLinkItem key={app.id} href={app.url} className="pv-app-cell" title={m.opensInNewTab(app.description)} target="_blank" rel="noopener noreferrer">
            <AppTile app={app} className="pv-app-cell-tile" size={18}>
              <IExternal className="pv-app-cell-ext" size={10} strokeWidth={2.2} aria-hidden />
            </AppTile>
            <span className="pv-app-cell-name">{app.name}</span>
          </MenuLinkItem>
        ))}
      </div>
    </Menu>
  );
}

/**
 * The app menu's tiles laid out on a page (an account or home page): each app on its big coloured tile
 * with its name under it, in as many columns as fit. Tools outside the suite (entries marked `external`)
 * come last, marked with ↗, and open in a new tab. Filter `apps` to what the person may use.
 */
export function AppLauncher({ apps: list, external: ext, label, className }: {
  /** Default: UIProvider `apps`. */
  apps?: PipevilleApp[];
  /** Links to tools outside the suite, after the apps. Default: the `external` entries of `apps`. */
  external?: PipevilleApp[];
  /** Accessible name of the list. */
  label?: string;
  className?: string;
}) {
  const { apps: uiApps, messages: m } = useUI();
  const split = menuApps(list ?? uiApps ?? []);
  const apps = split.apps;
  const external = ext ?? split.external;
  return (
    <ul className={cx('pv-launcher', className)} aria-label={label ?? m.apps}>
      {apps.map((app) => (
        <li key={app.id}>
          <a href={app.url} className="pv-launcher-cell" title={app.description}>
            <AppTile app={app} className="pv-launcher-tile" size={28} />
            <span className="pv-launcher-name">{shortAppName(app.name)}</span>
          </a>
        </li>
      ))}
      {external.map((app) => (
        <li key={app.id}>
          <a href={app.url} className="pv-launcher-cell" title={m.opensInNewTab(app.description)} target="_blank" rel="noopener noreferrer">
            <AppTile app={app} className="pv-launcher-tile" size={28}>
              <IExternal className="pv-app-cell-ext" size={12} strokeWidth={2.2} aria-hidden />
            </AppTile>
            <span className="pv-launcher-name">{app.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
