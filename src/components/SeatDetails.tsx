'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { SeatWithDetails } from '@/types/venue';
import { formatCurrency, getSeatStatusLabel } from '@/lib/utils';

interface SeatDetailsProps {
  readonly seat: SeatWithDetails | null;
  readonly isSelected: boolean;
}

export function SeatDetails({ seat, isSelected }: SeatDetailsProps) {
  return (
    <AnimatePresence>
      {seat && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed z-[100] bottom-20 left-4 right-4 lg:bottom-4 lg:right-auto lg:w-80"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden backdrop-blur-sm">
            {/* Header with gradient */}
            <div 
              className="px-5 py-4 text-white"
              style={{ 
                background: `linear-gradient(135deg, ${seat.tierColor}, ${seat.tierColor}dd)` 
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg tracking-tight">Seat {seat.id}</h3>
                  <p className="text-white/80 text-sm">{seat.tierLabel}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{formatCurrency(seat.price)}</p>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="px-5 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <DetailItem label="Section" value={seat.sectionLabel} />
                <DetailItem label="Row" value={seat.rowIndex.toString()} />
                <DetailItem label="Seat" value={seat.col.toString()} />
                <DetailItem 
                  label="Status" 
                  value={getSeatStatusLabel(seat.status)}
                  valueClassName={getStatusColor(seat.status)}
                />
              </div>

              {/* Selection indicator */}
              {seat.status === 'available' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`mt-3 py-2 px-3 rounded-lg text-center text-sm font-medium ${
                    isSelected
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {isSelected ? '✓ Selected - Click to remove' : 'Click or press Enter to select'}
                </motion.div>
              )}

              {seat.status !== 'available' && (
                <div className="mt-3 py-2 px-3 rounded-lg text-center text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                  This seat is not available
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DetailItem({ 
  label, 
  value, 
  valueClassName = '' 
}: { 
  readonly label: string; 
  readonly value: string; 
  readonly valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`font-semibold text-gray-900 dark:text-white ${valueClassName}`}>{value}</p>
    </div>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'available':
      return 'text-green-600 dark:text-green-400';
    case 'reserved':
      return 'text-amber-600 dark:text-amber-400';
    case 'sold':
      return 'text-gray-500 dark:text-gray-400';
    case 'held':
      return 'text-red-600 dark:text-red-400';
    default:
      return '';
  }
}
