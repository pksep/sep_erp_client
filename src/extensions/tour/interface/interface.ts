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

export interface ITourStepHighlight {
  borderRadius: string;
  height: number;
  index: number;
  left: number;
  target: Element;
  title: string;
  top: number;
  width: number;
}

export interface ITourTargetVisibleBounds {
  bottom: number;
  left: number;
  right: number;
  top: number;
}
