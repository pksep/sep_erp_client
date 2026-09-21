import type { TourStep } from '@/stores/onboarding';

export type ColumnTourSelectors<T extends string | number> = Partial<
  Record<T, string | string[]>
>;

export interface ICreateOrderedTourOptions<T extends string | number> {
  columnSelectors: ColumnTourSelectors<T>;
  footerSelectors?: string[];
  orderedColumns: T[];
  orderedSelectors?: string[];
  stepFilter?: (step: TourStep) => boolean;
  tour: TourStep[];
}

export interface ITourStepMarker {
  index: number;
  left: number;
  title: string;
  top: number;
}
