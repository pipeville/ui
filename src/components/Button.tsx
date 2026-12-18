import { type ComponentPropsWithRef, type ReactNode, useEffect, useRef, useState } from 'react';
import { ICheck, ICopy } from '../icons.js';
import { cx, UILink } from '../provider.js';
import { Spinner } from './feedback.js';
import { useToast } from './Toast.js';
import type { RootProps } from '../internal/props.js';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'xs';

const VARIANT_CLASS: Record<ButtonVariant, string> = { primary: 'pv-btn', secondary: 'pv-btn2', danger: 'pv-btn-danger', ghost: 'pv-btn-ghost', link: 'pv-btn-ghost pv-btn-link' };

/** Class list for button-looking elements, e.g. a router link styled as a button. */
export function buttonClass({ variant = 'primary', size, block, destructive, className }: { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; destructive?: boolean; className?: string } = {}) {
  return cx(VARIANT_CLASS[variant], size && `pv-${size}`, block && 'pv-btn-block', destructive && 'pv-danger', className);
}

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** Shows a spinner and disables the button while an action runs. */
  busy?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width. */
  block?: boolean;
  /** Red text on a secondary or ghost button: a destructive action that isn't the main one (Disable, Delete in a header). */
  destructive?: boolean;
};

export function Button({ busy, variant = 'primary', size, block, destructive, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, destructive, className })} data-pv="button" data-variant={variant} data-size={size} disabled={disabled || busy} aria-busy={busy || undefined} {...rest}>
      {busy && <Spinner />}
      {children}
    </button>
  );
}

/**
 * A link that looks like a button. Navigates with the app's link component; `reload` makes it a plain
 * <a> for a full page load (a server-rendered route outside the app, like /login after an OIDC logout).
 */
export function ButtonLink({ variant = 'primary', size, block, destructive, reload, className, ...rest }: ComponentPropsWithRef<'a'> & {
  href: string; variant?: ButtonVariant; size?: ButtonSize; block?: boolean; destructive?: boolean; reload?: boolean;
}) {
  const cls = buttonClass({ variant, size, block, destructive, className });
  const attrs = { 'data-pv': 'button', 'data-variant': variant, 'data-size': size };
  // eslint-disable-next-line jsx-a11y-x/anchor-has-content -- children arrive in rest
  return reload ? <a className={cls} {...attrs} {...rest} /> : <UILink className={cls} {...attrs} {...rest} />;
}

/**
 * Square, borderless icon button. `label` is required: it becomes the accessible name and tooltip.
 * With `href` it is a link (through the app's link component), e.g. the "open" chevron at the end of a row.
 */
export function IconButton({ label, href, className, children, type = 'button', title, ...rest }: ComponentPropsWithRef<'button'> & { label: string; href?: string; children: ReactNode }) {
  if (href) return <UILink href={href} className={cx('pv-icon-btn', className)} data-pv="icon-button" aria-label={label} title={title ?? label}>{children}</UILink>;
  return (
    <button type={type} className={cx('pv-icon-btn', className)} data-pv="icon-button" aria-label={label} title={title ?? label} {...rest}>
      {children}
    </button>
  );
}

type CopyButtonOwn = { value: string; label?: string; variant?: 'primary' | 'secondary'; size?: ButtonSize; iconOnly?: boolean; ariaLabel?: string };
export function CopyButton({ value, label = 'Copy', variant = 'secondary', size, iconOnly, ariaLabel, ...rest }: CopyButtonOwn & Omit<RootProps<'button', CopyButtonOwn>, 'onClick' | 'children'>) {
  const [done, setDone] = useState(false);
  const toast = useToast();
  // "Copied" goes back to the label after a moment; the timer is dropped if the button unmounts first.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1600);
    } catch {
      toast('Copy failed. Select the text and copy it manually.', 'err');
    }
  };
  if (iconOnly) {
    return (
      <IconButton {...rest} onClick={copy} label={ariaLabel ?? label} title={done ? 'Copied' : label}>
        {done ? <ICheck size={14} /> : <ICopy size={14} />}
      </IconButton>
    );
  }
  return (
    <Button {...rest} variant={variant} size={size} onClick={copy} aria-label={ariaLabel}>
      {done ? <ICheck size={14} /> : <ICopy size={14} />}
      {done ? 'Copied' : label}
    </Button>
  );
}
