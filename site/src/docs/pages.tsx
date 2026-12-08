import type { ComponentType, ReactNode } from 'react';
import { ColorsPage, CssClassesPage, IconsPage, TypographyPage } from './Foundations';
import { GettingStarted } from './GettingStarted';

export interface ExampleRef { id: string; title: string; description?: ReactNode; /** Render in an iframe of this height (shells, full pages). */ frame?: number }
/** [prop, type, default, description] */
export type PropRow = [string, string, string, ReactNode];
export interface PropTable { name: string; rows: PropRow[] }
export interface DocPage {
  slug: string; title: string; group: string; summary: ReactNode;
  /** Names imported from '@pipeville/ui'. */
  imports?: string[];
  examples?: ExampleRef[];
  props?: PropTable[];
  notes?: ReactNode;
  render?: ComponentType;
}

const children: PropRow = ['children', 'ReactNode', '—', 'Content.'];

export const PAGES: DocPage[] = [
  // ---------- Getting started ----------
  { slug: 'getting-started', title: 'Getting started', group: 'Overview', render: GettingStarted,
    summary: 'Install the package, import the styles once, and wrap the app in UIProvider.' },

  // ---------- Foundations ----------
  { slug: 'colors', title: 'Colors & tokens', group: 'Foundations', render: ColorsPage,
    summary: 'Porcelain is a set of CSS custom properties with light and dark values. Components only use these tokens, so the theme switches without re-rendering.' },
  { slug: 'typography', title: 'Typography', group: 'Foundations', render: TypographyPage,
    summary: 'Inter for interface text, IBM Plex Mono for codes, IDs and meta. A small, fixed type scale, with size and weight tokens and utility classes.' },
  { slug: 'icons', title: 'Icons', group: 'Foundations', render: IconsPage,
    summary: 'Inline stroke icons drawn on a 24px grid with a 1.8px stroke and round caps. They follow currentColor.' },
  { slug: 'css-classes', title: 'CSS classes', group: 'Foundations', render: CssClassesPage,
    summary: 'The classes behind the components are public too. Prefer the components (Chip, KeyValue, Table, SegmentedControl, Panel, IconTile…); the classes are for markup they don’t cover.' },

  // ---------- Buttons ----------
  { slug: 'button', title: 'Button', group: 'Buttons', imports: ['Button'],
    summary: 'The primary action element, in four variants and three sizes. `busy` shows a spinner and blocks clicks while an action runs.',
    examples: [
      { id: 'button/Variants', title: 'Variants', description: 'Primary for the main action of a view, secondary for everything else, danger for destructive confirmations, ghost for low-emphasis inline actions.' },
      { id: 'button/Sizes', title: 'Sizes', description: 'Default (40px) for forms and cards, `sm` (34px) for headers and toolbars, `xs` (30px) inside section headers and rows.' },
      { id: 'button/States', title: 'Busy and disabled', description: 'Click the button: it stays busy for a moment, the way it would while a request runs.' },
      { id: 'button/WithIcons', title: 'With icons', description: 'Put an icon before the label. Icons size at 14px in small buttons.' },
      { id: 'button/Block', title: 'Full width', description: 'For the single action at the bottom of a card.' },
      { id: 'button/DangerSecondary', title: 'Secondary danger', description: 'A secondary button with the `danger` class: destructive but not the main action of the screen.' },
    ],
    props: [{ name: 'Button', rows: [
      ['variant', "'primary' | 'secondary' | 'danger' | 'ghost'", "'primary'", 'Visual style.'],
      ['size', "'sm' | 'xs'", '—', 'Smaller heights. Omit for the default 40px.'],
      ['block', 'boolean', 'false', 'Full width.'],
      ['busy', 'boolean', 'false', 'Shows a spinner, sets aria-busy and disables the button.'],
      ['type', "'button' | 'submit' | 'reset'", "'button'", 'Defaults to button, so it never submits a form by accident.'],
      ['…rest', 'ButtonHTMLAttributes', '—', 'Passed to the <button>.'],
    ] }] },
  { slug: 'button-link', title: 'ButtonLink', group: 'Buttons', imports: ['ButtonLink', 'buttonClass'],
    summary: 'A link that looks like a button. It renders through the link component given to UIProvider, so it navigates with your router.',
    examples: [
      { id: 'button/ButtonLinks', title: 'ButtonLink', description: 'Same variants and sizes as Button.' },
      { id: 'button/ButtonClass', title: 'buttonClass()', description: 'The class list on its own, for any element that should look like a button.' },
    ],
    props: [
      { name: 'ButtonLink', rows: [
        ['href', 'string', '—', 'Required. Passed to the link component.'],
        ['variant', "'primary' | 'secondary' | 'danger' | 'ghost'", "'primary'", 'Visual style.'],
        ['size', "'sm' | 'xs'", '—', 'Smaller heights.'],
        ['block', 'boolean', 'false', 'Full width.'],
      ] },
      { name: 'buttonClass(options)', rows: [
        ['variant', 'ButtonVariant', "'primary'", ''], ['size', 'ButtonSize', '—', ''], ['block', 'boolean', '—', ''], ['className', 'string', '—', 'Extra classes appended.'],
      ] },
    ] },
  { slug: 'icon-button', title: 'IconButton', group: 'Buttons', imports: ['IconButton'],
    summary: 'A square, borderless button for a single icon. `label` is required: it becomes the accessible name and the tooltip.',
    examples: [{ id: 'button/IconButtons', title: 'Icon buttons' }],
    props: [{ name: 'IconButton', rows: [
      ['label', 'string', '—', 'Required. aria-label, and the title unless `title` is given.'],
      ['children', 'ReactNode', '—', 'The icon.'],
      ['…rest', 'ButtonHTMLAttributes', '—', 'Passed to the <button>.'],
    ] }] },
  { slug: 'copy-button', title: 'CopyButton', group: 'Buttons', imports: ['CopyButton'],
    summary: 'Copies a value to the clipboard and confirms with a check for a moment. If the clipboard is blocked it shows an error toast.',
    examples: [
      { id: 'button/Copy', title: 'With a label' },
      { id: 'button/CopyIcon', title: 'Icon only', description: 'Next to a value, e.g. a client ID.' },
    ],
    props: [{ name: 'CopyButton', rows: [
      ['value', 'string', '—', 'Required. The text to copy.'],
      ['label', 'string', "'Copy'", 'Button text (or tooltip when icon only).'],
      ['variant', "'primary' | 'secondary'", "'secondary'", ''],
      ['size', "'sm' | 'xs'", '—', ''],
      ['iconOnly', 'boolean', 'false', 'Renders an IconButton.'],
      ['ariaLabel', 'string', '—', 'Accessible name when the label alone is ambiguous.'],
    ] }] },

  // ---------- Forms ----------
  { slug: 'field', title: 'Field', group: 'Forms', imports: ['Field'],
    summary: 'A labelled text input with optional hint, error and an aside on the label row. It wires up the id, aria-describedby and aria-invalid for you.',
    examples: [
      { id: 'form/FieldBasic', title: 'Basic' },
      { id: 'form/FieldHintError', title: 'Hint and error', description: 'The error replaces nothing: it sits above the hint and marks the input invalid.' },
      { id: 'form/FieldAside', title: 'Aside', description: 'Right-aligned on the label row, e.g. a "Forgot password?" link.' },
      { id: 'form/FieldVariants', title: 'Input classes', description: '`inputClass` takes `md` (38px), `sm` (34px) and `mono`. Read-only and disabled inputs sink into the background.' },
      { id: 'form/RawInputs', title: 'Select and textarea', description: 'There is no component for these yet: use the `.in` class directly.' },
    ],
    props: [{ name: 'Field', rows: [
      ['label', 'ReactNode', '—', 'Required.'],
      ['hint', 'ReactNode', '—', 'Help text below the input.'],
      ['error', 'ReactNode', '—', 'Error text; also sets aria-invalid.'],
      ['aside', 'ReactNode', '—', 'Right side of the label row.'],
      ['inputClass', 'string', '—', "Extra classes for the input: 'md', 'sm', 'mono'."],
      ['id', 'string', 'auto', 'Generated with useId when omitted.'],
      ['…rest', 'InputHTMLAttributes', '—', 'Passed to the <input>.'],
    ] }] },
  { slug: 'switch', title: 'Switch', group: 'Forms', imports: ['Switch'],
    summary: 'An on/off toggle for settings that apply right away. It is a checkbox with role="switch" underneath.',
    examples: [{ id: 'form/Switches', title: 'Switch in a row' }],
    props: [{ name: 'Switch', rows: [
      ['checked', 'boolean', '—', 'Required.'],
      ['onChange', '(value: boolean) => void', '—', 'Required.'],
      ['label', 'string', '—', 'Required accessible name (the switch has no visible label of its own).'],
      ['disabled', 'boolean', 'false', ''],
    ] }] },
  { slug: 'checkbox', title: 'Checkbox', group: 'Forms', imports: ['Checkbox'],
    summary: 'A checkbox with its label. Use it for confirmations and choices submitted with a form.',
    examples: [{ id: 'form/Checkboxes', title: 'Checkboxes' }],
    props: [{ name: 'Checkbox', rows: [
      ['children', 'ReactNode', '—', 'The label.'],
      ['className', 'string', '—', 'Classes for the <label>.'],
      ['…rest', 'InputHTMLAttributes', '—', 'Passed to the <input type="checkbox">.'],
    ] }] },

  { slug: 'segmented-control', title: 'SegmentedControl', group: 'Forms', imports: ['SegmentedControl'],
    summary: 'A row of pill buttons with one selected. As tabs it filters a view; as a radio group it picks a form value.',
    examples: [
      { id: 'form/SegmentedTabs', title: 'Filter tabs with counts', description: '`countColor` flags a count that needs attention.' },
      { id: 'form/SegmentedRadio', title: 'Radio group in a form', description: '`kind="radio"` with `labelledBy` pointing at the field label. `self-start` stops it stretching in a column.' },
    ],
    props: [
      { name: 'SegmentedControl<T>', rows: [
        ['value', 'T', '—', 'Required. The selected option.'],
        ['onChange', '(value: T) => void', '—', 'Required.'],
        ['options', 'SegmentOption<T>[]', '—', 'Required.'],
        ['kind', "'tabs' | 'radio'", "'tabs'", 'tablist + tab, or radiogroup + radio.'],
        ['label', 'string', '—', 'Accessible name.'],
        ['labelledBy', 'string', '—', 'Id of a visible label instead.'],
        ['className', 'string', '—', ''],
      ] },
      { name: 'SegmentOption<T>', rows: [
        ['value', 'T', '—', 'Required.'], ['label', 'ReactNode', '—', 'Required.'],
        ['count', 'ReactNode', '—', 'Small mono count after the label.'], ['countColor', 'string', '—', 'CSS color for the count.'],
      ] },
    ] },
  { slug: 'code-input', title: 'DigitsInput & CodeInput', group: 'Forms', imports: ['DigitsInput', 'CodeInput'],
    summary: 'Inputs for one-time codes. DigitsInput is a row of single-digit boxes that behaves like one field; CodeInput is one large monospace field for codes that don’t fit boxes.',
    examples: [
      { id: 'form/Digits', title: 'DigitsInput', description: 'Typing advances, paste and autofill fill every box, Backspace steps back. `onComplete` fires once all digits are in. Try 123456.' },
      { id: 'form/CodeInputs', title: 'CodeInput', description: 'Spaced TOTP entry, and `compact` for longer recovery codes.' },
    ],
    props: [
      { name: 'DigitsInput', rows: [
        ['value', 'string', '—', 'Required. Digits only.'],
        ['onChange', '(value: string) => void', '—', 'Required.'],
        ['onComplete', '(value: string) => void', '—', 'Called when every box is filled.'],
        ['length', 'number', '6', 'Boxes, split in two halves with a dash.'],
        ['invalid', 'boolean', 'false', 'Red borders, aria-invalid.'],
        ['autoFocus', 'boolean', 'false', 'Focuses the first empty box.'],
        ['disabled', 'boolean', 'false', ''],
        ['label', 'string', "'Authentication code'", 'Accessible name of the group.'],
      ] },
      { name: 'CodeInput', rows: [
        ['invalid', 'boolean', 'false', 'Sets aria-invalid.'],
        ['compact', 'boolean', 'false', 'Smaller type and tracking, for long alphanumeric codes.'],
        ['…rest', 'InputHTMLAttributes', '—', 'Passed to the <input>. Spellcheck is off.'],
      ] },
    ] },

  // ---------- Feedback ----------
  { slug: 'alert', title: 'Alert', group: 'Feedback', imports: ['Alert', 'ErrorAlert', 'InlineError'],
    summary: 'Inline messages. Alert has four kinds; ErrorAlert formats a thrown value with the app’s errorMessage; InlineError is the quieter form for a single field or step.',
    examples: [
      { id: 'feedback/AlertKinds', title: 'Kinds', description: 'error, ok, info and warn. Error alerts use role="alert", the others role="status".' },
      { id: 'feedback/ErrorAlerts', title: 'ErrorAlert', description: 'Pass whatever was thrown. Renders nothing for a falsy error, so it can sit in the tree permanently.' },
      { id: 'feedback/InlineErrors', title: 'InlineError' },
    ],
    props: [
      { name: 'Alert', rows: [['kind', "'error' | 'ok' | 'info' | 'warn'", "'error'", ''], ['title', 'ReactNode', '—', 'Bold lead-in.'], children] },
      { name: 'ErrorAlert', rows: [['error', 'unknown', '—', 'Formatted with UIProvider’s errorMessage.']] },
      { name: 'InlineError', rows: [children] },
    ] },
  { slug: 'toast', title: 'Toast', group: 'Feedback', imports: ['useToast'],
    summary: 'Short confirmations at the bottom of the screen. Up to three at once; each disappears after a few seconds. UIProvider hosts them.',
    examples: [{ id: 'feedback/Toasts', title: 'useToast' }],
    props: [{ name: 'toast(message, kind?)', rows: [
      ['message', 'string', '—', ''],
      ['kind', "'ok' | 'err'", "'ok'", 'Errors are red and announced with role="alert".'],
    ] }] },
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
      { name: 'Skeleton', rows: [['w', 'number | string', "'100%'", 'Width.'], ['h', 'number', '14', 'Height in px.'], ['style', 'CSSProperties', '—', 'E.g. a radius for round placeholders.']] },
      { name: 'SkeletonRows', rows: [['rows', 'number', '4', ''], ['pad', 'string', "'12px 18px'", 'Row padding, to match the real rows.']] },
    ] },
  { slug: 'empty', title: 'Empty & LoadError', group: 'Feedback', imports: ['Empty', 'LoadError'],
    summary: 'Empty states for lists, and the same shape for a failed load with a retry.',
    examples: [
      { id: 'feedback/EmptyStates', title: 'Empty' },
      { id: 'feedback/LoadErrors', title: 'LoadError', description: 'Retry calls your loader again.' },
    ],
    props: [
      { name: 'Empty', rows: [['title', 'ReactNode', '—', 'Required.'], ['icon', 'ReactNode', '—', 'Shown in a soft tile.'], ['action', 'ReactNode', '—', 'A button under the text.'], children] },
      { name: 'LoadError', rows: [['error', 'unknown', '—', 'Formatted with errorMessage.'], ['onRetry', '() => void', '—', 'Shows a "Try again" button.'], ['title', 'ReactNode', "\"Couldn't load this\"", '']] },
    ] },

  // ---------- Overlays ----------
  { slug: 'dialog', title: 'Dialog', group: 'Overlays', imports: ['Dialog'],
    summary: 'A modal dialog rendered in a portal. It traps focus, closes on Escape and backdrop click, locks body scroll and gives focus back on close.',
    examples: [
      { id: 'overlay/DialogBasic', title: 'Basic' },
      { id: 'overlay/DialogForm', title: 'With a form', description: '`wide` for dialogs with more content. The first input gets focus.' },
    ],
    props: [{ name: 'Dialog', rows: [
      ['title', 'ReactNode', '—', 'Required. Labels the dialog.'],
      ['description', 'ReactNode', '—', 'Muted text under the title.'],
      ['children', 'ReactNode', '—', 'Body.'],
      ['footer', 'ReactNode', '—', 'Right-aligned buttons.'],
      ['onClose', '() => void', '—', 'Required. Escape, backdrop click.'],
      ['wide', 'boolean', 'false', '560px instead of 440px.'],
      ['labelledBy', 'string', '—', 'Use your own heading id instead of the title.'],
    ] }],
    notes: <>Buttons marked <code>data-close</code> are skipped when choosing the element to focus first.</> },
  { slug: 'confirm-dialog', title: 'ConfirmDialog', group: 'Overlays', imports: ['ConfirmDialog'],
    summary: 'A ready-made confirmation. onConfirm may be async: the confirm button stays busy, and if it throws, the error appears inside the dialog instead of closing it. Optionally asks for the password again.',
    examples: [
      { id: 'overlay/Confirm', title: 'Confirm' },
      { id: 'overlay/ConfirmDanger', title: 'Danger with password', description: 'The confirm button stays disabled until a password is typed. Any password but "porcelain" fails.' },
    ],
    props: [{ name: 'ConfirmDialog', rows: [
      ['title', 'ReactNode', '—', 'Required.'],
      ['description', 'ReactNode', '—', ''],
      ['confirmLabel', 'string', '—', 'Required.'],
      ['cancelLabel', 'string', "'Cancel'", ''],
      ['danger', 'boolean', 'false', 'Red confirm button.'],
      ['password', 'boolean', 'false', 'Adds a password field; its value is passed to onConfirm.'],
      ['passwordLabel', 'ReactNode', "'Confirm with your password'", ''],
      ['onConfirm', '(password: string) => Promise<void> | void', '—', 'Required. Throw to keep the dialog open with an error.'],
      ['onClose', '() => void', '—', 'Required.'],
      ['children', 'ReactNode', '—', 'Extra content above the password field.'],
    ] }] },
  { slug: 'command-palette', title: 'CommandPalette', group: 'Overlays', imports: ['CommandPalette'],
    summary: 'A ⌘K quick-jump dialog. Give it items with an href; it filters by label and sub text, moves with the arrow keys and follows the link on Enter through UIProvider’s link component.',
    examples: [{ id: 'overlay/Palette', title: 'CommandPalette', description: 'Open it, type, use ↑ ↓ and Enter. Escape or a click outside closes it.' }],
    props: [
      { name: 'CommandPalette', rows: [
        ['items', 'PaletteItem[]', '—', 'Required. Searched by label and sub.'],
        ['onClose', '() => void', '—', 'Required. Also called after a result is picked.'],
        ['loading', 'boolean', 'false', 'Shows "Loading…" instead of "No matches".'],
        ['placeholder', 'string', "'Search…'", ''],
        ['label', 'string', "'Search'", 'Accessible name of the dialog and input.'],
        ['initialLimit', 'number', '12', 'Results shown before typing.'],
        ['limit', 'number', '20', 'Results shown while searching.'],
        ['empty', '(query: string) => ReactNode', '—', 'Replaces the "No matches" text.'],
      ] },
      { name: 'PaletteItem', rows: [['href', 'string', '—', 'Required.'], ['label', 'string', '—', 'Required.'], ['sub', 'string', '—', 'Muted text after the label.'], ['kind', 'string', '—', 'Right-hand tag, e.g. "User".']] },
    ],
    notes: <>Open it from <code>SidebarShell</code>’s <code>onSearch</code> and a ⌘K / Ctrl K key handler. Render it only while open: it focuses the input on mount.</> },
  { slug: 'menu', title: 'Menu', group: 'Overlays', imports: ['Menu', 'MenuItem', 'MenuSeparator', 'MenuThemeSwitch', 'UserMenu', 'SidebarUserMenu', 'AppSwitcher'],
    summary: 'Dropdown menus. UserMenu is the avatar menu for top bars, SidebarUserMenu the user block at the bottom of a sidebar that opens upwards, and Menu the base for any other trigger. All close on outside click, Escape or picking an item.',
    examples: [
      { id: 'overlay/Menu', title: 'UserMenu', description: 'Account links, sign out and a theme switch. Picking a theme keeps the menu open.' },
      { id: 'overlay/SidebarMenu', title: 'SidebarUserMenu', description: 'Fills the sidebar footer and opens above itself, as wide as the sidebar. Pass it as SidebarShell’s `footer`.' },
      { id: 'overlay/AppSwitcher', title: 'AppSwitcher', description: 'The logo mark opens a grid of every Pipeville app; the wordmark still links home. Pass it as Brand’s `logo` with `current` set to your app’s id; the list is `pipevilleApps`. Tools outside the suite (`externalApps`, e.g. Deploy) follow under an External heading and open in a new tab.' },
      { id: 'overlay/CustomMenu', title: 'Menu with your own trigger', description: 'The trigger must carry `aria-haspopup`: clicks on that element toggle the menu.' },
    ],
    props: [
      { name: 'UserMenu', rows: [['initials', 'string', '—', 'Required.'], ['name', 'ReactNode', '—', 'Heading of the menu.'], ['email', 'ReactNode', '—', ''], ['label', 'string', "'Account menu'", 'Accessible name of the button.'], children] },
      { name: 'SidebarUserMenu', rows: [['initials', 'string', '—', 'Required.'], ['name', 'ReactNode', '—', 'Required.'], ['meta', 'ReactNode', '—', 'Muted line under the name, e.g. the email.'], ['label', 'string', "'Account menu'", ''], children] },
      { name: 'Menu', rows: [
        ['trigger', '(open: boolean) => ReactNode', '—', 'Required. Render the button; give it aria-haspopup and aria-expanded={open}.'],
        ['header', 'ReactNode', '—', 'Top of the popover.'],
        ['placement', "'bottom-end' | 'top-stretch'", "'bottom-end'", 'Below and right-aligned, or above and full width.'],
        ['label', 'string', '—', 'Accessible name of the menu.'],
        ['className', 'string', '—', ''], children,
      ] },
      { name: 'MenuItem', rows: [['href', 'string', '—', 'A link when set, otherwise a button.'], ['icon', 'ReactNode', '—', ''], ['onClick', '() => void', '—', ''], children] },
      { name: 'MenuThemeSwitch', rows: [['label', 'string', "'Theme'", 'Row label and group name.']] },
    ] },

  { slug: 'popover', title: 'Popover', group: 'Overlays', imports: ['Popover', 'PopoverItem', 'PopoverSeparator', 'usePopover'],
    summary: 'A floating panel under a trigger for what a Menu can’t hold: pickers with a current choice, and small forms. You own the state with usePopover, which closes it on outside click or Escape.',
    examples: [
      { id: 'overlay/PopoverPicker', title: 'Picker', description: '`active` marks the current choice. Put `anchor` on a `relative` wrapper around the trigger and the Popover.' },
      { id: 'overlay/PopoverForm', title: 'Form', description: 'With `onSubmit` the panel is a padded form. `align="end"` lines it up with the trigger’s right edge.' },
    ],
    props: [
      { name: 'Popover', rows: [
        ['open', 'boolean', '—', 'Required. Renders nothing when false.'],
        ['align', "'start' | 'end'", "'start'", 'Which edge lines up with the trigger.'],
        ['onSubmit', '(e: FormEvent) => void', '—', 'Makes the panel a <form>, 280px wide, in a padded column.'],
        ['padded', 'boolean', 'false', 'The same layout without a <form>, e.g. one input that applies on change.'],
        ['label', 'string', '—', 'Accessible name.'],
        ['className', 'string', '—', 'E.g. a width.'], children,
      ] },
      { name: 'PopoverItem', rows: [['onClick', '() => void', '—', 'Required.'], ['active', 'boolean', 'false', 'The current choice.'], ['className', 'string', '—', ''], children] },
      { name: 'usePopover()', rows: [['open', 'boolean', '', ''], ['setOpen', 'Dispatch<SetStateAction<boolean>>', '', ''], ['anchor', 'ref callback', '', 'Clicks outside this element close the popover.']] },
    ] },

  // ---------- Display ----------
  { slug: 'card', title: 'Card', group: 'Display', imports: ['Card', 'SectionHeader'],
    summary: 'The bordered surface everything sits on. Compose it with SectionHeader and the row classes.',
    examples: [
      { id: 'display/Cards', title: 'Card with sections' },
      { id: 'display/DangerCard', title: 'Danger card', description: '`danger` tints the border and header for destructive settings.' },
    ],
    props: [{ name: 'Card', rows: [
      ['as', "'div' | 'section'", "'div'", ''],
      ['lg', 'boolean', 'false', 'Larger radius (account pages).'],
      ['danger', 'boolean', 'false', 'Danger zone styling.'],
      ['…rest', 'HTMLAttributes', '—', ''],
    ] }] },
  { slug: 'pill', title: 'Pill', group: 'Display', imports: ['Pill'],
    summary: 'A status label. Five tones, optionally with a dot.',
    examples: [{ id: 'display/Pills', title: 'Tones' }],
    props: [{ name: 'Pill', rows: [['tone', "'ok' | 'admin' | 'off' | 'warn' | 'bad'", "'off'", ''], ['dot', 'boolean', 'false', 'Leading dot.'], children] }] },
  { slug: 'chip', title: 'Chip', group: 'Display', imports: ['Chip', 'ChipList'],
    summary: 'Small monospace tags for group names, scopes and IDs. A chip can link somewhere or be removable; ChipList wraps them and shows a fallback when empty.',
    examples: [
      { id: 'display/ChipsBasic', title: 'Chips' },
      { id: 'display/ChipsInteractive', title: 'Links, remove buttons and empty', description: 'Remove every chip to see `empty`.' },
    ],
    props: [
      { name: 'Chip', rows: [['href', 'string', '—', 'Renders a link.'], ['onRemove', '() => void', '—', 'Adds an × button.'], ['removeLabel', 'string', "'Remove'", 'Accessible name of the × button.'], ['className', 'string', '—', ''], children] },
      { name: 'ChipList', rows: [['empty', 'ReactNode', '—', 'Shown (muted) when there are no children. Omit to render nothing.'], ['…rest', 'HTMLAttributes', '—', 'E.g. role="cell" inside a Table.'], children] },
    ] },
  { slug: 'icon-tile', title: 'IconTile', group: 'Display', imports: ['IconTile'],
    summary: 'An icon on a tinted tile. Round tiles head confirmation cards, square ones problem cards, and small row tiles sit at the start of list rows.',
    examples: [{ id: 'display/IconTiles', title: 'Shapes and tones' }],
    props: [{ name: 'IconTile', rows: [
      ['shape', "'round' | 'square' | 'row'", "'round'", '48px circle, 44px square, 32px square.'],
      ['tone', "'accent' | 'ok' | 'warn' | 'bad' | 'neutral'", 'by shape', 'round → accent, square → warn, row → neutral.'],
      ['className', 'string', '—', ''], ['children', 'ReactNode', '—', 'The icon (22, 20 or 16px).'],
    ] }] },
  { slug: 'text-bits', title: 'Text pieces', group: 'Display', imports: ['ContextPill', 'Eyebrow', 'TextDivider'],
    summary: 'Small text pieces: a grey tag that says where the user is headed, an uppercase label over a group of controls, and a rule with text in the middle.',
    examples: [{ id: 'display/TextBits', title: 'Text pieces' }],
    props: [
      { name: 'ContextPill', rows: [['className', 'string', '—', 'It aligns to the start; add self-auto to stretch with its parent.'], children] },
      { name: 'Eyebrow', rows: [children] },
      { name: 'TextDivider', rows: [children] },
    ] },
  { slug: 'avatar', title: 'Avatar', group: 'Display', imports: ['Avatar', 'initials'],
    summary: 'Round initials. `initials()` derives two letters from a name, or from the email when there is no name.',
    examples: [
      { id: 'display/Avatars', title: 'Sizes and tones' },
      { id: 'display/Initials', title: 'initials()', description: 'Type a name or an email.' },
    ],
    props: [
      { name: 'Avatar', rows: [['initials', 'string', '—', 'Required.'], ['size', "'sm' | 'lg'", '—', '24px / 48px (default 30px).'], ['dark', 'boolean', 'false', 'Inverted, for the signed-in user.']] },
      { name: 'initials(name, email?)', rows: [['name', 'string | null | undefined', '—', ''], ['email', 'string', '—', 'Fallback: the part before @.']] },
    ] },
  { slug: 'brand', title: 'Brand', group: 'Display', imports: ['Brand'],
    summary: 'The Pipeville wordmark: logo, name, an optional product tag, and an opt-in blinking caret. As a link it fades softly on hover.',
    examples: [{ id: 'display/Brands', title: 'Variants' }],
    props: [{ name: 'Brand', rows: [
      ['tag', 'string', '—', 'Product tag, e.g. "id", "dash".'],
      ['name', 'string', "'Pipeville'", ''],
      ['small', 'boolean', 'false', 'For sidebars.'],
      ['href', 'string', '—', 'Makes it a home link.'],
      ['caret', 'boolean', 'false', 'A blinking caret after the tag (static with reduced motion).'],
      ['label', 'string', 'name + TAG', 'Accessible name.'],
      ['logo', 'ReactNode', '—', 'Replaces the mark, usually <AppSwitcher/>. Then only the name and tag link to href.'],
    ] }] },
  { slug: 'theme', title: 'Theme', group: 'Display', imports: ['useTheme', 'ThemeToggle', 'MenuThemeSwitch', 'getTheme', 'applyTheme'],
    summary: 'System, light or dark. The choice is stored under the pv-theme key in localStorage and applied as data-theme on <html>.',
    examples: [{ id: 'display/Theme', title: 'useTheme and ThemeToggle', description: 'Every control reading useTheme stays in sync: change it here and the toggles follow.' }],
    props: [
      { name: 'useTheme()', rows: [['returns', "[Theme, (t: Theme) => void]", '—', 'The stored choice and a setter that applies and stores it.']] },
      { name: 'ThemeToggle', rows: [['compact', 'boolean', 'false', '28px instead of 32px.']] },
      { name: 'Functions', rows: [['getTheme()', "() => 'system' | 'light' | 'dark'", '—', 'Reads the stored choice.'], ['applyTheme(t)', '(t: Theme) => void', '—', 'Applies and stores it, and notifies every useTheme.']] },
    ],
    notes: <>The shells no longer show a theme button. Put <code>MenuThemeSwitch</code> in the user menu instead (see <a href="#/docs/menu">Menu</a>). Call <code>applyTheme(getTheme())</code> before the first render to avoid a flash of the wrong theme.</> },

  // ---------- Lists & tables ----------
  { slug: 'stats', title: 'Stat & StatGrid', group: 'Data & charts', imports: ['Stat', 'StatGrid'],
    summary: 'Figures with a label: KPI strips, summary tiles, a value with a change under it.',
    examples: [{ id: 'data/Stats', title: 'Cards and a joined strip', description: '`variant="cards"` gives each figure its own tile; the default joins them in one box with dividers. Put units in <small>.' }],
    props: [
      { name: 'StatGrid', rows: [['variant', "'joined' | 'cards'", "'joined'", ''], ['columns', 'number', '4', 'Two columns on narrow screens.'], ['bare', 'boolean', 'false', 'Joined, without the outer border: inside a Card.'], ['className', 'string', '—', ''], children] },
      { name: 'Stat', rows: [
        ['label', 'ReactNode', '—', 'Required.'], ['value', 'ReactNode', '—', 'Required.'], ['icon', 'ReactNode', '—', 'Right of the label.'],
        ['sub', 'ReactNode', '—', 'Line under the value, e.g. a change.'], ['foot', 'ReactNode', '—', 'Faint last line, e.g. when it was measured.'],
        ['tone', "'bad' | 'none'", '—', 'bad: something is wrong. none: no reading yet (ghost value).'],
        ['size', "'sm' | 'md' | 'lg'", "'md'", 'Value size: 22, 26 or 32px.'], ['span', 'number', '—', 'Grid columns to span.'], ['className', 'string', '—', ''],
      ] },
    ] },
  { slug: 'status-dot', title: 'StatusDot', group: 'Data & charts', imports: ['StatusDot'],
    summary: 'A status light. `live` adds a soft ping for something being watched right now; it stops under reduced motion.',
    examples: [{ id: 'data/StatusDots', title: 'Tones and sizes' }],
    props: [{ name: 'StatusDot', rows: [
      ['tone', "'ok' | 'bad' | 'warn' | 'off' | 'accent'", "'off'", ''], ['live', 'boolean', 'false', 'Pinging.'], ['size', "'sm' | 'lg'", '—', '6px or 12px; 8px by default.'],
      ['label', 'string', '—', 'Give it when the dot is the only sign of the status; otherwise it is hidden from assistive tech.'], ['className', 'string', '—', ''],
    ] }] },
  { slug: 'charts', title: 'Chart pieces', group: 'Data & charts', imports: ['ChartTooltip', 'ChartLegend', 'ChartEmpty', 'Sparkline', 'chartStyle', 'niceMax'],
    summary: 'The parts every chart shares, so recharts and hand-drawn SVG charts look the same. Series colours are tokens: --chart-1, --chart-2, --chart-bad and their -fill / -active variants, plus --ramp-0…5 for heatmaps.',
    examples: [{ id: 'data/ChartPieces', title: 'Legend, tooltips, sparkline, empty state' }],
    props: [
      { name: 'ChartTooltip', rows: [
        ['title', 'ReactNode', '—', ''], ['rows', '{ label, value, color }[]', '[]', 'One line per series, with a swatch.'], ['note', 'ReactNode', '—', 'Muted last line.'], ['error', 'ReactNode', '—', 'Red last line.'],
        ['at', '{ x: number; above?: boolean }', '—', 'Positions it over a custom chart: x is a fraction of the width. Leave it out as recharts `content`.'],
      ] },
      { name: 'ChartLegend', rows: [['items', '{ label, color }[]', '—', 'Required.'], ['className', 'string', '—', '']] },
      { name: 'ChartEmpty', rows: [['children', 'ReactNode', "'No data in this range.'", '']] },
      { name: 'Sparkline', rows: [['values', 'number[]', '—', 'Required.'], ['label', 'string', '—', 'Accessible name.'], ['width', 'number', '120', ''], ['height', 'number', '28', ''], ['color', 'string', "'var(--chart-1)'", ''], ['fill', 'string', "'var(--chart-1-fill)'", '']] },
      { name: 'chartStyle', rows: [['tick, grid, axis, cursor, dotRing', 'object', '', 'Spread into recharts props: <XAxis tick={chartStyle.tick} />.']] },
      { name: 'niceMax(v)', rows: [['v', 'number', '', 'Returns a round axis maximum at or above v.']] },
    ] },
  { slug: 'hooks', title: 'Hooks & helpers', group: 'Data & charts', imports: ['useHotkey', 'useNow', 'usePopover', 'downloadCsv', 'modKey'],
    summary: 'Small helpers every app needed its own copy of.',
    props: [
      { name: 'useHotkey(key, fn, opts?)', rows: [['key', 'string', '—', "E.g. 'k' or '/'. Ignored while typing in a field."], ['opts.mod', 'boolean', 'false', 'Needs ⌘ / Ctrl.'], ['opts.enabled', 'boolean', 'true', '']] },
      { name: 'useNow(ms?)', rows: [['ms', 'number', '10000', 'Re-renders on this interval and returns Date.now(); for “3 min ago” labels.']] },
      { name: 'usePopover()', rows: [['returns', '{ open, setOpen, anchor }', '', 'See Popover.']] },
      { name: 'downloadCsv(filename, rows)', rows: [['rows', '(string | number | boolean | null)[][]', '', 'First row is the header. Values are quoted when needed.']] },
      { name: 'modKey() / isMac()', rows: [['', '', '', "'⌘' on Apple platforms, 'Ctrl' elsewhere; for shortcut hints."]] },
    ] },

  { slug: 'table', title: 'Table', group: 'Lists & tables', imports: ['Table', 'TableHead', 'TableRow', 'TableLinkRow', 'TableCell'],
    summary: 'A data table built from CSS grid rows in a bordered frame that scrolls sideways on small screens. Set the columns once on the Table.',
    examples: [
      { id: 'data/TableBasic', title: 'Table', description: 'Any element with role="cell" works as a cell, e.g. a ChipList.' },
      { id: 'data/TableInCard', title: 'Inside a Card, with link rows', description: '`bare` drops the frame so the Card’s border is the only one. TableLinkRow makes the whole row a link; `align` right-aligns a header over a numeric column.' },
    ],
    props: [
      { name: 'Table', rows: [['label', 'string', '—', 'Required. Accessible name.'], ['columns', 'string', '—', 'Required. A grid-template-columns value for every row.'], ['minWidth', 'number', '—', 'Below this the frame scrolls.'], ['bare', 'boolean', 'false', 'No border, radius or background: for a table inside a Card.'], ['className', 'string', '—', ''], children] },
      { name: 'TableHead', rows: [['columns', 'ReactNode[]', '—', 'Required. One header per column; use an sr-only span for icon columns.'], ['align', "Record<number, 'start' | 'end' | 'center'>", '—', "By column index, e.g. { 3: 'end' }."], ['className', 'string', '—', ''], ['style', 'CSSProperties', '—', '']] },
      { name: 'TableLinkRow', rows: [['href', 'string', '—', 'Required. Goes through UIProvider’s link.'], ['dim', 'boolean', 'false', ''], ['title', 'string', '—', ''], ['className', 'string', '—', ''], children] },
      { name: 'TableRow', rows: [['dim', 'boolean', 'false', 'Greyed out (disabled users, expired invites).'], ['…rest', 'HTMLAttributes', '—', 'E.g. key, style.']] },
      { name: 'TableCell', rows: [['…rest', 'HTMLAttributes', '—', 'A <span role="cell">.']] },
    ] },
  { slug: 'key-value', title: 'KeyValue & Panel', group: 'Lists & tables', imports: ['KeyValue', 'Panel', 'PanelRow'],
    summary: 'Label/value rows. KeyValue lines up facts inside a Card; Panel is the tinted inset block for a few facts on sign-in style cards.',
    examples: [
      { id: 'data/KeyValueInline', title: 'Inline', description: 'Label left, value right. The default.' },
      { id: 'data/KeyValueGrid', title: 'Grid', description: 'A fixed label column and a mono value, for IDs and URIs. Stacks on phones. `plain` drops the mono style.' },
      { id: 'data/Panels', title: 'Panel', description: '`row` lays the panel out horizontally, e.g. for an account chip.' },
    ],
    props: [
      { name: 'KeyValue', rows: [['label', 'ReactNode', '—', 'Required.'], ['layout', "'inline' | 'grid'", "'inline'", ''], ['plain', 'boolean', 'false', 'Grid only: no mono value style.'], ['…rest', 'HTMLAttributes', '—', 'E.g. style.'], children] },
      { name: 'Panel', rows: [['row', 'boolean', 'false', 'Horizontal layout.'], ['…rest', 'HTMLAttributes', '—', '']] },
      { name: 'PanelRow', rows: [['label', 'ReactNode', '—', 'Required. Muted, on the left.'], children] },
    ] },
  { slug: 'setting-row', title: 'SettingRow', group: 'Lists & tables', imports: ['SettingRow'],
    summary: 'A setting with a title, a muted description and a control on the right. `danger` styles it for a danger-zone card.',
    examples: [{ id: 'data/SettingRows', title: 'Settings and danger zone' }],
    props: [{ name: 'SettingRow', rows: [['title', 'ReactNode', '—', 'Required.'], ['description', 'ReactNode', '—', ''], ['action', 'ReactNode', '—', 'A Switch or Button.'], ['danger', 'boolean', 'false', 'For Card danger.'], ['className', 'string', '—', '']] }] },
  { slug: 'pick-list', title: 'PickList', group: 'Lists & tables', imports: ['PickList', 'PickItem'],
    summary: 'A scrollable, bordered list of choices for dialogs like "Add member" or "Allow app". Disabled items show what is already picked.',
    examples: [{ id: 'data/PickLists', title: 'PickList' }],
    props: [
      { name: 'PickList', rows: [children] },
      { name: 'PickItem', rows: [['…rest', 'ButtonHTMLAttributes', '—', 'A <button type="button">.']] },
    ] },
  { slug: 'option-button', title: 'OptionButton', group: 'Lists & tables', imports: ['OptionButton'],
    summary: 'A full-width bordered button for picking between alternatives, such as other sign-in or verification methods.',
    examples: [{ id: 'data/OptionButtons', title: 'OptionButton' }],
    props: [{ name: 'OptionButton', rows: [['…rest', 'ButtonHTMLAttributes', '—', 'A <button type="button">. Put a .sub span inside for muted text.']] }] },

  // ---------- Headers ----------
  { slug: 'page-header', title: 'PageHeader', group: 'View headers', imports: ['PageHeader'],
    summary: 'The header of a view inside the sidebar shell: breadcrumbs, title, description and actions.',
    examples: [{ id: 'headers/PageHeaders', title: 'PageHeader' }],
    props: [{ name: 'PageHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['description', 'ReactNode', '—', ''], ['actions', 'ReactNode', '—', 'Right side; wraps under the title on narrow screens.'], ['crumbs', 'ReactNode', '—', 'Above the title.']] }] },
  { slug: 'page-title', title: 'PageTitle', group: 'View headers', imports: ['PageTitle'],
    summary: 'A large title for single-column pages under the top bar.',
    examples: [{ id: 'headers/PageTitles', title: 'PageTitle' }],
    props: [{ name: 'PageTitle', rows: [['title', 'ReactNode', '—', 'Required.'], ['subtitle', 'ReactNode', '—', '']] }] },
  { slug: 'card-header', title: 'CardHeader', group: 'View headers', imports: ['CardHeader'],
    summary: 'The title block of a centered card (sign-in, reset, consent). `above` sits over the title, e.g. a context pill.',
    examples: [{ id: 'headers/CardHeaders', title: 'CardHeader' }],
    props: [{ name: 'CardHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['subtitle', 'ReactNode', '—', ''], ['above', 'ReactNode', '—', '']] }] },
  { slug: 'section-header', title: 'SectionHeader', group: 'View headers', imports: ['SectionHeader'],
    summary: 'The header row of a card section: title with an optional count on the left, actions on the right.',
    examples: [{ id: 'headers/SectionHeaders', title: 'SectionHeader' }],
    props: [{ name: 'SectionHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['count', 'ReactNode', '—', 'Muted number after the title.'], ['actions', 'ReactNode', '—', ''], ['id', 'string', '—', 'For aria-labelledby on the section.'], ['as', "'h2' | 'h3'", "'h2'", ''], ['lg', 'boolean', 'false', 'Roomier, for account pages.']] }] },

  // ---------- Shells ----------
  { slug: 'centered-shell', title: 'CenteredShell', group: 'App shells', imports: ['CenteredShell', 'AuthCard', 'FullPageLoader', 'CardLoader'],
    summary: 'A centered single column for sign-in style flows: brand on top, cards in the middle, a footer line. AuthCard is the card that goes in it.',
    examples: [
      { id: 'shells/Centered', title: 'CenteredShell with AuthCard', frame: 560 },
      { id: 'shells/CenteredNotice', title: 'Notice above, centered card', description: '`top` renders between the brand and the column. `center` centers the card contents.', frame: 520 },
      { id: 'shells/Loaders', title: 'CardLoader', description: 'FullPageLoader is the same, without the card, for the whole page.', frame: 360 },
    ],
    props: [
      { name: 'CenteredShell', rows: [['brand', 'ReactNode', '—', 'Required.'], ['tools', 'ReactNode', '—', 'Right of the brand, e.g. <ThemeToggle compact />. Empty by default.'], ['top', 'ReactNode', '—', 'Between brand and content.'], ['footer', 'ReactNode', '—', 'Mono footer line.'], children] },
      { name: 'AuthCard', rows: [['wide', 'boolean', 'false', '408px instead of 392px.'], ['center', 'boolean', 'false', 'Centered content.'], ['className', 'string', '—', ''], children] },
      { name: 'FullPageLoader / CardLoader', rows: [['label', 'string', "'Loading…'", '']] },
    ] },
  { slug: 'top-bar-shell', title: 'TopBarShell', group: 'App shells', imports: ['TopBarShell', 'TopBar', 'UserMenu', 'MenuItem', 'MenuSeparator', 'MenuThemeSwitch'],
    summary: 'A sticky top bar over a centered 760px column. For account-style pages with one main task.',
    examples: [{ id: 'shells/TopBarExample', title: 'TopBarShell', frame: 620 }],
    props: [
      { name: 'TopBarShell', rows: [['topBar', 'ReactNode', '—', 'Required. Usually <TopBar>.'], ['column', 'boolean', 'true', 'false leaves layout to the children.'], children] },
      { name: 'TopBar', rows: [['brand', 'ReactNode', '—', 'Required.'], ['children', 'ReactNode', '—', 'Right side.']] },
    ] },
  { slug: 'sidebar-shell', title: 'SidebarShell', group: 'App shells', imports: ['SidebarShell', 'NavItem', 'NavLabel', 'SidebarUserMenu'],
    summary: 'A left sidebar and a content column, for admin areas and tools. Under 900px the sidebar becomes a drawer behind a mobile bar: open the example in its own tab and narrow the window to see it.',
    examples: [{ id: 'shells/Sidebar', title: 'SidebarShell', frame: 640 }],
    props: [
      { name: 'SidebarShell', rows: [
        ['brand', 'ReactNode', '—', 'Required. Shown in the sidebar and the mobile bar.'],
        ['nav', 'ReactNode', '—', 'Required. NavItem and NavLabel elements.'],
        ['footer', 'ReactNode', '—', 'Bottom of the sidebar, usually SidebarUserMenu (see Menu).'],
        ['onSearch', '() => void', '—', 'Shows a search button. Open a CommandPalette from it.'],
        ['searchLabel', 'string', "'Search'", ''],
        ['searchHint', 'ReactNode', '⌘K / Ctrl K', ''],
        ['closeKey', 'unknown', '—', 'The drawer closes when this changes: pass the pathname.'],
        ['label', 'string', "'Main'", 'Accessible name of the <nav>.'],
        children,
      ] },
      { name: 'NavItem', rows: [['href', 'string', '—', 'A link when set, otherwise a button.'], ['icon', 'ReactNode', '—', ''], ['count', 'ReactNode', '—', 'Right-aligned mono count.'], ['active', 'boolean', 'false', 'aria-current="page".'], ['onClick', '() => void', '—', ''], children] },
      { name: 'SidebarUser', rows: [['initials', 'string', '—', 'Required.'], ['name', 'ReactNode', '—', 'Required.'], ['meta', 'ReactNode', '—', 'Mono line under the name.'], ['actions', 'ReactNode', '—', 'Static footer block; prefer SidebarUserMenu.']] },
    ] },
  { slug: 'provider', title: 'UIProvider', group: 'App shells', imports: ['UIProvider', 'UILink', 'useUI'],
    summary: 'The root provider. It hands the kit your router’s link component and your error formatter, and hosts toasts.',
    examples: [{ id: 'shells/Provider', title: 'Custom errorMessage', description: 'ErrorAlert and LoadError below go through the nearest provider’s errorMessage.' }],
    props: [
      { name: 'UIProvider', rows: [
        ['link', 'ComponentType<AnchorHTMLAttributes & { href: string }>', 'plain <a>', 'Renders every link the kit draws.'],
        ['errorMessage', '(error: unknown) => string', 'defaultErrorMessage', 'Turns a thrown value into a message.'],
        children,
      ] },
    ] },
];

export const GROUP_ORDER = ['Overview', 'Foundations', 'Buttons', 'Forms', 'Feedback', 'Overlays', 'Display', 'Data & charts', 'Lists & tables', 'View headers', 'App shells'];
