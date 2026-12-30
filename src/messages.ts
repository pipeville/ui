// Every word the kit says by itself, in English. An app replaces any of them with UIProvider `messages`; `pl` in
// @pipeville/ui/locales is a complete Polish set. test/messages.test.tsx fails when a component has text of its own.
//
// Messages with values are functions, so a language can choose its own plural form and word order. `format` writes a
// number in the provider's locale.

type Format = (n: number) => string;

export const en = {
  // ---- general ----
  loading: 'Loading…',
  /** Accessible name of a spinner or skeleton. */
  loadingLabel: 'Loading',
  genericError: 'Something went wrong. Try again.',
  loadFailed: "Couldn't load this",
  tryAgain: 'Try again',
  close: 'Close',
  /** The close button of a panel that Escape closes. */
  closeEsc: 'Close (Esc)',
  cancel: 'Cancel',
  clear: 'Clear',
  remove: 'Remove',
  removeItem: (name: string) => `Remove ${name}`,
  add: 'Add',
  value: 'Value',
  /** The bar between the two parts of a SplitPane. */
  resizePane: 'Resize',
  search: 'Search',
  searchPlaceholder: 'Search…',
  searchIn: (name: string) => `Search ${name.toLowerCase()}`,
  /** ShortcutSheet's title. */
  keyboardShortcuts: 'Keyboard shortcuts',
  showShortcuts: 'Show the shortcuts',
  noMatches: 'No matches',
  noMatchesFor: (query: string) => `No matches for ${query}`,
  selectedCount: (count: number, format: Format) => `${format(count)} selected`,
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy failed. Select the text and copy it manually.',
  confirmPassword: 'Confirm with your password',
  authenticationCode: 'Authentication code',
  digit: (n: number) => `Digit ${n}`,
  notifications: 'Notifications',

  /** The first minute after something happened. */
  justNow: 'just now',
  copyItem: (name: string) => `Copy ${name}`,

  // ---- shells and navigation ----
  skipToContent: 'Skip to content',
  mainNavigation: 'Main',
  openNavigation: 'Open navigation',
  closeNavigation: 'Close navigation',
  breadcrumb: 'Breadcrumb',
  sections: 'Sections',
  more: 'More',
  accountMenu: 'Account menu',
  /** Accessible name of a brand that links to the start page. */
  homeLink: (name: string) => `${name} home`,
  apps: 'Apps',
  appsMenu: 'Pipeville apps',
  opensInNewTab: (description: string) => `${description} (opens in a new tab)`,
  yourAccount: 'Your account',
  signedIn: 'Signed in',
  signOut: 'Sign out',
  signOutFailed: "Couldn't sign out. Try again.",
  fullScreen: 'Full screen (F)',
  besidePage: 'Beside the page (F)',

  // ---- sign-in screens ----
  signIn: 'Sign in',
  signInTo: (app: string) => `Sign in to ${app}`,
  signInWith: (service: string) => `Sign in with ${service}`,
  signInText: (description: string, service: string) => `${description}. Sign in with your ${service} account.`,
  signsInThrough: (service: string) => `Signs in through ${service}`,
  signInAnother: 'Sign in with another account',
  signInProblem: 'Sign-in problem',
  signInExpired: 'That sign-in took too long',
  signInExpiredText: 'The sign-in started more than ten minutes ago, or in another tab or browser. Start again.',
  signInUnreachable: (service: string) => `Couldn't reach ${service}`,
  signInUnreachableText: 'The sign-in service did not answer. Try again in a moment.',
  signInUnavailable: 'Sign-in is not set up',
  signInUnavailableText: (service: string) => `This server has no ${service} client configured (OIDC_* variables), so nobody can sign in yet.`,
  signInFailed: "Couldn't sign you in",
  signInFailedText: (service: string) => `${service} answered, but the sign-in could not be completed. Try again.`,
  signInErrorText: (service: string) => `${service} sent the sign-in back with an error.`,
  noAccess: (app: string) => `You don't have access to ${app}`,
  noAccessText: (service: string) => `You're signed in to ${service}, but none of your groups may use this app. Ask a ${service} admin to add you to one that can, then sign in again.`,
  signedOutTitle: 'Signed out',
  signedOut: "You're signed out",
  signedOutText: (app: string, service: string) => `You've left ${app} and ${service} in this browser.`,
  notFoundTitle: 'Not found',
  notFound: 'Nothing here',
  notFoundText: 'This page does not exist, or it has moved.',
  goToStart: 'Go to the start page',

  // ---- colour scheme ----
  theme: 'Theme',
  system: 'System',
  light: 'Light',
  dark: 'Dark',
  systemTheme: 'System theme',
  lightTheme: 'Light theme',
  darkTheme: 'Dark theme',
  clickToChange: (current: string) => `${current} (click to change)`,

  // ---- dates and periods ----
  calendar: 'Calendar',
  chooseDate: 'Choose a date',
  chooseDates: 'Choose dates',
  pickDate: 'Pick a date',
  pickDates: 'Pick dates',
  pickStartDate: 'Pick the start date',
  pickEndDate: 'Pick the end date',
  shortcuts: 'Shortcuts',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  openCalendar: 'Open calendar',
  /** The placeholder of a date input, in the locale's order: DD/MM/YYYY. */
  dayPattern: 'DD',
  monthPattern: 'MM',
  yearPattern: 'YYYY',
  /** The placeholder of a time on the 24-hour clock. */
  timePattern: 'HH:MM',
  invalidDate: 'Enter a date',
  invalidTime: 'Enter a time, like 17:30',
  invalidDateTime: 'Enter a date and a time',
  /** Also for a time, and a date with a time. */
  dateTooEarly: (min: string) => `Enter ${min} or later`,
  dateTooLate: (max: string) => `Enter ${max} or earlier`,
  today: 'Today',
  yesterday: 'Yesterday',
  tomorrow: 'Tomorrow',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  last90Days: 'Last 90 days',
  thisMonth: 'This month',
  lastMonth: 'Last month',
  thisYear: 'This year',
  nextMonday: 'Next Monday',
  in2Weeks: 'In 2 weeks',
  inAMonth: 'In a month',
  endOfMonth: 'End of month',
  pickPeriod: 'Pick a period',
  previousPeriod: 'Previous period',
  nextPeriod: 'Next period',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousYears: 'Earlier years',
  nextYears: 'Later years',
  quarter: (quarter: number) => `Q${quarter}`,
  quarterOfYear: (quarter: number, year: number) => `Q${quarter} ${year}`,

  // ---- numbers ----
  invalidNumber: 'Enter a number',
  tooManyDecimals: (decimals: number) => (decimals === 0 ? 'Enter a whole number' : `Use at most ${decimals} decimal ${decimals === 1 ? 'place' : 'places'}`),
  negativeNumber: 'Enter a number that is not negative',
  numberTooSmall: (min: string) => `Enter ${min} or more`,
  numberTooBig: (max: string) => `Enter ${max} or less`,

  // ---- combobox ----
  showOptions: 'Show options',
  recent: 'Recent',
  showMore: 'Show more',
  showMoreOf: (shown: number, total: number, format: Format) => `Show more (${format(shown)} of ${format(total)})`,

  // ---- files ----
  chooseFile: 'Choose a file',
  chooseFiles: 'Choose files',
  dropFile: 'or drop or paste it here',
  dropFiles: 'or drop or paste them here',
  uploading: 'Uploading…',

  // ---- lists and tables ----
  pages: 'Pages',
  page: (page: string) => `Page ${page}`,
  previousPage: 'Previous page',
  nextPage: 'Next page',
  paginationRange: (from: number, to: number, total: number, format: Format) => `${format(from)}–${format(to)} of ${format(total)}`,
  loadMore: 'Load more',
  shownOf: (shown: number, total: number, format: Format) => `${format(shown)} of ${format(total)}`,
  previous: 'Previous',
  next: 'Next',
  /** The button that opens the details under a table row. */
  detailsOf: (name: string) => `Details: ${name}`,
  expand: 'Expand',
  collapse: 'Collapse',
  selection: 'Selection',
  selectAll: 'Select all',
  selectItem: (name: string) => `Select ${name}`,
  tileSize: 'Tile size',
  small: 'Small',
  medium: 'Medium',
  large: 'Large',

  // ---- filters ----
  filters: 'Filters',
  moreFilters: 'More filters',
  date: 'Date',
  allTime: 'All time',
  addFilter: 'Add filter',
  backToFields: 'Back to fields',
  typeAndEnter: 'Type and press Enter',
  appliedFilters: 'Applied filters',
  removeFilter: (filter: string) => `Remove filter ${filter}`,
  clearAll: 'Clear all',
  clearFilters: 'Clear filters',
  nothingMatchesFilters: 'Nothing matches these filters',
  widenFilters: 'Remove a filter or widen the range to see more.',
  views: 'Views',
  viewName: 'View name',
  saveView: 'Save view',
  noViews: 'No saved views yet.',
  saveFilters: 'Save current filters…',
  deleteView: (name: string) => `Delete “${name}”`,

  // ---- data ----
  /** A change from nothing, where a percentage makes no sense. */
  deltaNew: 'new',
  deltaUp: 'up',
  deltaDown: 'down',
  noData: 'No data.',
  showFields: 'Show as fields',
  showJson: 'Show JSON',
  none: 'none',
  empty: 'empty',
  yes: 'yes',
  no: 'no',
  noReading: (name: string) => `${name}: no reading`,
  fewer: 'Fewer',
  /** The other end of a heatmap's key. */
  moreOf: 'More',
  noReadings: 'Nothing recorded',
  noDataInRange: 'No data in this range.',
  showAsTable: 'Show as table',
  lowHigh: 'Low – high',
  shareOfAll: (percent: string) => `${percent} of all`,

  // ---- steps ----
  stepDone: 'Done',
  stepCurrent: 'Current step',
  stepTodo: 'To do',
  stepLocked: 'Locked',
  stepError: 'Needs attention',
  moreInformation: 'More information',
  moreInformationAbout: (name: string) => `More information: ${name}`,

  // ---- editor controls ----
  reset: (name: string) => `Reset ${name}`,
  resetTo: (value: string) => `Reset to ${value}`,
  anotherColour: 'Another colour',

  // ---- drag and drop (read out by screen readers) ----
  dragHandle: 'Drag handle',
  movableCard: 'Movable card',
  movableTile: 'Movable tile',
  moveItem: (name: string) => `Move ${name}`,
  dragRowHelp: 'To move this row, press Space or Enter. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.',
  dragCardHelp: 'To move this card, press Space or Enter. Use the arrow keys to move it to another column, Space or Enter to drop it, Escape to cancel.',
  dragTileHelp: 'To move this tile, press Space or Enter. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.',
  theRow: 'the row',
  theCard: 'The card',
  theTile: 'The tile',
  aTile: 'a tile',
  theTarget: 'the target',
  tileCount: (count: number) => `${count} tiles`,
  position: (index: number, total: number) => `position ${index} of ${total}`,
  pickedUp: (name: string) => `Picked up ${name}.`,
  pickedUpAt: (name: string, position: string) => `Picked up ${name}, ${position}.`,
  movesTo: (name: string, position: string) => `${name} moves to ${position}.`,
  outsideList: (name: string) => `${name} is outside the list.`,
  isOver: (name: string, target: string) => `${name} is over ${target}.`,
  notOverColumn: (name: string) => `${name} is not over a column.`,
  notOverPlace: (name: string) => `${name} is not over a place it can go.`,
  droppedAt: (name: string, position: string) => `Dropped ${name} at ${position}.`,
  droppedOn: (name: string, target: string) => `Dropped ${name} on ${target}.`,
  movedTo: (name: string, target: string) => `Moved ${name} to ${target}.`,
  droppedBack: (name: string) => `${name} was dropped back.`,
  dragCancelled: (name: string) => `Cancelled. ${name} stays where it was.`,
  dragCancelledAt: (name: string, position: string) => `Cancelled. ${name} stays at ${position}.`,
};

/** Every message of the kit. A dictionary for UIProvider `messages` is a Partial of it. */
export type UIMessages = typeof en;

/** The dictionary in force: the app's messages over the English ones. */
export function mergeMessages(own: Partial<UIMessages> | undefined): UIMessages {
  if (!own) return en;
  return { ...en, ...Object.fromEntries(Object.entries(own).filter(([, v]) => v !== undefined)) } as UIMessages;
}

/** The kit's date shortcuts by their English label: `rangePresets` and `datePresets` are plain data, so they are translated where they are shown. */
const PRESETS = [
  'today', 'yesterday', 'tomorrow', 'last7Days', 'last30Days', 'last90Days', 'thisMonth', 'lastMonth', 'thisYear', 'nextMonday', 'in2Weeks', 'inAMonth', 'endOfMonth',
] as const satisfies readonly (keyof UIMessages)[];
const PRESET_KEYS = new Map<string, (typeof PRESETS)[number]>(PRESETS.map((k) => [en[k], k]));

/** A shortcut's label in the app's language; labels the kit doesn't know stay as they are. */
export function presetLabel(label: string, messages: UIMessages): string {
  const key = PRESET_KEYS.get(label);
  return key ? messages[key] : label;
}
