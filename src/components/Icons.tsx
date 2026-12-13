import React from 'react';

interface IconProps {
  size?: number;
}

const baseProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const AppLogo: React.FC<IconProps> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <rect x="2" y="3" width="16" height="15" rx="4" stroke="currentColor" strokeWidth="1.6" />
    <path d="M2 7.5h16" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="10" cy="12.5" r="2" fill="var(--accent)" />
  </svg>
);

export const RangeIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M4 12h16" />
    <circle cx="4" cy="12" r="2" />
    <circle cx="20" cy="12" r="2" />
  </svg>
);

export const OffsetIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const AgeIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
  </svg>
);

export const WorkdaysIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

export const CountdownIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const InfoIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M3 9h18M8 2v4M16 2v4" />
  </svg>
);

export const SwapIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M8 7h12m0 0-4-4m4 4-4 4" />
    <path d="M16 17H4m0 0 4 4m-4-4 4-4" />
  </svg>
);

export const CopyIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const ResetIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const MoonIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const StarIcon: React.FC<IconProps & { filled?: boolean }> = ({ size = 16, filled }) => (
  <svg {...baseProps(size)} fill={filled ? 'currentColor' : 'none'}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Z" />
  </svg>
);

export const EditIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const CalendarIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <rect x="3" y="4" width="18" height="17" rx="3" />
    <path d="M3 9h18M8 2v4M16 2v4" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export const TimelineIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg {...baseProps(size)}>
    <path d="M3 12h18" />
    <circle cx="4" cy="12" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="20" cy="12" r="2" />
  </svg>
);
