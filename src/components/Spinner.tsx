import type { RootProps } from '../internal/props.js';
import { cx } from '../ui-context.js';

type SpinnerOwn = {
  /** Announced to screen readers. Without it the spinner is silent: say what is loading in the text beside it. */
  label?: string;
};
/** A small spinning ring in the text's size and colour. Button shows one while `busy`. */
export function Spinner({ label, className, ...rest }: SpinnerOwn & RootProps<'span', SpinnerOwn>) {
  return <span role={label ? 'status' : undefined} aria-label={label} {...rest} className={cx('pv-spinner', className)} />;
}
