// Pipeville UI: the design system for Pipeville apps, with two built-in themes (Porcelain, the default, and Dusk).
// Styles: import '@pipeville/ui/fonts.css' and '@pipeville/ui/styles.css' once at the app root.

export { UIProvider } from './provider.js';
export { UILink, useUI, useMessages, useLocale, defaultErrorMessage, cx, type LinkComponent, type UIConfig, type AppBrandInfo, type IdentityInfo } from './ui-context.js';
export {
  getColorScheme, applyColorScheme, useColorScheme, type SchemePreference,
} from './color-scheme.js';
export {
  defineTheme, ThemeScope, ThemeStyle, readToken, isDarkAt, themeId, appThemeCss, useThemeScope, TOKENS,
  type PipevilleTheme, type ThemeDefinition, type ThemeTokens, type ThemeScopeProps, type ComponentTokens, type TokenValue, type ColorScheme,
  type TokenInfo, type TokenName, type BaseTokenName, type ComponentTokenName, type ComponentTokenGroups,
} from './theming.js';
export { porcelain, dusk, themes, type ThemeName } from './themes.js';
export * from './icons.js';
export { useHotkey, useNow, usePopover, useAction, useSearch, isMac, modKey, downloadCsv, downloadFile, csvCell, toCsv, type Action, type ActionFeedback } from './hooks.js';

export type { UIMessages } from './messages.js';

// Buttons
export { Button, ButtonLink, IconButton, CopyButton, buttonClass, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button.js';

// Layout and text
export { Stack, Row, Spacer, Grid, Columns, Column, Toolbar, ToolbarSeparator, Bento, BentoCell, type Gap, type FlexAlign, type FlexJustify } from './components/layout.js';
export { Text, TextLink, ExternalLink, Glyph, Meta, Heading, Prose, type TextProps, type TextSize, type TextTone, type TextWeight, type HeadingSize } from './components/text.js';

// UI kit
export { Spinner } from './components/Spinner.js';
export { Loading, Alert, ErrorAlert, InlineError, Skeleton, SkeletonRows, Empty, LoadError, type AlertKind } from './components/feedback.js';
export {
  Field, SelectField, TextareaField, CopyField, FormGrid, Switch, SwitchField, Checkbox, Fieldset, Disclosure, SearchInput, Select, Textarea, Input,
  type FieldProps, type FieldShellProps, type FieldControlProps, type InputAddons, type SelectOption, type InputVariant,
} from './components/form.js';
export { InfoHint } from './components/InfoHint.js';
export { Combobox, ComboboxField, type ComboboxProps, type ComboboxOption, type ComboboxAction } from './components/Combobox.js';
export { MultiCombobox, MultiComboboxField, type MultiComboboxProps } from './components/MultiCombobox.js';
export { DateInput, DateField, type DateInputProps } from './components/DateInput.js';
export { TimeInput, TimeField, DateTimeInput, DateTimeField, type TimeInputProps, type DateTimeInputProps } from './components/TimeInput.js';
export { parseTimeInput, parseDateTimeInput, formatDateTimeInput, toWallTime, fromWallTime, type ISOTime, type WallTime } from './clock.js';
export { NumberInput, NumberField, type NumberInputProps } from './components/NumberInput.js';
export type { InputProblem } from './internal/draft.js';
export { parseNumber, type ParsedNumber } from './numbers.js';
export { PeriodPicker, type PeriodPickerProps } from './components/PeriodPicker.js';
export { periodOf, periodRange, periodUnit, shiftPeriod, formatPeriod, type Period, type PeriodUnit } from './periods.js';
export { FileButton, FileDrop, formatFileSize, type FileDropProps, type FileRejection } from './components/files.js';
export { Stepper, type Step, type StepState } from './components/Stepper.js';
export { Dialog, ConfirmDialog } from './components/Dialog.js';
export { confirmDialog, promptDialog, type ConfirmOptions, type PromptOptions } from './components/ask.js';
export { ShortcutSheet, type ShortcutItem } from './components/ShortcutSheet.js';
export { FormDialog, type FormDialogState } from './components/FormDialog.js';
export { Drawer } from './components/Drawer.js';
export type { BeforeClose, InitialFocus } from './internal/Modal.js';
export { ToastProvider, useToast, type ToastFn, type ToastKind } from './components/Toast.js';
export { AppBrand, AppTile, Brand, appFullName, shortAppName, ThemeToggle } from './components/Brand.js';
export { Card, CardBody, CardRow, CardFoot, Identity, AppLogo, Pill, Avatar, CodeBlock, initials, type CardProps, type PillTone } from './components/display.js';
export {
  Chip, ChipList, KeyValue, Panel, PanelRow, IconTile, TextDivider, Eyebrow, ContextPill, OptionButton, RowTitle, SettingRow, PickList, PickItem, Kbd,
  type IconTileTone,
} from './components/primitives.js';
export { RelativeTime } from './components/RelativeTime.js';
export { formatRelativeTime, formatDuration, type TimeValue, type RelativeTimeOptions } from './time.js';
export { Table, TableHead, TableRow, TableLinkRow, TableExpandRow, TableGroup, TableFullRow, TableSkeleton, TableCell, TableSelectAll, TableSelectCell, type ColumnAlign, type ColumnAligns, type TablePhone, type TableSort } from './components/Table.js';
export { Popover, PopoverAnchor, PopoverItem, PopoverSeparator } from './components/Popover.js';
export {
  Stat, StatGrid, Delta, StatusDot, ChartTooltip, ChartLegend, ChartEmpty, Sparkline, chartStyle, niceMax,
  type DotTone, type BarMark, type ChartTooltipRow,
} from './components/data.js';
export { Calendar, DatePicker, DateRangePicker, type CalendarProps, type DatePickerVariant } from './components/Calendar.js';
export {
  parseISODate, toISODate, todayISO, addDays, addMonths, startOfMonth, endOfMonth, startOfWeek, daysBetween, shiftRange, formatDate, formatRange, formatDateInput, parseDateInput, rangePresets, datePresets,
  type ISODate, type DateRange, type DatePreset,
} from './dates.js';
export { SegmentedControl, type SegmentOption } from './components/SegmentedControl.js';
export { RadioCards, type RadioCardOption } from './components/RadioCards.js';
export {
  FilterBar, FilterSearch, FilterSelect, FilterSegment, FilterToggle, FilterDateRange, FilterTokens, AddFilter, ActiveFilters, FilterEmpty, filterChips, SavedViews,
  type FilterOption, type AddFilterField, type FilterChip,
} from './components/Filters.js';
export {
  useFilters, filter, urlFilterStore, memoryFilterStore, resolveRange, rangeValue, filterRangePresets, useSavedViews, localViewStore,
  type FilterField, type FilterSchema, type FilterValues, type FilterStore, type Filters, type ActiveFilter, type RangePreset, type SavedView, type ViewStore, type SavedViews as SavedViewsState,
} from './filters.js';
export { Tabs, type TabItem } from './components/Tabs.js';
export { TabNav, Pagination, LoadMore, PrevNext, pageWindow, type TabNavItem, type TabNavLinkProps } from './components/nav.js';
export { DigitsInput, CodeInput } from './components/CodeInput.js';
export { Tooltip } from './components/Tooltip.js';
export { CommandPalette, type PaletteItem } from './components/CommandPalette.js';

// View headers
export { Breadcrumbs, PageHeader, PageBar, PageTitle, CardHeader, SectionHeader, type Crumb } from './components/headers.js';

// App shells
export { CenteredShell, AuthCard, FullPageLoader, CardLoader } from './shells/CenteredShell.js';
export { Menu, MenuItem, MenuRadioGroup, MenuRadioItem, MenuCheckboxItem, MenuLinkItem, MenuLabel, MenuSeparator, MenuThemeSwitch, ActionMenu } from './components/Menu.js';
export { TopBarShell, TopBar, UserMenu } from './shells/TopBarShell.js';
export { SidebarShell, NavItem, NavLabel, NavGroup, SidebarUser, SidebarUserMenu } from './shells/SidebarShell.js';
export { RailShell, RailItem, RailUserMenu } from './shells/RailShell.js';
export { AppSwitcher, AppLauncher } from './components/AppSwitcher.js';
export { SettingsLayout, SettingsNav, SettingsNavItem } from './components/Settings.js';
export { menuApps, type PipevilleApp } from './apps.js';
export { AppShell, AppSignIn, AppSignedOut, AppNotFound, SignInButton, useApp, useTitle, type AppShellUser, type SignInHref } from './shells/AppShell.js';

// Figures, bars and other data views
export { Swatch, Meter, MeterStat, meterTone, BarList, StackedBar, StatusBars, Heatmap, type MeterTone, type BarListItem, type StackedBarPart, type StatusBarsItem } from './components/bars.js';
export { TileGrid, Tile, TileGroup, TileGridSpacer, useTileColumns, TileMosaic, TileSizeSwitch, useTileSize, type TileSize, type TileAspect, type TileGridDrag, type TileDragRender } from './components/Tile.js';
export { Slider, SliderRow, ControlRow, ChoiceChips, ColorWell, SwatchPicker, type ChoiceOption, type SwatchOption } from './components/controls.js';
export { SidePanel, SidePanelLayout, FloatingPanel, PanelSection, SplitPane, type SidePanelMode } from './components/panels.js';
export { useGridSelection, SelectionBar, type GridSelection, type GridSelectionOptions } from './components/selection.js';
export { Timeline, TimelineItem, TimelineDay, type TimelineTone } from './components/Timeline.js';
export { JsonView, humanKey } from './components/JsonView.js';
export { QueryView, type QueryLike } from './components/QueryView.js';
export { QueryCard } from './components/QueryCard.js';
export { TreeRows, type TreeRowContext } from './components/TreeRows.js';
