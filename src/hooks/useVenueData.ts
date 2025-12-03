'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Venue, SeatWithDetails } from '@/types/venue';

export function useVenueData() {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVenue() {
      try {
        const response = await fetch('/venue.json');
        if (!response.ok) {
          throw new Error('Failed to fetch venue data');
        }
        const data: Venue = await response.json();
        setVenue(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchVenue();
  }, []);

  // Flatten all seats with their details for easy lookup
  const seatsMap = useMemo(() => {
    if (!venue) return new Map<string, SeatWithDetails>();

    const map = new Map<string, SeatWithDetails>();
    
    venue.sections.forEach((section) => {
      const priceTiers = venue.priceTiers;
      
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          const tier = priceTiers[seat.priceTier.toString()];
          map.set(seat.id, {
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
            price: tier?.price ?? 0,
            tierLabel: tier?.label ?? 'Unknown',
            tierColor: tier?.color ?? '#9CA3AF',
          });
        });
      });
    });

    return map;
  }, [venue]);

  // Get all seats as a flat array for rendering
  const allSeats = useMemo(() => {
    return Array.from(seatsMap.values());
  }, [seatsMap]);

  return {
    venue,
    loading,
    error,
    seatsMap,
    allSeats,
  };
}
