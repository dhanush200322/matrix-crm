import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const matrixTokens = {
  light: {
    brandDeepTeal: '#0F3D3E',
    primaryTeal: '#0F766E',
    tealAccent: '#0EA5A4',
    mintTeal: '#14B8A6',
    softTealSurface: '#F0FDFA',
    paleTeal: '#CCFBF1',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    primaryText: '#0F172A',
    secondaryText: '#64748B',
    border: '#E2E8F0',
  },
  dark: {
    background: '#0B1F22',
    surface: '#102B2D',
    elevatedSurface: '#163638',
    primary: '#2DD4BF',
    accent: '#5EEAD4',
    border: '#285052',
    primaryText: '#F0FDFA',
    secondaryText: '#A7C4C2',
  },
} as const;
