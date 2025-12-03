'use client';

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { SeatWithDetails } from '@/types/venue';

const MAX_SELECTION = 8;
const STORAGE_KEY = 'seating-selection';

export function useSelection(seatsMap: Map<string, SeatWithDetails>) {
  const [selectedIds, setSelectedIds] = useLocalStorage<string[]>(STORAGE_KEY, []);

  const toggleSeat = useCallback((seatId: string) => {
    const seat = seatsMap.get(seatId);
    
    // Only allow selecting available seats
    if (!seat || seat.status !== 'available') {
      return;
    }

    setSelectedIds((prev) => {
      const isSelected = prev.includes(seatId);
      
      if (isSelected) {
        // Deselect
        return prev.filter((id) => id !== seatId);
      } else {
        // Select if under limit
        if (prev.length >= MAX_SELECTION) {
          return prev;
        }
        return [...prev, seatId];
      }
    });
  }, [seatsMap, setSelectedIds]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, [setSelectedIds]);

  const isSelected = useCallback((seatId: string) => {
    return selectedIds.includes(seatId);
  }, [selectedIds]);

  const canSelectMore = useMemo(() => {
    return selectedIds.length < MAX_SELECTION;
  }, [selectedIds.length]);

  const selectedSeats = useMemo(() => {
    return selectedIds
      .map((id) => seatsMap.get(id))
      .filter((seat): seat is SeatWithDetails => seat !== undefined);
  }, [selectedIds, seatsMap]);

  const subtotal = useMemo(() => {
    return selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  }, [selectedSeats]);

  return {
    selectedIds,
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    subtotal,
    maxSelection: MAX_SELECTION,
    selectionCount: selectedIds.length,
  };
}
