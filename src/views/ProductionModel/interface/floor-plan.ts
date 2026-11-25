import type {
  ProductionModelDimensions,
  ProductionStation,
  ProductionWall,
  ProductionZone
} from '@pksep/zod-shared/dist/production-model';
import type { GridPoint } from './index';

export interface FloorPlanArchitecture {
  walls: ProductionWall[];
  zones: ProductionZone[];
}

export interface FloorPlanProps extends FloorPlanArchitecture {
  dimensions: ProductionModelDimensions;
  stations: ProductionStation[];
  disabled: boolean;
}

export type FloorPlanTool = 'select' | 'wall' | 'zone';

export interface FloorPlanSelection {
  kind: 'wall' | 'zone';
  id: string;
}

export interface FloorPlanGesture {
  pointerId: number;
  start: GridPoint;
  end: GridPoint;
  selection: FloorPlanSelection | null;
}
