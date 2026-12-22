import type { DocPage } from './types';

/** The "View headers" pages, in sidebar order. */
export const headers: DocPage[] = [
  { slug: 'page-header', title: 'PageHeader & Breadcrumbs', group: 'View headers', imports: ['PageHeader', 'Breadcrumbs'],
    summary: 'The header of a view inside the sidebar shell: breadcrumbs, title, description and actions. Breadcrumbs alone keeps the trail on loading and error states.',
    examples: [{ id: 'headers/PageHeaders', title: 'PageHeader' }, { id: 'headers/BreadcrumbsExample', title: 'Breadcrumbs on a loading state' }],
    props: [{ name: 'PageHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['description', 'ReactNode', '—', ''], ['actions', 'ReactNode', '—', 'Right side; wraps under the title on narrow screens.'], ['crumbs', '{ label, href? }[] | ReactNode', '—', 'Above the title. A list gets links and slashes; or pass your own nodes.']] }, { name: 'Breadcrumbs', rows: [['items', '{ label, href? }[]', '—', 'Required. Links up the hierarchy, then the current page.']] }] },
  { slug: 'page-bar', title: 'PageBar', group: 'View headers', imports: ['PageBar'],
    summary: 'A slim header that stays at the top of a workspace page while it scrolls: breadcrumbs, the title, a meta line and actions on the right, over a blurred backdrop. First in RailShell’s or SidebarShell’s main area it reaches the page’s edges and leaves 16px above the content. Crumbs and meta hide on phones. When the actions don’t fit beside the title (a SidePanel open beside the page), they move to a second line.',
    examples: [
      { id: 'headers/PageBarExample', title: 'PageBar', description: 'Scroll inside the frame.', frame: 320 },
      { id: 'headers/PageBarLeadExample', title: 'Tabs instead of a title', description: '`lead` puts tabs (or any control) where the title goes; `label` gives the page its h1 for screen readers. Open it in its own tab and narrow the window to see the actions wrap.' },
    ],
    props: [
      { name: 'PageBar', rows: [['title', 'ReactNode', '—', 'The page’s h1.'], ['label', 'string', '—', 'Without a title: the page’s name as a visually hidden h1.'], ['lead', 'ReactNode', '—', 'After the title, or in its place: tabs, a SegmentedControl, a picker.'], ['crumbs', '{ label, href? }[]', '—', 'Before the title, each followed by a slash.'], ['meta', 'ReactNode', '—', 'After the title: a count, “Saved”.'], ['actions', 'ReactNode', '—', 'Right side.']] },
      { name: 'Tokens', rows: [['--page-bar-height, --page-bar-space, --page-bar-top, --page-bar-z, --page-bar-bg, --page-bar-border, --page-bar-blur, --page-bar-title-size, --page-bar-bleed-x, --page-bar-bleed-top', 'CSS', '52px, 16px, 0, 20, translucent app ground, --divider, blur(14px)', 'The shells set the bleed to their main padding; set it yourself if you change that padding or use another container. --page-bar-gap is the container’s gap, taken off the space below (SidePanelLayout sets 0).']] },
    ] },
  { slug: 'page-title', title: 'PageTitle', group: 'View headers', imports: ['PageTitle'],
    summary: 'A large title for single-column pages under the top bar.',
    examples: [{ id: 'headers/PageTitles', title: 'PageTitle' }],
    props: [{ name: 'PageTitle', rows: [['title', 'ReactNode', '—', 'Required.'], ['subtitle', 'ReactNode', '—', '']] }] },
  { slug: 'card-header', title: 'CardHeader', group: 'View headers', imports: ['CardHeader'],
    summary: 'The title block of a centered card (sign-in, reset, consent). `above` sits over the title, e.g. a context pill.',
    examples: [{ id: 'headers/CardHeaders', title: 'CardHeader' }],
    props: [{ name: 'CardHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['subtitle', 'ReactNode', '—', ''], ['above', 'ReactNode', '—', '']] }] },
  { slug: 'tab-nav', title: 'TabNav', group: 'View headers', imports: ['TabNav'],
    summary: 'Page tabs that are links: each tab is its own address, underlined when open, as under a site’s or a host’s header. Set `current` from the path yourself. To filter one list in place, use SegmentedControl instead.',
    examples: [{ id: 'headers/TabNavExample', title: 'Tabs under a page header, with counts' }],
    props: [
      { name: 'TabNav', rows: [['label', 'string', '—', 'Required. Accessible name of the <nav>.'], ['items', 'TabNavItem[]', '—', 'Required.'], ['flush', 'boolean', 'false', 'No rule or gap under the row, for a header that draws its own.'], ['className', 'string', '—', '']] },
      { name: 'TabNavItem', rows: [['href', 'string', '—', 'Required. Opened through the UIProvider link.'], ['label', 'ReactNode', '—', 'Required.'], ['current', 'boolean', 'false', 'The open tab.'], ['count', 'ReactNode', '—', 'After the label, e.g. Services 12.'], ['render', '(props: TabNavLinkProps) => ReactNode', '—', 'Draws the link yourself, e.g. a router link that keeps the current search: `render: (p) => <Link to="/runs" search={(s) => s} {...p} />`.']] },
    ] },
  { slug: 'section-header', title: 'SectionHeader', group: 'View headers', imports: ['SectionHeader'],
    summary: 'The header row of a card section: title with an optional count on the left, actions on the right.',
    examples: [{ id: 'headers/SectionHeaders', title: 'SectionHeader' }, { id: 'headers/SectionHeaderBare', title: 'Outside a card', description: '`bare` drops the card padding and the divider, for a header above a card. Themes set --section-head-pad and --section-head-divider (and the -bare- pair).' }],
    props: [{ name: 'SectionHeader', rows: [['title', 'ReactNode', '—', 'Required.'], ['count', 'ReactNode', '—', 'Muted number after the title.'], ['info', 'ReactNode', '—', 'An explanation behind an (i) button after the title.'], ['actions', 'ReactNode', '—', ''], ['id', 'string', '—', 'For aria-labelledby on the section.'], ['as', "'h2' | 'h3' | 'h4'", "'h2'", ''], ['lg', 'boolean', 'false', 'Roomier, for account pages.'], ['bare', 'boolean', 'false', 'No padding or divider: a header outside a card.']] }] },
];
