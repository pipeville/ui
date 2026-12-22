import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import { IReset } from '../icons.js';

type SliderOwn = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  /** Default 0.01 (with `pct`, a tenth of a percent). Pass 1 for whole numbers. */
  step?: number;
  /** Show a 0–1 value as a percentage (0.25 → 25%). */
  pct?: boolean;
  /** A unit inside the number box: °, px. */
  unit?: string;
  /** Accessible name, when no SliderRow or Field labels it. */
  label?: string;
  disabled?: boolean;
  /** The id of the range input, for a <label htmlFor>. */
  id?: string;
  /** The id of a hint that describes the range input. */
  describedBy?: string;
  className?: string;
};

const round = (v: number, step: number, pct: boolean) => (pct ? Math.round(v * 1000) / 10 : step >= 1 ? Math.round(v) : Math.round(v * 100) / 100);

/**
 * A range with a number box beside it, always the same width: the unit sits inside the box, so a % doesn't shrink
 * the track. Drag for a feel, type for an exact value (clamped to min–max).
 */
export function Slider({ value, onChange, min, max, step = 0.01, pct = false, unit, label, disabled, id, describedBy, className, ...rest }: SliderOwn & RootProps<'div', SliderOwn>) {
  const m = useMessages();
  const shownUnit = pct ? '%' : unit;
  return (
    <div {...rest} className={cx('pv-slider', className)} data-pv="slider">
      <input id={id} type="range" className="pv-slider-range" min={min} max={max} step={step} value={value} disabled={disabled}
        aria-label={id ? undefined : label} aria-describedby={describedBy} onChange={(e) => onChange(Number(e.target.value))} data-part="range" />
      <span className="pv-slider-box" data-part="number">
        <input type="number" className="pv-slider-num" value={round(value, step, pct)} step={pct ? step * 100 : step} disabled={disabled}
          aria-label={`${label ?? m.value}${shownUnit ? ` (${shownUnit})` : ''}`}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (e.target.value !== '' && !Number.isNaN(n)) onChange(Math.min(max, Math.max(min, pct ? n / 100 : n)));
          }} />
        {shownUnit && <span className="pv-slider-unit" aria-hidden="true">{shownUnit}</span>}
      </span>
    </div>
  );
}

type ControlRowOwn = { label: ReactNode; hint?: ReactNode; className?: string; children: ReactNode };

/** "label | control" for a dense settings panel; lines up with SliderRow. A hint shows on hovering the dotted label. */
export function ControlRow({ label, hint, className, children, ...rest }: ControlRowOwn & RootProps<'div', ControlRowOwn>) {
  const hid = useId();
  return (
    <div {...rest} className={cx('pv-control-row', className)} data-pv="control-row" role="group" aria-label={typeof label === 'string' ? label : undefined} aria-describedby={hint ? hid : undefined}>
      <RowLabel hint={hint} hintId={hid}>{label}</RowLabel>
      <div className="pv-control-row-control" data-part="control">{children}</div>
      <span />
    </div>
  );
}

type SliderRowOwn = Omit<SliderOwn, 'label' | 'id' | 'describedBy'> & {
  label: string;
  hint?: ReactNode;
  /** The default: when the value differs, the label brightens and a reset button appears. */
  def?: number;
};

/** A labelled Slider for dense settings panels, with a reset to `def` when the value moved away from it. */
export function SliderRow({ label, hint, def, className, ...slider }: SliderRowOwn) {
  const id = useId();
  const hid = useId();
  const m = useMessages();
  const modified = def !== undefined && Math.abs(slider.value - def) > 1e-9;
  const shownUnit = slider.pct ? '%' : slider.unit ?? '';
  return (
    <div className={cx('pv-control-row', className)} data-pv="slider-row" data-state={modified ? 'modified' : undefined}>
      <RowLabel hint={hint} hintId={hid} htmlFor={id}>{label}</RowLabel>
      <Slider {...slider} id={id} label={label} describedBy={hint ? hid : undefined} />
      {modified ? (
        <button type="button" className="pv-control-row-reset" data-part="reset" aria-label={m.reset(label)}
          title={m.resetTo(`${round(def, slider.step ?? 0.01, !!slider.pct)}${shownUnit}`)} onClick={() => slider.onChange(def)}>
          <IReset size={12} />
        </button>
      ) : <span />}
    </div>
  );
}

function RowLabel({ children, hint, hintId, htmlFor }: { children: ReactNode; hint?: ReactNode; hintId: string; htmlFor?: string }) {
  const Tag = htmlFor ? 'label' : 'span';
  return (
    <>
      <Tag className={cx('pv-control-row-label', !!hint && 'pv-control-row-hinted')} data-part="label" htmlFor={htmlFor} title={typeof hint === 'string' ? hint : undefined}>{children}</Tag>
      {hint && <span id={hintId} className="pv-sr-only">{hint}</span>}
    </>
  );
}

export interface ChoiceOption<T extends string> { value: T; label: ReactNode }

type ChoiceChipsOwn<T extends string> = {
  value: T | '';
  onChange: (value: T | '') => void;
  options: readonly ChoiceOption<T>[];
  /** Clicking the chosen chip clears it (onChange('')). Default true. */
  clearable?: boolean;
  /** Accessible name of the group. */
  label: string;
  className?: string;
};

/** One of a few as round chips; with `clearable`, clicking the chosen one clears it. For long lists, use Select. */
export function ChoiceChips<T extends string>({ value, onChange, options, clearable = true, label, className }: ChoiceChipsOwn<T>) {
  return (
    <div className={cx('pv-choice-chips', className)} data-pv="choice-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="pv-choice" aria-pressed={value === o.value}
          onClick={() => onChange(value === o.value && clearable ? '' : o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

type ColorWellOwn = {
  /** A #rrggbb colour. Empty: the well shows a rainbow (nothing picked yet). */
  value: string;
  /** The final pick: once the system picker closes, not on every step while dragging in it. */
  onPick: (hex: string) => void;
  /** Every step while dragging in the picker, for a live preview. */
  onInput?: (hex: string) => void;
  label: string;
  pressed?: boolean;
  className?: string;
};

/** A round colour swatch that opens the system colour picker. */
export function ColorWell({ value, onPick, onInput, label, pressed, className }: ColorWellOwn) {
  const ref = useRef<HTMLInputElement>(null);
  const cbs = useRef({ onPick, onInput });
  useEffect(() => { cbs.current = { onPick, onInput }; });
  // React's onChange fires on every input event; the native change event fires once, when the pick is done.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const change = () => cbs.current.onPick(el.value);
    const input = () => cbs.current.onInput?.(el.value);
    el.addEventListener('change', change);
    el.addEventListener('input', input);
    return () => { el.removeEventListener('change', change); el.removeEventListener('input', input); };
  }, []);
  useEffect(() => { if (ref.current && value && ref.current.value !== value) ref.current.value = value; }, [value]);
  return (
    <label className={cx('pv-color-well', !value && 'pv-color-well-empty', className)} data-pv="color-well" data-state={pressed ? 'on' : undefined} style={value ? { background: value } : undefined}>
      <input ref={ref} type="color" defaultValue={value || '#888888'} aria-label={label} className="pv-color-well-input" />
    </label>
  );
}

export interface SwatchOption { value: string; color: string; label: string }

type SwatchPickerOwn = {
  value: string;
  onChange: (value: string) => void;
  /** `color` is what shows, `value` what is stored (it may be a name like "auto-soft"). */
  options: readonly SwatchOption[];
  /** A well for any colour after the swatches. Default true. */
  custom?: boolean;
  /** A "no colour" swatch (a checkerboard). */
  none?: { value: string; label: string };
  label: string;
  className?: string;
};

/** Colour swatches to pick from, a "no colour" option and a well for any other colour. */
export function SwatchPicker({ value, onChange, options, custom = true, none, label, className }: SwatchPickerOwn) {
  const m = useMessages();
  const isCustom = value.startsWith('#') && !options.some((o) => o.value === value);
  return (
    <div className={cx('pv-swatch-picker', className)} data-pv="swatch-picker" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className="pv-swatch-option" aria-label={o.label} title={o.label} aria-pressed={value === o.value}
          style={{ background: o.color }} onClick={() => onChange(o.value)} />
      ))}
      {none && (
        <button type="button" className="pv-swatch-option pv-swatch-none" aria-label={none.label} title={none.label} aria-pressed={value === none.value} onClick={() => onChange(none.value)} />
      )}
      {custom && <ColorWell value={isCustom ? value : ''} pressed={isCustom} label={m.anotherColour} onPick={onChange} />}
    </div>
  );
}
