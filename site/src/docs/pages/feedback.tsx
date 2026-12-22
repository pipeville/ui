import { children } from './shared';
import type { DocPage } from './types';

/** The "Feedback" pages, in sidebar order. */
export const feedback: DocPage[] = [
  { slug: 'alert', title: 'Alert', group: 'Feedback', imports: ['Alert', 'ErrorAlert', 'InlineError'],
    summary: 'Inline messages. Alert has four kinds; ErrorAlert formats a thrown value with the app’s errorMessage; InlineError is the quieter form for a single field or step.',
    examples: [
      { id: 'feedback/AlertKinds', title: 'Kinds', description: 'error, ok, info and warn. Error alerts use role="alert", the others role="status".' },
      { id: 'feedback/ErrorAlerts', title: 'ErrorAlert', description: 'Pass whatever was thrown. Renders nothing for a falsy error, so it can sit in the tree permanently.' },
      { id: 'feedback/ErrorDetails', title: 'Several problems at once', description: 'UIProvider’s `errorDetails` reads them from the error; ErrorAlert lists them under the message.' },
      { id: 'feedback/InlineErrors', title: 'InlineError' },
    ],
    props: [
      { name: 'Alert', rows: [['kind', "'error' | 'ok' | 'info' | 'warn'", "'error'", ''], ['title', 'ReactNode', '—', 'Bold lead-in.'], ['action', 'ReactNode', '—', 'A small button at the end of the line, e.g. "Unlock now".'], children] },
      { name: 'ErrorAlert', rows: [['error', 'unknown', '—', 'Formatted with UIProvider’s errorMessage, with errorDetails as a list.']] },
      { name: 'InlineError', rows: [children] },
    ] },
  { slug: 'toast', title: 'Toast', group: 'Feedback', imports: ['useToast', 'ToastProvider'],
    summary: 'Short confirmations at the bottom of the screen. Up to three at once; each disappears after a few seconds. UIProvider hosts them (it renders ToastProvider; use ToastProvider on its own only outside UIProvider).',
    examples: [{ id: 'feedback/Toasts', title: 'useToast' }],
    props: [{ name: 'toast(message, kind?)', rows: [
      ['message', 'string', '—', ''],
      ['kind', "'ok' | 'err'", "'ok'", 'Errors are red and announced assertively; confirmations politely.'],
    ] }, { name: 'Tokens', rows: [
      ['--toast-bg, --toast-fg, --toast-err-bg, --toast-err-fg', 'CSS', '--primary-bg/fg, --danger-strong, #fff', 'Colours.'],
      ['--toast-offset, --toast-gap, --toast-radius, --toast-pad, --toast-size, --toast-shadow, --toast-enter', 'CSS', '16px, 8px, --r-lg, 10px 14px, --text-sm, --shadow-pop, rise', 'Placement and shape. Set on :root, a parent or [data-pv="toasts"].'],
    ] }],
    notes: <>On Base UI Toast: the timer pauses while the pointer is over a toast or the window is hidden, a toast can be swiped down to dismiss, and F6 moves focus to the toasts.</> },
  { slug: 'spinner', title: 'Spinner & Loading', group: 'Feedback', imports: ['Spinner', 'Loading'],
    summary: 'A small spinner that inherits the text colour. Buttons show one when busy. Loading is a spinner with a label, padded to stand in for a page or a card’s content.',
    examples: [
      { id: 'feedback/Spinners', title: 'Spinners' },
      { id: 'feedback/Loadings', title: 'Loading', description: 'In the shell’s content area, and inside a Card. For a whole screen before the shell exists, use FullPageLoader.' },
    ],
    props: [
      { name: 'Spinner', rows: [['label', 'string', '—', 'When set, the spinner is announced as a status with this name.']] },
      { name: 'Loading', rows: [['label', 'string', "'Loading…'", ''], ['className', 'string', '—', '']] },
    ] },
  { slug: 'skeleton', title: 'Skeleton', group: 'Feedback', imports: ['Skeleton', 'SkeletonRows'],
    summary: 'Placeholders that keep the layout stable while data loads.',
    examples: [
      { id: 'feedback/Skeletons', title: 'Skeleton' },
      { id: 'feedback/SkeletonList', title: 'SkeletonRows', description: 'Avatar-and-two-lines rows for lists and tables.' },
    ],
    props: [
      { name: 'Skeleton', rows: [['w', 'number | string', "'100%'", 'Width.'], ['h', 'number', '14', 'Height in px.'], ['round', 'boolean', 'false', 'A circle, for an avatar placeholder.'], ['card', 'boolean', 'false', 'A card’s corner radius, in place of a whole card.'], ['style', 'CSSProperties', '—', 'Other one-off sizing.']] },
      { name: 'SkeletonRows', rows: [['rows', 'number', '4', ''], ['pad', 'string', "'12px 18px'", 'Row padding, to match the real rows.']] },
    ] },
  { slug: 'query-view', title: 'QueryView', group: 'Feedback', imports: ['QueryView'],
    summary: 'Loading, failed (with Try again), empty and data states of a query in one component, instead of the same if/else in every view. Takes a TanStack Query result as is. A failed refetch keeps showing the data it has. Inside a Table the states become rows (see Table).',
    examples: [{ id: 'insight/QueryViewExample', title: 'Every state', description: 'Switch the state to see each one. In an app, pass `useQuery(…)` straight in.' }],
    props: [{ name: 'QueryView<T>', rows: [
      ['query', '{ data, error, isPending, refetch? }', '—', 'Required. A TanStack Query result fits.'],
      ['children', '(data: T) => ReactNode', '—', 'Required.'],
      ['loading', 'ReactNode', '<SkeletonRows />', 'Inside a Table, a TableSkeleton.'], ['empty', 'ReactNode', '—', 'Shown when the data is empty; a string becomes an Empty. Leave out to render children anyway.'],
      ['isEmpty', '(data: T) => boolean', 'empty array or null', ''], ['errorTitle', 'ReactNode', "\"Couldn't load this\"", ''],
    ] }] },
  { slug: 'query-card', title: 'QueryCard', group: 'Feedback', imports: ['QueryCard'],
    summary: 'A Card for one query, with its loading, failed, empty and data states built in. The heading and its actions stay in place while the content changes.',
    examples: [{ id: 'insight/QueryCardExample', title: 'Every state', description: '`count` and `foot` can take a function of the data. For states inside a card you lay out yourself, use QueryView.' }],
    props: [{ name: 'QueryCard<T>', rows: [
      ['title', 'ReactNode', '—', 'Required. Names the section too.'], ['query', '{ data, error, isPending, refetch? }', '—', 'Required. A TanStack Query result fits.'],
      ['children', '(data: T) => ReactNode', '—', 'Required. CardRows, a bare Table, or a CardBody.'],
      ['level', '2 | 3 | 4', '2', 'The heading’s level: 3 for a card under a section heading. It looks the same.'], ['count', 'ReactNode | (data: T) => ReactNode', '—', 'After the title.'], ['actions / info', 'ReactNode', '—', 'As on SectionHeader.'],
      ['loading', 'ReactNode', '<SkeletonRows rows={3} />', 'For a chart, a CardBody with a Skeleton as high as the plot.'],
      ['empty', 'ReactNode', '—', 'Shown when the data is empty; a string becomes an Empty. Leave out to render children anyway.'], ['isEmpty', '(data: T) => boolean', 'empty array or null', ''],
      ['errorTitle', 'ReactNode', "\"Couldn't load this\"", ''], ['foot', 'ReactNode | (data: T) => ReactNode', '—', 'Under the content, only with data.'], ['…rest', 'Card props', '—', 'lg, danger, width and so on; a section by default.'],
    ] }] },
  { slug: 'empty', title: 'Empty & LoadError', group: 'Feedback', imports: ['Empty', 'LoadError'],
    summary: 'Empty states for lists, and the same shape for a failed load with a retry.',
    examples: [
      { id: 'feedback/EmptyStates', title: 'Empty' },
      { id: 'feedback/LoadErrors', title: 'LoadError', description: 'Retry calls your loader again.' },
      { id: 'insight/EmptySizes', title: 'Sizes', description: '`size="sm"` inline, default in a card, `size="lg"` for a whole page.' },
    ],
    props: [
      { name: 'Empty', rows: [['title', 'ReactNode', '—', 'Bold line. Leave it out for a single muted line (“Nothing collected yet.”).'], ['icon', 'ReactNode', '—', 'Shown in a soft tile.'], ['action', 'ReactNode', '—', 'A button under the text.'],
        ['size', "'sm' | 'lg'", '—', 'sm: one line inside a card or table; lg: a whole empty page. Tokens --empty-sm-pad, --empty-lg-pad, --empty-lg-icon-size.'], children] },
      { name: 'LoadError', rows: [['error', 'unknown', '—', 'Formatted with errorMessage.'], ['onRetry', '() => void', '—', 'Shows a "Try again" button.'], ['title', 'ReactNode', "\"Couldn't load this\"", '']] },
    ] },
];
