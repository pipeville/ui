import { type ComponentPropsWithRef, useEffect, useRef } from 'react';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

/**
 * One-time-code boxes (default 6, split in two halves) that behave like one field: typing advances,
 * paste and autofill fill every box, Backspace steps back. Calls onComplete once all digits are present.
 */
type DigitsInputOwn = {
  value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; length?: number;
  invalid?: boolean; autoFocus?: boolean; disabled?: boolean; label?: string;
};
/** `className`, `ref` and the other root props go on the group around the digit boxes. */
export function DigitsInput({ value, onChange, onComplete, length = 6, invalid, autoFocus, disabled, label, className, ...rest }: DigitsInputOwn & RootProps<'div', DigitsInputOwn>) {
  const m = useMessages();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const last = length - 1;
  const split = Math.ceil(length / 2);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  // Focus once on mount (where typing would continue); later value changes move focus themselves.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (autoFocus) refs.current[Math.min(value.length, last)]?.focus(); }, [autoFocus]);

  const set = (next: string, focusAt?: number) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (focusAt !== undefined) refs.current[Math.max(0, Math.min(last, focusAt))]?.focus();
    if (clean.length === length) onComplete?.(clean);
  };

  return (
    <div role="group" {...rest} className={cx('pv-digits', className)} aria-label={label ?? m.authenticationCode} data-invalid={invalid || undefined}>
      {digits.map((d, i) => (
        <span key={i} className="pv-contents">
          {i === split && length > 4 && <span className="pv-sep" aria-hidden="true" />}
          <input
            ref={(el) => { refs.current[i] = el; }}
            className="pv-dg"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            pattern="[0-9]*"
            maxLength={i === 0 ? length : 1}
            aria-label={m.digit(i + 1)}
            aria-invalid={invalid || undefined}
            value={d}
            disabled={disabled}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '');
              if (!v) return;
              if (v.length > 1) { set(value.slice(0, i) + v, i + v.length); return; } // autofill / fast typing
              const arr = digits.slice();
              arr[i] = v;
              set(arr.join('').slice(0, Math.max(i + 1, value.length)), i + 1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') {
                e.preventDefault();
                if (d) onChange(value.slice(0, i));
                else if (i > 0) { onChange(value.slice(0, i - 1)); refs.current[i - 1]?.focus(); }
              } else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); refs.current[i - 1]?.focus(); }
              else if (e.key === 'ArrowRight' && i < last) { e.preventDefault(); refs.current[i + 1]?.focus(); }
            }}
            onPaste={(e) => {
              const t = e.clipboardData.getData('text').replace(/\D/g, '');
              if (!t) return;
              e.preventDefault();
              set(t, t.length);
            }}
          />
        </span>
      ))}
    </div>
  );
}

/** Single large monospace input for codes that don't fit DigitsInput (recovery codes, spaced TOTP). */
export function CodeInput({ invalid, compact, className, ...rest }: ComponentPropsWithRef<'input'> & {
  invalid?: boolean;
  /** Smaller type and tracking, for long alphanumeric codes. */
  compact?: boolean;
}) {
  return <input className={cx('pv-code-in', compact && 'pv-compact', className)} aria-invalid={invalid || undefined} spellCheck={false} {...rest} />;
}
