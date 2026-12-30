import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';

/** Text in a DateInput, TimeInput, DateTimeInput or NumberInput that could not be taken. */
export interface InputProblem {
  /** What was typed. It stays in the field. */
  text: string;
  /** `format`: it can't be read. `decimals`: too many decimal places. `negative`: below zero where that isn't allowed. `min` / `max`: out of range. */
  reason: 'format' | 'decimals' | 'negative' | 'min' | 'max';
  /** The reason in words, in the app's language. */
  message: string;
}

export type Parsed<V> = { value: V | null } | { problem: Omit<InputProblem, 'text'> };

/**
 * Text that becomes a value when the person leaves the field or presses Enter. Until then the value is untouched;
 * text that can't be read stays in the field as a problem and never turns into a value.
 */
export function useDraft<V extends string | number>(input: RefObject<HTMLInputElement | null>, { value, shown, editing = shown, parse, onChange, onType, onInvalid, locked }: {
  value: V | null;
  /** The value as the field shows it. */
  shown: string;
  /** The value as text to edit, put in the field while it has focus. */
  editing?: string;
  parse: (text: string) => Parsed<V>;
  onChange: (value: V | null) => void;
  /** Every keystroke: the value the text stands for so far, null while it stands for none. */
  onType?: (value: V | null) => void;
  onInvalid?: (problem: InputProblem | null) => void;
  /** Read-only or disabled. */
  locked?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<InputProblem | null>(null);
  /** What onType last reported; undefined when nothing is being typed. */
  const [typed, setTyped] = useState<V | null>();
  // A new value from outside (another row, a reset form) replaces whatever was being typed. An app that keeps what
  // onType reports hands back the same value: that is no news.
  const [last, setLast] = useState(value);
  if (value !== last) { setLast(value); if (value !== typed) { setDraft(null); setProblem(null); setTyped(undefined); } }
  const opened = useRef<string | null>(null);
  /** Focus is coming from a click, which puts the cursor where it lands. */
  const pressed = useRef(false);
  useEffect(() => {
    const el = input.current;
    const press = () => { pressed.current = true; requestAnimationFrame(() => { pressed.current = false; }); };
    el?.addEventListener('pointerdown', press);
    return () => el?.removeEventListener('pointerdown', press);
  }, [input]);

  // The browser won't submit a form while the text can't be read.
  useLayoutEffect(() => { input.current?.setCustomValidity(problem?.message ?? ''); });
  const report = useRef(onInvalid);
  useEffect(() => { report.current = onInvalid; });
  const reported = useRef<InputProblem | null>(null);
  useEffect(() => {
    if (reported.current === problem) return;
    reported.current = problem;
    report.current?.(problem);
  }, [problem]);

  /** Takes what was typed. False when it can't be read. */
  const commit = (): boolean => {
    if (draft === null || (draft === opened.current && !problem)) { setDraft(null); return !problem; }
    const parsed: Parsed<V> = draft.trim() ? parse(draft) : { value: null };
    if ('problem' in parsed) { setProblem({ ...parsed.problem, text: draft }); return false; }
    setDraft(null);
    setProblem(null);
    setTyped(undefined);
    opened.current = null;
    if (parsed.value !== value) onChange(parsed.value);
    return true;
  };

  return {
    problem,
    commit,
    /** The text in the field, whether or not it can be read. */
    text: draft ?? shown,
    /** Replaces the text and the value: a picked day, a step. */
    set: (next: V | null) => { setDraft(null); setProblem(null); setTyped(undefined); opened.current = null; if (next !== value) onChange(next); },
    field: {
      value: draft ?? shown,
      onChange: (e: { target: { value: string } }) => {
        const text = e.target.value;
        setDraft(text);
        // An error goes as soon as the text is right again; it only appears on leaving.
        const parsed: Parsed<V> = text.trim() ? parse(text) : { value: null };
        if (problem && !('problem' in parsed)) setProblem(null);
        if (!onType) return;
        const now = 'problem' in parsed ? null : parsed.value;
        setTyped(now);
        onType(now);
      },
      onFocus: (e: FocusEvent<HTMLInputElement>) => {
        if (locked || draft !== null || editing === shown) return;
        const el = e.currentTarget;
        opened.current = editing;
        if (pressed.current) { setDraft(editing); return; }
        // Reached with Tab or from a script, the text is selected; swapping it would drop that, and typing would add to
        // the old value. Select it again now, and once a script's own select() is through.
        flushSync(() => setDraft(editing));
        el.select();
        queueMicrotask(() => { if (el.ownerDocument.activeElement === el) el.select(); });
      },
      onBlur: () => { commit(); },
      /** Enter takes the text; when it can't be read, the form is not submitted either. */
      onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && !commit()) e.preventDefault();
      },
    },
  };
}
