import { Popover as Base } from '@base-ui/react/popover';
import { useRef, type ComponentPropsWithRef } from 'react';
import { cx } from '../ui-context.js';
import { useLayer } from './layer.js';

/** Where every panel under a trigger sits: below it (above when there is no room), fixed, and 8px clear of the window's edges. */
export const underTrigger = { className: 'pv-popover-positioner', side: 'bottom', collisionPadding: 8, positionMethod: 'fixed' } as const;

type PopupLayerProps = Omit<ComponentPropsWithRef<typeof Base.Popup>, 'className' | 'initialFocus' | 'ref'> & Pick<ComponentPropsWithRef<typeof Base.Positioner>, 'anchor' | 'align' | 'sideOffset'> & {
  className?: string;
  /** Selector of the element in the panel that gets focus when it opens. Default: the first that can take it. */
  focusOn?: string;
};

/**
 * The floating panel of a Base UI Popover: portalled into the open dialog, the nearest ThemeScope or the document
 * (useLayer), so no scrolling container clips it, and positioned under its trigger or `anchor`. Put it in a
 * Popover.Root. Popover, InfoHint and the date and period pickers all draw their panel with it.
 */
export function PopupLayer({ anchor, align = 'start', sideOffset = 6, focusOn, className, ...popup }: PopupLayerProps) {
  const layer = useLayer();
  const panel = useRef<HTMLDivElement>(null);
  return (
    <Base.Portal container={layer ?? undefined}>
      <Base.Positioner {...underTrigger} anchor={anchor} align={align} sideOffset={sideOffset}>
        <Base.Popup {...popup} ref={panel} className={cx('pv-popover', className)}
          initialFocus={focusOn ? () => panel.current?.querySelector<HTMLElement>(focusOn) ?? true : undefined} />
      </Base.Positioner>
    </Base.Portal>
  );
}
