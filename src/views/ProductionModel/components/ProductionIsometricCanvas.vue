<template>
  <div class="factory-canvas" data-testid="ProductionModel-Canvas">
    <svg
      ref="svg"
      aria-label="Изометрическая карта производства (резервный обзор)"
      class="factory-scene"
      viewBox="0 0 1160 640"
      @lostpointercapture="cancelDrag"
      @pointercancel="cancelDrag"
      @pointerdown="pointerDown"
      @pointerleave="hover = null"
      @pointermove="pointerMove"
      @pointerup="pointerUp"
      @wheel.prevent="wheelZoom"
    >
      <g
        ref="world"
        :transform="`translate(${pan.x} ${pan.y}) translate(580 320) scale(${fitScale * zoom}) translate(${-fieldCenter.x} ${-fieldCenter.y})`"
      >
        <path class="floor-side" :d="floorSides" />
        <polygon
          v-for="cell in cells"
          :key="`${cell.x}-${cell.y}`"
          class="floor-cell"
          :aria-label="
            cell.available
              ? `Добавить оборудование: столбец ${cell.x + 1}, ряд ${cell.y + 1}`
              : undefined
          "
          :class="{ 'is-addable': cell.available }"
          :data-cell="`${cell.x}-${cell.y}`"
          :points="cell.points"
          :role="cell.available ? 'button' : undefined"
          :tabindex="cell.available ? 0 : undefined"
          @blur="hover = null"
          @focus="hover = { x: cell.x, y: cell.y }"
          @keydown.enter.stop.prevent="requestEquipment(cell)"
          @keydown.space.stop.prevent="requestEquipment(cell)"
        />
        <g class="floor-architecture" pointer-events="none">
          <g v-for="zone in zones" :key="zone.id">
            <polygon
              fill-opacity="0.22"
              :fill="zone.color"
              :points="polygon(zone.x, zone.y, zone.width, zone.depth)"
            />
            <text
              fill="var(--text-primary)"
              text-anchor="middle"
              :x="project(zone.x + zone.width / 2, zone.y + 0.5).x"
              :y="project(zone.x + zone.width / 2, zone.y + 0.5).y"
            >
              {{ zone.name }}
            </text>
          </g>
          <path
            v-for="wall in walls"
            :key="wall.id"
            fill="var(--surface-overlay)"
            stroke="var(--text-secondary)"
            stroke-width="2"
            :d="wallPath(wall)"
          />
        </g>
        <g v-if="addSpace" aria-hidden="true" class="add-space">
          <polygon :points="footprintPoints(addSpace)" />
          <g
            :transform="`translate(${stationCenter(addSpace).x} ${stationCenter(addSpace).y})`"
          >
            <circle r="12" />
            <path d="M-5 0H5 M0-5V5" />
          </g>
        </g>
        <g class="axis-labels">
          <text
            v-for="index in dimensions.columns"
            :key="`x${index}`"
            :x="project(index - 0.5, -0.55).x"
            :y="project(index - 0.5, -0.55).y"
          >
            {{ index }}
          </text>
          <text
            v-for="index in dimensions.rows"
            :key="`y${index}`"
            :x="project(-0.7, index - 0.5).x"
            :y="project(-0.7, index - 0.5).y"
          >
            {{ index }}
          </text>
        </g>
        <g
          v-if="editing"
          class="field-expansion"
          @click.stop
          @pointerdown.stop
          @pointerup.stop
        >
          <g
            v-for="edge in expansionEdges"
            :key="edge.axis"
            :transform="`translate(${edge.point.x} ${edge.point.y}) scale(${1 / (fitScale * zoom)})`"
          >
            <foreignObject height="44" width="44" x="-22" y="-22">
              <button
                type="button"
                :aria-label="edge.label"
                :data-testid="`ProductionModel-Expand-${edge.axis}`"
                :disabled="dimensions[edge.axis] >= PRODUCTION_MODEL_MAX_SIZE"
                :title="edge.label"
                @click="emit('expand', edge.axis)"
              >
                <YIcon
                  aria-hidden="true"
                  height="20"
                  name="plus"
                  viewBox="0 0 24 24"
                  width="20"
                />
              </button>
            </foreignObject>
          </g>
        </g>
        <g
          v-for="station in sortedStations"
          :key="station.id"
          class="station"
          :class="{
            selected: station.id === selectedId,
            dragging: drag?.stationId === station.id && drag.moved
          }"
          :data-station-id="station.id"
        >
          <g
            class="station-visual"
            role="button"
            tabindex="0"
            :aria-label="station.name"
            :aria-pressed="station.id === selectedId"
            @keydown.enter.prevent="emit('select', station.id)"
            @keydown.space.prevent="emit('select', station.id)"
          >
            <title>
              {{ station.name }} · {{ operationLabels[station.id] }}
            </title>
            <polygon class="station-base" :points="footprintPoints(station)" />
            <g :transform="machineTransform(station)">
              <StationMachine :kind="station.kind" />
            </g>
            <g
              v-if="station.userId"
              class="worker"
              :transform="`translate(${stationCenter(station).x + 36} ${stationCenter(station).y + 20})`"
            >
              <circle cy="-16" r="6" />
              <path d="M-8,2 V-5 Q0,-15 8,-5 V2Z" />
            </g>
          </g>
        </g>
        <polygon
          v-if="ghost"
          class="placement-ghost"
          :class="{ invalid: !validGhost }"
          :points="footprintPoints(ghost)"
        />
        <g class="station-labels-layer">
          <component
            :is="activities[station.id]?.href ? 'a' : 'g'"
            v-for="station in sortedStations"
            :key="station.id"
            class="station-queue-link"
            rel="noopener noreferrer"
            target="_blank"
            :aria-label="
              activities[station.id]?.href
                ? `Открыть ПЗ оборудования ${station.name} в новой вкладке`
                : undefined
            "
            :class="{ selected: station.id === selectedId }"
            :href="activities[station.id]?.href || undefined"
            @click.stop
            @keydown.stop
            @pointerdown.stop
            @pointerup.stop
          >
            <title v-if="!activities[station.id]?.queue.length">
              {{ station.name }} · {{ operationLabels[station.id] }}.
              {{ activities[station.id]?.description }}
            </title>
            <g
              class="station-label"
              :transform="`translate(${stationCenter(station).x} ${stationCenter(station).y - 105})`"
            >
              <rect height="48" rx="7" width="210" x="-105" y="-24" />
              <text class="station-name" x="-95" y="-9">
                {{
                  shorten(
                    operationLabels[station.id] || 'Операция не указана',
                    22
                  )
                }}
              </text>
              <circle
                class="station-status-dot"
                cx="94"
                cy="-13"
                r="4"
                :aria-label="activities[station.id]?.label || 'Загрузка ПЗ…'"
                :class="`is-${activities[station.id]?.status || 'unknown'}`"
              >
                <title>
                  {{ activities[station.id]?.label || 'Загрузка ПЗ…' }}
                </title>
              </circle>
              <foreignObject
                v-if="activities[station.id]?.queue.length"
                class="station-queue-preview-container"
                height="26"
                width="190"
                x="-95"
                y="-4"
              >
                <StationQueuePreview
                  :activity="activities[station.id]"
                  :operation-label="
                    operationLabels[station.id] || 'Операция не указана'
                  "
                />
              </foreignObject>
              <text
                v-else
                class="station-status"
                y="13"
                :class="`is-${activities[station.id]?.status || 'unknown'}`"
              >
                {{ activities[station.id]?.label || 'Загрузка ПЗ…' }}
              </text>
            </g>
          </component>
        </g>
        <!-- Последний слой сохраняет кнопки поверх любого оборудования. -->
        <g v-if="editing" class="station-actions-layer selected">
          <template v-for="station in sortedStations" :key="station.id">
            <foreignObject
              v-if="station.id === selectedId"
              class="station-actions"
              height="36"
              width="92"
              :x="stationCenter(station).x - 46"
              :y="stationCenter(station).y + 46"
              @click.stop
              @keydown.stop
              @pointerdown.stop
              @pointerup.stop
            >
              <div
                class="station-action-bar"
                xmlns="http://www.w3.org/1999/xhtml"
              >
                <button
                  title="Повернуть оборудование"
                  type="button"
                  :aria-label="`Повернуть ${station.name}`"
                  :data-testid="`ProductionModel-Rotate-${station.id}`"
                  @click="emit('rotate', station.id)"
                >
                  <YIcon
                    aria-hidden="true"
                    height="18"
                    name="refresh"
                    width="18"
                  />
                </button>
                <button
                  class="station-remove"
                  title="Удалить с карты"
                  type="button"
                  :aria-label="`Удалить с карты ${station.name}`"
                  :data-testid="`ProductionModel-Remove-${station.id}`"
                  @click="emit('remove', station.id)"
                >
                  <YIcon
                    aria-hidden="true"
                    height="18"
                    name="trash"
                    width="18"
                  />
                </button>
              </div>
            </foreignObject>
          </template>
        </g>
      </g>
    </svg>
    <StationActivityCard
      v-if="selectedStation && activities[selectedStation.id]"
      class="selected-activity"
      :activity="activities[selectedStation.id]"
      :station-name="selectedStation.name"
    />
    <div v-if="placing" class="placement-hint" role="status">
      Выберите свободную ячейку для «{{ placing.name }}»
    </div>
    <div aria-label="Масштаб карты" class="canvas-tools">
      <button
        aria-label="Уменьшить масштаб"
        type="button"
        @click="changeZoom(-0.15)"
      >
        −
      </button>
      <span>{{ Math.round(zoom * 100) }}%</span>
      <button
        aria-label="Увеличить масштаб"
        type="button"
        @click="changeZoom(0.15)"
      >
        +
      </button>
      <button
        aria-label="Сбросить масштаб"
        class="fit-button"
        title="Сбросить масштаб"
        type="button"
        @click="resetView"
      >
        <YIcon aria-hidden="true" height="18" name="search-normal" width="18" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  canPlaceStation,
  PRODUCTION_MODEL_MAX_SIZE,
  stationFootprint,
  type ProductionStation,
  type ProductionWall
} from '@pksep/zod-shared/dist/production-model';
import type {
  CanvasDrag,
  GridPoint,
  ProductionCanvasEmits,
  ProductionCanvasProps
} from '../interface';
import StationMachine from './StationMachine.vue';
import StationActivityCard from './StationActivityCard.vue';
import StationQueuePreview from './StationQueuePreview.vue';
import { equipmentPlacementDefaults } from '../equipment-placement';

const props = defineProps<ProductionCanvasProps>();
const emit = defineEmits<ProductionCanvasEmits>();
const svg = ref<SVGSVGElement | null>(null);
const world = ref<SVGGElement | null>(null);
const zoom = ref(1);
const pan = reactive<GridPoint>({ x: 0, y: 0 });
const drag = ref<CanvasDrag | null>(null);
const hover = ref<GridPoint | null>(null);

/** Изометрическая проекция одинаковых ячеек без WebGL и сторонних ресурсов. */
const project = (x: number, y: number): GridPoint => ({
  x: 520 + (x - y) * 28,
  y: 115 + (x + y) * 14
});

/** Разрез стены остаётся видимым и в резервном режиме без WebGL. */
const wallPath = (wall: ProductionWall): string => {
  const start = project(wall.x1, wall.y1);
  const end = project(wall.x2, wall.y2);

  return `M${start.x},${start.y} L${end.x},${end.y} L${end.x},${end.y - 25} L${start.x},${start.y - 25}Z`;
};

/** Контур прямоугольника в координатах сетки. */
const polygon = (x: number, y: number, width: number, depth: number): string =>
  [
    [x, y],
    [x + width, y],
    [x + width, y + depth],
    [x, y + depth]
  ]
    .map(([column, row]) => {
      const point = project(column, row);
      return `${point.x},${point.y}`;
    })
    .join(' ');

const fieldCenter = computed(() =>
  project(props.dimensions.columns / 2, props.dimensions.rows / 2)
);
const fitScale = computed(() =>
  Math.min(
    1,
    1000 / ((props.dimensions.columns + props.dimensions.rows) * 28 + 120),
    620 / ((props.dimensions.columns + props.dimensions.rows) * 14 + 160)
  )
);
const expansionEdges = computed(() => [
  {
    axis: 'columns' as const,
    label: 'Добавить 4 столбца поля',
    point: project(props.dimensions.columns + 1.5, props.dimensions.rows / 2)
  },
  {
    axis: 'rows' as const,
    label: 'Добавить 4 ряда поля',
    point: project(props.dimensions.columns / 2, props.dimensions.rows + 1.5)
  }
]);
const floorCells = computed(() =>
  Array.from(
    { length: props.dimensions.columns * props.dimensions.rows },
    (_, index) => ({
      x: index % props.dimensions.columns,
      y: Math.floor(index / props.dimensions.columns),
      points: polygon(
        index % props.dimensions.columns,
        Math.floor(index / props.dimensions.columns),
        1,
        1
      )
    })
  )
);

/** Тот же размер и каноническая проверка, что при добавлении и серверном сохранении. */
const canAddAt = (point: GridPoint): boolean =>
  props.editing &&
  !props.placing &&
  props.stations.length < 60 &&
  canPlaceStation(
    { ...equipmentPlacementDefaults, x: point.x, y: point.y },
    props.stations,
    props.dimensions,
    props.walls
  );

const cells = computed(() =>
  floorCells.value.map(cell => ({ ...cell, available: canAddAt(cell) }))
);
const addSpace = computed(() =>
  hover.value && !drag.value && canAddAt(hover.value)
    ? { ...equipmentPlacementDefaults, ...hover.value }
    : null
);

/** Клик/Enter по свободной области открывает штатный выбор, не создавая оборудование. */
const requestEquipment = (point: GridPoint): void => {
  if (!canAddAt(point)) return;

  emit('add', { x: point.x, y: point.y });
  hover.value = null;
};
const floorSides = computed(() => {
  const right = project(props.dimensions.columns, 0);
  const bottom = project(props.dimensions.columns, props.dimensions.rows);
  const left = project(0, props.dimensions.rows);

  return `M${right.x},${right.y} L${bottom.x},${bottom.y} L${left.x},${left.y} L${left.x},${left.y + 15} L${bottom.x},${bottom.y + 15} L${right.x},${right.y + 15}Z`;
});
const sortedStations = computed(() =>
  [...props.stations].sort((a, b) => a.x + a.y - (b.x + b.y))
);
const selectedStation = computed(() =>
  props.stations.find(station => station.id === props.selectedId)
);
const ghost = computed(
  () =>
    drag.value?.candidate ??
    (props.placing && hover.value ? { ...props.placing, ...hover.value } : null)
);
const validGhost = computed(
  () =>
    ghost.value &&
    canPlaceStation(ghost.value, props.stations, props.dimensions, props.walls)
);

/** Центр учитывает занимаемые ячейки после поворота. */
const stationCenter = (station: ProductionStation): GridPoint => {
  const size = stationFootprint(station);

  return project(station.x + size.width / 2, station.y + size.depth / 2);
};

/** Подсветка показывает реальную площадь места, а не размер иллюстрации. */
const footprintPoints = (station: ProductionStation): string => {
  const size = stationFootprint(station);

  return polygon(station.x, station.y, size.width, size.depth);
};

/** Разворачивает объёмный символ вместе с его занимаемой площадью. */
const machineTransform = (station: ProductionStation): string => {
  const center = stationCenter(station);
  const scale = Math.min(1.1, (station.width + station.depth) / 4.5);

  return `translate(${center.x} ${center.y}) scale(${station.rotation === 90 ? -scale : scale} ${scale})`;
};

/** Сокращение влияет только на плашку; полные названия операций остаются в title. */
const shorten = (value: string, max: number): string =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value;

/** Переводит указатель в SVG с учётом масштаба, панорамирования и размеров экрана. */
const pointerPoint = (
  event: PointerEvent,
  target: SVGGraphicsElement | null
): GridPoint | null => {
  const matrix = target?.getScreenCTM();
  if (!matrix) return null;

  return new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse()
  );
};

/** Обратная изометрическая проекция выбирает именно ячейку под указателем. */
const pointerCell = (event: PointerEvent): GridPoint | null => {
  const point = pointerPoint(event, world.value);
  if (!point) return null;

  return {
    x: Math.floor(((point.x - 520) / 28 + (point.y - 115) / 14) / 2),
    y: Math.floor(((point.y - 115) / 14 - (point.x - 520) / 28) / 2)
  };
};

/** Захват указателя оставляет перетаскивание управляемым и за границами canvas. */
const pointerDown = (event: PointerEvent): void => {
  if (event.button !== 0) return;

  const target =
    event.target instanceof Element
      ? event.target.closest('[data-station-id]')
      : null;
  const stationId = target?.getAttribute('data-station-id') ?? null;
  const start = pointerPoint(event, svg.value);
  if (!start) return;

  drag.value = {
    pointerId: event.pointerId,
    stationId,
    start,
    initialPan: { ...pan },
    moved: false,
    candidate: null
  };
  svg.value?.setPointerCapture(event.pointerId);
};

/** Предпросмотр переноса не меняет сохранённую планировку до отпускания мыши. */
const pointerMove = (event: PointerEvent): void => {
  // Не рисуем плюс поверх станков, их плашек или за пределами доски.
  const overFloor =
    event.target instanceof Element && event.target.matches('.floor-cell');
  hover.value =
    drag.value || props.placing || overFloor ? pointerCell(event) : null;
  const current = drag.value;
  const point = pointerPoint(event, svg.value);
  if (!current || !point || current.pointerId !== event.pointerId) return;

  const dx = point.x - current.start.x;
  const dy = point.y - current.start.y;
  current.moved ||= Math.hypot(dx, dy) > 5;
  if (!current.moved || props.placing) return;

  if (current.stationId && props.editing) {
    const station = props.stations.find(item => item.id === current.stationId);
    if (station && hover.value)
      current.candidate = { ...station, ...hover.value };
  } else if (!current.stationId) {
    pan.x = current.initialPan.x + dx;
    pan.y = current.initialPan.y + dy;
  }
};

/** Родитель повторно валидирует перенос, а сервер проверяет его при сохранении. */
const pointerUp = (event: PointerEvent): void => {
  const current = drag.value;
  if (!current || current.pointerId !== event.pointerId) return;

  // Сначала освобождаем жест, чтобы открываемая модалка не оставила захват мыши на карте.
  cancelDrag();

  if (current.candidate && current.moved) {
    emit('move', current.candidate.id, {
      x: current.candidate.x,
      y: current.candidate.y
    });
  } else if (!current.moved) {
    if (current.stationId) emit('select', current.stationId);
    else if (props.placing) {
      const cell = pointerCell(event);
      if (cell) emit('place', cell);
    } else {
      // Клик по фону снимает выбор; перенос, размещение и действия станка сюда не попадают.
      if (props.editing && props.selectedId !== null) emit('select', null);

      const cell = pointerCell(event);
      if (cell) requestEquipment(cell);
    }
  }
};

/** Отмена жеста не сохраняет промежуточную позицию. */
const cancelDrag = (): void => {
  const pointerId = drag.value?.pointerId;
  drag.value = null;
  if (pointerId !== undefined && svg.value?.hasPointerCapture(pointerId))
    svg.value.releasePointerCapture(pointerId);
};

/** Ограничивает масштаб, сохраняя доступность кнопки сброса. */
const changeZoom = (delta: number): void => {
  zoom.value = Math.max(0.5, Math.min(8, zoom.value + delta));
};

/** Колёсико над картой меняет масштаб без Ctrl; вне карты страница прокручивается как прежде. */
const wheelZoom = (event: WheelEvent): void => {
  // Горизонтальный жест без вертикальной прокрутки не меняет масштаб.
  if (event.deltaY === 0) return;

  changeZoom(event.deltaY > 0 ? -0.1 : 0.1);
};

/** Возвращает камеру, не затрагивая расположение оборудования. */
const resetView = (): void => {
  zoom.value = 1;
  pan.x = 0;
  pan.y = 0;
};
</script>

<style scoped>
.factory-canvas {
  position: relative;
  min-width: 0;
  min-height: 320px;
  /* Высота резервного вида совпадает с 3D: действия остаются под картой. */
  height: calc(100dvh - 210px);
  overflow: hidden;
  background: var(--surface-main);
  font-family: inherit;
}
.factory-scene {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.factory-scene:active {
  cursor: grabbing;
}
.factory-scene:focus,
.factory-scene:focus-visible {
  outline: none;
  box-shadow: none;
}
.floor-cell {
  fill: var(--surface-overlay);
  stroke: var(--border-table);
  stroke-width: 0.7;
  /* SVG-фокус рисуем контуром ячейки, без прямоугольной рамки браузера при клике. */
  outline: none;
}
.floor-cell.is-addable {
  cursor: pointer;
}
.floor-cell:focus-visible {
  stroke: var(--text-link);
  stroke-width: 2;
}
.add-space {
  pointer-events: none;
}
.add-space > polygon {
  fill: color-mix(in srgb, var(--text-primary) 14%, transparent);
  stroke: var(--text-link);
  stroke-width: 2;
}
.add-space circle {
  fill: var(--surface-overlay);
  stroke: var(--text-link);
  stroke-width: 1.5;
}
.add-space path {
  fill: none;
  stroke: var(--text-link);
  stroke-width: 2;
  stroke-linecap: round;
}
.floor-side {
  fill: var(--surface-brand);
  stroke: var(--border-table);
}
.field-expansion button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--border-hover);
  border-radius: 8px;
  background: var(--surface-overlay);
  color: var(--text-link);
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
}
.field-expansion button :deep(.icon-yui-kit) {
  display: block;
}
.field-expansion button:hover {
  background: var(--surface-brand);
  border-color: var(--text-link);
}
.field-expansion button:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: -3px;
}
.field-expansion button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.axis-labels {
  font-size: 10px;
  fill: var(--text-secondary);
  text-anchor: middle;
}
.station-visual {
  cursor: pointer;
  outline: none;
}
.station-base {
  fill: color-mix(in srgb, var(--surface-brand) 55%, var(--surface-overlay));
  stroke: var(--border-hover);
  stroke-width: 1;
}
.selected .station-base,
.station-visual:focus-visible .station-base {
  fill: var(--surface-brand);
  stroke: var(--text-link);
  stroke-width: 3;
}
.station:hover .station-base {
  stroke: var(--text-link);
}
.dragging {
  opacity: 0.4;
}
.station-label {
  text-anchor: middle;
}
.station-queue-link[href] {
  cursor: pointer;
}
.station-queue-link:focus-visible .station-label rect {
  stroke: var(--text-link);
  stroke-width: 3;
}
.station-status {
  fill: var(--text-secondary);
  font-size: 11px;
}
.station-status.is-busy {
  fill: var(--status-success);
}
.station-status.is-idle {
  fill: var(--status-error);
}
.station-status-dot {
  fill: var(--text-secondary);
}
.station-status-dot.is-busy {
  fill: var(--status-success);
}
.station-status-dot.is-idle {
  fill: var(--status-error);
}
.selected-activity {
  position: absolute;
  left: 18px;
  bottom: 18px;
  width: min(320px, calc(100% - 36px));
  max-height: calc(100% - 36px);
  box-sizing: border-box;
  overflow-y: auto;
}
.station-label rect {
  fill: var(--surface-overlay);
  stroke: var(--border-table);
}
.selected .station-label rect {
  stroke: var(--text-link);
}
.station-name {
  text-anchor: start;
  fill: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}
.station-action-bar {
  display: flex;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--border-table);
  border-radius: 7px;
  background: var(--surface-overlay);
}
.selected .station-action-bar {
  border-color: var(--text-link);
}
.station-action-bar button {
  display: grid;
  place-items: center;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}
.station-action-bar button + button {
  border-left: 1px solid var(--border-table);
}
.station-action-bar button:hover {
  background: var(--surface-brand);
  color: var(--text-link);
}
.station-action-bar .station-remove:hover {
  color: var(--status-error);
}
.station-action-bar button:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: -3px;
}
.worker {
  fill: var(--text-link);
  stroke: var(--surface-overlay);
  stroke-width: 1.5;
}
.placement-ghost {
  fill: var(--text-link);
  fill-opacity: 0.25;
  stroke: var(--text-link);
  stroke-width: 2;
  pointer-events: none;
}
.placement-ghost.invalid {
  fill: var(--text-secondary);
  stroke: var(--text-primary);
  stroke-dasharray: 4;
}
.canvas-tools {
  position: absolute;
  bottom: 18px;
  right: 18px;
  display: flex;
  align-items: center;
  background: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 8px;
  overflow: hidden;
  font-size: 12px;
}
.canvas-tools button {
  height: 34px;
  min-width: 34px;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 18px;
}
.canvas-tools .fit-button {
  display: grid;
  place-items: center;
  padding: 0 8px;
  border-left: 1px solid var(--border-table);
}
.canvas-tools button:hover {
  background: var(--surface-brand);
}
.placement-hint {
  position: absolute;
  top: 52px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--surface-overlay);
  border: 1px solid var(--text-link);
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 12px;
  pointer-events: none;
  max-width: 85%;
}
</style>
