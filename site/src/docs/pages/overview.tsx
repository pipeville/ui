import { GettingStarted } from '../GettingStarted';
import { ChangelogPage } from '../Changelog';
import type { DocPage } from './types';

/** The "Overview" pages, in sidebar order. */
export const overview: DocPage[] = [
  { slug: 'getting-started', title: 'Getting started', group: 'Overview', render: GettingStarted,
    summary: 'Install the package, import the styles once, and wrap the app in UIProvider.' },
  { slug: 'changelog', title: 'Changelog', group: 'Overview', render: ChangelogPage,
    summary: 'What changed in each release, from CHANGELOG.md (also in the npm package). Every entry says whether the look changes and whether apps need to do anything.' },
];
