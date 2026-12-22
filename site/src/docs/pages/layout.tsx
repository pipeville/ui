import { children } from './shared';
import type { DocPage } from './types';

/** The "Layout" pages, in sidebar order. */
export const layout: DocPage[] = [
  { slug: 'stack-row', title: 'Stack & Row', group: 'Layout', imports: ['Stack', 'Row', 'Spacer'],
    summary: 'Flex layout without inline styles. Stack puts children under one another (12px apart), Row side by side and vertically centered (8px apart). Spacer pushes what follows to the end of a Row.',
    examples: [{ id: 'layout/StackRow', title: 'Stack, Row and Spacer' }],
    props: [{ name: 'Stack / Row', rows: [
      ['gap', '0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32', 'Stack 12, Row 8', 'Pixels.'],
      ['align', "'start' | 'center' | 'end' | 'baseline' | 'stretch'", 'Row: center', 'align-items.'],
      ['justify', "'start' | 'center' | 'end' | 'between'", '—', 'justify-content.'],
      ['wrap', 'boolean', 'false', ''], ['grow', 'boolean', 'false', 'Takes the free space in a parent Row.'],
      ['shrink', 'boolean', 'false', 'May shrink below its content in a parent Row (min-width: 0), so text inside can truncate.'],
      ['as', "'div' | 'span' | 'section' | 'ul' | 'ol' | 'li' | 'header' | 'footer' | 'nav' | 'form'", "'div'", 'A form Stack is the usual dialog form.'], ['ref', 'Ref<HTMLElement>', '—', ''], ['…rest', 'HTMLAttributes', '—', 'Including onSubmit and noValidate for a form.'],
    ] }] },
  { slug: 'grid', title: 'Grid & Columns', group: 'Layout', imports: ['Grid', 'Columns', 'Column'],
    summary: 'Grid lays out equal columns (form fields, a pair of buttons) and folds into one column on phones. Columns is the main + side layout of detail pages.',
    examples: [
      { id: 'layout/Grids', title: 'Grid', description: '`keep` stops a grid from folding on phones, e.g. two buttons.' },
      { id: 'layout/ColumnsExample', title: 'Columns', description: 'Side by side when there is room; the side column drops under the main one when narrow.' },
    ],
    props: [
      { name: 'Grid', rows: [['columns', 'number | string', '2', 'A count of equal columns, or a grid-template-columns value.'], ['gap', 'Gap', '12', ''], ['keep', 'boolean', 'false', 'Don’t fold under 640px.'], ['align', 'FlexAlign', '—', 'align-items.'], ['…rest', 'HTMLAttributes', '—', '']] },
      { name: 'Columns / Column', rows: [['side', 'boolean', 'false', 'Column only: the narrow side column.'], ['…rest', 'HTMLAttributes', '—', '']] },
    ] },
  { slug: 'bento', title: 'Bento', group: 'Layout', imports: ['Bento', 'BentoCell'],
    summary: 'Cards of different widths and heights in one grid, for overview pages and dashboards. Each card goes in a BentoCell and fills it, so a row lines up at the bottom. The column count drops by the grid’s own width (two under 720px, one under 480px), not the window’s.',
    examples: [{ id: 'layout/BentoExample', title: 'Wide, tall and plain tiles' }],
    props: [
      { name: 'Bento', rows: [['columns', '2 | 3 | 4', '3', 'When there is room.'], ['className', 'string', '—', ''], children] },
      { name: 'BentoCell', rows: [['span', '1 | 2 | 3 | 4', '1', 'Columns wide.'], ['rows', '1 | 2 | 3', '1', 'Rows tall.'], ['className', 'string', '—', ''], children] },
    ] },
  { slug: 'toolbar', title: 'Toolbar', group: 'Layout', imports: ['Toolbar', 'ToolbarSeparator'],
    summary: 'The row of controls above a list: filters on the left, a SearchInput at the right end (on its own line on phones). Put a Spacer before anything else that belongs at the end. ToolbarSeparator is a thin upright line between groups of buttons.',
    examples: [{ id: 'layout/ToolbarExample', title: 'Filter tabs and search' }, { id: 'layout/ToolbarSeparatorExample', title: 'Groups of buttons', description: 'ToolbarSeparator works in a Toolbar, a Row or a PageHeader’s actions.' }],
    props: [
      { name: 'Toolbar', rows: [['gap', 'Gap', '12', 'Tighter for a toolbar with many controls.'], ['className', 'string', '—', ''], children] },
      { name: 'ToolbarSeparator', rows: [['className', 'string', '—', 'role="separator", aria-orientation="vertical". Tokens: --vsep-height (20px), --vsep-color (--border), --vsep-margin.']] },
    ] },
];
