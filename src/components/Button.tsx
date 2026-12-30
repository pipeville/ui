import { type ComponentPropsWithRef, type ReactNode, useEffect, useRef, useState } from 'react';
import { ICheck, ICopy } from '../icons.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { Spinner } from './Spinner.js';
import { Kbd } from './primitives.js';
import { useToast } from './Toast.js';
import type { RootProps } from '../internal/props.js';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'link';
/** xs 30px, sm 34px, default 40px, lg 44px, xl 56px (big decision buttons: Accept, Reject, Retry). */
export type ButtonSize = 'xs' | 'sm' | 'lg' | 'xl';

const VARIANT_CLASS: Record<ButtonVariant, string> = { primary: 'pv-btn', secondary: 'pv-btn2', danger: 'pv-btn-danger', success: 'pv-btn-ok', ghost: 'pv-btn-ghost', link: 'pv-btn-ghost pv-btn-link' };

/** Class list for button-looking elements, e.g. a router link styled as a button. */
export function buttonClass({ inline, variant = inline ? 'link' : 'primary', size, block, destructive, className }: { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; destructive?: boolean; inline?: boolean; className?: string } = {}) {
  return cx(VARIANT_CLASS[variant], size && (size === 'lg' || size === 'xl' ? `pv-btn-${size}` : `pv-${size}`), block && 'pv-btn-block', destructive && 'pv-danger', inline && 'pv-btn-inline', className);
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
  /** Part of a sentence: no height or padding, the text's own size, underlined. The variant is `link` unless you set one. */
  inline?: boolean;
  /**
   * The key that runs it, shown as a hint at the end ("A", "⌘↵"). Only the hint: bind the key with useHotkey.
   * A single character is also announced (aria-keyshortcuts); pass aria-keyshortcuts yourself for combinations.
   */
  kbd?: string;
};

/** A button. `busy` shows a spinner and blocks it while an action runs; the props and `ref` of a <button> go on it. */
export function Button({ busy, inline, variant = inline ? 'link' : 'primary', size, block, destructive, kbd, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block, destructive, inline, className })} data-pv="button" data-variant={variant} data-size={size} disabled={disabled || busy} aria-busy={busy || undefined}
      aria-keyshortcuts={kbd && [...kbd].length === 1 ? kbd : undefined} {...rest}>
      {busy && <Spinner />}
      {children}
      {kbd && <Kbd className="pv-btn-kbd" aria-hidden="true" data-part="kbd">{kbd}</Kbd>}
    </button>
  );
}

/**
 * A link that looks like a button. Navigates with the app's link component; `reload` makes it a plain
 * <a> for a full page load (a server-rendered route outside the app, like /login after an OIDC logout).
 */
export function ButtonLink({ inline, variant = inline ? 'link' : 'primary', size, block, destructive, reload, className, ...rest }: ComponentPropsWithRef<'a'> & {
  href: string; variant?: ButtonVariant; size?: ButtonSize; block?: boolean; destructive?: boolean; reload?: boolean; inline?: boolean;
}) {
  const cls = buttonClass({ variant, size, block, destructive, inline, className });
  const attrs = { 'data-pv': 'button', 'data-variant': variant, 'data-size': size };
  // eslint-disable-next-line jsx-a11y-x/anchor-has-content -- children arrive in rest
  return reload ? <a className={cls} {...attrs} {...rest} /> : <UILink className={cls} {...attrs} {...rest} />;
}

/**
 * Square, borderless icon button. `label` is required: it becomes the accessible name and tooltip.
 * With `href` it is a link (through the app's link component), e.g. the "open" chevron at the end of a row; the
 * other props and `ref` then go on the <a>. A link can't be disabled, so with `disabled` it is drawn as a button.
 * `pressed` makes it a toggle (bold, a list in a text editor's toolbar): it stays tinted while on.
 */
export function IconButton({ label, href, pressed, className, children, type = 'button', title, ...rest }: ComponentPropsWithRef<'button'> & { label: string; href?: string; pressed?: boolean; children: ReactNode }) {
  const own = { className: cx('pv-icon-btn', className), 'data-pv': 'icon-button', 'aria-label': label, title: title ?? label };
  if (href && !rest.disabled) return <UILink href={href} {...own} {...(rest as ComponentPropsWithRef<'a'>)}>{children}</UILink>;
  return (
    <button type={type} aria-pressed={pressed} {...own} {...rest}>
      {children}
    </button>
  );
}

type CopyButtonOwn = {
  /** The text, or a function that gives it when the button is pressed. */
  value: string | (() => string);
  label?: string; variant?: 'primary' | 'secondary'; size?: ButtonSize; iconOnly?: boolean; ariaLabel?: string;
};
/** Copies `value` to the clipboard and says so for a moment. With `iconOnly` it is an IconButton. */
export function CopyButton({ value, label: ownLabel, variant = 'secondary', size, iconOnly, ariaLabel, ...rest }: CopyButtonOwn & Omit<RootProps<'button', CopyButtonOwn>, 'onClick' | 'children'>) {
  const m = useMessages();
  const label = ownLabel ?? m.copy;
  const [done, setDone] = useState(false);
  const toast = useToast();
  // "Copied" goes back to the label after a moment; the timer is dropped if the button unmounts first.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof value === 'string' ? value : value());
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1600);
    } catch {
      toast(m.copyFailed, 'err');
    }
  };
  if (iconOnly) {
    return (
      <IconButton {...rest} onClick={copy} label={ariaLabel ?? label} title={done ? m.copied : label}>
        {done ? <ICheck size={14} /> : <ICopy size={14} />}
      </IconButton>
    );
  }
  return (
    <Button {...rest} variant={variant} size={size} onClick={copy} aria-label={ariaLabel}>
      {done ? <ICheck size={14} /> : <ICopy size={14} />}
      {done ? m.copied : label}
    </Button>
  );
}
