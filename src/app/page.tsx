'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useVenueData, useSelection } from '@/hooks';
import { Header, SeatingMap, SelectionSummary, Legend } from '@/components';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export default function Home() {
  const { venue, loading, error, seatsMap, allSeats } = useVenueData();
  const {
    selectedIds,
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    subtotal,
    maxSelection,
  } = useSelection(seatsMap);

  const [isDarkMode, setIsDarkMode] = useLocalStorage('dark-mode', false);
  const [showHeatMap, setShowHeatMap] = useLocalStorage('heat-map', false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Apply dark mode class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, [setIsDarkMode]);

  const handleToggleHeatMap = useCallback(() => {
    setShowHeatMap((prev) => !prev);
  }, [setShowHeatMap]);

  const handleRemoveSeat = useCallback((seatId: string) => {
    toggleSeat(seatId);
  }, [toggleSeat]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-purple-100 dark:from-gray-900 dark:to-gray-800">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="inline-block"
          >
            <Loader2 className="w-12 h-12 text-violet-600 dark:text-violet-400" />
          </motion.div>
          <p className="mt-4 text-lg font-medium text-gray-600 dark:text-gray-300">
            Loading venue...
          </p>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (error || !venue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 dark:from-gray-900 dark:to-gray-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md mx-4"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <span className="text-3xl">⚠️</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Failed to Load Venue
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {error || 'Unable to load venue data. Please try again later.'}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <Header
        venueName={venue.name}
        isDarkMode={isDarkMode}
        showHeatMap={showHeatMap}
        onToggleDarkMode={handleToggleDarkMode}
        onToggleHeatMap={handleToggleHeatMap}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Map area */}
        <main className="flex-1 relative min-h-[400px] lg:min-h-0">
          <SeatingMap
            venue={venue}
            allSeats={allSeats}
            selectedIds={selectedIds}
            canSelectMore={canSelectMore}
            showHeatMap={showHeatMap}
            onSelectSeat={toggleSeat}
            isSelected={isSelected}
          />
        </main>

        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex flex-col w-96 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 gap-4 overflow-y-auto">
          <SelectionSummary
            selectedSeats={selectedSeats}
            subtotal={subtotal}
            maxSelection={maxSelection}
            onRemoveSeat={handleRemoveSeat}
            onClearAll={clearSelection}
          />
          <Legend priceTiers={venue.priceTiers} showHeatMap={showHeatMap} />
        </aside>

        {/* Mobile bottom sheet trigger */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsMobileSidebarOpen(true)}
            className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-4 px-6 flex items-center justify-between shadow-lg"
          >
            <div>
              <span className="font-semibold">
                {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''} selected
              </span>
              <span className="mx-2">•</span>
              <span className="font-bold">${subtotal}</span>
            </div>
            <span className="text-sm opacity-80">Tap to view →</span>
          </motion.button>
        </div>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {isMobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileSidebarOpen(false)}
                className="lg:hidden fixed inset-0 bg-black/50 z-50"
              />
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-gray-50 dark:bg-gray-900 rounded-t-3xl max-h-[80vh] overflow-y-auto p-4 space-y-4"
              >
                <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-4" />
                <SelectionSummary
                  selectedSeats={selectedSeats}
                  subtotal={subtotal}
                  maxSelection={maxSelection}
                  onRemoveSeat={handleRemoveSeat}
                  onClearAll={clearSelection}
                />
                <Legend priceTiers={venue.priceTiers} showHeatMap={showHeatMap} />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
