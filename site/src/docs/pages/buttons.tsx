import type { DocPage } from './types';

/** The "Buttons" pages, in sidebar order. */
export const buttons: DocPage[] = [
  { slug: 'button', title: 'Button', group: 'Buttons', imports: ['Button'],
    summary: 'The primary action element, in six variants and five sizes. `busy` shows a spinner and blocks clicks while an action runs; `kbd` shows the key that runs it.',
    examples: [
      { id: 'button/Variants', title: 'Variants', description: 'Primary for a view’s main action, secondary for the rest, danger for destructive confirmations, ghost for quiet inline actions.' },
      { id: 'button/Sizes', title: 'Sizes', description: '`xl` (56px) and `lg` (44px) for the big decisions of a review screen, default (40px) for forms and cards, `sm` (34px) for headers and toolbars, `xs` (30px) inside section headers and rows.' },
      { id: 'button/BigActions', title: 'Big actions with a key', description: 'Press A, R or T. `kbd` shows the key and useHotkey binds it. `success` is the green tone for approving.' },
      { id: 'button/States', title: 'Busy and disabled', description: 'Click it: it stays busy for a moment, as during a request.' },
      { id: 'button/WithIcons', title: 'With icons', description: 'Put an icon before the label. Icons size at 14px in small buttons.' },
      { id: 'button/Block', title: 'Full width', description: 'For the single action at the bottom of a card.' },
      { id: 'button/Inline', title: 'Inside a sentence', description: '`inline`: no height or padding, the size of the text around it, underlined.' },
      { id: 'button/DangerSecondary', title: 'Secondary danger', description: '`destructive` on a secondary button: destructive but not the main action of the screen.' },
    ],
    props: [{ name: 'Button', rows: [
      ['variant', "'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'link'", "'primary'", 'Visual style. `success` is green, for Accept / Approve. `link` is ghost in the accent colour, for "Forgot password?" style actions.'],
      ['size', "'xl' | 'lg' | 'sm' | 'xs'", '—', '56px, 44px, 34px, 30px. Omit for the default 40px.'],
      ['kbd', 'string', '—', 'The key that runs it, shown as a hint at the end ("A", "⌘↵"). Bind the key with useHotkey. A single character is announced through aria-keyshortcuts; pass aria-keyshortcuts for combinations.'],
      ['block', 'boolean', 'false', 'Full width.'],
      ['destructive', 'boolean', 'false', 'Red text on a secondary or ghost button, for a destructive action that is not the main one.'],
      ['inline', 'boolean', 'false', 'Part of a sentence. The variant is then `link` unless you set one.'],
      ['busy', 'boolean', 'false', 'Shows a spinner, sets aria-busy and disables the button.'],
      ['type', "'button' | 'submit' | 'reset'", "'button'", 'Defaults to button, so it never submits a form by accident.'],
      ['…rest', 'ButtonHTMLAttributes', '—', 'Passed to the <button>.'],
    ] }, { name: 'Tokens', rows: [['--control-height-lg, --control-height-xl, --control-pad-lg, --control-pad-xl, --btn-xl-radius, --btn-success-bg, --btn-success-fg', 'CSS', '44px, 56px, 20px, 26px, --r-lg, --ok-strong, #fff', 'The big sizes and the success tone. The key hint is data-part="kbd".']] }] },
  { slug: 'button-link', title: 'ButtonLink', group: 'Buttons', imports: ['ButtonLink', 'buttonClass'],
    summary: 'A link that looks like a button. It renders through the link component given to UIProvider, so it navigates with your router.',
    examples: [
      { id: 'button/ButtonLinks', title: 'ButtonLink', description: 'Same variants and sizes as Button.' },
      { id: 'button/ButtonClass', title: 'buttonClass()', description: 'The class list on its own, for any element that should look like a button.' },
    ],
    props: [
      { name: 'ButtonLink', rows: [
        ['href', 'string', '—', 'Required. Passed to the link component.'],
        ['variant', "'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'link'", "'primary'", 'Visual style.'],
        ['size', "'xs' | 'sm' | 'lg' | 'xl'", '—', '30, 34, 44 and 56px high (default 40px).'],
        ['inline', 'boolean', 'false', 'Part of a sentence, as on Button: the variant is then `link` unless you set one.'],
        ['block', 'boolean', 'false', 'Full width.'],
        ['destructive', 'boolean', 'false', 'Red text, as on Button.'],
        ['reload', 'boolean', 'false', 'A plain <a> with a full page load, for server routes outside the app.'],
      ] },
      { name: 'buttonClass(options)', rows: [
        ['variant', 'ButtonVariant', "'primary'", ''], ['size', 'ButtonSize', '—', ''], ['block, destructive, inline', 'boolean', 'false', 'As on Button.'], ['className', 'string', '—', 'Extra classes appended.'],
      ] },
    ] },
  { slug: 'icon-button', title: 'IconButton', group: 'Buttons', imports: ['IconButton'],
    summary: 'A square, borderless button for a single icon. `label` is required: it becomes the accessible name and the tooltip.',
    examples: [{ id: 'button/IconButtons', title: 'Icon buttons' }],
    props: [{ name: 'IconButton', rows: [
      ['label', 'string', '—', 'Required. aria-label, and the title unless `title` is given.'],
      ['href', 'string', '—', 'Renders a link instead, through UIProvider’s link (the "open" chevron at the end of a row).'],
      ['pressed', 'boolean', '—', 'Makes it a toggle that stays tinted while on. Tokens: --icon-btn-pressed-bg, --icon-btn-pressed-fg.'],
      ['children', 'ReactNode', '—', 'Required. The icon.'],
      ['…rest', 'ButtonHTMLAttributes', '—', 'Passed to the <button>, or to the <a> with `href`. A disabled link is drawn as a button.'],
    ] }] },
  { slug: 'copy-button', title: 'CopyButton', group: 'Buttons', imports: ['CopyButton'],
    summary: 'Copies a value and confirms with a check. If the clipboard is blocked it shows an error toast.',
    examples: [
      { id: 'button/Copy', title: 'With a label' },
      { id: 'button/CopyIcon', title: 'Icon only', description: 'Next to a value, e.g. a client ID.' },
    ],
    props: [{ name: 'CopyButton', rows: [
      ['value', 'string | (() => string)', '—', 'Required. The text to copy, or a function that makes it on the click.'],
      ['label', 'string', "'Copy'", 'Button text (or tooltip when icon only).'],
      ['variant', "'primary' | 'secondary'", "'secondary'", ''],
      ['size', "'xs' | 'sm' | 'lg' | 'xl'", '—', 'As on Button.'],
      ['iconOnly', 'boolean', 'false', 'Renders an IconButton.'],
      ['ariaLabel', 'string', '—', 'Accessible name when the label alone is ambiguous.'],
    ] }] },
];
