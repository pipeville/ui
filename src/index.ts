// Pipeville UI: the Porcelain design system for Pipeville apps.
// Styles: import '@pipeville/ui/fonts.css' and '@pipeville/ui/styles.css' once at the app root.

export { UIProvider, UILink, useUI, defaultErrorMessage, cx, type LinkComponent, type UIConfig } from './provider';
export { getTheme, applyTheme, useTheme, type Theme } from './theme';
export * from './icons';
export { useHotkey, useNow, usePopover, useAction, useSearch, isMac, modKey, downloadCsv, type Action } from './hooks';

// Buttons
export { Button, ButtonLink, IconButton, CopyButton, buttonClass, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';

// Layout and text
export { Stack, Row, Spacer, Grid, Columns, Column, Toolbar, Bento, BentoCell, type Gap, type FlexAlign, type FlexJustify } from './components/layout';
export { Text, TextLink, ExternalLink, Glyph, Meta, Heading, type TextProps, type TextSize, type TextTone, type TextWeight, type HeadingSize } from './components/text';

// UI kit
export { Spinner, Loading, Alert, ErrorAlert, InlineError, Skeleton, SkeletonRows, Empty, LoadError, type AlertKind } from './components/feedback';
export { Field, Switch, Checkbox, Fieldset, Disclosure, SearchInput, Select, Textarea, Input, type FieldProps, type FieldControlProps, type SelectOption } from './components/form';
export { Dialog, ConfirmDialog } from './components/Dialog';
export { ToastProvider, useToast, type ToastFn, type ToastKind } from './components/Toast';
export { AppBrand, AppTile, Brand, shortAppName, ThemeToggle } from './components/Brand';
export { Card, CardBody, CardRow, CardFoot, Identity, AppLogo, Pill, Avatar, CodeBlock, initials, type CardProps, type PillTone } from './components/display';
export {
  Chip, ChipList, KeyValue, Panel, PanelRow, IconTile, TextDivider, Eyebrow, ContextPill, OptionButton, RowTitle, SettingRow, PickList, PickItem, Kbd,
  type IconTileTone,
} from './components/primitives';
export { Table, TableHead, TableRow, TableLinkRow, TableCell, type ColumnAlign } from './components/Table';
export { Popover, PopoverAnchor, PopoverItem, PopoverSeparator } from './components/Popover';
export {
  Stat, StatGrid, StatusDot, ChartTooltip, ChartLegend, ChartEmpty, Sparkline, chartStyle, niceMax,
  type DotTone, type ChartTooltipRow,
} from './components/data';
export { Calendar, DatePicker, DateRangePicker, type CalendarProps, type DatePickerVariant } from './components/Calendar';
export { Board, type BoardColumn, type BoardItemState, type BoardProps } from './components/Board';
export {
  parseISODate, toISODate, todayISO, addDays, addMonths, startOfMonth, endOfMonth, startOfWeek, daysBetween, formatDate, formatRange, rangePresets, datePresets,
  type ISODate, type DateRange, type DatePreset,
} from './dates';
export { SegmentedControl, type SegmentOption } from './components/SegmentedControl';
export { TabNav, Pagination, pageWindow, type TabNavItem } from './components/nav';
export { DigitsInput, CodeInput } from './components/CodeInput';
export { CommandPalette, type PaletteItem } from './components/CommandPalette';

// View headers
export { Breadcrumbs, PageHeader, PageTitle, CardHeader, SectionHeader, type Crumb } from './components/headers';

// App shells
export { CenteredShell, AuthCard, FullPageLoader, CardLoader } from './shells/CenteredShell';
export { Menu, MenuItem, MenuLabel, MenuSeparator, MenuThemeSwitch, ActionMenu } from './components/Menu';
export { TopBarShell, TopBar, UserMenu } from './shells/TopBarShell';
export { SidebarShell, NavItem, NavLabel, SidebarUser, SidebarUserMenu } from './shells/SidebarShell';
export { AppSwitcher, AppLauncher } from './components/AppSwitcher';
export { SettingsLayout, SettingsNav, SettingsNavItem } from './components/Settings';
export { pipevilleApps, externalApps, identityApp, findApp, type PipevilleApp } from './apps';
export { AppShell, AppSignIn, AppSignedOut, AppNotFound, SignInButton, useApp, useTitle, type AppShellUser, type SignInHref } from './shells/AppShell';
