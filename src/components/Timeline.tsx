import type { ReactNode } from 'react';
import { cx } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

export type TimelineTone = 'default' | 'accent' | 'ok' | 'warn' | 'bad';

type TimelineOwn = { label: string; rail?: boolean; className?: string; children: ReactNode };
/**
 * A feed of things that happened, newest first by convention: notes, changes, deploys, audit events.
 * Put TimelineItem children inside. `rail` joins the markers with a vertical line.
 */
export function Timeline({ label, rail, className, children, ...rest }: TimelineOwn & RootProps<'ol', TimelineOwn>) {
  return <ol {...rest} className={cx('pv-timeline', rail && 'pv-timeline-rail', className)} aria-label={label} data-pv="timeline">{children}</ol>;
}

type TimelineItemOwn = {
  marker?: ReactNode;
  tone?: TimelineTone;
  compact?: boolean;
  title?: ReactNode;
  meta?: ReactNode;
  /** When, at the end of the meta line (e.g. <RelativeTime at={…} />). */
  time?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
};
/**
 * One entry. `marker` is what sits in the left column: an Avatar or an icon; leave it out for a small dot
 * (`tone` colours it). `compact` is a one-line entry (a recorded change), `title` the line in bold-ish text,
 * `meta` the muted part after it (who, where, when), `children` the body (a note's text), `actions` on the right.
 */
export function TimelineItem({ marker, tone = 'default', compact, title, meta, time, actions, className, children, ...rest }: TimelineItemOwn & RootProps<'li', TimelineItemOwn>) {
  return (
    <li {...rest} className={cx('pv-tl-item', compact && 'pv-tl-compact', className)} data-tone={tone}>
      <span className={cx('pv-tl-marker', !marker && 'pv-tl-dot')} aria-hidden={marker ? undefined : true}>{marker}</span>
      <div className="pv-tl-main">
        {(title != null || meta != null || time != null) && (
          <div className="pv-tl-head">
            {title != null && <span className="pv-tl-title">{title}</span>}
            {(meta != null || time != null) && (
              <span className="pv-tl-meta">{meta}{meta != null && time != null && ' · '}{time}</span>
            )}
          </div>
        )}
        {children != null && <div className="pv-tl-body">{children}</div>}
      </div>
      {actions != null && <div className="pv-tl-actions">{actions}</div>}
    </li>
  );
}

type TimelineDayOwn = { children: ReactNode };
/** A date heading between groups of entries ("Today", "12 December"). */
export function TimelineDay({ children, className, ...rest }: TimelineDayOwn & RootProps<'li', TimelineDayOwn>) {
  return <li {...rest} className={cx('pv-tl-day', className)}><span>{children}</span></li>;
}
