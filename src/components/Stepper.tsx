import { useId, useState, type ReactNode } from 'react';
import { IAlert, ICheck, IChevronDown, ILock } from '../icons.js';
import type { RootProps } from '../internal/props.js';
import type { UIMessages } from '../messages.js';
import { cx, useMessages } from '../ui-context.js';

export type StepState = 'done' | 'current' | 'todo' | 'locked' | 'error';

export interface Step {
  key: string;
  title: ReactNode;
  state: StepState;
  /** One line under the title while the step is folded: what was done, or what a locked step waits for. */
  summary?: ReactNode;
  /** The step's work: a form, a table, buttons. Shown while the step is open. */
  content?: ReactNode;
}

type StepperOwn = {
  steps: readonly Step[];
  /** Accessible name: "Closing December". */
  label: string;
  /** The open step (null: none), when the page keeps it. Default: the current step opens by itself. */
  open?: string | null;
  onOpenChange?: (key: string | null) => void;
  /** Titles in a row, without content: progress at the top of a page. */
  compact?: boolean;
};

const STATE_TEXT: Record<StepState, keyof UIMessages & ('stepDone' | 'stepCurrent' | 'stepTodo' | 'stepLocked' | 'stepError')> = {
  done: 'stepDone', current: 'stepCurrent', todo: 'stepTodo', locked: 'stepLocked', error: 'stepError',
};

/**
 * Work done in order: closing a month, onboarding, an import. Finished steps fold to a tick and a summary, the current
 * one is open, and a locked one says what it waits for in its `summary`. Any step that isn't locked can be opened to
 * look back or ahead. You decide each step's state; when the current step changes, the next one opens.
 */
export function Stepper({ steps, label, open: controlled, onOpenChange, compact, className, ...rest }: StepperOwn & RootProps<'ol', StepperOwn>) {
  const m = useMessages();
  const id = useId();
  const current = steps.find((s) => s.state === 'current')?.key ?? null;
  const [own, setOwn] = useState(current);
  const [last, setLast] = useState(current);
  if (current !== last) { setLast(current); setOwn(current); }
  const open = controlled === undefined ? own : controlled;
  const toggle = (key: string) => {
    const next = open === key ? null : key;
    if (controlled === undefined) setOwn(next);
    onOpenChange?.(next);
  };
  return (
    <ol {...rest} className={cx('pv-steps', compact && 'pv-steps-compact', className)} data-pv="stepper" aria-label={label}>
      {steps.map((s, i) => {
        const folds = !compact && s.state !== 'locked' && s.content != null;
        const isOpen = folds && open === s.key;
        const head = (
          <>
            <span className="pv-step-text">
              <span className="pv-step-title" data-part="title">{s.title}</span>
              <span className="pv-sr-only">, {m[STATE_TEXT[s.state]]}</span>
            </span>
            {folds && <IChevronDown size={14} className="pv-step-chevron" />}
          </>
        );
        return (
          <li key={s.key} className="pv-step" data-state={s.state} data-open={isOpen ? '' : undefined} aria-current={s.state === 'current' ? 'step' : undefined}>
            <span className="pv-step-mark" data-part="mark" aria-hidden="true">
              {s.state === 'done' ? <ICheck size={13} /> : s.state === 'error' ? <IAlert size={14} /> : s.state === 'locked' ? <ILock size={12} /> : i + 1}
            </span>
            <div className="pv-step-main">
              {folds
                ? <button type="button" className="pv-step-head" aria-expanded={isOpen} aria-controls={`${id}-${s.key}`} onClick={() => toggle(s.key)}>{head}</button>
                : <div className="pv-step-head">{head}</div>}
              {!isOpen && !compact && s.summary != null && <div className="pv-step-summary" data-part="summary">{s.summary}</div>}
              {folds && <div id={`${id}-${s.key}`} className="pv-step-content" data-part="content" hidden={!isOpen}>{s.content}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
