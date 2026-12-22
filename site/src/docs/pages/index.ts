import { buttons } from './buttons';
import { data } from './data';
import { display } from './display';
import { feedback } from './feedback';
import { forms } from './forms';
import { foundations } from './foundations';
import { headers } from './headers';
import { layout } from './layout';
import { lists } from './lists';
import { overlays } from './overlays';
import { overview } from './overview';
import { shells } from './shells';
import type { DocPage } from './types';

export type { DocPage, ExampleRef, PropRow, PropTable } from './types';

/** The sidebar's groups, in order. Each has its own file here; a page's `group` is one of these. */
export const GROUP_ORDER = ['Overview', 'Foundations', 'Layout', 'Buttons', 'Forms', 'Feedback', 'Overlays', 'Display', 'Data & charts', 'Lists & tables', 'View headers', 'App shells'];

export const PAGES: DocPage[] = [...overview, ...foundations, ...layout, ...buttons, ...forms, ...feedback, ...overlays, ...display, ...data, ...lists, ...headers, ...shells];
