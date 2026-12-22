import { Menu as Base } from '@base-ui/react/menu';
import { isValidElement, useState, type ReactElement, type ReactNode } from 'react';
import { ICheck, IMonitor, IMore, IMoon, ISun } from '../icons.js';
import { IconButton } from './Button.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { useColorScheme, type SchemePreference } from '../color-scheme.js';
import { useLayer } from '../internal/layer.js';

type Placement = 'bottom-end' | 'bottom-start' | 'bottom-stretch' | 'top-stretch' | 'top-start' | 'right-end';
const PLACE: Record<Placement, { side: 'top' | 'bottom' | 'right'; align: 'start' | 'end'; stretch?: boolean }> = {
  'bottom-end': { side: 'bottom', align: 'end' },
  'bottom-start': { side: 'bottom', align: 'start' },
  'bottom-stretch': { side: 'bottom', align: 'start', stretch: true },
  'top-stretch': { side: 'top', align: 'start', stretch: true },
  'top-start': { side: 'top', align: 'start' },
  'right-end': { side: 'right', align: 'end' },
};

/** The portal layer adds no box, whatever `className` sets. */
const CONTENTS = { display: 'contents' } as const;

/**
 * Dropdown menu on Base UI. `trigger` renders the button (given the open state); it must be one element that
 * takes a ref and spreads props, like a <button>, Button or IconButton. Arrow keys, Home/End and typing move
 * between items; Escape, an outside click or picking a MenuItem closes it and focus returns to the trigger.
 * The popup portals out of the page (to the document, the nearest ThemeScope or the open dialog), so no
 * stacking context, clipping tile or app rail can cover it. It sits in a box-less layer that carries
 * `className` too, so `className` selectors and tokens set through it still reach the popup.
 */
export function Menu({ trigger, header, footer, placement = 'bottom-end', className, label, children }: {
  trigger: (open: boolean) => ReactNode;
  /** Top of the popover, e.g. name and email. */
  header?: ReactNode;
  /** A status line under the items, styled like the header: the result of an item that keeps the menu open ("Removed 12 from the queue", "Working…"). Read out when it changes. */
  footer?: ReactNode;
  /** bottom-end: below, right-aligned (top bars). bottom-start: below, left-aligned. bottom-stretch: below, full width of the trigger (a user block at the top of a SettingsNav). top-stretch: above, full width of the trigger (sidebar footers). top-start: above, left-aligned, as wide as its content. right-end: to the right, bottom-aligned (a rail's account button). Flips when there is no room. */
  placement?: Placement;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const layer = useLayer();
  const t = trigger(open);
  const place = PLACE[placement];
  return (
    <div className={cx('pv-menu', className)} data-pv="menu">
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        {isValidElement(t) ? <Base.Trigger render={t as ReactElement<Record<string, unknown>>} /> : <Base.Trigger>{t}</Base.Trigger>}
        <Base.Portal container={layer ?? undefined}>
          <div className={cx('pv-menu-layer', className)} data-pv="menu-layer" style={CONTENTS}>
          <Base.Positioner className="pv-menu-positioner" side={place.side} align={place.align} sideOffset={6} positionMethod="fixed">
            <Base.Popup className={cx('pv-menu-pop', place.stretch && 'pv-menu-pop-stretch')} aria-label={label} data-placement={placement}>
              {header && <div className="pv-who" data-part="header">{header}</div>}
              {children}
              {footer && <div className="pv-menu-foot" data-part="footer" role="status">{footer}</div>}
            </Base.Popup>
          </Base.Positioner>
          </div>
        </Base.Portal>
      </Base.Root>
    </div>
  );
}

/**
 * Menu entry: a link when `href` is set, otherwise a button. `danger` draws a destructive action in red. Picking it
 * closes the menu, unless `closeOnClick` is false (an action whose result shows in the Menu's `footer`).
 */
export function MenuItem({ href, icon, onClick, danger, disabled, closeOnClick = true, className: extra, children }: {
  href?: string; icon?: ReactNode; onClick?: () => void; danger?: boolean;
  /** Shown but not pickable (a button entry only). */
  disabled?: boolean;
  /** false keeps the menu open after the pick (a button entry only). Default true. */
  closeOnClick?: boolean;
  className?: string; children: ReactNode;
}) {
  const className = cx(danger && 'pv-danger', extra) || undefined;
  return href
    ? <Base.LinkItem closeOnClick className={className} onClick={onClick} render={(props) => <UILink {...props} href={href} />}>{icon}{children}</Base.LinkItem>
    : <Base.Item className={className} onClick={onClick} disabled={disabled} closeOnClick={closeOnClick} nativeButton render={<button type="button" />}>{icon}{children}</Base.Item>;
}

/**
 * One choice out of several inside a Menu (a stage, an owner): MenuRadioItems with a check on the current one.
 * `label` names the group for screen readers; put a MenuLabel above it to show the name too.
 */
export function MenuRadioGroup<T extends string>({ value, onValueChange, label, disabled, className, children }: {
  value: T; onValueChange: (value: T) => void; label: string; disabled?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <Base.RadioGroup className={cx('pv-menu-choices', className)} data-pv="menu-radio-group" aria-label={label} value={value} disabled={disabled}
      onValueChange={(v: unknown) => onValueChange(v as T)}>
      {children}
    </Base.RadioGroup>
  );
}

/** An entry of a MenuRadioGroup. The check sits in a fixed slot, so labels line up whether checked or not. Picking it closes the menu unless `closeOnClick` is false. */
export function MenuRadioItem({ value, disabled, closeOnClick = true, className, children }: {
  value: string; disabled?: boolean; closeOnClick?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <Base.RadioItem value={value} disabled={disabled} closeOnClick={closeOnClick} className={cx('pv-menu-check-item', className)} nativeButton render={<button type="button" />}>
      <span className="pv-menu-check" data-part="check" aria-hidden="true"><Base.RadioItemIndicator><ICheck size={14} /></Base.RadioItemIndicator></span>
      {children}
    </Base.RadioItem>
  );
}

/** An on / off entry in a Menu ("Show archived"), with a check when on. Keeps the menu open, so several can be flipped. */
export function MenuCheckboxItem({ checked, onCheckedChange, disabled, closeOnClick = false, className, children }: {
  checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean; closeOnClick?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <Base.CheckboxItem checked={checked} onCheckedChange={(c: boolean) => onCheckedChange(c)} disabled={disabled} closeOnClick={closeOnClick}
      className={cx('pv-menu-check-item', className)} nativeButton render={<button type="button" />}>
      <span className="pv-menu-check" data-part="check" aria-hidden="true"><Base.CheckboxItemIndicator><ICheck size={14} /></Base.CheckboxItemIndicator></span>
      {children}
    </Base.CheckboxItem>
  );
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

/** A line between groups of menu items. */
export const MenuSeparator = ({ className }: { className?: string }) => <Base.Separator className={cx('pv-sep', className)} />;

/** A small uppercase heading over a group of MenuItems ("Service", "Source"), or a quiet note in a Menu ("No saved views yet"). */
export const MenuLabel = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cx('pv-menu-label', className)} role="presentation">{children}</div>;

const THEMES = [
  { value: 'system', name: 'systemTheme', Icon: IMonitor },
  { value: 'light', name: 'lightTheme', Icon: ISun },
  { value: 'dark', name: 'darkTheme', Icon: IMoon },
] as const satisfies { value: SchemePreference; name: string; Icon: typeof ISun }[];

/** Theme row for a menu: a System / Light / Dark segmented switch. Picking one keeps the menu open. */
export function MenuThemeSwitch({ label: ownLabel, className }: { label?: string; className?: string }) {
  const m = useMessages();
  const label = ownLabel ?? m.theme;
  const [theme, setTheme] = useColorScheme();
  return (
    <div className={cx('pv-menu-theme', className)} data-part="theme">
      <span>{label}</span>
      <Base.RadioGroup className="pv-menu-theme-seg" aria-label={label} value={theme} onValueChange={(v: SchemePreference) => setTheme(v)}>
        {THEMES.map(({ value, name, Icon }) => (
          <Base.RadioItem key={value} value={value} label={m[value]} aria-label={m[name]} title={m[value]} nativeButton render={<button type="button" />}>
            <Icon size={14} />
          </Base.RadioItem>
        ))}
      </Base.RadioGroup>
    </div>
  );
}
