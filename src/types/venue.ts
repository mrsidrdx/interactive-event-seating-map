export type SeatStatus = 'available' | 'reserved' | 'sold' | 'held';

export interface Seat {
  id: string;
  col: number;
  x: number;
  y: number;
  priceTier: number;
  status: SeatStatus;
}

export interface Row {
  index: number;
  seats: Seat[];
}

export interface SectionTransform {
  x: number;
  y: number;
  scale: number;
}

export interface Section {
  id: string;
  label: string;
  transform: SectionTransform;
  rows: Row[];
}

export interface PriceTier {
  price: number;
  label: string;
  color: string;
}

export interface PriceTiers {
  [key: string]: PriceTier;
}

export interface VenueMap {
  width: number;
  height: number;
}

export interface Venue {
  venueId: string;
  name: string;
  map: VenueMap;
  priceTiers: PriceTiers;
  sections: Section[];
}

export interface SeatWithDetails extends Seat {
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
  price: number;
  tierLabel: string;
  tierColor: string;
}

export interface ViewState {
  scale: number;
  translateX: number;
  translateY: number;
}
