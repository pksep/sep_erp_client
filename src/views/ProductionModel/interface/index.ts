import type { ComputedRef, Ref } from 'vue';
import type {
  IGetByEquipment,
  ModelEquipment,
  ModelTypeOperation,
  ModelUser
} from '@pksep/zod-shared';
import type {
  ProductionStation,
  ProductionStationKind,
  ProductionModelDimensions,
  ProductionWall,
  ProductionZone
} from '@pksep/zod-shared/dist/production-model';

export interface StationMachineProps {
  kind: ProductionStationKind;
}

export interface GridPoint {
  x: number;
  y: number;
}

/** Результат расстановки в черновике, без изменения общей карты и карточек оборудования. */
export interface EquipmentAutoPlacementResult {
  dimensions: ProductionModelDimensions;
  stations: ProductionStation[];
  addedStations: ProductionStation[];
  alreadyPlaced: number;
  unavailableEquipmentIds: number[];
  unplacedEquipmentIds: number[];
}

/** Связи, которые существующий справочник операций возвращает при light=false. */
export interface ProductionModelOperation extends ModelTypeOperation {
  equipments?: Pick<ModelEquipment, 'id' | 'name'>[];
}

export interface ProductionCanvasProps {
  walls?: ProductionWall[];
  zones?: ProductionZone[];
  dimensions: ProductionModelDimensions;
  stations: ProductionStation[];
  selectedId: string | null;
  editing: boolean;
  placing: ProductionStation | null;
  operationLabels: Record<string, string>;
  activities: Record<string, StationActivity>;
}

export interface ProductionCanvasEmits {
  (event: 'expand', axis: keyof ProductionModelDimensions): void;
  (event: 'add', point: GridPoint): void;
  (event: 'select', id: string | null): void;
  (event: 'place', point: GridPoint): void;
  (event: 'move', id: string, point: GridPoint): void;
  (event: 'rotate', id: string): void;
  (event: 'remove', id: string): void;
}

export interface QueuePosition {
  key: string;
  taskId: number;
  name: string;
  designation: string;
  operation: string;
  remaining: number;
}

export interface StationQueue {
  equipment: EquipmentQueuePosition[];
  user: QueuePosition[];
  equipmentError: boolean;
  userError: boolean;
  updatedAt: string | null;
}

export interface EquipmentQueuePosition extends QueuePosition {
  image: string;
  startTime: string | null;
  calculatedCreateTime: string | null;
}

/** startTime уже возвращается API ПЗ, но отсутствует в установленной общей декларации. */
export interface ProductionModelEquipmentPosition extends IGetByEquipment {
  startTime?: Date | string | null;
}

export interface StationActivity {
  status: 'busy' | 'idle' | 'unknown' | 'loading';
  label: string;
  description: string;
  positionLabel: string;
  position: EquipmentQueuePosition | null;
  queue: EquipmentQueuePosition[];
  href: string | null;
}

export interface StationQueuePreviewProps {
  activity: StationActivity;
  operationLabel: string;
}

export interface StationQueueTooltip {
  hint: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface StationActivityCardProps {
  activity: StationActivity;
  stationName: string;
}

export interface ProductionModelData {
  equipment: Ref<ModelEquipment[]>;
  users: Ref<ModelUser[]>;
  operations: Ref<ProductionModelOperation[]>;
  catalogsLoading: Ref<boolean>;
  catalogsError: Ref<boolean>;
  queues: Ref<Record<string, StationQueue>>;
  refreshing: Ref<boolean>;
  refresh: () => Promise<void>;
  loadCatalogs: () => Promise<void>;
}

export interface ProductionModelDataOptions {
  stations: Ref<ProductionStation[]>;
  canViewTasks: ComputedRef<boolean>;
}

export interface CanvasDrag {
  pointerId: number;
  stationId: string | null;
  start: GridPoint;
  initialPan: GridPoint;
  moved: boolean;
  candidate: ProductionStation | null;
}
