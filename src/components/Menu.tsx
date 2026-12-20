import { Menu as Base } from '@base-ui/react/menu';
import { isValidElement, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { IMonitor, IMore, IMoon, ISun } from '../icons.js';
import { IconButton } from './Button.js';
import { cx, UILink } from '../provider.js';
import { useColorScheme, type SchemePreference } from '../color-scheme.js';

type Placement = 'bottom-end' | 'bottom-start' | 'bottom-stretch' | 'top-stretch' | 'top-start' | 'right-end';
const PLACE: Record<Placement, { side: 'top' | 'bottom' | 'right'; align: 'start' | 'end'; stretch?: boolean }> = {
  'bottom-end': { side: 'bottom', align: 'end' },
  'bottom-start': { side: 'bottom', align: 'start' },
  'bottom-stretch': { side: 'bottom', align: 'start', stretch: true },
  'top-stretch': { side: 'top', align: 'start', stretch: true },
  'top-start': { side: 'top', align: 'start' },
  'right-end': { side: 'right', align: 'end' },
};

/**
 * Dropdown menu on Base UI. `trigger` renders the button (given the open state); it must be one element that
 * takes a ref and spreads props, like a <button>, Button or IconButton. Arrow keys, Home/End and typing move
 * between items; Escape, an outside click or picking a MenuItem closes it and focus returns to the trigger.
 * The popup renders inside the `.pv-menu` wrapper, so `className` selectors still reach it.
 */
export function Menu({ trigger, header, placement = 'bottom-end', className, label, children }: {
  trigger: (open: boolean) => ReactNode;
  /** Top of the popover, e.g. name and email. */
  header?: ReactNode;
  /** bottom-end: below, right-aligned (top bars). bottom-start: below, left-aligned. bottom-stretch: below, full width of the trigger (a user block at the top of a SettingsNav). top-stretch: above, full width of the trigger (sidebar footers). top-start: above, left-aligned, as wide as its content. right-end: to the right, bottom-aligned (a rail's account button). Flips when there is no room. */
  placement?: Placement;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const t = trigger(open);
  const place = PLACE[placement];
  return (
    <div className={cx('pv-menu', className)} ref={wrap} data-pv="menu">
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        {isValidElement(t) ? <Base.Trigger render={t as ReactElement<Record<string, unknown>>} /> : <Base.Trigger>{t}</Base.Trigger>}
        <Base.Portal container={wrap}>
          <Base.Positioner className="pv-menu-positioner" side={place.side} align={place.align} sideOffset={6} positionMethod="fixed">
            <Base.Popup className={cx('pv-menu-pop', place.stretch && 'pv-menu-pop-stretch')} aria-label={label} data-placement={placement}>
              {header && <div className="pv-who" data-part="header">{header}</div>}
              {children}
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </div>
  );
}

/** Menu entry: a link when `href` is set, otherwise a button. `danger` draws a destructive action in red. Picking it closes the menu. */
export function MenuItem({ href, icon, onClick, danger, disabled, className: extra, children }: {
  href?: string; icon?: ReactNode; onClick?: () => void; danger?: boolean;
  /** Shown but not pickable (a button entry only). */
  disabled?: boolean;
  className?: string; children: ReactNode;
}) {
  const className = cx(danger && 'pv-danger', extra) || undefined;
  return href
    ? <Base.LinkItem closeOnClick className={className} onClick={onClick} render={(props) => <UILink {...props} href={href} />}>{icon}{children}</Base.LinkItem>
    : <Base.Item className={className} onClick={onClick} disabled={disabled} nativeButton render={<button type="button" />}>{icon}{children}</Base.Item>;
}

/** A link entry for menus laid out by hand (AppSwitcher's grid): a plain <a>, reachable with the arrow keys. */
export function MenuLinkItem({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode; title?: string; target?: string; rel?: string; 'aria-current'?: 'page' }) {
  return <Base.LinkItem closeOnClick href={href} className={className} {...rest}>{children}</Base.LinkItem>;
}

/** A "More" (⋯) icon button that opens a Menu of row actions. Clicks inside don't reach a clickable parent row. */
export function ActionMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions -- only stops clicks reaching a clickable row
    <div className="pv-contents" onClick={(e) => e.stopPropagation()}>
      <Menu label={label} trigger={(open) => (
        <IconButton label={label} title={label} aria-haspopup="menu" aria-expanded={open}><IMore size={16} /></IconButton>
      )}>
        {children}
      </Menu>
    </div>
  );
}

export const MenuSeparator = ({ className }: { className?: string }) => <Base.Separator className={cx('pv-sep', className)} />;

/** A small uppercase heading over a group of MenuItems ("Service", "Source"), or a quiet note in a Menu ("No saved views yet"). */
export const MenuLabel = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cx('pv-menu-label', className)} role="presentation">{children}</div>;

const THEMES: { value: SchemePreference; label: string; Icon: typeof ISun }[] = [
  { value: 'system', label: 'System', Icon: IMonitor },
  { value: 'light', label: 'Light', Icon: ISun },
  { value: 'dark', label: 'Dark', Icon: IMoon },
];

/** Theme row for a menu: a System / Light / Dark segmented switch. Picking one keeps the menu open. */
export function MenuThemeSwitch({ label = 'Theme', className }: { label?: string; className?: string }) {
  const [theme, setTheme] = useColorScheme();
  return (
    <div className={cx('pv-menu-theme', className)} data-part="theme">
      <span>{label}</span>
      <Base.RadioGroup className="pv-menu-theme-seg" aria-label={label} value={theme} onValueChange={(v: SchemePreference) => setTheme(v)}>
        {THEMES.map(({ value, label: l, Icon }) => (
          <Base.RadioItem key={value} value={value} label={l} aria-label={`${l} theme`} title={l} nativeButton render={<button type="button" />}>
            <Icon size={14} />
          </Base.RadioItem>
        ))}
      </Base.RadioGroup>
    </div>
  );
}
