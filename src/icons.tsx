import type { SVGProps } from 'react';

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

export const Logo = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="6" fill="var(--primary-bg)" />
    <rect x="7" y="6" width="3" height="12" rx="1.5" fill="var(--primary-fg)" />
    <rect x="12" y="6" width="6" height="7.5" rx="3" fill="none" stroke="var(--primary-fg)" strokeWidth="2" />
  </svg>
);

export const IAlert = (p: IconProps) => <Svg strokeWidth={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5" /><path d="M12 16.5v.01" /></Svg>;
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
