'use client';

import { motion } from 'framer-motion';
import { Sun, Moon, Flame, MapPin } from 'lucide-react';

interface HeaderProps {
  venueName: string;
  isDarkMode: boolean;
  showHeatMap: boolean;
  onToggleDarkMode: () => void;
  onToggleHeatMap: () => void;
}

export function Header({
  venueName,
  isDarkMode,
  showHeatMap,
  onToggleDarkMode,
  onToggleHeatMap,
}: HeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 md:px-6 md:py-4">
      <div className="flex items-center justify-between">
        {/* Logo and venue name */}
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg shadow-violet-500/25"
          >
            <MapPin className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
              {venueName}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">
              Select your seats for the event
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Heat map toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleHeatMap}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
              showHeatMap
                ? 'bg-orange-100 dark:bg-orange-900/30 border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-400'
                : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400'
            }`}
            aria-label={showHeatMap ? 'Hide price heat map' : 'Show price heat map'}
            aria-pressed={showHeatMap}
          >
            <Flame className={`w-5 h-5 ${showHeatMap ? 'text-orange-500' : ''}`} />
            <span className="hidden sm:inline text-sm font-medium">
              {showHeatMap ? 'Heat Map On' : 'Heat Map'}
            </span>
          </motion.button>

          {/* Dark mode toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <motion.div
              initial={false}
              animate={{ rotate: isDarkMode ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </motion.div>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
