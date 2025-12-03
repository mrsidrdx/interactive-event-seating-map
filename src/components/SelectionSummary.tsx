'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Ticket, ShoppingCart, Trash2 } from 'lucide-react';
import type { SeatWithDetails } from '@/types/venue';
import { formatCurrency } from '@/lib/utils';

interface SelectionSummaryProps {
  selectedSeats: SeatWithDetails[];
  subtotal: number;
  maxSelection: number;
  onRemoveSeat: (seatId: string) => void;
  onClearAll: () => void;
}

export function SelectionSummary({
  selectedSeats,
  subtotal,
  maxSelection,
  onRemoveSeat,
  onClearAll,
}: SelectionSummaryProps) {
  const remaining = maxSelection - selectedSeats.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Your Selection</h2>
              <p className="text-white/80 text-sm">
                {selectedSeats.length} of {maxSelection} seats
              </p>
            </div>
          </div>
          {selectedSeats.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClearAll}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Clear all selections"
            >
              <Trash2 className="w-5 h-5" />
            </motion.button>
          )}
        </div>
      </div>

      {/* Seats list */}
      <div className="max-h-64 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {selectedSeats.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-5 py-8 text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <Ticket className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No seats selected</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                Click on available seats to add them
              </p>
            </motion.div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {selectedSeats.map((seat, index) => (
                <motion.li
                  key={seat.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: seat.tierColor }}
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {seat.sectionLabel}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Row {seat.rowIndex}, Seat {seat.col}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(seat.price)}
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onRemoveSeat(seat.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      aria-label={`Remove seat ${seat.id}`}
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </AnimatePresence>
      </div>

      {/* Footer with subtotal */}
      <div className="border-t border-gray-200 dark:border-gray-700 px-5 py-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
          <motion.span
            key={subtotal}
            initial={{ scale: 1.2, color: '#22C55E' }}
            animate={{ scale: 1, color: 'inherit' }}
            className="text-2xl font-bold text-gray-900 dark:text-white"
          >
            {formatCurrency(subtotal)}
          </motion.span>
        </div>

        {remaining > 0 && selectedSeats.length > 0 && (
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            You can select {remaining} more seat{remaining !== 1 ? 's' : ''}
          </p>
        )}

        {selectedSeats.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-shadow"
          >
            Proceed to Checkout
          </motion.button>
        )}
      </div>
    </div>
  );
}
