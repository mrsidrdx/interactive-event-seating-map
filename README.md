# Interactive Event Seating Map

A modern, performant React + TypeScript Next.js 14 application that renders an interactive seating map for event venues. Users can explore the arena, view seat details, and select up to 8 seats with a live summary and subtotal.

## Getting Started

```bash
pnpm install && pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Architecture & Design Decisions

### Performance Optimization
The application is designed to handle **15,000+ seats** while maintaining smooth 60fps interactions. Key optimizations include:

- **Viewport Virtualization**: Only seats visible in the current viewport are rendered, dramatically reducing DOM nodes. The `SeatingMap` component calculates visible bounds and filters seats accordingly.
- **React.memo with Custom Comparator**: The `Seat` component uses memoization with a custom equality function to prevent unnecessary re-renders when parent state changes.
- **SVG over Canvas**: Chose SVG for better accessibility (each seat is a focusable element with ARIA labels) while maintaining good performance through virtualization.
- **Framer Motion**: Used for smooth, GPU-accelerated animations with spring physics for natural-feeling interactions.

### State Management
- **Custom Hooks**: Separated concerns into `useVenueData` (data fetching), `useSelection` (seat selection logic), and `useLocalStorage` (persistence).
- **localStorage Persistence**: Selection state survives page reloads using a custom hook that handles SSR hydration correctly.
- **No External State Library**: Given the app's scope, React's built-in state with custom hooks provides sufficient complexity management without adding bundle size.

### Accessibility
- Full keyboard navigation with Tab/Enter/Space support
- ARIA labels on all interactive elements describing seat details
- Focus indicators with visible outlines
- Screen reader-friendly status announcements
- WCAG 2.1 AA compliant color contrast in both light and dark modes

### Trade-offs
- **SVG vs Canvas**: SVG provides better accessibility but may struggle with 50k+ seats. For larger venues, a Canvas-based approach with a custom hit-testing system would be more performant.
- **Virtualization Simplicity**: Current viewport-based filtering is simple and effective but doesn't handle edge cases like seats partially in view. A more sophisticated approach would use spatial indexing (quadtree).
- **Touch Gestures**: Implemented basic pinch-zoom and pan, but more complex gestures (momentum scrolling, double-tap zoom) would enhance mobile UX.

## Features

- ✅ Load and render venue data from JSON
- ✅ Smooth rendering with 11,000+ seats
- ✅ Mouse click and keyboard seat selection
- ✅ Seat details panel on hover/focus
- ✅ Select up to 8 seats with live subtotal
- ✅ localStorage persistence across reloads
- ✅ Full accessibility (ARIA, keyboard nav, focus management)
- ✅ Responsive design (desktop + mobile)
- ✅ Dark mode toggle (WCAG AA compliant)
- ✅ Heat map toggle (color by price tier)
- ✅ Pan and zoom controls
- ✅ Mobile touch gestures (pinch-zoom, pan)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Why These Libraries?
- **Framer Motion**: Provides declarative, performant animations with spring physics. Essential for the micro-interactions that make the UI feel polished.
- **Lucide React**: Tree-shakeable icon library with consistent design language.
- **clsx + tailwind-merge**: Utility for conditional class names without conflicts.

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Main page component
│   ├── layout.tsx        # Root layout with metadata
│   └── globals.css       # Global styles + Tailwind
├── components/
│   ├── SeatingMap.tsx    # Main map with pan/zoom
│   ├── Seat.tsx          # Individual seat (memoized)
│   ├── SeatDetails.tsx   # Hover/focus tooltip
│   ├── SelectionSummary.tsx # Cart-like selection panel
│   ├── Legend.tsx        # Status/price legend
│   └── Header.tsx        # App header with controls
├── hooks/
│   ├── useVenueData.ts   # Fetch and process venue JSON
│   ├── useSelection.ts   # Seat selection logic
│   └── useLocalStorage.ts # Persistent state hook
├── types/
│   └── venue.ts          # TypeScript interfaces
└── lib/
    └── utils.ts          # Utility functions
```

## Incomplete Features / TODOs

- [ ] End-to-end tests with Playwright
- [ ] Unit tests for hooks and utilities
- [ ] WebSocket integration for live seat status updates
- [ ] "Find N adjacent seats" helper algorithm
- [ ] Momentum-based pan scrolling
- [ ] Section labels on the map
- [ ] Minimap for navigation

## Scripts

```bash
pnpm dev      # Start development server
pnpm build    # Production build
pnpm start    # Start production server
pnpm lint     # Run ESLint
```

## Generating Venue Data

The venue data is pre-generated in `public/venue.json`. To regenerate with different parameters:

```bash
node scripts/generate-venue.js
```

**Built with ❤️ by Sid**
