'use client';

import { motion } from 'framer-motion';
import type { PriceTiers } from '@/types/venue';
import { formatCurrency } from '@/lib/utils';

interface LegendProps {
  priceTiers: PriceTiers;
  showHeatMap: boolean;
}

const statusItems = [
  { status: 'available', label: 'Available', color: '#3B82F6' },
  { status: 'selected', label: 'Selected', color: '#22C55E' },
  { status: 'reserved', label: 'Reserved', color: '#F59E0B' },
  { status: 'sold', label: 'Sold', color: '#4B5563' },
  { status: 'held', label: 'Held', color: '#EF4444' },
];

export function Legend({ priceTiers, showHeatMap }: LegendProps) {
  const tierEntries = Object.entries(priceTiers).sort(
    ([, a], [, b]) => b.price - a.price
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
        Legend
      </h3>

      {/* Status legend */}
      <div className="space-y-2 mb-4">
        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Seat Status
        </p>
        <div className="flex flex-wrap gap-3">
          {statusItems.map((item) => (
            <motion.div
              key={item.status}
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2"
            >
              <div
                className="w-4 h-4 rounded-full shadow-sm"
                style={{ 
                  backgroundColor: item.color,
                  opacity: item.status === 'sold' || item.status === 'held' ? 0.5 : 1,
                }}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Price tiers (shown when heat map is on) */}
      {showHeatMap && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-2 pt-3 border-t border-gray-200 dark:border-gray-700"
        >
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Price Tiers
          </p>
          <div className="space-y-2">
            {tierEntries.map(([key, tier]) => (
              <motion.div
                key={key}
                whileHover={{ scale: 1.02, x: 4 }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full shadow-sm"
                    style={{ backgroundColor: tier.color }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {tier.label}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(tier.price)}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
