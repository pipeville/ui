import type { HTMLAttributes } from 'react';
import { cx } from '../provider';

export type TextSize = '2xs' | 'xs' | 'sm' | 'base' | 'md';
export type TextTone = 'default' | 'secondary' | 'muted' | 'faint' | 'ok' | 'warn' | 'bad' | 'accent';
export type TextWeight = 'regular' | 'medium' | 'semibold';

const toneClass: Record<TextTone, string | undefined> = {
  default: undefined, secondary: 'text-2', muted: 'muted', faint: 'faint', ok: 'ok-text', warn: 'warn-text', bad: 'bad-text', accent: 'accent-text',
};

export type TextProps = HTMLAttributes<HTMLElement> & {
  as?: 'span' | 'p' | 'div' | 'label' | 'strong' | 'small';
  /** Type scale step. Omit to inherit. */
  size?: TextSize;
  /** Colour. `muted` for secondary UI text, `faint` for meta. Omit to inherit. */
  tone?: TextTone;
  weight?: TextWeight;
  mono?: boolean;
  /** One line, cut with an ellipsis. Needs a width (e.g. inside a Row with `grow`). */
  truncate?: boolean;
  align?: 'start' | 'center' | 'end';
  /** display: block (for a span on its own line). */
  block?: boolean;
  htmlFor?: string;
};

/**
 * Any run of UI text on the type scale: `<Text tone="muted" size="sm">` for secondary text,
 * `<Text weight="medium" truncate>` for a name in a row. Renders a span unless `as` says otherwise.
 */
export function Text({ as: Tag = 'span', size, tone, weight, mono, truncate, align, block, className, ...rest }: TextProps) {
  return (
    <Tag
      className={cx(
        size && `text-${size}`, tone && toneClass[tone], weight && (weight === 'regular' ? 'regular' : weight),
        mono && 'mono', truncate && 'trunc', align === 'center' ? 'text-center' : align === 'end' ? 'text-right' : undefined,
        block && 'block', className,
      )}
      {...rest}
    />
  );
}

/** Small faint monospace line for facts about a view: "12 users · 3 groups", "ref 8f2c41d0", a build version. */
export function Meta({ align, className, ...rest }: HTMLAttributes<HTMLParagraphElement> & { align?: 'start' | 'center' | 'end' }) {
  return <p className={cx('foot-meta', align === 'center' ? 'text-center' : align === 'end' ? 'text-right' : undefined, className)} {...rest} />;
}

export type HeadingSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';
const defaultSize: Record<1 | 2 | 3 | 4, HeadingSize> = { 1: 'lg', 2: 'md', 3: 'sm', 4: 'xs' };

/**
 * A heading on the kit's scale. `level` sets the element (h1–h4), `size` the look, so the outline and
 * the visuals can differ: xl 28px (page title), lg 24px (view), md 20px, sm 15px, xs 14px (card section).
 * Most views get theirs from PageHeader, CardHeader or SectionHeader; this is for the rest.
 */
export function Heading({ level = 2, size, mono, className, ...rest }: HTMLAttributes<HTMLHeadingElement> & {
  level?: 1 | 2 | 3 | 4; size?: HeadingSize; mono?: boolean;
}) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  return <Tag className={cx('heading', `heading-${size ?? defaultSize[level]}`, mono && 'heading-mono', className)} {...rest} />;
}
