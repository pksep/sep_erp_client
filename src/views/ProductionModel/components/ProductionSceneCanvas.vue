<template>
  <div
    class="factory-canvas"
    data-testid="ProductionModel-Canvas"
    :class="{ 'is-navigating': frozenLabels !== null }"
    :data-view-mode="viewMode"
  >
    <div
      ref="host"
      aria-describedby="scene-help"
      aria-label="Карта производства"
      class="scene-host"
      role="application"
      tabindex="0"
      @keydown="keyboard"
      @lostpointercapture="cancelGesture"
      @pointercancel.capture="cancelGesture"
      @pointerdown.capture="pointerDown"
      @pointerleave="clearHover"
      @pointermove.capture="pointerMove"
      @pointerup.capture="pointerUp"
    />
    <span id="scene-help" class="sr-only">
      В 3D перетащите фон для поворота, правой кнопкой — для сдвига. На плане
      перетаскивание фона сдвигает карту. Колёсико меняет масштаб. В редакторе
      перетащите станок или нажмите свободное место. Стрелки выбирают ячейку,
      Enter добавляет оборудование, Escape отменяет перенос.
    </span>
    <svg aria-hidden="true" class="label-leaders">
      <line
        v-for="label in labels"
        :key="label.id"
        :x1="label.point.x"
        :x2="label.left + label.width / 2"
        :y1="label.point.y"
        :y2="label.top + label.height"
      />
    </svg>
    <div
      v-for="zone in frame.zones?.filter(item => item.visible)"
      :key="zone.id"
      class="scene-zone-name"
      :style="{ left: `${zone.point.x}px`, top: `${zone.point.y}px` }"
    >
      {{ zone.name }}
    </div>
    <component
      :is="activities[label.id]?.href ? 'a' : 'div'"
      v-for="label in labels"
      :key="label.id"
      class="station-queue-link"
      rel="noopener noreferrer"
      target="_blank"
      :aria-label="
        'Открыть ПЗ оборудования ' + stationName(label.id) + ' в новой вкладке'
      "
      :class="{ compact: label.compact, selected: label.id === selectedId }"
      :data-station-id="label.id"
      :href="activities[label.id]?.href || undefined"
      :style="{
        left: label.left + 'px',
        top: label.top + 'px',
        width: label.width + 'px',
        height: label.height + 'px',
        '--expand-offset': Math.min(0, viewport.x - label.left - 202) + 'px'
      }"
      @click.stop
      @pointerdown.stop
      @pointerup.stop
    >
      <div class="station-label">
        <div
          class="station-label-heading"
          :title="stationName(label.id) + ' · ' + operationLabels[label.id]"
        >
          <span>{{ operationLabels[label.id] || 'Операция не указана' }}</span>
          <i
            class="station-status-dot"
            :aria-label="activities[label.id]?.label"
            :class="'is-' + (activities[label.id]?.status || 'unknown')"
            :title="activities[label.id]?.label"
          />
        </div>
        <StationQueuePreview
          v-if="activities[label.id]?.queue.length"
          :activity="activities[label.id]"
          :operation-label="operationLabels[label.id]"
        />
        <span v-else class="station-status">{{
          activities[label.id]?.label || 'Загрузка ПЗ…'
        }}</span>
      </div>
    </component>
    <button
      v-for="anchor in frame.anchors.filter(item => item.visible)"
      :key="anchor.id"
      class="station-keyboard-target"
      type="button"
      :aria-label="'Выбрать ' + stationName(anchor.id)"
      :aria-pressed="anchor.id === selectedId"
      :style="{
        left: anchor.base.x - 20 + 'px',
        top: anchor.base.y - 30 + 'px'
      }"
      @click="emit('select', anchor.id)"
    />
    <div
      v-if="editing && selectedAnchor"
      class="station-action-bar"
      :style="{
        left: selectedAnchor.base.x - 40 + 'px',
        top: selectedAnchor.base.y + 'px'
      }"
      @pointerdown.stop
      @pointerup.stop
    >
      <button
        title="Повернуть оборудование"
        type="button"
        :aria-label="'Повернуть ' + stationName(selectedId)"
        @click="emit('rotate', selectedId!)"
      >
        <YIcon height="18" name="refresh" width="18" />
      </button>
      <button
        title="Удалить с карты"
        type="button"
        :aria-label="'Удалить с карты ' + stationName(selectedId)"
        @click="emit('remove', selectedId!)"
      >
        <YIcon height="18" name="trash" width="18" />
      </button>
    </div>
    <template v-if="editing">
      <button
        v-for="edge in frame.edges.filter(item => item.visible)"
        :key="edge.axis"
        class="expand-button"
        type="button"
        :aria-label="
          edge.axis === 'columns'
            ? 'Добавить 4 столбца поля'
            : 'Добавить 4 ряда поля'
        "
        :data-testid="'ProductionModel-Expand-' + edge.axis"
        :disabled="dimensions[edge.axis] >= PRODUCTION_MODEL_MAX_SIZE"
        :style="{
          left: edge.point.x - 20 + 'px',
          top: edge.point.y - 20 + 'px'
        }"
        @click="emit('expand', edge.axis)"
        @pointerdown.stop
      >
        <YIcon
          aria-hidden="true"
          height="20"
          name="plus"
          viewBox="0 0 24 24"
          width="20"
        />
      </button>
    </template>
    <span
      v-if="addSpace && frame.hover && !gesture"
      aria-hidden="true"
      class="add-cursor"
      :style="{
        left: frame.hover.x - 12 + 'px',
        top: frame.hover.y - 12 + 'px'
      }"
      >+</span
    >
    <StationActivityCard
      v-if="selectedStation && activities[selectedStation.id]"
      class="selected-activity"
      :activity="activities[selectedStation.id]"
      :station-name="selectedStation.name"
    />
    <div v-if="placing" class="placement-hint" role="status">
      Выберите свободную ячейку для «{{ placing.name }}»
    </div>
    <div aria-label="Управление камерой" class="canvas-tools" @pointerdown.stop>
      <div aria-label="Вид карты" class="canvas-view-tools" role="group">
        <button
          aria-label="3D-обзор"
          title="3D-обзор"
          type="button"
          :aria-pressed="viewMode === '3d'"
          @click="setMode('3d')"
        >
          <YIcon aria-hidden="true" height="18" name="box" width="18" />
        </button>
        <button
          aria-label="План сверху"
          title="План сверху"
          type="button"
          :aria-pressed="viewMode === 'top'"
          @click="setMode('top')"
        >
          <YIcon aria-hidden="true" height="18" name="table" width="18" />
        </button>
      </div>
      <button
        v-if="viewMode === '3d'"
        aria-label="Повернуть обзор влево"
        type="button"
        @click="scene?.orbit(-Math.PI / 8)"
      >
        ↶
      </button>
      <button
        v-if="viewMode === '3d'"
        aria-label="Повернуть обзор вправо"
        type="button"
        @click="scene?.orbit(Math.PI / 8)"
      >
        ↷
      </button>
      <button
        aria-label="Уменьшить масштаб"
        type="button"
        @click="scene?.changeZoom(1 / 1.2)"
      >
        −
      </button>
      <span>{{ Math.round(frame.zoom * 100) }}%</span>
      <button
        aria-label="Увеличить масштаб"
        type="button"
        @click="scene?.changeZoom(1.2)"
      >
        +
      </button>
      <button
        aria-label="Сбросить масштаб"
        title="Вписать карту"
        type="button"
        @click="scene?.resetView()"
      >
        <!-- Рисунок лупы занимает 20 × 20: штатный viewBox 24 смещает его вверх. -->
        <YIcon
          aria-hidden="true"
          height="18"
          name="search-normal"
          viewBox="0 0 20 20"
          width="18"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import {
  canPlaceStation,
  PRODUCTION_MODEL_MAX_SIZE
} from '@pksep/zod-shared/dist/production-model';
import type {
  GridPoint,
  ProductionCanvasEmits,
  ProductionCanvasProps
} from '../interface';
import type {
  ProductionViewMode,
  SceneFrame,
  SceneGesture,
  SceneLabel
} from '../interface/scene';
import { ProductionScene } from '../production-scene';
import { layoutSceneLabels } from '../scene-labels';
import { equipmentPlacementDefaults } from '../equipment-placement';
import StationActivityCard from './StationActivityCard.vue';
import StationQueuePreview from './StationQueuePreview.vue';

const props = defineProps<ProductionCanvasProps>();
const emit = defineEmits<
  ProductionCanvasEmits & { (event: 'unavailable'): void }
>();
const host = ref<HTMLElement | null>(null);
const viewMode = ref<ProductionViewMode>('3d');
const frame = shallowRef<SceneFrame>({
  anchors: [],
  edges: [],
  hover: null,
  zoom: 1
});
const gesture = ref<SceneGesture | null>(null);
const hover = ref<GridPoint | null>(null);
const addSpace = ref(false);
const scene = shallowRef<ProductionScene | null>(null);
const viewport = ref<GridPoint>({ x: 1, y: 1 });
const frozenLabels = shallowRef<SceneLabel[] | null>(null);
let labelsResumeTimer: ReturnType<typeof setTimeout> | undefined;

const labels = computed(
  (): SceneLabel[] =>
    frozenLabels.value ??
    layoutSceneLabels(frame.value.anchors, viewport.value, props.selectedId, [
      ...(props.editing
        ? frame.value.edges
            .filter(edge => edge.visible)
            .map(edge => ({
              left: edge.point.x - 22,
              top: edge.point.y - 22,
              width: 44,
              height: 44
            }))
        : []),
      ...(frame.value.zones ?? [])
        .filter(zone => zone.visible)
        .map(zone => ({
          left: zone.point.x - 100,
          top: zone.point.y - 12,
          width: 200,
          height: 24
        }))
    ])
);
const selectedStation = computed(() =>
  props.stations.find(station => station.id === props.selectedId)
);
const selectedAnchor = computed(() =>
  frame.value.anchors.find(
    anchor => anchor.id === props.selectedId && anchor.visible
  )
);

/** Подписи используют исходную карточку оборудования и штатные названия операций. */
const stationName = (id: string | null): string =>
  props.stations.find(station => station.id === id)?.name ?? '';

/** После жеста или ухода со страницы освобождает только экранные позиции плашек. */
const releaseLabels = (): void => {
  clearTimeout(labelsResumeTimer);
  labelsResumeTimer = undefined;
  frozenLabels.value = null;
};

/** Не перекладывает плашки на промежуточных кадрах; серия событий колеса — один жест. */
const navigationChanged = (active: boolean): void => {
  clearTimeout(labelsResumeTimer);
  labelsResumeTimer = undefined;

  if (active) {
    // Повторный старт колеса сохраняет исходный снимок, а не промежуточную камеру.
    frozenLabels.value ??= labels.value;
    return;
  }

  // OrbitControls завершает каждое событие колеса отдельно: ждём конца всей серии.
  labelsResumeTimer = setTimeout(releaseLabels, 120);
};

/** Выбор вида относится только к камере, а не к черновику общей карты. */
const setMode = (mode: ProductionViewMode): void => {
  cancelGesture();
  releaseLabels();
  clearHover();
  viewMode.value = mode;
  scene.value?.setMode(mode);
};

/** Каноническая проверка совпадает с родителем, резервной картой и серверным сохранением. */
const canAddAt = (point: GridPoint): boolean =>
  props.editing &&
  !props.placing &&
  props.stations.length < 60 &&
  canPlaceStation(
    { ...equipmentPlacementDefaults, ...point },
    props.stations,
    props.dimensions,
    props.walls
  );

/** Открытие существующего справочника не создаёт оборудование и не пишет карту. */
const requestEquipment = (point: GridPoint): void => {
  if (!canAddAt(point)) return;

  clearHover();
  emit('add', point);
};

/** Убирает плюс до открытия модалки и при переходе указателя на управляющую плашку. */
const clearHover = (): void => {
  hover.value = null;
  addSpace.value = false;
  scene.value?.setHighlight(null, true);
};

/** Захват станка перехватывает жест камеры только в редакторе, сохраняя точку захвата. */
const pointerDown = (event: PointerEvent): void => {
  if (gesture.value && gesture.value.pointerId !== event.pointerId) {
    cancelGesture();
    return;
  }
  if (event.button !== 0 || !scene.value || gesture.value) return;

  const hit = scene.value.hit(event.clientX, event.clientY);
  const station = props.stations.find(item => item.id === hit.stationId);
  const draggingStation =
    props.editing && station && !event.shiftKey && !event.ctrlKey;
  gesture.value = {
    pointerId: event.pointerId,
    stationId: draggingStation || !props.editing ? hit.stationId : null,
    start: { x: event.clientX, y: event.clientY },
    offset:
      station && hit.ground
        ? { x: hit.ground.x - station.x, y: hit.ground.y - station.y }
        : { x: 0, y: 0 },
    moved: false,
    candidate: null
  };
  clearHover();
  if (draggingStation) {
    event.stopPropagation();
    scene.value.setNavigationEnabled(false);
    host.value?.setPointerCapture(event.pointerId);
  }
};

/** Перенос показывает только призрак; окончательные координаты проверяет прежний родитель. */
const pointerMove = (event: PointerEvent): void => {
  if (!scene.value) return;

  const current = gesture.value;
  if (!current && event.buttons !== 0) {
    clearHover();
    return;
  }
  const hit = scene.value.hit(event.clientX, event.clientY);
  if (current && current.pointerId === event.pointerId) {
    current.moved ||=
      Math.hypot(
        event.clientX - current.start.x,
        event.clientY - current.start.y
      ) > 5;
    if (!current.moved || !current.stationId || !props.editing || !hit.ground)
      return;

    const station = props.stations.find(item => item.id === current.stationId);
    if (!station) return;

    current.candidate = {
      ...station,
      x: Math.round(hit.ground.x - current.offset.x),
      y: Math.round(hit.ground.y - current.offset.y)
    };
    scene.value.setHighlight(
      current.candidate,
      canPlaceStation(
        current.candidate,
        props.stations,
        props.dimensions,
        props.walls
      )
    );
    return;
  }
  if (!props.editing || hit.stationId || !hit.cell) {
    clearHover();
    return;
  }
  hover.value = hit.cell;
  addSpace.value = canAddAt(hit.cell);
  const candidate = props.placing
    ? { ...props.placing, ...hit.cell }
    : addSpace.value
      ? { ...equipmentPlacementDefaults, ...hit.cell }
      : null;
  scene.value.setHighlight(
    candidate,
    candidate
      ? canPlaceStation(
          candidate,
          props.stations,
          props.dimensions,
          props.walls
        )
      : true
  );
};

/** Сначала освобождает захват, поэтому модалка и «Отменить» никогда не блокируются картой. */
const pointerUp = (event: PointerEvent): void => {
  const current = gesture.value;
  if (!current || current.pointerId !== event.pointerId) return;

  const hit = scene.value?.hit(event.clientX, event.clientY);
  cancelGesture();
  if (current.moved) {
    if (current.candidate && props.editing)
      emit('move', current.candidate.id, {
        x: current.candidate.x,
        y: current.candidate.y
      });
    return;
  }
  if (hit?.stationId) emit('select', hit.stationId);
  else if (props.placing && hit?.cell) emit('place', hit.cell);
  else {
    if (props.selectedId !== null) emit('select', null);
    if (hit?.cell) requestEquipment(hit.cell);
  }
};

/** Отмена незавершённого жеста не отправляет move/place и не сохраняет промежуточную позицию. */
const cancelGesture = (): void => {
  const pointerId = gesture.value?.pointerId;
  gesture.value = null;
  if (pointerId !== undefined && host.value?.hasPointerCapture(pointerId))
    host.value.releasePointerCapture(pointerId);
  scene.value?.setNavigationEnabled(true);
  clearHover();
};

/** Клавиатура сохраняет доступ к сетке и масштабу без тысяч скрытых DOM-ячеек. */
const keyboard = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') {
    cancelGesture();
    return;
  }
  if (event.key === '+' || event.key === '=') scene.value?.changeZoom(1.2);
  else if (event.key === '-') scene.value?.changeZoom(1 / 1.2);
  else if (event.key.startsWith('Arrow') && props.editing) {
    event.preventDefault();
    const point = hover.value ?? { x: 0, y: 0 };
    hover.value = {
      x: Math.max(
        0,
        Math.min(
          props.dimensions.columns - 1,
          point.x +
            (event.key === 'ArrowRight'
              ? 1
              : event.key === 'ArrowLeft'
                ? -1
                : 0)
        )
      ),
      y: Math.max(
        0,
        Math.min(
          props.dimensions.rows - 1,
          point.y +
            (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0)
        )
      )
    };
    addSpace.value = canAddAt(hover.value);
    scene.value?.setHighlight(
      { ...equipmentPlacementDefaults, ...hover.value },
      addSpace.value
    );
  } else if (event.key === 'Enter' && hover.value) {
    if (props.placing) emit('place', hover.value);
    else requestEquipment(hover.value);
  }
};

/** Фоновые обновления очередей не пересобирают объёмные модели и не сбрасывают камеру. */
watch(
  () => [props.dimensions, props.stations],
  () => {
    scene.value?.setContent(props.dimensions, props.stations);
  },
  { deep: true }
);
watch(
  () => props.selectedId,
  id => scene.value?.setSelected(id)
);
watch(
  () => [props.walls, props.zones],
  () => scene.value?.setArchitecture(props.walls, props.zones),
  { deep: true }
);
watch(
  () => props.editing,
  () => cancelGesture()
);

onMounted(() => {
  if (!host.value) return;

  try {
    scene.value = new ProductionScene(host.value, {
      onFrame: value => {
        frame.value = value;
        viewport.value = {
          x: host.value?.clientWidth ?? 1,
          y: host.value?.clientHeight ?? 1
        };
      },
      onNavigationChange: navigationChanged,
      onUnavailable: () => emit('unavailable')
    });
    scene.value.setContent(props.dimensions, props.stations);
    scene.value.setArchitecture(props.walls, props.zones);
    scene.value.setSelected(props.selectedId);
  } catch {
    scene.value?.dispose();
    emit('unavailable');
  }
});
onUnmounted(() => {
  releaseLabels();
  cancelGesture();
  scene.value?.dispose();
  scene.value = null;
});
</script>

<style scoped>
.factory-canvas {
  position: relative;
  min-width: 0;
  min-height: 320px;
  /* Оставляем место только для шапки страницы, нижних действий и штатного отступа. */
  height: calc(100dvh - 210px);
  overflow: hidden;
  background: var(--surface-main);
  color: var(--text-primary);
  font-family: inherit;
}
.scene-host {
  position: absolute;
  inset: 0;
  touch-action: none;
  user-select: none;
  cursor: grab;
  outline: none;
}
.scene-host:active {
  cursor: grabbing;
}
.scene-host:focus,
.scene-host:focus-visible,
.scene-host :deep(canvas:focus),
.scene-host :deep(canvas:focus-visible) {
  outline: none;
  box-shadow: none;
}
.scene-zone-name {
  position: absolute;
  transform: translate(-50%, -50%);
  color: var(--text-secondary);
  background: var(--surface-overlay);
  border-radius: 4px;
  padding: 2px 6px;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
}
.label-leaders {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.label-leaders line {
  stroke: var(--border-table);
  stroke-width: 1;
}
.station-queue-link {
  position: absolute;
  color: inherit;
  text-decoration: none;
  z-index: 2;
}
.is-navigating .station-queue-link,
.is-navigating .label-leaders {
  visibility: hidden;
  pointer-events: none;
}
.station-label {
  box-sizing: border-box;
  height: 52px;
  padding: 5px 7px;
  border: 1px solid var(--border-table);
  border-radius: 7px;
  background: var(--surface-overlay);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.station-label-heading {
  display: flex;
  gap: 5px;
  align-items: center;
  font-size: 11px;
  line-height: 12px;
  font-weight: 600;
}
.station-label-heading > span {
  min-width: 0;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.station-status-dot {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-secondary);
}
.station-status-dot.is-busy {
  background: var(--status-success);
}
.station-status-dot.is-idle {
  background: var(--status-error);
}
.station-status {
  font-size: 10px;
  line-height: 18px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.compact:not(:hover):not(:focus-within) .station-label {
  height: 38px;
  padding: 4px 5px;
  gap: 1px;
}
.compact:not(:hover):not(:focus-within) :deep(.station-queue-preview) {
  height: 16px;
  gap: 2px;
  font-size: 10px;
}
.compact:not(:hover):not(:focus-within) :deep(.station-queue-featured) {
  height: 16px;
  grid-template-columns: 14px;
  flex: 0 0 18px;
  padding: 0 1px;
}
.compact:not(:hover):not(:focus-within) :deep(.station-queue-featured__text) {
  display: none;
}
.compact:not(:hover):not(:focus-within) :deep(.station-queue-featured__image) {
  --width: 14px;
  --height: 14px;
}
.compact:not(:hover):not(:focus-within) :deep(.station-queue-slot) {
  flex-basis: 16px;
  height: 16px;
  padding: 0;
}
.station-queue-link:hover,
.station-queue-link:focus-within {
  z-index: 8;
}
.compact:hover .station-label,
.compact:focus-within .station-label {
  width: 190px;
  transform: translateX(var(--expand-offset));
}
.selected .station-label,
.station-queue-link:focus-visible .station-label {
  border-color: var(--text-link);
}
.station-keyboard-target {
  position: absolute;
  width: 40px;
  height: 30px;
  opacity: 0;
  pointer-events: none;
  border: 1px solid var(--text-link);
  border-radius: 5px;
  background: transparent;
}
.station-keyboard-target:focus-visible {
  opacity: 1;
}
.station-action-bar {
  position: absolute;
  display: flex;
  width: 80px;
  height: 34px;
  border: 1px solid var(--text-link);
  border-radius: 7px;
  background: var(--surface-overlay);
  overflow: hidden;
  z-index: 10;
}
.station-action-bar button {
  flex: 1;
}
.station-action-bar button + button {
  border-left: 1px solid var(--border-table);
}
.station-action-bar button,
.canvas-tools button {
  display: grid;
  place-items: center;
  padding: 0 8px;
  height: 34px;
  min-width: 34px;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  font-family: inherit;
  font-size: 18px;
  cursor: pointer;
}
.station-action-bar button:hover,
.canvas-tools button:hover {
  background: var(--surface-brand);
  color: var(--text-link);
}
.station-action-bar button:last-child:hover {
  color: var(--status-error);
}
.expand-button {
  position: absolute;
  display: grid;
  place-items: center;
  padding: 0;
  width: 40px;
  height: 40px;
  border: 1px solid var(--border-hover);
  border-radius: 8px;
  background: var(--surface-overlay);
  color: var(--text-link);
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
  z-index: 5;
}
.expand-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.expand-button :deep(.icon-yui-kit) {
  display: block;
}
.add-cursor {
  position: absolute;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid var(--text-link);
  border-radius: 50%;
  background: var(--surface-overlay);
  color: var(--text-link);
  pointer-events: none;
  font-size: 20px;
}
.canvas-tools {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  border: 1px solid var(--border-table);
  border-radius: 8px;
  background: var(--surface-overlay);
  font-size: 12px;
  z-index: 6;
}
.canvas-view-tools {
  display: flex;
  margin-right: 4px;
  border-right: 1px solid var(--border-table);
}
.canvas-tools button {
  line-height: 1;
}
.canvas-tools button[aria-pressed='true'] {
  background: var(--surface-brand);
  color: var(--text-link);
}
.canvas-view-tools button:first-child {
  border-radius: 7px 0 0 7px;
}
.canvas-tools > button:last-child {
  border-radius: 0 7px 7px 0;
}
.canvas-tools :deep(.icon-yui-kit) {
  display: block;
}
.selected-activity {
  position: absolute;
  left: 16px;
  bottom: 16px;
  width: min(300px, calc(100% - 32px));
  max-height: 45%;
  overflow: auto;
  z-index: 6;
}
.placement-hint {
  position: absolute;
  top: 58px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 12px;
  border: 1px solid var(--text-link);
  border-radius: 8px;
  background: var(--surface-overlay);
  font-size: 12px;
  pointer-events: none;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
button:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: -3px;
}
</style>
