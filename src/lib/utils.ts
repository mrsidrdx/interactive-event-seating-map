import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getSeatStatusColor(status: string, isSelected: boolean): string {
  if (isSelected) return '#22C55E'; // green-500
  
  switch (status) {
    case 'available':
      return '#3B82F6'; // blue-500
    case 'reserved':
      return '#F59E0B'; // amber-500
    case 'sold':
      return '#6B7280'; // gray-500
    case 'held':
      return '#EF4444'; // red-500
    default:
      return '#9CA3AF'; // gray-400
  }
}

export function getSeatStatusLabel(status: string): string {
  switch (status) {
    case 'available':
      return 'Available';
    case 'reserved':
      return 'Reserved';
    case 'sold':
      return 'Sold';
    case 'held':
      return 'Held';
    default:
      return 'Unknown';
  }
}
