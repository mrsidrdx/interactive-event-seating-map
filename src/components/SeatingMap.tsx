'use client';

import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react';
import { Seat } from './Seat';
import { SeatDetails } from './SeatDetails';
import type { SeatWithDetails, Venue, ViewState } from '@/types/venue';

interface SeatingMapProps {
  venue: Venue;
  allSeats: SeatWithDetails[];
  selectedIds: string[];
  canSelectMore: boolean;
  showHeatMap: boolean;
  onSelectSeat: (seatId: string) => void;
  isSelected: (seatId: string) => boolean;
}

const MIN_SCALE = 0.3;
const MAX_SCALE = 3;
const ZOOM_STEP = 0.2;

export function SeatingMap({
  venue,
  allSeats,
  selectedIds,
  canSelectMore,
  showHeatMap,
  onSelectSeat,
  isSelected,
}: SeatingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewState, setViewState] = useState<ViewState>({
    scale: 0.8,
    translateX: 0,
    translateY: 0,
  });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [hoveredSeat, setHoveredSeat] = useState<SeatWithDetails | null>(null);
  const [focusedSeat, setFocusedSeat] = useState<SeatWithDetails | null>(null);

  // Displayed seat is either hovered or focused
  const displayedSeat = hoveredSeat || focusedSeat;

  // Calculate visible area for virtualization
  const visibleSeats = useMemo(() => {
    if (!containerRef.current) return allSeats;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const { scale, translateX, translateY } = viewState;
    
    // Calculate visible bounds in SVG coordinates
    const padding = 100; // Extra padding to prevent pop-in
    const minX = (-translateX - padding) / scale;
    const maxX = (rect.width - translateX + padding) / scale;
    const minY = (-translateY - padding) / scale;
    const maxY = (rect.height - translateY + padding) / scale;
    
    // Filter seats within visible bounds
    return allSeats.filter(seat => 
      seat.x >= minX && seat.x <= maxX &&
      seat.y >= minY && seat.y <= maxY
    );
  }, [allSeats, viewState]);

  // Center the map on initial load
  useEffect(() => {
    if (containerRef.current && venue) {
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      
      // Calculate initial scale to fit the venue
      const scaleX = rect.width / venue.map.width;
      const scaleY = rect.height / venue.map.height;
      const initialScale = Math.min(scaleX, scaleY, 1) * 0.85;
      
      // Center the map
      const translateX = (rect.width - venue.map.width * initialScale) / 2;
      const translateY = (rect.height - venue.map.height * initialScale) / 2;
      
      setViewState({
        scale: initialScale,
        translateX,
        translateY,
      });
    }
  }, [venue]);

  const handleZoom = useCallback((delta: number) => {
    setViewState(prev => {
      const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale + delta));
      return { ...prev, scale: newScale };
    });
  }, []);

  const handleReset = useCallback(() => {
    if (containerRef.current && venue) {
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      
      const scaleX = rect.width / venue.map.width;
      const scaleY = rect.height / venue.map.height;
      const initialScale = Math.min(scaleX, scaleY, 1) * 0.85;
      
      const translateX = (rect.width - venue.map.width * initialScale) / 2;
      const translateY = (rect.height - venue.map.height * initialScale) / 2;
      
      setViewState({
        scale: initialScale,
        translateX,
        translateY,
      });
    }
  }, [venue]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 && (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'svg')) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - viewState.translateX, y: e.clientY - viewState.translateY });
    }
  }, [viewState.translateX, viewState.translateY]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setViewState(prev => ({
        ...prev,
        translateX: e.clientX - panStart.x,
        translateY: e.clientY - panStart.y,
      }));
    }
  }, [isPanning, panStart]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    handleZoom(delta);
  }, [handleZoom]);

  // Touch handlers for mobile
  const [touchStart, setTouchStart] = useState<{ x: number; y: number; distance?: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setTouchStart({
        x: e.touches[0].clientX - viewState.translateX,
        y: e.touches[0].clientY - viewState.translateY,
      });
    } else if (e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setTouchStart({
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2 - viewState.translateX,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2 - viewState.translateY,
        distance,
      });
    }
  }, [viewState.translateX, viewState.translateY]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStart) return;

    if (e.touches.length === 1) {
      setViewState(prev => ({
        ...prev,
        translateX: e.touches[0].clientX - touchStart.x,
        translateY: e.touches[0].clientY - touchStart.y,
      }));
    } else if (e.touches.length === 2 && touchStart.distance) {
      const newDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scaleDelta = (newDistance - touchStart.distance) * 0.005;
      
      setViewState(prev => ({
        ...prev,
        scale: Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale + scaleDelta)),
        translateX: (e.touches[0].clientX + e.touches[1].clientX) / 2 - touchStart.x,
        translateY: (e.touches[0].clientY + e.touches[1].clientY) / 2 - touchStart.y,
      }));
      
      setTouchStart(prev => prev ? { ...prev, distance: newDistance } : null);
    }
  }, [touchStart]);

  const handleTouchEnd = useCallback(() => {
    setTouchStart(null);
  }, []);

  const handleHover = useCallback((seat: SeatWithDetails | null) => {
    setHoveredSeat(seat);
  }, []);

  const handleFocus = useCallback((seat: SeatWithDetails | null) => {
    setFocusedSeat(seat);
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* Zoom controls */}
      <div className="absolute top-4 left-4 z-40 flex flex-col gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleZoom(ZOOM_STEP)}
          className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleZoom(-ZOOM_STEP)}
          className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          aria-label="Reset view"
        >
          <RotateCcw className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </motion.button>
      </div>

      {/* Pan indicator */}
      {isPanning && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 bg-black/70 text-white rounded-full text-sm flex items-center gap-2">
          <Move className="w-4 h-4" />
          Panning...
        </div>
      )}

      {/* Seat count indicator */}
      <div className="absolute top-4 right-4 z-40 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
        <span className="font-semibold text-gray-900 dark:text-white">{visibleSeats.length.toLocaleString()}</span>
        <span className="text-gray-500"> / {allSeats.length.toLocaleString()} seats visible</span>
      </div>

      {/* Map container */}
      <div
        ref={containerRef}
        className="w-full h-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-gray-900 dark:to-gray-800"
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${venue.map.width} ${venue.map.height}`}
          style={{
            transform: `translate(${viewState.translateX}px, ${viewState.translateY}px) scale(${viewState.scale})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Stage */}
          <g>
            <rect
              x={venue.map.width / 2 - 120}
              y={20}
              width={240}
              height={60}
              rx={8}
              fill="url(#stageGradient)"
              className="drop-shadow-lg"
            />
            <text
              x={venue.map.width / 2}
              y={55}
              textAnchor="middle"
              className="fill-white font-bold text-lg"
              style={{ fontSize: '18px' }}
            >
              STAGE
            </text>
            <defs>
              <linearGradient id="stageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
            </defs>
          </g>

          {/* Seats */}
          {visibleSeats.map((seat) => (
            <Seat
              key={seat.id}
              seat={seat}
              isSelected={isSelected(seat.id)}
              canSelect={canSelectMore}
              showHeatMap={showHeatMap}
              onSelect={onSelectSeat}
              onHover={handleHover}
              onFocus={handleFocus}
            />
          ))}
        </svg>
      </div>

      {/* Seat details tooltip */}
      <SeatDetails 
        seat={displayedSeat} 
        isSelected={displayedSeat ? selectedIds.includes(displayedSeat.id) : false}
      />
    </div>
  );
}
