import { useSyncExternalStore, type ReactNode } from 'react';
import { dateTimeFormat } from '../internal/format.js';
import type { RootProps } from '../internal/props.js';
import { formatRelativeTime, toTime, type RelativeTimeOptions, type TimeValue } from '../time.js';
import { cx, useLocale, useMessages } from '../ui-context.js';

// One clock for every RelativeTime on the page: it runs while there is one, and each re-renders only when its text changes.
const listeners = new Set<() => void>();
let clock: ReturnType<typeof setInterval> | undefined;
function subscribe(changed: () => void) {
  listeners.add(changed);
  clock ??= setInterval(() => listeners.forEach((f) => f()), 1000);
  return () => {
    listeners.delete(changed);
    if (!listeners.size) { clearInterval(clock); clock = undefined; }
  };
}

type RelativeTimeOwn = Pick<RelativeTimeOptions, 'length' | 'seconds' | 'dateAfter'> & {
  /** The moment. An ISO string, a Date or milliseconds. */
  at: TimeValue | null | undefined;
  /** Shown when there is no moment: "Never". Default: an em dash. */
  empty?: ReactNode;
  /** The current time, to hold it still (tests, a clock of your own). Default: it runs by itself. */
  now?: number;
  /** Default: UIProvider's `locale`, else English like the kit's own text. */
  locale?: string;
};
/**
 * How long ago something happened, or how soon it will: "just now", "3 min ago", "yesterday", "in 2 hr". It keeps
 * itself current, and the exact date and time show on hover. The words follow the app's language.
 */
export function RelativeTime({ at, empty = '—', now, length, seconds, dateAfter, locale: ownLocale, className, ...rest }: RelativeTimeOwn & RootProps<'time', RelativeTimeOwn>) {
  const { justNow } = useMessages();
  const locale = useLocale(ownLocale);
  const t = toTime(at);
  // Without a locale the kit's own text is English, and these are words.
  const read = () => (t === null ? '' : formatRelativeTime(t, { now, locale: locale ?? 'en-GB', length, seconds, dateAfter, justNow }));
  const text = useSyncExternalStore(subscribe, read, read);
  if (t === null) return <>{empty}</>;
  return (
    <time title={dateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(t)} {...rest} dateTime={new Date(t).toISOString()} className={cx('pv-nowrap', className)}>{text}</time>
  );
}
