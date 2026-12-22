import type { CSSProperties, ReactNode, SVGProps } from 'react';

// Small inline stroke icons in the Porcelain style (1.8px stroke, round caps). Size with `size`; colour follows currentColor.
export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 16, children, strokeWidth = 1.8, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {children}
    </svg>
  );
}

/**
 * The Pipeville mark: a circle in the theme's accent colour (`--brand-mark-bg`), with an optional icon on it
 * (`--brand-mark-fg`, about 55% of the circle). Brand uses it; pass `icon` to Brand rather than drawing it yourself.
 */
export const Logo = ({ size = 24, icon, className }: { size?: number; icon?: ReactNode; className?: string }) => (
  <span className={className ? `pv-logo ${className}` : 'pv-logo'} style={{ '--pv-logo-size': `${size}px` } as CSSProperties} aria-hidden="true">
    {icon}
  </span>
);

export const IAlert = (p: IconProps) => <Svg strokeWidth={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5" /><path d="M12 16.5v.01" /></Svg>;
export const IInfo = (p: IconProps) => <Svg strokeWidth={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><path d="M12 7.5v.01" /></Svg>;
export const ICheck = (p: IconProps) => <Svg strokeWidth={2.4} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const ICheckCircle = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></Svg>;
export const IChevronRight = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M9 6l6 6-6 6" /></Svg>;
export const IChevronUpDown = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M8 9l4-4 4 4" /><path d="M8 15l4 4 4-4" /></Svg>;
export const IChevronLeft = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M15 6l-6 6 6 6" /></Svg>;
export const IMail = (p: IconProps) => <Svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></Svg>;
export const IKey = (p: IconProps) => <Svg {...p}><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9" /><path d="M17 6l3 3" /></Svg>;
export const IPhone = (p: IconProps) => <Svg {...p}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18.5h2" /></Svg>;
export const IShield = (p: IconProps) => <Svg {...p}><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" /></Svg>;
export const ILock = (p: IconProps) => <Svg {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 018 0v3" /></Svg>;
export const IBan = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></Svg>;
export const IChart = (p: IconProps) => <Svg {...p}><path d="M3 20h18" /><path d="M4 16l5-6 4 4 7-9" /></Svg>;
export const ICopy = (p: IconProps) => <Svg {...p}><rect x="8.5" y="8.5" width="12" height="12" rx="2" /><path d="M15.5 8.5V5.5a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2h3" /></Svg>;
export const IDownload = (p: IconProps) => <Svg {...p}><path d="M12 4v11" /><path d="M7 10.5l5 5 5-5" /><path d="M4 19.5h16" /></Svg>;
export const IPrinter = (p: IconProps) => <Svg {...p}><path d="M7 9V3.5h10V9" /><rect x="3.5" y="9" width="17" height="8" rx="2" /><path d="M7 14h10v6.5H7z" /></Svg>;
export const IPlus = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Svg>;
export const IX = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></Svg>;
export const ISearch = (p: IconProps) => <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></Svg>;
export const IUsers = (p: IconProps) => <Svg {...p}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5" /><path d="M16 4.8a3.5 3.5 0 010 7" /><path d="M18 14.8c2 .7 3.2 2.5 3.5 5.2" /></Svg>;
export const IUser = (p: IconProps) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 20.5c.7-4 4-6.5 8-6.5s7.3 2.5 8 6.5" /></Svg>;
export const IGroups = (p: IconProps) => <Svg {...p}><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /></Svg>;
export const IApps = (p: IconProps) => <Svg {...p}><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 9h18" /><path d="M6.5 6.5h.01" /><path d="M9 6.5h.01" /></Svg>;
export const ISend = (p: IconProps) => <Svg {...p}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4 18-7z" /></Svg>;
export const IList = (p: IconProps) => <Svg {...p}><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3.5 6h.01" /><path d="M3.5 12h.01" /><path d="M3.5 18h.01" /></Svg>;
export const IMore = (p: IconProps) => <Svg strokeWidth={2.4} {...p}><path d="M5 12h.01" /><path d="M12 12h.01" /><path d="M19 12h.01" /></Svg>;
export const IMenu = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></Svg>;
export const ISun = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></Svg>;
export const IMoon = (p: IconProps) => <Svg {...p}><path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" /></Svg>;
export const IMonitor = (p: IconProps) => <Svg {...p}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8.5 20h7" /><path d="M12 16v4" /></Svg>;
export const ILogout = (p: IconProps) => <Svg {...p}><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" /><path d="M10 16l-4-4 4-4" /><path d="M6 12h10" /></Svg>;
export const IRefresh = (p: IconProps) => <Svg {...p}><path d="M20 11a8 8 0 00-14.3-4.3L4 8.5" /><path d="M4 4v4.5h4.5" /><path d="M4 13a8 8 0 0014.3 4.3l1.7-1.8" /><path d="M20 20v-4.5h-4.5" /></Svg>;
export const IExternal = (p: IconProps) => <Svg {...p}><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" /></Svg>;
export const IInbox = (p: IconProps) => <Svg {...p}><path d="M3 13l3-8h12l3 8" /><path d="M3 13v6h18v-6h-5.5a3.5 3.5 0 01-7 0H3z" /></Svg>;
export const IEdit = (p: IconProps) => <Svg {...p}><path d="M4 20h4L19 9l-4-4L4 16v4z" /></Svg>;
export const IServer = (p: IconProps) => <Svg {...p}><rect x="3.5" y="4" width="17" height="7" rx="2" /><rect x="3.5" y="13" width="17" height="7" rx="2" /><path d="M7.5 7.5h.01" /><path d="M7.5 16.5h.01" /></Svg>;
export const IPulse = (p: IconProps) => <Svg {...p}><path d="M3 12h4l2.5-6 5 12 2.5-6h4" /></Svg>;
export const IDeploy = (p: IconProps) => <Svg {...p}><path d="M7 18a4.5 4.5 0 01-.6-9A6 6 0 0118 9.5a4 4 0 01-.5 8.5" /><path d="M12 12v8" /><path d="M9 15l3-3 3 3" /></Svg>;

// Navigation and actions
/** Nine dots: the app menu (AppSwitcher). */
export const IDots = (p: IconProps) => <Svg strokeWidth={3} {...p}><path d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01" /></Svg>;
export const IGrid = (p: IconProps) => <Svg {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></Svg>;
export const IBell = (p: IconProps) => <Svg {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></Svg>;
export const ISettings = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></Svg>;
export const IPause = (p: IconProps) => <Svg {...p}><path d="M9 5v14M15 5v14" /></Svg>;
export const IPlay = (p: IconProps) => <Svg {...p}><path d="M7 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L8.5 4.6A1 1 0 0 0 7 5.5Z" /></Svg>;
export const ITrash = (p: IconProps) => <Svg {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Svg>;
export const IArrowUp = (p: IconProps) => <Svg {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
export const IArrowDown = (p: IconProps) => <Svg {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>;
export const IChevronDown = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="m6 9 6 6 6-6" /></Svg>;
export const ILink = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></Svg>;
export const IEye = (p: IconProps) => <Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></Svg>;
export const IEyeOff = (p: IconProps) => <Svg {...p}><path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.9 3.6M6.3 7.6A16 16 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 4-.9" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Svg>;
export const ICommand = (p: IconProps) => <Svg {...p}><path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z" /></Svg>;
export const IKeyboard = (p: IconProps) => <Svg {...p}><rect x="2.5" y="6" width="19" height="12" rx="2" /><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9" /></Svg>;

// Measures and data
export const IClock = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>;
export const ICalendar = (p: IconProps) => <Svg {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17" /><path d="M8 3v4M16 3v4" /></Svg>;
export const IGauge = (p: IconProps) => <Svg {...p}><path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="M12 13l4-4" /><circle cx="12" cy="13.5" r="1" /></Svg>;
export const IFlame = (p: IconProps) => <Svg {...p}><path d="M12 21c4 0 6.5-2.6 6.5-6.2 0-3.8-3-6.3-4.5-9.8-1.6 2.4-1.6 4.4-1.6 4.4S11 8 10 6c-2 2.6-4.5 5.3-4.5 8.8C5.5 18.4 8 21 12 21Z" /></Svg>;
export const IHash = (p: IconProps) => <Svg {...p}><path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" /></Svg>;
export const ITarget = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Svg>;
export const IGoal = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></Svg>;
export const IWarning = (p: IconProps) => <Svg {...p}><path d="M12 4l9 16H3z" /><path d="M12 10v4" /><path d="M12 17v.5" /></Svg>;
export const IBuilding = (p: IconProps) => <Svg {...p}><path d="M4 20V8l8-4 8 4v12" /><path d="M9 20v-6h6v6" /></Svg>;
export const ITrend = (p: IconProps) => <Svg {...p}><path d="M4 19V5" /><path d="M4 19h16" /><path d="M8 15l4-5 3 3 5-6" /></Svg>;
export const IBolt = (p: IconProps) => <Svg {...p}><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></Svg>;
export const ICompare = (p: IconProps) => <Svg {...p}><path d="M7 4v16M17 4v16" /><path d="M3 8l4-4 4 4M13 16l4 4 4-4" /></Svg>;
export const IFunnel = (p: IconProps) => <Svg {...p}><path d="M3 5h18l-7 8v6l-4 2v-8z" /></Svg>;
export const IRoute = (p: IconProps) => <Svg {...p}><circle cx="5" cy="6" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 6h6a4 4 0 0 1 0 8h-2a4 4 0 0 0 0 8" /></Svg>;
export const ICohort = (p: IconProps) => <Svg {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="2" /><path d="M3.5 9.5h17M3.5 15h17M9.5 3.5v17M15 3.5v17" /></Svg>;
export const ITag = (p: IconProps) => <Svg {...p}><path d="M20 12l-8 8-9-9V3h8z" /><circle cx="7.5" cy="7.5" r="1.5" /></Svg>;
export const IPulseOff = (p: IconProps) => <Svg strokeWidth={2} {...p}><path d="M3 12h4l2-5 3 10 2-5h7" /><path d="M2 2l20 20" strokeWidth={1.6} /></Svg>;
export const IBook = (p: IconProps) => <Svg {...p}><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14H6.5A1.5 1.5 0 0 0 5 18.5z" /><path d="M5 18.5A1.5 1.5 0 0 0 6.5 20H19v-3" /><path d="M9 7.5h6" /></Svg>;
export const ILogs = (p: IconProps) => <Svg {...p}><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M7 9l2.5 2.5L7 14" /><path d="M12 14h5" /></Svg>;
export const IGlobe = (p: IconProps) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5z" /></Svg>;
export const ICloud = (p: IconProps) => <Svg {...p}><path d="M7 18.5h10.5a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.4 9.1 4.75 4.75 0 0 0 7 18.5z" /></Svg>;
export const IUpload = (p: IconProps) => <Svg {...p}><path d="M12 15V4" /><path d="M7.5 8.5L12 4l4.5 4.5" /><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" /></Svg>;
export const IExpand = (p: IconProps) => <Svg {...p}><path d="M14 4h6v6" /><path d="M20 4l-7 7" /><path d="M10 20H4v-6" /><path d="M4 20l7-7" /></Svg>;
export const IPanelRight = (p: IconProps) => <Svg {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M14.5 4.5v15" /></Svg>;
export const IReset = (p: IconProps) => <Svg strokeWidth={2.2} {...p}><path d="M4 12a8 8 0 1 0 2.3-5.7" /><path d="M4 4v4h4" /></Svg>;
export const IGrip = (p: IconProps) => <Svg strokeWidth={2.6} {...p}><path d="M9 6h.01" /><path d="M15 6h.01" /><path d="M9 12h.01" /><path d="M15 12h.01" /><path d="M9 18h.01" /><path d="M15 18h.01" /></Svg>;
