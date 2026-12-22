import { Popover as Base } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { IInfo } from '../icons.js';
import { useLayer } from '../internal/layer.js';
import { cx, useMessages } from '../provider.js';

/**
 * An explanation behind a small ⓘ button: what a figure counts, when a field matters. Unlike a Tooltip it opens on a
 * click or tap, so it works on touch screens, and it can hold links. It fits a label row, a heading or a table header
 * without making the row taller. Field and SectionHeader take one as `info`.
 */
export function InfoHint({ children, label, about, align = 'start', className }: {
  children: ReactNode;
  /** Accessible name of the button. Default: "More information", with `about` after it. */
  label?: string;
  /** What it explains, to tell several apart: "More information: VAT rate". */
  about?: string;
  /** Which edge of the text lines up with the button. */
  align?: 'start' | 'center' | 'end';
  className?: string;
}) {
  const m = useMessages();
  const layer = useLayer();
  const name = label ?? (about ? m.moreInformationAbout(about) : m.moreInformation);
  return (
    <Base.Root modal={false}>
      <Base.Trigger type="button" className={cx('pv-info-hint', className)} data-pv="info-hint" aria-label={name}><IInfo size={14} /></Base.Trigger>
      <Base.Portal container={layer ?? undefined}>
        <Base.Positioner className="pv-popover-positioner" side="bottom" align={align} sideOffset={4} collisionPadding={8} positionMethod="fixed">
          <Base.Popup className="pv-popover pv-info-hint-text" data-pv="info-hint-text" aria-label={name}>{children}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
