import type { ComponentPropsWithRef, ElementType, HTMLAttributes, ReactNode, Ref } from 'react';
import { IExternal } from '../icons.js';
import { cx, UILink } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

export type TextSize = '2xs' | 'xs' | 'sm' | 'base' | 'md';
export type TextTone = 'default' | 'secondary' | 'muted' | 'faint' | 'ok' | 'warn' | 'bad' | 'accent';
export type TextWeight = 'regular' | 'medium' | 'semibold';

const toneClass: Record<TextTone, string | undefined> = {
  default: 'pv-text', secondary: 'pv-text-2', muted: 'pv-muted', faint: 'pv-faint', ok: 'pv-ok-text', warn: 'pv-warn-text', bad: 'pv-bad-text', accent: 'pv-accent-text',
};

export type TextProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } & {
  as?: 'span' | 'p' | 'div' | 'label' | 'strong' | 'small';
  /** Type scale step. Omit to inherit. */
  size?: TextSize;
  /** Colour. `default` is the body text colour (e.g. an email inside muted text), `muted` secondary UI text, `faint` meta. Omit to inherit. */
  tone?: TextTone;
  weight?: TextWeight;
  mono?: boolean;
  /** One line, cut with an ellipsis. Needs a width (e.g. inside a Row with `grow`). */
  truncate?: boolean;
  align?: 'start' | 'center' | 'end';
  /** display: block (for a span on its own line). */
  block?: boolean;
  /** Take the free space in a Row (flex: 1, min-width: 0), e.g. the description between a chip and a button. */
  grow?: boolean;
  /** Keep on one line without cutting it (a date, a count next to a truncated name). */
  nowrap?: boolean;
  /** Tabular digits, so numbers line up in a column or don't jitter as they change. */
  numeric?: boolean;
  /** Let a long unbroken string (a URL, a path, an ID) wrap anywhere instead of overflowing. */
  breakAnywhere?: boolean;
  htmlFor?: string;
};

export type TextStyle = Pick<TextProps, 'size' | 'tone' | 'weight' | 'mono' | 'truncate' | 'align' | 'block' | 'grow' | 'nowrap' | 'numeric' | 'breakAnywhere'>;

/** @internal Class list for the Text style props (Text, TextLink, TableCell). */
export function textClass({ size, tone, weight, mono, truncate, align, block, grow, nowrap, numeric, breakAnywhere }: TextStyle) {
  return cx(
    size && `pv-text-${size}`, tone && toneClass[tone], weight && `pv-${weight}`,
    mono && 'pv-mono', truncate && 'pv-trunc', align === 'center' ? 'pv-text-center' : align === 'end' ? 'pv-text-right' : undefined,
    block && 'pv-block', grow && 'pv-grow', nowrap && 'pv-nowrap', numeric && 'pv-num', breakAnywhere && 'pv-break-all',
  );
}

/**
 * Any run of UI text on the type scale: `<Text tone="muted" size="sm">` for secondary text,
 * `<Text weight="medium" truncate>` for a name in a row. Renders a span unless `as` says otherwise.
 */
export function Text({ as = 'span', size, tone, weight, mono, truncate, align, block, grow, nowrap, numeric, breakAnywhere, className, ...rest }: TextProps) {
  const Tag = as as ElementType;
  return <Tag className={cx(textClass({ size, tone, weight, mono, truncate, align, block, grow, nowrap, numeric, breakAnywhere }), className)} {...rest} />;
}

/**
 * A link that reads as text: body colour, accent on hover. For a name or title in a row that opens its
 * page (an app in a group, a site in a list). Takes the same style props as Text; navigates with the app's link.
 */
export function TextLink({ size, tone, weight, mono, truncate, align, block, grow, nowrap, numeric, breakAnywhere, className, ...rest }: ComponentPropsWithRef<'a'> & TextStyle & { href: string }) {
  return <UILink className={cx(textClass({ size, tone: tone ?? 'default', weight, mono, truncate, align, block, grow, nowrap, numeric, breakAnywhere }), className)} {...rest} />;
}

/**
 * A link to another site, in a new tab, with the external-link icon after the text (or before it with
 * `iconFirst`, for a list of destinations). Accent coloured like any link.
 */
export function ExternalLink({ iconFirst, className, children, ...rest }: ComponentPropsWithRef<'a'> & { href: string; iconFirst?: boolean }) {
  const icon = <IExternal size={iconFirst ? 14 : 13} aria-hidden="true" />;
  return (
    <a target="_blank" rel="noreferrer noopener" className={cx('pv-ext-link', iconFirst && 'pv-ext-link-lead', className)} {...rest}>
      {iconFirst && icon}{children}{!iconFirst && icon}
    </a>
  );
}

type GlyphOwn = { tone?: TextTone; className?: string; children: ReactNode };
/**
 * An icon in one of the text tones, as a box without a line height, so it centres in a Row or an
 * OptionButton: `<Glyph tone="ok"><ICheck size={14} /></Glyph>`.
 */
export function Glyph({ tone, className, children, ...rest }: GlyphOwn & RootProps<'span', GlyphOwn>) {
  return <span {...rest} className={cx('pv-glyph', tone && toneClass[tone], className)} aria-hidden="true">{children}</span>;
}

/** Small faint monospace line for facts about a view: "12 users · 3 groups", "ref 8f2c41d0", a build version. */
export function Meta({ align, className, ...rest }: ComponentPropsWithRef<'p'> & { align?: 'start' | 'center' | 'end' }) {
  return <p className={cx('pv-foot-meta', align === 'center' ? 'pv-text-center' : align === 'end' ? 'pv-text-right' : undefined, className)} {...rest} />;
}

export type HeadingSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';
const defaultSize: Record<1 | 2 | 3 | 4, HeadingSize> = { 1: 'lg', 2: 'md', 3: 'sm', 4: 'xs' };

/**
 * A heading on the kit's scale. `level` sets the element (h1–h4), `size` the look, so the outline and
 * the visuals can differ: xl 28px (page title), lg 24px (view), md 20px, sm 15px, xs 14px (card section).
 * Most views get theirs from PageHeader, CardHeader or SectionHeader; this is for the rest.
 */
export function Heading({ level = 2, size, mono, className, ...rest }: ComponentPropsWithRef<'h2'> & {
  level?: 1 | 2 | 3 | 4; size?: HeadingSize; mono?: boolean;
}) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  return <Tag className={cx('pv-heading', `pv-heading-${size ?? defaultSize[level]}`, mono && 'pv-heading-mono', className)} {...rest} />;
}

/**
 * Written text with the kit's look for plain elements: headings, lists, quotes, code, tables, pictures. For an article,
 * a note from a database, or as the class of a rich text editor's own element (`pv-prose`). Set `--prose-size` for its size.
 */
export function Prose({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={cx('pv-prose', className)} data-pv="prose" />;
}
