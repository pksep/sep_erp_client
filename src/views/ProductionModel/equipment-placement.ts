import { v4 as uuid } from 'uuid';
import type { ModelEquipment } from '@pksep/zod-shared';
import {
  DEFAULT_PRODUCTION_MODEL_DIMENSIONS,
  PRODUCTION_MODEL_MAX_SIZE,
  PRODUCTION_MODEL_EXPANSION_STEP,
  ProductionStationKindSchema,
  ProductionStationSchema,
  canPlaceStation,
  stationFootprint,
  type ProductionStation,
  type ProductionModelDimensions,
  type ProductionWall
} from '@pksep/zod-shared/dist/production-model';
import type { EquipmentAutoPlacementResult } from './interface';

/** Размеры плашки и станка с проходом в изометрической проекции, независимо от масштаба. */
export const hasVisualClearance = (
  station: ProductionStation,
  other: ProductionStation
): boolean => {
  const size = stationFootprint(station);
  const otherSize = stationFootprint(other);
  const dx = station.x + size.width / 2 - other.x - otherSize.width / 2;
  const dy = station.y + size.depth / 2 - other.y - otherSize.depth / 2;

  return Math.abs((dx - dy) * 28) >= 234 || Math.abs((dx + dy) * 14) >= 224;
};

/** Ограничение действующего контракта общей планировки. */
export const MAX_PRODUCTION_STATIONS = 60;

/** Общий размер нового оборудования для подсветки и размещения; id и имя заполняются после выбора. */
export const equipmentPlacementDefaults: Readonly<ProductionStation> =
  Object.freeze({
    id: '',
    name: '',
    kind: 'generic',
    taskScope: 'metall',
    x: 0,
    y: 0,
    width: 3,
    depth: 2,
    rotation: 0,
    equipmentId: null,
    userId: null,
    operationTypeId: null
  });

/** Единое создание места из карточки для ручного выбора и автоматической расстановки. */
export const createEquipmentStation = (
  item: ModelEquipment
): ProductionStation | null => {
  if (item?.ban || typeof item?.name !== 'string' || !item.name.trim())
    return null;

  // Старые карточки без превью по-прежнему используют стандартный вид станка.
  const preview = ProductionStationKindSchema.safeParse(
    'previewKind' in item ? item.previewKind : undefined
  );
  const result = ProductionStationSchema.safeParse({
    ...equipmentPlacementDefaults,
    id: uuid(),
    name: item.name
      .trim()
      .slice(0, ProductionStationSchema.shape.name.maxLength ?? undefined),
    kind: preview.success ? preview.data : 'generic',
    equipmentId: item.id
  });

  return result.success ? result.data : null;
};

/** Учитывает не только ячейки, но и плашки над станками: тесная упаковка не используется. */
const findFreePosition = (
  station: ProductionStation,
  stations: readonly ProductionStation[],
  dimensions: ProductionModelDimensions,
  walls: readonly ProductionWall[]
): ProductionStation | null => {
  for (let y = 0; y < dimensions.rows; y += 1) {
    for (let x = 0; x < dimensions.columns; x += 1) {
      const candidate = { ...station, x, y };

      if (
        canPlaceStation(candidate, stations, dimensions, walls) &&
        stations.every(other => hasVisualClearance(candidate, other))
      )
        return candidate;
    }
  }

  return null;
};

/** Собирает пробную расстановку, не меняя переданные места или размеры оборудования. */
const placeEquipmentBatch = (
  pending: readonly ProductionStation[],
  currentStations: readonly ProductionStation[],
  currentDimensions: ProductionModelDimensions,
  walls: readonly ProductionWall[]
): Pick<
  EquipmentAutoPlacementResult,
  'stations' | 'addedStations' | 'unplacedEquipmentIds' | 'dimensions'
> => {
  const stations = [...currentStations];
  const dimensions = { ...currentDimensions };
  const addedStations: ProductionStation[] = [];
  const unplacedEquipmentIds: number[] = [];

  for (const station of pending) {
    let candidate =
      stations.length < MAX_PRODUCTION_STATIONS
        ? findFreePosition(station, stations, dimensions, walls)
        : null;

    // Поле растёт только при нехватке места; старые координаты не меняются.
    while (
      !candidate &&
      stations.length < MAX_PRODUCTION_STATIONS &&
      (dimensions.columns < PRODUCTION_MODEL_MAX_SIZE ||
        dimensions.rows < PRODUCTION_MODEL_MAX_SIZE)
    ) {
      const axis =
        dimensions.columns <= dimensions.rows &&
        dimensions.columns < PRODUCTION_MODEL_MAX_SIZE
          ? 'columns'
          : dimensions.rows < PRODUCTION_MODEL_MAX_SIZE
            ? 'rows'
            : 'columns';
      dimensions[axis] = Math.min(
        PRODUCTION_MODEL_MAX_SIZE,
        dimensions[axis] + PRODUCTION_MODEL_EXPANSION_STEP
      );
      candidate = findFreePosition(station, stations, dimensions, walls);
    }

    if (!candidate) {
      unplacedEquipmentIds.push(station.equipmentId);
      continue;
    }

    stations.push(candidate);
    addedStations.push(candidate);
  }

  return { stations, addedStations, unplacedEquipmentIds, dimensions };
};

/** Дополняет карту оборудованием из штатного списка активных ПЗ, не переставляя существующее. */
export const placeActiveEquipment = (
  activeEquipmentIds: readonly number[],
  equipment: readonly ModelEquipment[],
  currentStations: readonly ProductionStation[],
  dimensions: ProductionModelDimensions = DEFAULT_PRODUCTION_MODEL_DIMENSIONS,
  walls: readonly ProductionWall[] = []
): EquipmentAutoPlacementResult => {
  const pending: ProductionStation[] = [];
  const unavailableEquipmentIds: number[] = [];
  const equipmentById = new Map(equipment.map(item => [item.id, item]));
  const placedIds = new Set(
    currentStations.map(station => station.equipmentId)
  );
  let alreadyPlaced = 0;

  for (const id of new Set(activeEquipmentIds)) {
    if (placedIds.has(id)) {
      alreadyPlaced += 1;
      continue;
    }

    const item = equipmentById.get(id);
    const station = item ? createEquipmentStation(item) : null;

    if (!station) {
      unavailableEquipmentIds.push(id);
      continue;
    }

    pending.push(station);
  }

  const result = placeEquipmentBatch(
    pending,
    currentStations,
    dimensions,
    walls
  );

  return {
    ...result,
    alreadyPlaced,
    unavailableEquipmentIds
  };
};
