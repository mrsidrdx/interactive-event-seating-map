'use client';

import { memo, useCallback, KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import type { SeatWithDetails } from '@/types/venue';

interface SeatProps {
  seat: SeatWithDetails;
  isSelected: boolean;
  canSelect: boolean;
  showHeatMap: boolean;
  onSelect: (seatId: string) => void;
  onHover: (seat: SeatWithDetails | null) => void;
  onFocus: (seat: SeatWithDetails | null) => void;
}

const SEAT_RADIUS = 6;

function SeatComponent({
  seat,
  isSelected,
  canSelect,
  showHeatMap,
  onSelect,
  onHover,
  onFocus,
}: SeatProps) {
  const isAvailable = seat.status === 'available';
  const isInteractive = isAvailable && (canSelect || isSelected);

  const handleClick = useCallback(() => {
    if (isInteractive) {
      onSelect(seat.id);
    }
  }, [isInteractive, onSelect, seat.id]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && isInteractive) {
      e.preventDefault();
      onSelect(seat.id);
    }
  }, [isInteractive, onSelect, seat.id]);

  const handleMouseEnter = useCallback(() => {
    onHover(seat);
  }, [onHover, seat]);

  const handleMouseLeave = useCallback(() => {
    onHover(null);
  }, [onHover]);

  const handleFocus = useCallback(() => {
    onFocus(seat);
  }, [onFocus, seat]);

  const handleBlur = useCallback(() => {
    onFocus(null);
  }, [onFocus]);

  // Determine fill color
  const getFillColor = () => {
    if (isSelected) {
      return '#22C55E'; // green-500
    }
    if (showHeatMap && isAvailable) {
      return seat.tierColor;
    }
    switch (seat.status) {
      case 'available':
        return '#3B82F6'; // blue-500
      case 'reserved':
        return '#F59E0B'; // amber-500
      case 'sold':
        return '#4B5563'; // gray-600
      case 'held':
        return '#EF4444'; // red-500
      default:
        return '#9CA3AF'; // gray-400
    }
  };

  const getOpacity = () => {
    if (seat.status === 'sold' || seat.status === 'held') {
      return 0.4;
    }
    if (seat.status === 'reserved') {
      return 0.6;
    }
    return 1;
  };

  return (
    <motion.circle
      cx={seat.x}
      cy={seat.y}
      r={SEAT_RADIUS}
      fill={getFillColor()}
      opacity={getOpacity()}
      stroke={isSelected ? '#16A34A' : 'transparent'}
      strokeWidth={isSelected ? 2 : 0}
      style={{
        cursor: isInteractive ? 'pointer' : 'default',
      }}
      initial={false}
      animate={{
        scale: isSelected ? 1.3 : 1,
        opacity: getOpacity(),
      }}
      whileHover={isInteractive ? { scale: 1.4 } : undefined}
      whileTap={isInteractive ? { scale: 0.9 } : undefined}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 25,
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      tabIndex={isAvailable ? 0 : -1}
      role="button"
      aria-label={`Seat ${seat.id}, Section ${seat.sectionLabel}, Row ${seat.rowIndex}, ${seat.tierLabel}, $${seat.price}, ${seat.status}${isSelected ? ', selected' : ''}`}
      aria-pressed={isSelected}
      aria-disabled={!isInteractive}
    />
  );
}

// Memoize to prevent unnecessary re-renders with 15k+ seats
export const Seat = memo(SeatComponent, (prevProps, nextProps) => {
  return (
    prevProps.seat.id === nextProps.seat.id &&
    prevProps.seat.status === nextProps.seat.status &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.canSelect === nextProps.canSelect &&
    prevProps.showHeatMap === nextProps.showHeatMap
  );
});

Seat.displayName = 'Seat';
